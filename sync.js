// Use the existing owner-only records path. Legacy ids are URI-encoded and
// sort below "~". The marker is written last so interrupted imports are safe.
const prefix = "~rad3-";
const marker = prefix+"ready";
export function newer(row, old) {
  return !old || row.time > old.time ||
    (row.time === old.time && JSON.stringify(row.value) > JSON.stringify(old.value));
}
export function merge(target, rows) {
  for (const [id,row] of Object.entries(rows))
    if (newer(row,target[id])) target[id]=row;
  return target;
}
function group(id,row) {
  if (id==="profile") return "profile";
  if (id.startsWith("answer:")) return "attempts-"+new Date(row.time).toISOString().slice(0,7);
  if (/^(review|card):/.test(id)) return "study";
  if (/^(evaluation|repeat|requirement|comp):/.test(id)) return "clinical";
  return "personal";
}
const bytes = new TextEncoder();
function unpack(doc) {
  if (!doc.exists()) return {};
  const data=JSON.parse(doc.data().value);
  if (!data || typeof data!=="object" || Array.isArray(data)) throw Error("Unsupported progress format");
  return data;
}
// Each page stores JSON to keep large maps out of Firestore field indexes.
// Overflow is appended in another transaction. Retrying never deletes a row.
export function pack(current, changes, limit=700000) {
  const result={...current}, overflow={};
  let size=bytes.encode(JSON.stringify(current)).length;
  for(const [id,row] of Object.entries(changes)) {
    if(!newer(row,current[id])) continue;
    const cost=bytes.encode(JSON.stringify({[id]:row})).length;
    if(cost>1000000) throw Error("Progress entry too large");
    if(size+cost>limit && size>2) overflow[id]=row;
    else {
      result[id]=row;
      size+=cost;
    }
  }
  return {result,overflow};
}
export function connect(sdk,db,uid,local,receive,status) {
  const collection=sdk.collection(db,"students",uid,"records");
  const ref=name=>sdk.doc(collection,name);
  const remote={}, pages=new Map(), latest=new Map();
  let closed=false, ready=false, busy=false, again=false, stop, timer, migrating=false;
  const report=message=>{if(!closed) status(message)};
  function schedule(delay=60000) {
    if(closed || !ready || timer) return;
    timer=setTimeout(flush,delay);
  }
  function denied(error) {
    if(!["permission-denied","unauthenticated"].includes(error?.code)) return false;
    ready=false;
    clearTimeout(timer);
    timer=null;
    stop?.();
    report("Saved locally · cloud access denied. Check sign-in and retry sync.");
    return true;
  }
  function disconnected(error) {
    if(closed || denied(error)) return;
    ready=false;
    stop?.();
    clearTimeout(timer);
    report("Saved locally · retrying cloud connection");
    timer=setTimeout(()=>{timer=null;start().catch(disconnected);},60000);
  }
  function failed(error) {
    if(closed || denied(error)) return;
    report("Saved locally · cloud sync unavailable");
    schedule(30000);
  }
  function remember(name,rows) {
    const base=name.slice(0,name.lastIndexOf("-"));
    const index=Number(name.slice(base.length+1));
    latest.set(base,Math.max(index,latest.get(base)||0));
    for(const [id,row] of Object.entries(rows)) {
      if(!newer(row,remote[id])) continue;
      remote[id]=row;
      pages.set(id,name);
    }
  }
  async function write(name, changes) {
    while(!closed && Object.keys(changes).length) {
      const doc=ref(name);
      const {result,overflow}=await sdk.runTransaction(db,async tx=>{
        const current=unpack(await tx.get(doc));
        const packed=pack(current,changes,180000);
        const json=JSON.stringify(packed.result);
        if(closed) throw Error("Account changed");
        if(json!==JSON.stringify(current)) tx.set(doc,{time:Date.now(),value:json});
        return packed;
      });
      if(closed) return;
      remember(name,result);
      receive(result);
      changes=overflow;
      name=name.replace(/-(\d+)$/,(_,n)=>"-"+(+n+1));
    }
  }
  async function flush() {
    if(!ready || closed) return;
    clearTimeout(timer); timer=null;
    if(busy) { again=true; return; }
    busy=true;
    try {
      const batches=new Map();
      for(const [id,row] of Object.entries(local)) {
        if(!newer(row,remote[id])) continue;
        const base=prefix+group(id,row);
        const name=pages.get(id) || base+"-"+(latest.get(base)||0);
        if(!batches.has(name)) batches.set(name,{});
        batches.get(name)[id]=row;
      }
      if(batches.size) report("Saving…");
      for(const [name,rows] of batches) {
        // Another tab may have synced this page while an earlier batch ran.
        const pending=Object.fromEntries(Object.entries(rows).filter(([id,row])=>newer(row,remote[id])));
        if(Object.keys(pending).length) await write(name,pending);
      }
      if(migrating && !closed) {
        await sdk.setDoc(ref(marker),{time:Date.now(),value:true});
        migrating=false;
      }
      if(!timer) report("Saved to your account");
    } catch(error) { failed(error); }
    finally {
      busy=false;
      if(again) {again=false; flush();}
    }
  }
  async function start() {
    const path=sdk.documentId();
    // The migration marker is already part of the packed query. Only trust
    // its absence after the first complete server-confirmed snapshot.
    let initializing=false;
    async function initialize(hasMarker) {
      if(!hasMarker) {
        const legacy=await sdk.getDocs(sdk.query(collection,sdk.where(path,"<","~")));
        if(closed) return;
        if(legacy.metadata.fromCache) throw Error("Incomplete import");
        const rows={};
        for(const doc of legacy.docs) rows[decodeURIComponent(doc.id)]=doc.data();
        receive(rows);
        migrating=true;
      }
      ready=true;
      flush();
    }
    const query=sdk.query(collection,sdk.where(path,">=",prefix),sdk.where(path,"<",prefix+"~"));
    stop=sdk.onSnapshot(query,{includeMetadataChanges:true},snapshot=>{
      if(closed || snapshot.metadata.fromCache || snapshot.metadata.hasPendingWrites) return;
      try {
        const rows={};
        for(const doc of snapshot.docs) {
          if(doc.id===marker) continue;
          const page=unpack(doc);
          remember(doc.id,page);
          merge(rows,page);
        }
        receive(rows);
        if(!ready && !initializing) {
          initializing=true;
          initialize(snapshot.docs.some(doc=>doc.id===marker)).catch(disconnected);
        }
      } catch(error) { failed(error); }
    },disconnected);
  }
  report("Connecting to Firestore…");
  start().catch(disconnected);
  return {
    flush,
    changed(immediate=false) {
      report(navigator.onLine?"Saved locally · sync pending":"Saved locally · offline");
      if(immediate) flush(); else schedule();
    },
    close(){closed=true;clearTimeout(timer);stop?.();}
  };
}
