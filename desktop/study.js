// Pure study policy. Catalog, grading, ordering and mastery come from RadReview.
function eligible(q, recall) {
  const text = [q.question, ...q.choices].join(" ");
  return (
    text.length <= (recall ? 340 : 480) &&
    !q.image &&
    !q.images?.length &&
    !/calculat|solve for|determine the (new|required)|what (?:is the |new )?(?:mAs|mA |kVp|exposure time).*\d|[×÷=]|refer to|shown (above|below)|pictured|diagram|following (?:image|figure|radiograph)|scenario|how many.*\d.*\d/i.test(
      q.question,
    ) &&
    !(
      q.question.match(/\d+\.?\d*\s*(?:kVp|mA|sec|ms\b|inches|mR|Gy|cm)/gi)
        ?.length >= 2
    )
  );
}
function historyData(records, bank, status, bounded, now = Date.now()) {
  const days = new Set(),
    last = new Map(),
    runs = new Map(),
    totals = {},
    subjects = {},
    daily = {};
  const today = new Date(now),
    yesterday = new Date(now);
  yesterday.setDate(today.getDate() - 1);
  let done = 0,
    right = 0,
    previous = 0,
    correct = 0,
    latest = 0;
  const entries = Object.entries(records)
    .filter(([id, r]) => r.value && /^(answer|read|day|card):/.test(id))
    .sort((a, b) => a[1].time - b[1].time);
  for (const [key, row] of entries) {
    const date = new Date(row.time).toDateString();
    days.add(date);
    if (!key.startsWith("answer:")) continue;
    const a = row.value;
    last.set(a.id, row);
    runs.set(a.id, a.correct ? (runs.get(a.id) || 0) + 1 : 0);
    if (date === today.toDateString()) {
      done++;
      right += Number(a.correct);
      latest = row.time;
      const course = bank.get(a.id)?.courseId;
      if (course) daily[course] = (daily[course] || 0) + 1;
    }
    if (date === yesterday.toDateString()) {
      previous++;
      correct += Number(a.correct);
    }
  }
  let streak = 0,
    day = days.has(today.toDateString()) ? today : yesterday;
  while (days.has(day.toDateString())) {
    streak++;
    day.setDate(day.getDate() - 1);
  }
  let due = 0,
    wrong = 0;
  const states = new Map();
  for (const q of bank.values()) {
    const v = records["review:" + q.id],
      attempt = last.get(q.id);
    const rating = attempt
      ? bounded(v?.value?.practiceRating) || (!v?.value?.cardSeen && bounded(v))
      : null;
    const state = status(rating, attempt, now);
    const time = attempt?.time || 0;
    const next =
      rating && rating.time > time
        ? rating.value.due
        : time +
          [600000, 86400000, 259200000, 604800000][
            Math.min(3, runs.get(q.id) || 0)
          ];
    states.set(q.id, { state, time, next });
    if (state === "again") wrong++;
    if (state === "due" || (time && next <= now)) due++;
    const t = (totals[q.courseId] ??= { total: 0, good: 0, seen: 0 });
    t.total++;
    if (state === "good") t.good++;
    if (attempt) t.seen++;
    const topic = (subjects[q.topic] ??= { seen: 0, miss: 0 });
    if (attempt) {
      topic.seen++;
      if (!attempt.value.correct) topic.miss++;
    }
  }
  return {
    states,
    subjects,
    stats: {
      done,
      right,
      daily,
      latest,
      streak,
      due,
      wrong,
      previous,
      correct,
      totals,
      goal: records.profile?.value?.goal || 10,
    },
  };
}
function courseGroup(q) {
  if (["rad-105", "rad-106"].includes(q.courseId)) return "position";
  if (q.courseId === "rad-101") return "pre";
  if (q.courseId === "rad-107") return "care";
  return "other";
}

// Keep the course and unit in the key: topic names recur across chapters.
function materialPath(q) {
  const chapter = q.chapterTitle
    ? (q.chapter ? "Ch. " + q.chapter + " · " : "") + q.chapterTitle
    : q.unit || "General";
  const topic = q.topic && q.topic !== q.chapterTitle && q.topic !== chapter ? q.topic : "";
  return [q.courseId, chapter, topic];
}

function materialRows(bank) {
  const rows = new Map();
  for (const q of bank.values()) {
    if (!eligible(q, false)) continue;
    const path = materialPath(q);
    const key = JSON.stringify(path);
    if (!rows.has(key)) rows.set(key, { key, group: courseGroup(q), path, count: 0 });
    rows.get(key).count++;
  }
  return [...rows.values()];
}

function pick(
  bank,
  h,
  p,
  recent,
  courses,
  now = Date.now(),
  random = Math.random,
) {
  const buckets = new Map();
  const missed = [];
  const excluded = new Set(recent.slice(-p.gap));
  const covered = p.coverage ? new Set(p.coverage) : null;
  const priority = p.topic.toLowerCase().trim();
  for (const q of bank.values()) {
    if (covered && !covered.has(JSON.stringify(materialPath(q)))) continue;
    if (!eligible(q, p.recall)) continue;
    const { time, next, state } = h.states.get(q.id);
    const group = courseGroup(q);
    const weight = p[group];
    if (
      !weight ||
      excluded.has(q.id) ||
      (time && now - time < p.cooldown * 60000)
    )
      continue;
    if (p.dueOnly && (!time || next > now)) continue;
    const topic = h.subjects[q.topic],
      weak = topic.miss / Math.max(1, topic.seen);
    const focus =
      priority &&
      [q.topic, q.chapterTitle, q.courseId, q.question]
        .join(" ")
        .toLowerCase()
        .includes(priority);
    const direct =
      /central ray|\bCR\b|position|entrance|method|\bSID\b|respiration|projection|landmark/i.test(
        q.question,
      );
    const length = q.question.length;
    if (p.difficulty === "Quick" && length > 95) continue;
    if (state === "again" && next <= now) missed.push(q);
    let score =
      (!time
        ? 2
        : next > now
          ? 0.05
          : state === "again"
            ? p.retry
            : state === "hard"
              ? 5
              : 3) *
      (1 + weak * p.weak) *
      (direct ? 1.5 : 1);
    if (courses.includes(q.courseId.slice(-3))) score *= 1.4;
    if (
      p.difficulty === "Challenge" &&
      (length > 95 || q.type === "multiple-select")
    )
      score *= 3;
    const b = buckets.get(group) || { weight, sum: 0, items: [] };
    if (focus) {
      score *= 8;
      b.weight = weight * 5;
    }
    b.sum += score;
    b.items.push([q, b.sum]);
    buckets.set(group, b);
  }
  // Reserve a share of interruptions for due mistakes even in large banks.
  if (missed.length && random() < p.retry / (p.retry + 20))
    return missed[Math.floor(random() * missed.length)];
  let value =
    random() * Array.from(buckets.values()).reduce((x, g) => x + g.weight, 0);
  for (const b of buckets.values())
    if ((value -= b.weight) < 0) {
      const n = random() * b.sum;
      return b.items.find(([, s]) => s > n)[0];
    }
}
