// A small interval scheduler. The same item keeps its due date across study modes.
const day = 86400000;
const key = item => "review:" + item.id;
export function due(item, value) {
  return !(value(key(item))?.due > Date.now());
}
export function rate(host, item, value, save, next, card = false) {
  const previous = value(key(item))?.interval || 0;
  const choices = [
    ["Again", 600000],
    ["Hard", Math.max(day, Math.round(previous * 1.2 / day) * day)],
    ["Good", Math.max(3 * day, Math.round(previous * 2.5 / day) * day)],
    ["Easy", Math.max(7 * day, Math.round(previous * 4 / day) * day)],
  ];
  const row = document.createElement("div");
  row.className = "ratings";
  for (const [label, interval] of choices) {
    const button = document.createElement("button");
    button.innerHTML = label + "<small>" + (interval < day ? "10 min" : interval/day + "d") + "</small>";
    button.onclick = () => {
      save(key(item), { cardSeen: card || !!value(key(item))?.cardSeen, interval, due: Date.now()+interval, label });
      next();
    };
    row.append(button);
  }
  host.append(row);
}
export function session(host, pool, value, start, limit) {
  function choose() {
    const ready = pool.filter(item => due(item,value));
    const later = pool.filter(item => !due(item,value));
    const next = later.length ? new Date(Math.min(...later.map(item=>value(key(item)).due))) : null;
    host.innerHTML = `<h2>${ready.length} due or new</h2>
      <p>${pool.length} total${next ? " · Next review " + next.toLocaleString() : ""}</p>
      <div class="study-actions">${ready.length ? '<button class="primary" data-ready>Study due & new</button>' : ""}
      <button data-all>${limit && pool.length>limit ? "Random "+limit : "Study all"}</button></div>`;
    if (ready.length) host.querySelector("[data-ready]").onclick = () => start(ready, choose);
    host.querySelector("[data-all]").onclick = () => start(pool, choose);
  }
  choose();
}
export function flashcards(host, pool, esc, save, value, limit) {
  session(host,pool,value,(items,back) => {
    const deck = [...items];
    for (let i=deck.length-1;i>0;i--) {
      const j = Math.floor(Math.random()*(i+1));
      [deck[i],deck[j]] = [deck[j],deck[i]];
    }
    if (limit) deck.splice(limit);
    let index = 0;
    function show() {
      const item = deck[index];
      if (!item) {
        window.dispatchEvent(new Event("study-complete"));
        host.innerHTML = '<h2>Session complete</h2><button class="primary">Return to deck</button>';
        host.querySelector("button").onclick = back;
        return;
      }
      host.innerHTML = `<div class="row"><small>${esc(item.unit)}</small><small>${index+1} / ${deck.length}</small></div>
        <button class="flip" aria-expanded="false"><strong>${esc(item.front)}</strong>
        ${item.image ? `<img src="${esc(item.image)}" alt="Card illustration">` : ""}
        <span>Show answer</span></button>`;
      window.dispatchEvent(new Event("card-view"));
      const flip = host.querySelector(".flip");
      flip.focus({preventScroll:true});
      flip.onclick = () => {
        const reveal = flip.getAttribute("aria-expanded")==="false";
        flip.setAttribute("aria-expanded",String(reveal));
        flip.querySelector("span").textContent = reveal ? item.back : "Show answer";
        host.querySelector(".ratings")?.remove();
        if (reveal) rate(host,item,value,save,() => {
          index++;
          show();
        }, true);
      };
    }
    show();
  }, limit);
}
