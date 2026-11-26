export function memberStats(phone, ads, studs, activity) {
 const content=items=>items.filter(item=>item.ownerPhone===phone&&!item.deleted&&!item.hidden);
 const ownedStuds=content(studs);
 const count=type=>Object.values(activity||{}).reduce((sum,entry)=>sum+(Array.isArray(entry?.[type])?entry[type].filter(item=>item.userPhone===phone).length:0),0);
 return {bids:count('bids'),comments:count('comments'),ads:content(ads).length,available:ownedStuds.filter(s=>s.available).length,unavailable:ownedStuds.filter(s=>!s.available).length};
}
export function toggleVisibility(item, auth, now=new Date().toISOString()) {
 if(!auth?.phone||!item?.custom||item.deleted||item.ownerPhone!==auth.phone)throw Error('لا تملك صلاحية إخفاء هذا المحتوى.');
 return {...item,hidden:!item.hidden,updated:now};
}
export function publiclyVisible(item){return !item.hidden&&!item.deleted;}
