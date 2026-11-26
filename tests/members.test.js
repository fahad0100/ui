const {test}=require('node:test');const assert=require('node:assert/strict');
test('Visibility is reversible, owner-only, and preserves history and booking state',async()=>{
 const {toggleVisibility,publiclyVisible}=await import('../src/domain/member-stats.mjs');
 const item={id:'owned',custom:true,ownerPhone:'500000001',available:true,sold:true,gallery:['photo'],created:'2026-01-01',formData:{type:'مجهم'}};
 const hidden=toggleVisibility(item,{phone:'500000001'},'2026-11-25');assert.equal(publiclyVisible(hidden),false);assert.equal(hidden.available,true);assert.equal(hidden.sold,true);assert.deepEqual(hidden.formData,item.formData);assert.equal(item.hidden,undefined);
 assert.equal(publiclyVisible(toggleVisibility(hidden,{phone:'500000001'})),true);
 assert.throws(()=>toggleVisibility(item,{phone:'500000002'}));assert.throws(()=>toggleVisibility({...item,deleted:true},{phone:'500000001'}));
});
test('Member statistics count the exact account and exclude hidden/deleted content',async()=>{
 const {memberStats}=await import('../src/domain/member-stats.mjs');
 const phone='500000001',ads=[{ownerPhone:phone},{ownerPhone:phone,hidden:true},{ownerPhone:phone,deleted:true},{ownerPhone:'other'}],studs=[{ownerPhone:phone,available:true},{ownerPhone:phone,available:false},{ownerPhone:phone,hidden:true,available:true}],activity={a:{bids:[{userPhone:phone},{userPhone:'other'}],comments:[{userPhone:phone},{userPhone:phone},{name:'same name'}]},b:{bids:[{userPhone:phone}]}};
 assert.deepEqual(memberStats(phone,ads,studs,activity),{bids:2,comments:2,ads:1,available:1,unavailable:1});
});
test('Public profile shows the public ID and metadata but never the account phone or email',async()=>{
 const {createMembersUI}=await import('../src/features/members.mjs');
 const phone='500000001',values={};const esc=value=>String(value).replaceAll('<','&lt;').replaceAll('>','&gt;');
 const ctx={state:{auth:null,profiles:{[phone]:{memberId:'BD-PUBLIC',name:'<عضو>',joined:'2026-09-01T09:00:00Z',email:'private@example.com'}},activity:{},reservations:[]},models:{market:{seed:[]},studs:{items:[]}},read:()=>({}),save:(key,value)=>values[key]=value,esc,ar:String,UI:{avatar:()=>'',pageHeader:s=>s},layout:s=>s,icon:()=>'',notFound:()=> 'MISSING'};
 const api=createMembersUI(ctx);assert.match(api.link('<عضو>',phone),/#\/user\/BD-PUBLIC/);const html=api.render('user','BD-PUBLIC');
 assert.ok(html.includes('&lt;عضو&gt;'));assert.ok(html.includes('BD-PUBLIC'));assert.ok(!html.includes(phone));assert.ok(!html.includes('private@example.com'));assert.equal(api.render('user','unknown'),'MISSING');
});
test('Posting terms and the 1 percent pledge are two independent requirements',async()=>{
 const {publishingRules}=await import('../src/domain/publishing-rules.mjs');const rules=publishingRules(require('../src/domain/content-model.js'));
 assert.match(rules.validate({kind:'ad',pledge:true,publishingTerms:false},3),/الشروط/);assert.match(rules.validate({kind:'ad',pledge:false,publishingTerms:true},3),/1%/);assert.equal(rules.validate({kind:'ad',pledge:true,publishingTerms:true},3),'');
});
