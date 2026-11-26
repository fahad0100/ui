const {test}=require('node:test');
const assert=require('node:assert/strict');
const M=require('../src/domain/settings-model.js');
test('Preferences accept only supported languages and an actual notification boolean',()=>{
  assert.deepEqual(M.preferences(null),{language:'ar',notifications:false});
  assert.deepEqual(M.preferences({language:'en',notifications:true}),{language:'en',notifications:true});
  assert.deepEqual(M.preferences({language:'other',notifications:'false'}),{language:'ar',notifications:false});
});
test('My content never infers ownership from a shared display name',()=>{
  const records=[{id:1,name:'Same name',ownerPhone:'501234567'},{id:2,name:'Same name',ownerPhone:'509999999'},{id:3,name:'Same name'}];
  assert.deepEqual(M.owned(records,'501234567').map(x=>x.id),[1]);
  assert.deepEqual(M.owned(records,null),[]);
});
test('Contributions show only this account and include comments and bids in time order',()=>{
  const data={camel:{comments:[{body:'mine',userPhone:'501234567',at:'2026-11-23T12:00:00Z'},{body:'other',userPhone:'509999999',at:'2026-11-23T14:00:00Z'}],bids:[{amount:20000,userPhone:'501234567',at:'2026-11-23T13:00:00Z'}]},car:{comments:[{body:'unknown legacy owner',at:'2026-11-23T15:00:00Z'}]}};
  assert.deepEqual(M.contributions(data,'501234567').map(x=>x.type),['bids','comments']);
  assert.equal(M.contributions(data,null).length,0);
});
test('Contribution tabs deduplicate ads, separate activity types, and exclude other accounts',()=>{
  const ads=[{id:'a'},{id:'b'},{id:'c'}];
  const activity={a:{comments:[{userPhone:'mine',at:'2026-11-23T12:00:00Z'},{userPhone:'mine',at:'2026-11-23T11:00:00Z'}],bids:[{userPhone:'other'}]},b:{bids:[{userPhone:'mine',at:'2026-11-23T13:00:00Z'}]},c:{comments:[{userPhone:'other'}]}};
  assert.deepEqual(M.contributionAds(ads,activity,'mine','comments'),[ads[0]]);
  assert.deepEqual(M.contributionAds(ads,activity,'mine','bids'),[ads[1]]);
  assert.deepEqual(M.contributionAds(ads,activity,null,'comments'),[]);
});

