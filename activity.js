// One record per browser per day. Only accumulate time on active study screens.
export function trackActivity(value,save) {
  const device = localStorage.getItem("study-device") || crypto.randomUUID();
  localStorage.setItem("study-device",device);
  const idleMs = 180000;
  let last=Date.now(), interaction=last, checkpoint=last;
  let pending={ms:0,cards:0,rated:0,exams:0,best:0};
  function studying(){
    return document.hasFocus() && !document.hidden && !document.querySelector("dialog[open]") &&
      document.querySelector(".guide:not(.dashboard .guide), #references, #study .flip, #study:not(.math-study) form, #study .verdict, #drill .quiz-round form");
  }
  let active=false;
  function tick(flush=false) {
    const now=Date.now();
    if(active) pending.ms+=Math.min(15000,Math.max(0,Math.min(now,interaction+idleMs)-last));
    last=now;
    active=!!studying();
    if(!flush && now-checkpoint<300000) return;
    checkpoint=now;
    if(!pending.ms && !pending.cards && !pending.rated && !pending.exams) return;
    const id="activity:"+device+":"+new Date().toDateString();
    const prior=value(id)||{};
    for(const field of ["ms","cards","rated","exams"]) pending[field]+=prior[field]||0;
    pending.best=Math.max(pending.best,prior.best||0);
    save(id,pending);
    pending={ms:0,cards:0,rated:0,exams:0,best:0};
  }
  for(const event of ["pointerdown","keydown","focus"])
    window.addEventListener(event,()=>{tick(); interaction=last;},{passive:true});
  // Element scroll events do not bubble. Count the study surface, not sidebar scrolling.
  window.addEventListener("scroll", e=>{
    if(e.target===document || e.target===window || e.target.id==="page-scroll" || e.target.closest?.("main")){
      tick();
      interaction=last;
    }
  },{capture:true,passive:true});
  // Refresh eligibility after a prompt opens or a results screen replaces it.
  window.addEventListener("click",()=>tick());
  window.addEventListener("card-rated",()=>{pending.rated++;tick();});
  window.addEventListener("card-view",()=>{pending.cards++; tick();});
  window.addEventListener("exam-score",e=>{
    pending.exams++;
    pending.best=Math.max(pending.best,e.detail);
    tick(true);
  });
  document.addEventListener("visibilitychange",()=>tick(document.hidden));
  window.addEventListener("blur",()=>tick());
  window.addEventListener("pagehide",()=>tick(true));
  setInterval(()=>tick(),10000);
  return ()=>tick(true);
}
