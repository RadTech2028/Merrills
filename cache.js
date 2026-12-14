import { newer } from "./sync.js";

// One IndexedDB row per local change. Keep the old localStorage copy readable.
const database=await new Promise(resolve=>{
  try {
    const req=indexedDB.open("rad-review-progress",1);
    req.onupgradeneeded=()=>req.result.createObjectStore("rows");
    req.onsuccess=()=>resolve(req.result);
    req.onerror=req.onblocked=()=>resolve(null);
  } catch { resolve(null); }
});
export function load(account) {
  const legacy=JSON.parse(localStorage.getItem(account)||"{}");
  if(!database) return legacy;
  return new Promise((resolve,reject)=>{
    const range=IDBKeyRange.bound([account],[account,[]]);
    const store=database.transaction("rows").objectStore("rows");
    const keys=store.getAllKeys(range), values=store.getAll(range);
    store.transaction.onabort=()=>reject(store.transaction.error);
    store.transaction.oncomplete=()=>{
      keys.result.forEach(([,id],i)=>{
        if(newer(values.result[i],legacy[id])) legacy[id]=values.result[i];
      });
      resolve(legacy);
    };
  });
}
export function persist(account,rows,fallback) {
  if(!database) {fallback();return;}
  try {
    const tx=database.transaction("rows","readwrite");
    tx.onabort=fallback;
    const store=tx.objectStore("rows");
    for(const [id,row] of Object.entries(rows)) {
      const key=[account,id], request=store.get(key);
      request.onsuccess=()=>{if(newer(row,request.result)) store.put(row,key);};
    }
  } catch {fallback();}
}
