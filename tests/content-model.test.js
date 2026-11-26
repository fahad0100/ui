const {test}=require('node:test');const assert=require('node:assert/strict');const M=require('../src/domain/content-model.js');
const auth={phone:'501234567',name:'مالك'};
const base=()=>({kind:'ad',title:'إعلان تجريبي',description:'وصف كافٍ للإعلان التجريبي',photos:['data:image/jpeg;base64,YWJjZA=='],category:'حلال البدو',sub:'الإبل',details:{breed:'مجاهيم',condition:'قعود',count:'١',age:'٢',ageUnit:'سنة',healthy:true},priceType:'fixed',price:'١٠٠٠',region:'الرياض',city:'الرياض',address:'حي الجنادرية',map:false,contact:'none'});
test('Publishing builds complete market records and uses the authenticated owner',()=>{const d=base(),r=M.build(d,auth);assert.equal(r.price,1000);assert.equal(r.ownerPhone,auth.phone);assert.equal(r.publicPhone,false);assert.equal(r.image,r.gallery[0]);assert.ok(r.specs.some(([k,v])=>k==='السن'&&v==='٢ سنة'));assert.throws(()=>M.build(d,null));});
test('Each market section has its own required specifications and rejects bad numbers',()=>{const d=base();d.details.count='-1';assert.ok(M.validate(d,1));d.details.count='١.٥';assert.ok(M.validate(d,1));d.category='سيارات';d.sub='سيارات صغيرة';d.details={brand:'نيسان',carName:'باترول',condition:'غمارة',year:'٢٠٢٦',mileage:'٠'};assert.equal(M.validate(d,1),'');d.details.year='1800';assert.ok(M.validate(d,1));d.category='معدات';d.sub='غرف';d.details={};assert.equal(M.validate(d,1),'');d.category='أعلاف';d.sub='برسيم';assert.ok(M.validate(d,1));});
test('Review validates media, category, price and address before publishing',()=>{for(const update of [{photos:[]},{photos:Array(6).fill('x')},{price:'Infinity'},{address:'x'},{sub:'غير صحيح'}])assert.throws(()=>M.build({...base(),...update},auth));});
test('Editing preserves ownership, creation time and verification; new studs cannot self-verify',()=>{const d={...base(),kind:'stud',type:'مجهم',studAge:'٨',father:'أب',mother:'أم',conditions:'شرط أول\nشرط ثان',achievements:'إنجاز',notes:'ملاحظات',available:true,verified:true};const r=M.build(d,auth,null,'2026-11-24T00:00:00Z');assert.equal(r.verified,false);assert.equal(r.conditions.length,2);assert.equal(r.available,true);assert.equal(r.publicPhone,false);const edited=M.build({...d,title:'اسم جديد'},auth,{...r,verified:true},'2026-11-25T00:00:00Z');assert.equal(edited.created,r.created);assert.equal(edited.id,r.id);assert.equal(edited.verified,true);assert.throws(()=>M.build(d,{phone:'509999999',name:'آخر'},r));});
test('Livestock taxonomy separates all four species and validates their own choices',()=>{
  assert.deepEqual(M.sections['حلال البدو'],['الإبل','الغنم','الماعز','الخيل']);
  const d=base();
  for(const [sub,breed,condition] of [['الإبل','شقح','معشر'],['الغنم','عربيات','رخل'],['الماعز','التهامي','دفيع'],['الخيل','واهو','معها مهرة']]){d.sub=sub;d.details={...d.details,breed,condition};assert.equal(M.validate(d,1),'');assert.equal(M.build(d,auth).sub,sub);}
  d.sub='الماعز';d.details.breed='نجدي';assert.notEqual(M.validate(d,1),'');
});
test('Vehicle bodies vary by size; movable rooms require dimensions and their own equipment',()=>{
  const d={...base(),category:'سيارات',sub:'سيارات صغيرة',details:{brand:'نيسان',condition:'شاص',year:'٢٠٢٦',mileage:''}};assert.equal(M.validate(d,1),'');
  d.sub='سيارات كبيرة';assert.notEqual(M.validate(d,1),'');d.details.condition='تريلة';assert.equal(M.validate(d,1),'');
  d.sub='غرف متنقلة';d.details={width:'٣',length:'٨',height:'٢.٥',roomCount:'٢',condition:'جديد',facilities:['يوجد مطبخ','يوجد دكة']};assert.equal(M.validate(d,1),'');const r=M.build(d,auth);assert.ok(r.specs.some(([k,v])=>k==='التجهيزات'&&v.includes('يوجد مطبخ')));assert.ok(!r.specs.some(([k])=>k==='اسم الماركة'));d.details.width='-1';assert.notEqual(M.validate(d,1),'');
});
test('Legacy stored categories normalize without losing photos, ownership or original specifications',()=>{
  const original={...M.build(base(),auth),category:'الحلال',sub:'الأغنام',formData:{...base(),category:'الحلال',sub:'الأغنام'}};const migrated=M.normalizeRecord(original);assert.equal(migrated.category,'حلال البدو');assert.equal(migrated.sub,'الغنم');assert.deepEqual(migrated.gallery,original.gallery);assert.deepEqual(migrated.specs,original.specs);assert.equal(migrated.ownerPhone,original.ownerPhone);
  assert.equal(M.normalizeRecord({category:'سيارات',sub:'نيسان'}).sub,'سيارات صغيرة');assert.equal(M.normalizeRecord({category:'سيارات',sub:'غير صحيح'}).sub,'غير صحيح');
});
test('Editing a listing updates data while retaining its ID, creation date and engagement counts',()=>{
  const original={...M.build(base(),auth,null,'2026-11-23T10:00:00Z'),commentCount:3,bidCount:5};
  const edited=M.build({...original.formData,title:'عنوان محدث',price:'2500',photos:['data:image/jpeg;base64,bmV3']},auth,original,'2026-11-24T10:00:00Z');
  assert.equal(edited.id,original.id);assert.equal(edited.created,original.created);assert.equal(edited.updated,'2026-11-24T10:00:00Z');assert.equal(edited.commentCount,3);assert.equal(edited.bidCount,5);assert.equal(edited.price,2500);assert.equal(edited.title,'عنوان محدث');assert.notEqual(edited.image,original.image);
  assert.throws(()=>M.build(original.formData,{phone:'509999999',name:'حساب آخر'},original));
  assert.throws(()=>M.build({...original.formData,kind:'stud'},auth,original));
});
test('Only the owner can mark an ad sold, reopen it, or delete and restore it',()=>{
 const original=M.build(base(),auth);const sold=M.changeAd(original,auth,'sold','2026-11-24T12:00:00Z');assert.equal(sold.sold,true);assert.equal(sold.id,original.id);assert.equal(sold.created,original.created);assert.equal(sold.updated,'2026-11-24T12:00:00Z');
 assert.equal(M.build(sold.formData,auth,sold).sold,true);
 assert.equal(M.changeAd(sold,auth,'reopen').sold,false);
 const deleted=M.changeAd(sold,auth,'delete');assert.equal(deleted.deleted,true);const restored=M.changeAd(deleted,auth,'restore');assert.equal(restored.deleted,false);assert.equal(restored.sold,true);
 for(const action of ['sold','reopen','delete','restore'])assert.throws(()=>M.changeAd(original,{phone:'other'},action));
 assert.throws(()=>M.changeAd({...original,stud:true},auth,'sold'));assert.throws(()=>M.changeAd(deleted,auth,'reopen'));assert.throws(()=>M.changeAd(original,auth,'unknown'));
});
test('Switching specifications restores a category’s entered data rather than silently losing it',()=>{
 const start={...base(),price:'1200'};const equipment=M.switchSpecification(start,'معدات','غرف');equipment.details={material:'خشب',count:'3'};equipment.price='800';
 const livestock=M.switchSpecification(equipment,'حلال البدو','الإبل');assert.deepEqual(livestock.details,start.details);assert.equal(livestock.price,'1200');
 const restored=M.switchSpecification(livestock,'معدات','غرف');assert.deepEqual(restored.details,{material:'خشب',count:'3'});assert.equal(restored.price,'800');assert.throws(()=>M.switchSpecification(start,'سيارات','غير صحيح'));
});
test('Draft recovery respects record versions and never skips incomplete earlier steps',()=>{
 const d=base(),saved={draft:d,step:2,baseUpdated:'new'};assert.equal(M.resumeDraft(saved,'ad','new').step,2);assert.equal(M.resumeDraft(saved,'stud','new'),null);assert.equal(M.resumeDraft(saved,'ad','changed'),null);
 assert.equal(M.resumeDraft({...saved,draft:{...d,title:''}},'ad','new').step,0);
 assert.equal(M.resumeDraft({...saved,draft:{...d,details:{}}},'ad','new').step,1);
 assert.equal(M.resumeDraft({...saved,step:100},'ad','new'),null);
});

