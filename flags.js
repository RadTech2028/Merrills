let canFlag, read, write;
export function configureFlags(owner, value, save) {
  canFlag = () => owner() && !document.body.classList.contains("as-student");
  read = value;
  write = save;
}
export function flag(host, item, kind) {
  if (!canFlag?.()) return;
  const key = "flag:" + kind + ":" + item.id;
  const b = document.createElement("button");
  b.type = "button";
  b.className = "flag";
  function refresh() {
    const marked = !!read(key);
    b.setAttribute("aria-pressed", String(marked));
    b.textContent = marked ? "⚑ Flagged" : "⚐ Flag";
  }
  b.onclick = () => {
    if (!canFlag() || !b.isConnected) return;
    write(key, read(key) ? null : { id: item.id, kind });
    refresh();
  };
  refresh();
  host.prepend(b);
}
