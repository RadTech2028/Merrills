// Revision 1 uses the exact keys shipped before revisioning.
export function catalog(items, reserved=[]) {
  const seen=new Set(reserved);
  return items.map(item=>{
    const {id,revision=1}=item;
    if(typeof id!=="string" || !id.trim() || /~rev:/.test(id) || seen.has(id))
      throw Error("Missing, reserved or duplicate study ID: "+id);
    if(!Number.isSafeInteger(revision) || revision<1)
      throw Error("Invalid study revision: "+id);
    seen.add(id);
    return revision===1 ? item : {...item,id:id+"~rev:"+revision};
  });
}
