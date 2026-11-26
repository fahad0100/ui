const {test}=require('node:test');
const assert=require('node:assert/strict');
const base=require('../src/domain/content-model.js'),studs=require('../src/domain/studs-model.js');
const now=new Date('2026-11-25T09:00:00Z');
test('New publishing needs no structured ad specifications or stud age/lineage, but requires pledges',async()=>{
 const {publishingRules}=await import('../src/domain/publishing-rules.mjs'),rules=publishingRules(base);
 const draft={publishingTerms:true,kind:'ad',title:'إعلان جديد',description:'جميع تفاصيل الحلال في الوصف',photos:['assets/camel.jpg'],category:'حلال البدو',sub:'الإبل',details:{},priceType:'fixed',price:100,region:'الرياض',city:'الرياض',address:'مراح تجريبي',contact:'none',pledge:false};
 assert.equal(rules.validate(draft,1),'');assert.match(rules.validate(draft,3),/1%/);
 const auth={name:'مالك',phone:'500000001'};
 const ad=rules.build({...draft,pledge:true},auth);assert.deepEqual(ad.specs,[]);assert.equal(ad.formData.pledge,true);
 const stud=rules.build({...draft,kind:'stud',type:'مجهم',conditions:'شرط أول',notes:'',availableDates:['2026-12-01'],pledge:true},auth);
 assert.equal(stud.age,'');assert.equal(stud.father,'');assert.equal(stud.mother,'');assert.deepEqual(stud.availableDates,['2026-12-01']);
 assert.throws(()=>rules.build({...draft,pledge:true},{phone:'another'},ad),/حساب آخر/);
});
test('Map display needs a selected real coordinate before consent can be used',async()=>{
 const {publishingRules}=await import('../src/domain/publishing-rules.mjs'),rules=publishingRules(base);
 const d={kind:'ad',priceType:'fixed',price:100,region:'الرياض',city:'الرياض',address:'عنوان صحيح',contact:'none',map:true};
 assert.match(rules.validate(d,2),/الخريطة/);
 assert.equal(rules.validate({...d,location:{lat:24.7,lng:46.6}},2),'');
});
test('Day bookings block the full day, respect owner calendar and require a separate pledge',async()=>{
 const {dayBookingRules}=await import('../src/domain/day-booking.mjs'),rules=dayBookingRules(studs);
 const stud={id:'new',available:true,availableDates:['2026-11-26','2026-11-27']};
 const d={date:'2026-11-26',count:2,slot:'day',cardNumber:'12345678',accepted:true,pledge:true};
 assert.equal(rules.validateReservation(stud,d,[],now),'');
 assert.match(rules.validateReservation(stud,{...d,pledge:false},[],now),/التعهد/);
 assert.match(rules.validateReservation(stud,{...d,date:'2026-11-28'},[],now),/غير متاح/);
 const old=[{studId:'new',date:d.date,slot:'morning',status:'confirmed'}];
 assert.match(rules.validateReservation(stud,d,old,now),/محجوز/);
 assert.equal(rules.validateReservation(stud,d,[{...old[0],status:'cancelled'}],now),'');
});
test('Full-day completion uses midnight Riyadh and keeps cancellation precedence',async()=>{
 const {reservationStatus}=await import('../src/domain/reservation-status.mjs');
 const b={date:'2026-11-25',slot:'day',status:'confirmed'};
 assert.equal(reservationStatus(b,new Date('2026-11-25T19:00:00Z')),'active');
 assert.equal(reservationStatus(b,new Date('2026-11-25T21:00:00Z')),'completed');
 assert.equal(reservationStatus({...b,status:'cancelled'},now),'cancelled');
});
test('Fresh presentation bootstrap excludes previous data and initializes only once',async()=>{
 const {prepareDemo}=await import('../src/app/demo.mjs');
 const values=new Map();const read=(key,fallback)=>values.has(key)?values.get(key):fallback,save=(key,value)=>{values.set(key,structuredClone(value));return true;};
 const models={market:{seed:[{id:'old'}]},studs:{...studs,items:[{id:'old'}],members:[{id:'old'}]},content:base};
 prepareDemo(models,read,save);
 assert.equal(models.market.seed.length,0);assert.equal(models.studs.items.length,0);
 const content=values.get('content');assert.equal(content.length,5);assert.ok(content.every(item=>item.id.startsWith('demo-')));
 assert.ok(content.filter(item=>item.stud).every(item=>item.availableDates.length===60&&!item.age&&!item.father&&!item.mother));
 assert.ok(values.get('reservations').every(record=>record.slot==='day'&&!record.female));
 assert.equal(values.get('herd')[0].history.length,1);
 save('user',null);prepareDemo(models,read,save);assert.equal(values.get('user'),null);
});
