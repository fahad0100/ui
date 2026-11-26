const {test}=require('node:test');const assert=require('node:assert/strict');
test('The region list contains all thirteen regions and publishing no longer requires a city',async()=>{
 const {regions}=await import('../src/domain/presentation.mjs');const {publishingRules}=await import('../src/domain/publishing-rules.mjs');const rules=publishingRules(require('../src/domain/content-model.js'));
 assert.equal(regions.length,13);assert.equal(new Set(regions).size,13);
 const d={kind:'ad',region:'الرياض',address:'عنوان تفصيلي',price:100,priceType:'fixed',contact:'none'};
 assert.equal(rules.validate(d,2),'');assert.match(rules.validate({...d,region:'غير معروف'},2),/المنطقة/);
});
test('Hidden stud price is never returned for public display and does not change booking availability',async()=>{
 const {publicStudPrice}=await import('../src/domain/presentation.mjs');const {publishingRules}=await import('../src/domain/publishing-rules.mjs');const rules=publishingRules(require('../src/domain/content-model.js'));
 assert.equal(publicStudPrice({price:150000,showStudPrice:false}),null);assert.equal(publicStudPrice({price:150000,showStudPrice:true}),150000);
 const d={kind:'stud',title:'فحل تجريبي',description:'وصف كامل للفحل التجريبي',photos:['photo'],region:'الرياض',address:'عنوان المراح',price:150000,type:'مجهم',conditions:'شرط الحجز',notes:'',availableDates:['2026-12-01'],pledge:true,available:false,showStudPrice:false};
 const s=rules.build(d,{phone:'500000001',name:'مالك'});assert.equal(s.available,false);assert.equal(s.price,150000);assert.equal(s.showStudPrice,false);assert.equal(s.city,'');
});
test('Birth date may be empty but rejects invalid and future dates when provided',async()=>{
 const {validOptionalBirthDate:valid}=await import('../src/domain/presentation.mjs');assert.equal(valid('','2026-11-25'),true);assert.equal(valid('2023-06-15','2026-11-25'),true);assert.equal(valid('2027-01-01','2026-11-25'),false);assert.equal(valid('2026-02-31','2026-11-25'),false);assert.equal(valid('invalid','2026-11-25'),false);
});
test('Public booker names require explicit opt-in and completion; owner records remain untouched',async()=>{
 const {publicBookers,completedBookerCount}=await import('../src/domain/presentation.mjs');const now=new Date('2026-11-25T12:00:00Z');const base={studId:'s',userPhone:'1',userName:'حاجز',date:'2026-11-23',status:'confirmed',showBookerName:true};
 const records=[base,{...base,userPhone:'2',showBookerName:false},{...base,userPhone:'3',showBookerName:undefined},{...base,userPhone:'4',date:'2026-11-26'},{...base,userPhone:'5',status:'cancelled'},{...base,studId:'other'},{...base}];
 const snapshot=structuredClone(records);assert.deepEqual(publicBookers(records,'s',now),[{name:'حاجز',phone:'1'}]);assert.deepEqual(records,snapshot);assert.equal(completedBookerCount(records,'s',now),3);
});

test('Detail location links open Google Maps only when the publisher permits sharing',async()=>{
 const {createListingUI}=await import('../src/ui/listing.mjs');
 const {esc}=await import('../src/core/format.mjs');
 const {locationSection}=createListingUI({esc,icon:()=>''});
 for(const stud of [false,true]){
  const record={stud,region:'الرياض',address:'عنوان تجريبي',location:{lat:24.7136,lng:46.6753},map:true};
  const allowed=locationSection(record);
  assert.match(allowed,/https:\/\/www\.google\.com\/maps\/search\/\?api=1&amp;query=24\.7136%2C46\.6753/);
  assert.match(allowed,/فتح في Google Maps/);
  assert.doesNotMatch(allowed,/<iframe|mini-map/);
  assert.doesNotMatch(locationSection({...record,map:false}),/google\.com|24\.7136|46\.6753/);
 }
 const legacy=locationSection({map:true,address:'مراح & الطريق',region:'الرياض'});
 assert.match(legacy,/www\.google\.com/);
 assert.doesNotMatch(legacy,/<iframe/);
});
