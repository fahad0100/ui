const {test}=require('node:test');
const assert=require('node:assert/strict');
const S=require('../src/domain/studs-model.js');
const now=new Date('2026-11-23T19:30:00Z');
const stud=S.items[0];
const good={date:'2026-11-27',slot:'morning',count:1,female:'مجاهيم',cardNumber:'1234567890',accepted:true};
test('Reservation date uses the Saudi calendar day across the UTC boundary',()=>{
  assert.equal(S.todayKey(new Date('2026-11-23T22:30:00Z')),'2026-11-24');
  assert.equal(S.validateReservation(stud,good,[],now),'');
  for(const day of ['2026-11-23','2026-11-22','2026-02-31','2027-05-01'])assert.notEqual(S.validateReservation(stud,{...good,date:day},[],now),'');
});
test('Unavailable studs cannot receive a reservation even with otherwise valid input',()=>{
  assert.notEqual(S.validateReservation(S.items[1],good,[],now),'');
});
test('Booking requires a valid time, a whole camel count, and accepted conditions',()=>{
  for(const change of [{slot:'midnight'},{slot:'noon'},{female:'أخرى'},{cardNumber:'123'},{count:0},{count:1.5},{count:6},{accepted:false},{notes:'x'.repeat(501)}])assert.notEqual(S.validateReservation(stud,{...good,...change},[],now),'');
});
test('An existing active appointment is rejected; cancelled appointments release the slot',()=>{
  const booking={studId:stud.id,date:good.date,slot:good.slot,status:'pending'};
  assert.notEqual(S.validateReservation(stud,good,[booking],now),'');
  assert.equal(S.validateReservation(stud,good,[{...booking,status:'cancelled'}],now),'');
});
test('Verification and availability filters combine independently and member profiles exist',()=>{
  assert.deepEqual(S.filterStuds({available:true,verified:true}).map(s=>s.id),['stud-shaheen']);
  assert.equal(S.filterStuds({q:'لهّاب',verified:true}).length,0);
  for(const item of S.items)for(const member of item.memberIds)assert(S.members.some(m=>m.id===member&&m.studIds.includes(item.id)));
});
test('Stud city and type filters combine without confusing a city with its region',()=>{
  assert.deepEqual(S.filterStuds({city:'بريدة',type:'أوضح'}).map(s=>s.id),['stud-waddah']);
  assert.equal(S.filterStuds({city:'الرياض',type:'أوضح'}).length,0);
  assert.equal(S.filterStuds({city:'القصيم'}).length,0);
});
test('The availability calendar distinguishes half-booked, fully booked, and free days',()=>{
  assert.deepEqual(S.availability(stud,'2026-11-24',[],now).map(s=>s.booked),[true,false]);
  assert.deepEqual(S.availability(stud,'2026-11-25',[],now).map(s=>s.booked),[true,true]);
  assert.deepEqual(S.availability(stud,'2026-11-26',[],now).map(s=>s.booked),[false,true]);
  assert.deepEqual(S.availability(stud,'2026-11-27',[],now).map(s=>s.booked),[false,false]);
  assert.notEqual(S.validateReservation(stud,{...good,date:'2026-11-24',slot:'morning'},[],now),'');
  assert.equal(S.validateReservation(stud,{...good,date:'2026-11-24',slot:'evening'},[],now),'');
});
test('Cards accept Arabic digits as a format check only and mask all but four digits',()=>{
  assert.equal(S.validCard('١٢٣٤٥٦٧٨٩٠'),true);
  assert.equal(S.validCard('1234'),false);
  assert.equal(S.validCard('1234567abc'),false);
  assert.equal(S.maskCard('١٢٣٤٥٦٧٨٩٠'),'•••• 7890');
});
test('A confirmed booking blocks its period without affecting the other period',()=>{
  const booking={studId:stud.id,date:good.date,slot:'morning',status:'confirmed'};
  assert.deepEqual(S.availability(stud,good.date,[booking],now).map(s=>s.booked),[true,false]);
  assert.notEqual(S.validateReservation(stud,good,[booking],now),'');
  assert.equal(S.validateReservation(stud,{...good,slot:'evening'},[booking],now),'');
});

