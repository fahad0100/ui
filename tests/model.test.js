const {test}=require('node:test');
const assert=require('node:assert/strict');
const M=require('../src/domain/model.js');

test('Saudi phone normalization accepts local, international and Arabic numerals',()=>{
  for(const input of ['0501234567','+966 50 123 4567','٠٥٠١٢٣٤٥٦٧','۵۰۱۲۳۴۵۶۷','00966501234567'])assert.equal(M.normalizePhone(input),'501234567');
  for(const input of ['123','0612345678','5012345678','+971501234567','hello'])assert.equal(M.normalizePhone(input),null);
});
test('Resend is locked for the entire sixty seconds and recovers after a delayed timer tick',()=>{
  assert.equal(M.remainingSeconds(61000,1000),60);
  assert.equal(M.remainingSeconds(61000,60999),1);
  assert.equal(M.remainingSeconds(61000,61000),0);
  assert.equal(M.remainingSeconds(61000,90000),0);
});
test('Hidden phone never exposes call or WhatsApp, even if contact preferences say both',()=>{
  const car=M.seed.find(a=>a.id==='car');
  assert.equal(M.canContact({...car,contact:'both'},'call'),false);
  assert.equal(M.canContact({...car,contact:'both'},'whatsapp'),false);
  const equipment=M.seed.find(a=>a.id==='equipment');
  assert.equal(M.canContact(equipment,'call'),true);
  assert.equal(M.canContact(equipment,'whatsapp'),false);
});
test('Search, section, region, price and favorite filters combine rather than overriding each other',()=>{
  const options={q:'مجاهيم',category:'حلال البدو',region:'الرياض',priceType:'bid',savedOnly:true,saved:['camel']};
  assert.deepEqual(M.filterAds(M.seed,options).map(a=>a.id),['camel']);
  assert.equal(M.filterAds(M.seed,{...options,region:'حائل'}).length,0);
  assert.equal(M.filterAds(M.seed,{...options,saved:[]}).length,0);
  assert.deepEqual(M.filterAds(M.seed,{q:'٢٠٢٦'}).map(a=>a.id),['car']);
  assert.equal(M.filterAds(M.seed,{sort:'price-asc'})[0].id,'feed');
});
test('A bid must be a finite, positive value strictly above the current highest bid',()=>{
  assert.equal(M.parseBid('١٩٬٠٠٠',18500),19000);
  assert.equal(M.parseBid('19,500',19000),19500);
  for(const value of ['18500','-1','Infinity','not a bid','', '1000000001'])assert.equal(M.parseBid(value,18500),null);
});
test('All requested types and their detailed specifications are present',()=>{
  assert.deepEqual(M.seed.slice(0,4).map(a=>a.category),['حلال البدو','معدات','سيارات','أعلاف']);
  assert(M.seed.find(a=>a.id==='equipment').specs.some(([k])=>k==='وحدة القياس'));
  assert(M.seed.find(a=>a.id==='feed').specs.some(([k,v])=>k==='وزن المفرد'&&v.includes('٥٠')));
  assert(M.seed.find(a=>a.id==='car').specs.some(([k])=>k==='حالة السيارة'));
});

