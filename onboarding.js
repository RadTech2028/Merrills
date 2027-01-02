const desktop = () =>
  matchMedia("(any-hover:hover) and (any-pointer:fine)").matches;
const steps = [
  [
    ".banner .identity",
    "Your dashboard",
    "Open your profile here to edit your picture, daily goal and clinical assignments.",
  ],
  [
    ".banner .stats",
    "Today’s activity",
    "Follow your goal, accuracy, card reviews, exams and active time. Streak and mastery carry over between days.",
  ],
  [
    ".center .cards",
    "Find your class",
    "Choose a class to study specific units, review flashcards or take a practice exam.",
  ],
  [
    ".center .anatomy-filter",
    "Positioning guide",
    "Switch sections, regions and projections here. Select an image to enlarge it.",
  ],
  [
    "aside",
    "Clinical sites and progress",
    "Open Clinical for your forms and evaluations. Your recent projections and review progress are here too.",
  ],
];
const $ = (s) => document.querySelector(s);
export function tour(index = 0) {
  localStorage.setItem("tour11", "seen");
  $("dialog[open]")?.close();
  $("#tour")?.remove();
  const [target, title, copy] = steps[index];
  if (!index) {
    if ($("#search").value) {
      $("#search").value = "";
      $("#search").dispatchEvent(new Event("input"));
    }
    if (location.hash !== "#home") location.hash = "home";
  }
  const box = document.createElement("dialog");
  box.id = "tour";
  box.innerHTML = `<small>${index + 1} / ${steps.length}</small><h2>${title}</h2><p>${copy}</p>
  <div class="study-actions"><button id="exit-tour">Exit</button>${index ? '<button id="prev-tour">Previous</button>' : ""}<button class="primary">${index === steps.length - 1 ? "Finish" : "Next"}</button></div>`;
  document.body.append(box);
  box.showModal();

  const exit = () => {
    box.remove();
    $(".spotlight")?.classList.remove("spotlight");
  };
  box.oncancel = exit;
  box.querySelector("#exit-tour").onclick = exit;
  box.querySelector(".primary").onclick = () => {
    exit();
    if (index + 1 < steps.length) tour(index + 1);
  };
  if (index)
    box.querySelector("#prev-tour").onclick = () => {
      exit();
      tour(index - 1);
    };
  setTimeout(() => {
    if (!box.isConnected) return;
    const el = $(target);
    el?.classList.add("spotlight");
    el?.scrollIntoView({ block: "center", behavior: "instant" });
    const rect = el?.getBoundingClientRect();
    const header = $("header").getBoundingClientRect().bottom;
    const page = el?.closest("#page-scroll");
    const scroller = page && getComputedStyle(page).overflowY === "auto" ? page : window;
    const above = rect && rect.top > box.offsetHeight + 18;
    if (rect && !above && rect.top < header + 8)
      scroller.scrollBy(0, rect.top - header - 8);
    if (rect && !above && rect.bottom > innerHeight - box.offsetHeight - 20)
      scroller.scrollBy(0, el.getBoundingClientRect().top - header - 10);
    box.style.top = above ? "12px" : "auto";
    box.style.bottom = above ? "auto" : "12px";
  }, 100);
}
export function shortcuts(modal, force = false) {
  if (!desktop()) return;
  if (!force && localStorage.getItem("introKeys")) return;
  localStorage.setItem("introKeys", "1");
  modal(`<h2>Keyboard shortcuts</h2><p>Space or Enter · Reveal answer<br>Space after reveal · Good<br>1–4 · Again, Hard, Good, Easy<br>1–9 · Choose an answer<br>Enter · Submit<br>F · Fullscreen study<br>← → · Browse projections<br>Ctrl / ⌘ K · Search<br>? · Shortcuts<br>Esc · Close</p>
  <label><input type="checkbox" id="hints" ${localStorage.getItem("hints") === "1" ? "checked" : ""}> Always show shortcut hints</label>
  <button class="primary" id="got">Got it</button>`);
  $("#hints").onchange = (e) => {
    localStorage.setItem("hints", Number(e.target.checked));
    document.body.classList.toggle("hints", e.target.checked);
  };
  $("#got").onclick = () => $("dialog").close();
}
export function keyboard(modal) {
  document.body.classList.toggle(
    "hints",
    desktop() && localStorage.getItem("hints") === "1",
  );
  window.addEventListener("card-view", () => {
    if (!$("dialog[open]")) shortcuts(modal);
  });
  document.addEventListener("keydown", (e) => {
    if (
      e.repeat ||
      e.ctrlKey ||
      e.altKey ||
      e.metaKey ||
      $("dialog[open]") ||
      e.target.closest("#builder") ||
      e.target.closest(
        "textarea,select,[contenteditable],input:not([type=radio],[type=checkbox])",
      )
    )
      return;
    const key = e.key,
      host = $("#study"),
      flip = host?.querySelector(".flip");
    const ratings =
      host?.querySelector(".ratings") ||
      (location.hash.startsWith("#guides") && $("#confidence .ratings"));
    let action;
    if (key === "?" && desktop()) action = () => shortcuts(modal, true);
    else if (key.toLowerCase() === "f" && host && host.requestFullscreen)
      action = () =>
        document.fullscreenElement
          ? document.exitFullscreen()
          : host.requestFullscreen();
    else if (/^[1-9]$/.test(key)) {
      const button = ratings
        ? ratings.children[+key - 1]
        : host?.querySelectorAll(".option input")[+key - 1];
      if (button) action = () => button.click();
    } else if (
      flip &&
      (key === " " || key === "Enter") &&
      !e.target.closest("a,.ratings")
    ) {
      action = () =>
        key === " " && ratings ? ratings.children[2].click() : flip.click();
    } else if (key === "Enter" && host?.querySelector("form .primary"))
      action = () => host.querySelector("form").requestSubmit();
    if (action) {
      e.preventDefault();
      action();
    }
  });
  return desktop;
}
