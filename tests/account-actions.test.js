const {test}=require('node:test');const assert=require('node:assert/strict');
test('Account actions require confirmation and simulated deletion preserves all records',async()=>{
 const {bindAppEvents}=await import('../src/app/events.mjs');
 const previousDocument=global.document,previousLocation=global.location,listeners={};
 global.document={addEventListener:(name,handler)=>{listeners[name]=handler;}};
 global.location={hash:'#/account-info'};
 const auth={phone:'500000001',name:'عضو تجريبي'},profiles={'500000001':{name:'عضو تجريبي'}},reservations=[{id:'booking-1'}];
 const state={auth,profiles,reservations,saved:['ad-1'],bookingDraft:{studId:'s'}};
 const dialogs=[],writes=[];let writable=true;
 const click=action=>listeners.click({target:{closest:selector=>selector==='[data-action]'?{dataset:{action}}:null}});
 try{
  bindAppEvents({state,getAd:()=>null,dialog:(...args)=>dialogs.push(args),save:(key,value)=>{if(!writable)return false;writes.push([key,value]);return true;},modal:{close:()=>{}},render:()=>{},toast:()=>{}});
  await click('logout');assert.equal(dialogs[0][0],'تسجيل الخروج؟');assert.equal(state.auth,auth);assert.equal(writes.length,0);
  await click('delete-account');assert.equal(dialogs[1][0],'حذف الحساب؟');assert.equal(state.auth,auth);assert.equal(writes.length,0);
  writable=false;await click('confirm-logout');assert.equal(state.auth,auth);
  writable=true;await click('confirm-delete-account');assert.equal(state.auth,null);assert.deepEqual(writes,[['user',null]]);assert.deepEqual(state.profiles,profiles);assert.deepEqual(state.reservations,[{id:'booking-1'}]);assert.deepEqual(state.saved,[]);assert.equal(global.location.hash,'#/market');
 }finally{if(previousDocument===undefined)delete global.document;else global.document=previousDocument;if(previousLocation===undefined)delete global.location;else global.location=previousLocation;}
});
