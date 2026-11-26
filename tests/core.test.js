const {test}=require('node:test');
const assert=require('node:assert/strict');
const market=require('../src/domain/model.js');
function memoryStorage(initial={}){const values=new Map(Object.entries(initial));return {getItem:key=>values.get(key)||null,setItem:(key,value)=>values.set(key,value),values};}
test('The extracted storage adapter preserves existing keys, values and failure behavior',async()=>{
 const {createStorage}=await import('../src/core/storage.mjs');
 const old={name:'عضو بداوة',phone:'501234567',avatar:'',email:'example@example.com',customField:'unchanged'};
 const storage=memoryStorage({'badawah.user':JSON.stringify(old)});const notices=[];const api=createStorage(m=>notices.push(m),storage);
 assert.deepEqual(api.read('user',null),old);assert.equal(api.save('savedByAccount',{'501234567':['camel']}),true);assert.deepEqual(JSON.parse(storage.getItem('badawah.savedByAccount')),{'501234567':['camel']});
 const broken=createStorage(m=>notices.push(m),{getItem(){throw Error('read');},setItem(){throw Error('quota');}});
 assert.equal(broken.read('missing','fallback'),'fallback');assert.equal(broken.save('data',old),false);assert.equal(notices.length,1);
});
test('Existing account and draft values survive state initialization',async()=>{
 const {createStorage}=await import('../src/core/storage.mjs');const {createState}=await import('../src/app/state.mjs');
 const user={phone:'501234567',name:'مالك',avatar:'',email:'owner@example.com',customField:42};
 const accounts={'501234567':['camel'],'509999999':['stud-shaheen']};
 const storage=memoryStorage({'badawah.user':JSON.stringify(user),'badawah.savedByAccount':JSON.stringify(accounts),'badawah.activity':JSON.stringify({camel:{comments:[{body:'تعليق سابق',userPhone:user.phone}],bids:[],messages:[]}})});
 const api=createStorage(()=>{},storage);const state=createState(market,api.read,api.save);
 assert.deepEqual(state.auth,user);assert.deepEqual(state.savedByAccount,accounts);assert.deepEqual(state.saved,['camel']);assert.equal(state.activity.camel.comments[0].body,'تعليق سابق');
});
test('Extracted activity calculations retain prior comments and the actual highest bid',async()=>{
 const {createActivityService}=await import('../src/domain/activity.mjs');const ad=market.seed[0];const state={activity:{[ad.id]:{comments:[{name:'عضو',body:'سابق',at:'2026-11-25T09:00:00Z'}],bids:[{amount:25000,at:'2026-11-25T09:00:00Z'}],messages:[]}}};
 const service=createActivityService({state,M:market,ar:String,money:String});assert.equal(service.price(ad),25000);assert.equal(service.comments(ad).length,ad.commentCount+1);assert.equal(service.bids(ad).length,ad.bidCount+1);assert.equal(service.activity(ad),state.activity[ad.id]);
});
