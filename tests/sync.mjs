import {connect,merge,pack} from "../sync.js";
import assert from "node:assert/strict";
const db=new Map(), listeners=new Set();
let scans=0, reads=0, fail=false;
const doc=id=>({id,exists:()=>db.has(id),data:()=>db.get(id)});
const snapshot=packed=>({metadata:{},docs:[...db.keys()].filter(k=>k.startsWith("~")===packed).map(doc)});
const notify=()=>listeners.forEach(cb=>cb(snapshot(true)));
const sdk={
  collection:()=>0, doc:(_,id)=>id, documentId:()=>"id",
  where:(_,op,bound)=>({op,bound}),query:(_,filter)=>filter,
  getDoc:async id=>doc(id),
  getDocs:async filter=>{assert.equal(filter.op,"<");scans++;return snapshot(false);},
  onSnapshot:({op},opts,cb)=>{
    assert.equal(op,">=");
    listeners.add(cb);reads+=snapshot(true).docs.length;
    cb(snapshot(true));return ()=>listeners.delete(cb);
  },
  setDoc:async(id,data)=>{db.set(id,data);notify();},
  runTransaction:async(_,fn)=>{
    if(fail) throw Error("offline");
    return fn({get:async id=>doc(id),set:(id,data)=>{db.set(id,data);notify();}});
  }
};
const pause=()=>new Promise(r=>setTimeout(r,15));
const open=local=>connect(sdk,{},'one',local,rows=>merge(local,rows),()=>{});
for(let n=0;n<1000;n++) db.set("answer%3A"+n,{time:n+1,value:{id:"q"+n,correct:true}});
db.set("star%3Ax",{time:5,value:false});
const a={"star:x":{time:3,value:true}};
fail=true;
let first=open(a);
await pause();
assert(!db.has("~rad3-ready"));
first.close();
fail=false;
first=open(a);
await pause();
assert.equal(a["star:x"].value,false);
assert.equal(db.get("~rad3-ready").value,true);
assert(db.has("answer%3A1"));
const b={};
reads=0;
const second=open(b);
await pause();
assert.equal(scans,2);
assert.equal(reads,3);
assert.deepEqual(b,a);
assert.equal(listeners.size,2);
const bookmark="star:question:rad-101-pre1-anki-0038";
a[bookmark]={time:1001,value:true};
await first.flush();
assert.deepEqual(a[bookmark],b[bookmark]);
assert.equal(scans,2);
a["review:one"]={time:20,value:{due:20}};
b["review:two"]={time:21,value:{due:21}};
await first.flush();
await second.flush();
assert.deepEqual(a,b);
assert(a["review:one"] && a["review:two"]);
b["review:two"]={time:10,value:{due:10}};
const stale=open(b);
await pause();
assert.equal(b["review:two"].time,21);
const rows={a:{time:2,value:true},b:{time:5,value:false}};
const {result,overflow}=pack({},rows,40);
assert.equal(Object.keys(overflow).length,1);
assert.deepEqual({...result,...overflow},rows);
first.close();second.close();stale.close();
assert.equal(listeners.size,0);
console.log("Migration retry, packed reads, device merge and spill checks passed");

// A cache-only snapshot must never start a legacy import or upload.
let send,transactions=0,stopped=false,reason="";
const mock={...sdk,
  getDoc:()=>assert.fail("Marker is already in the query"),
  onSnapshot:(_,options,cb)=>{
    send=cb;
    cb({metadata:{fromCache:true},docs:[]});
    return ()=>{stopped=true};
  },
  runTransaction:async(d,fn)=>{transactions++;return sdk.runTransaction(d,fn)}
};
const local={"card:offline":{time:200,value:1}};
const client=connect(mock,{},'one',local,rows=>merge(local,rows),s=>reason=s);
await pause();
assert.equal(transactions,0);
assert.equal(scans,2);
send(snapshot(true));
await pause();
assert.equal(scans,2);
assert.equal(transactions,1);
for(let i=0;i<100;i++)local["card:"+i]={time:201,value:i};
await client.flush();
assert.equal(transactions,2);
await client.flush();
assert.equal(transactions,2);
mock.runTransaction=async()=>{throw Object.assign(Error(),{code:"permission-denied"})};
local["card:pending"]={time:202,value:true};
await client.flush();
assert(stopped);
assert.match(reason,/denied/);
assert(local["card:pending"].value);
client.close();
console.log("Cache startup, offline replay, batching and denial handling passed");
