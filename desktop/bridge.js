(async () => {
  history.replaceState(null, "", new URL("./", location.href));
  const [
    a,
    sdk,
    { catalog },
    { selectable },
    { terms, termIndex, optionsFor, matchesAnswers },
    { scope },
    { bounded, intervals },
    { status },
    { studyText },
  ] = await Promise.all(
    [
      "account.js?v=19",
      "assets/firebase.js?v=19",
      "catalog.js",
      "quiz.js?v=27",
      "learning.js",
      "scope.js",
      "intervals.js",
      "mastery.js",
      "study-text.js",
    ].map((f) => import(new URL(f, location.href).href)),
  );
  const json = async (path) => {
    const r = await fetch("./data/" + path, { cache: "no-cache" });
    if (!r.ok) throw Error();
    return r.json();
  };
  const paths = await json("banks.json");
  const [pre, ...banks] = await Promise.all(
    ["pre-practice.json", ...paths].map(json),
  );
  const items = catalog(banks.flat())
    .map((q) => ({
      ...q,
      ...pre[q.id],
      courseId: q.courseId || q.course.toLowerCase().replace(" ", "-"),
      topic: q.topic || q.chapterTitle || q.unit,
    }))
    .filter(
      (q) => q.reviewStatus !== "pending-source-verification" && selectable(q),
    );
  let bank,
    summary,
    stamp,
    dirty = true,
    ready = false,
    message = "Connecting",
    current,
    recent = [],
    notice = "",
    connected = false;
  const uid = () => a.user()?.uid;
  const invalidate = () => {
    dirty = true;
  };
  addEventListener("study-update", invalidate);
  addEventListener("storage", () => {
    bank = null;
    invalidate();
  });
  addEventListener("sync-status", (e) => {
    message = e.detail;
    if (message === "Saved to your account") ready = true;
    if (/offline|denied|retrying|unavailable|Connecting|full/i.test(message))
      ready = false;
  });
  addEventListener("offline", () => {
    connected = false;
  });
  async function check() {
    try {
      connected = (
        await fetch("./favicon.svg", {
          method: "HEAD",
          cache: "no-store",
          signal: AbortSignal.timeout(8000),
        })
      ).ok;
    } catch {
      connected = false;
    }
  }
  addEventListener("online", check);
  check();
  setInterval(check, 60000);
  a.watchAccounts(
    () => {
      current = null;
      recent = [];
      summary = null;
      invalidate();
    },
    () => {},
  );
  function refresh() {
    if (!bank)
      bank = new Map(
        items
          .filter(
            (q) =>
              scope(q) === "class" ||
              localStorage.getItem(
                scope(q) === "arrt-only" ? "arrt" : "guideExtras",
              ) === "on",
          )
          .map((q) => [q.id, q]),
      );
    const minute = Math.floor(Date.now() / 60000);
    if (dirty || stamp !== minute) {
      summary = historyData(a.records, bank, status, bounded);
      stamp = minute;
      dirty = false;
    }
  }
  const online = () => !!uid() && ready && navigator.onLine && connected;
  // Native snapshots are cumulative per prompt. A delayed callback, retry or
  // dismissal must never credit the answer phase twice.
  function saveStudyTime(total) {
    if (!current?.record || !Number.isFinite(total)) return;
    const ms = total - (current.savedMs || 0);
    if (ms <= 0) return;
    let device = localStorage.getItem("desktop-study-device");
    if (!device) {
      device = crypto.randomUUID();
      localStorage.setItem("desktop-study-device", device);
    }
    const id = "activity:" + device + ":" + new Date().toDateString();
    const old = a.records[id]?.value;
    a.save(id, {cards: 0, rated: 0, exams: 0, best: 0, ...old, ms: (old?.ms || 0) + ms});
    current.savedMs = total;
  }
  const canFlag = () => !!uid() && a.owner() && !document.body.classList.contains("as-student");
  function flagState() {
    if (!current || !canFlag()) return null;
    return {key: current.key, marked: !!a.records["flag:question:" + current.q.id]?.value};
  }
  window.rad = {
    materials(user) {
      if (!uid() || uid() !== user) return null;
      refresh();
      return materialRows(bank);
    },
    finishSet(user, key, activeMs) {
      if (!uid() || uid() !== user) return;
      if (current && current.key === key) saveStudyTime(activeMs);
      current = null;
      dispatchEvent(new Event("study-complete"));
    },
    state() {
      if (uid()) refresh();
      return {
        uid: uid() || "",
        online: online(),
        message: notice || message,
        questionFlag: flagState(),
        ...(uid() ? summary.stats : {}),
      };
    },
    config() {
      const { apiKey, authDomain, projectId, appId } =
        sdk.getAuth().app.options;
      return { apiKey, authDomain, projectId, appId };
    },
    async google(token) {
      try {
        notice = "Signing in…";
        const { signInWithCredential } =
          await import("https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js");
        await signInWithCredential(
          sdk.getAuth(),
          sdk.GoogleAuthProvider.credential(token),
        );
        notice = "";
      } catch {
        notice = "Google sign-in failed. Retry or use email.";
      }
    },
    logout() {
      notice = "";
      ready = false;
      a.logout();
    },
    next(user, p) {
      if (!online() || uid() !== user) return null;
      refresh();
      const profile = a.records.profile?.value || {};
      const override = Number(localStorage.getItem("semester:" + user) ?? -1);
      const courses =
        terms[override >= 0 ? override : termIndex(profile)]?.[1] || [];
      const q = pick(bank, summary, p, recent, courses);
      if (!q) return null;
      const key = crypto.randomUUID(),
        choices = optionsFor(q);
      current = { key, q, choices, record: p.record, stopAtGoal: p.stopAtGoal };
      return {
        key,
        id: q.id,
        material: JSON.stringify(materialPath(q)),
        choices: choices.map(studyText),
        title: studyText(q.question),
        course: q.courseId,
        topic: q.topic,
        multi: q.type === "multiple-select",
        questionFlag: flagState(),
        star: !!a.records["star:question:" + q.id]?.value,
      };
    },
    setQuestionFlag(user, key, marked) {
      if (!canFlag() || user !== uid() || key !== current?.key ||
          typeof marked !== "boolean") return null;
      const id = current.q.id;
      const record = "flag:question:" + id;
      if (!!a.records[record]?.value !== marked)
        a.save(record, marked ? {id, kind: "question"} : null);
      return flagState();
    },
    bookmark(user, key) {
      if (!uid() || user !== uid() || key !== current?.key) return;
      const id = "star:question:" + current.q.id;
      a.save(id, !a.records[id]?.value);
    },
    answer(user, key, indices, activeMs) {
      if (!uid() || uid() !== user || key !== current?.key) return null;
      if (current.result) return current.result;
      if (current.record) {
        refresh();
        if (current.stopAtGoal && summary.stats.done >= current.stopAtGoal)
          return null;
      }
      if (
        !online() ||
        !indices.length ||
        indices.some((i) => !current.choices[i])
      )
        return null;
      const { q, choices } = current,
        correct = matchesAnswers(
          q,
          indices.map((i) => choices[i]),
        );
      const id = "answer:" + key;
      if (current.record && !a.records[id]) {
        a.save(id, { id: q.id, correct, exam: false });
        saveStudyTime(activeMs);
      }
      recent.push(q.id);
      recent = recent.slice(-50);
      invalidate();
      return (current.result = {
        correct,
        right: choices.map(option => [q.answer].flat().includes(option)),
        why: [q.answer].flat().map(studyText).includes(studyText(q.explanation))
          ? "" : studyText(q.explanation),
        intervals: current.record ? intervals : null,
      });
    },
    rate(user, key, label, activeMs) {
      if (!uid() || user !== uid() || key !== current?.key ||
          !current.record || !current.result || !Object.hasOwn(intervals, label))
        return false;
      if (current.rated) return current.rated === label;
      if (!online()) return false;
      // Same practice channel as review.js. Keep independent flashcard ratings.
      const id = "review:" + current.q.id;
      const previous = a.records[id]?.value || {};
      const time = Math.max(Date.now(), a.records["answer:" + key].time + 1);
      const interval = intervals[label];
      const rating = { label, interval, due: time + interval };
      a.save(id, {
        ...previous, ...rating,
        cardSeen: !!previous.cardSeen,
        practiceRating: { time, value: rating },
      });
      current.rated = label;
      saveStudyTime(activeMs);
      invalidate();
      return true;
    },
  };
})().catch((e) => {
  console.error(String(e));
  window.radError = true;
});
