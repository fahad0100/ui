(function(root){
  'use strict';
  const version='1.4.0';
  function preferences(value){return {language:value?.language==='en'?'en':'ar',notifications:value?.notifications===true};}
  function owned(items,phone){return phone?items.filter(x=>x.ownerPhone===phone):[];}
  function contributions(activity,phone){if(!phone)return [];return Object.entries(activity||{}).flatMap(([id,a])=>['comments','bids'].flatMap(type=>(Array.isArray(a?.[type])?a[type]:[]).filter(x=>x.userPhone===phone).map(x=>({...x,adId:id,type})))).sort((a,b)=>new Date(b.at)-new Date(a.at));}
  function contributionAds(ads,activity,phone,type){const ids=[...new Set(contributions(activity,phone).filter(item=>item.type===type).map(item=>item.adId))];return ids.map(id=>ads.find(ad=>ad.id===id)).filter(Boolean);}
  const api={version,preferences,owned,contributions,contributionAds};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.SettingsModel=api;
})(typeof window==='undefined'?globalThis:window);
