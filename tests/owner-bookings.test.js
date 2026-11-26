const {test} = require('node:test');
const assert = require('node:assert/strict');
const load = () => import('../src/domain/reservation-status.mjs');
const now = new Date('2026-11-25T10:00:00Z'); // 13:00 Riyadh

test('Reservation status uses period end in Riyadh, not the host timezone', async () => {
  const {reservationStatus: status} = await load();
  assert.equal(status({date:'2026-11-25',slot:'morning',status:'confirmed'},now),'completed');
  assert.equal(status({date:'2026-11-25',slot:'evening',status:'confirmed'},now),'active');
  assert.equal(status({date:'2026-11-25',slot:'afternoon'},now),'active');
  assert.equal(status({date:'2026-11-25',slot:'noon'},now),'completed');
  assert.equal(status({date:'2026-11-25',slot:'evening'},new Date('2026-11-25T17:00:00Z')),'completed');
  assert.equal(status({date:'2026-11-26',slot:'morning',status:'cancelled'},now),'cancelled');
  assert.equal(status({date:'2026-11-26',slot:'morning',status:'completed'},now),'completed');
});

test('Incoming requests require exact stud ownership and retain bookings after pausing a stud', async () => {
  const {ownerReservations} = await load();
  const studs = {own:{ownerPhone:'501111111',available:false},other:{ownerPhone:'502222222',available:true},legacy:{owner:'same name'}};
  const records = [
    {id:'later',studId:'own',date:'2026-11-27',slot:'evening',userPhone:'503333333',status:'confirmed'},
    {id:'earlier',studId:'own',date:'2026-11-26',slot:'morning',userPhone:'503333333',status:'confirmed'},
    {id:'not-owner',studId:'other',date:'2026-11-26',slot:'morning',userPhone:'501111111'},
    {id:'no-phone',studId:'legacy',date:'2026-11-26',slot:'morning'},
    {id:'missing',studId:'missing',date:'2026-11-26',slot:'morning'},
    {id:'past',studId:'own',date:'2026-11-24',slot:'morning',status:'confirmed'},
    {id:'cancelled',studId:'own',date:'2026-11-28',slot:'morning',status:'cancelled'}
  ];
  const baseline=structuredClone(records);
  assert.deepEqual(ownerReservations(records,'501111111',id=>studs[id],'current',now).map(b=>b.id),['earlier','later']);
  assert.deepEqual(ownerReservations(records,'501111111',id=>studs[id],'past',now).map(b=>b.id),['cancelled','past']);
  assert.deepEqual(ownerReservations(records,null,id=>studs[id],'current',now),[]);
  assert.deepEqual(records,baseline);
});

test('Owner booking detail rejects another owner and escapes booker data with masked identity only', async () => {
  const {createOwnerBookingsUI}=await import('../src/features/owner-bookings.mjs');
  const stud={id:'own',name:'شاهين',ownerPhone:'501111111',available:true,image:'assets/camel.jpg'};
  const b={id:'request',studId:'own',date:'2099-11-26',slot:'morning',status:'confirmed',userName:'<script>name</script>',userPhone:'503333333',cardNumber:'1234567890',count:2,female:'مجاهيم',notes:'<img src=x onerror=alert(1)>',accepted:true};
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const ctx={services:{members:{link:(name)=>esc(name)}},state:{auth:{phone:'501111111'},reservations:[b]},models:{studs:{slots:[{id:'morning',label:'الفترة الصباحية'}],maskCard:()=> '••••7890'}},esc,ar:String,icon:()=>'',layout:s=>s,formatDay:s=>s,stud:()=>stud,related:()=>'',UI:{pageHeader:t=>t,avatar:()=>''},notFound:()=> 'DENIED'};
  const page=createOwnerBookingsUI(ctx).details('request');
  assert.ok(page.includes('&lt;script&gt;name&lt;/script&gt;'));
  assert.ok(page.includes('&lt;img src=x onerror=alert(1)&gt;'));
  assert.ok(page.includes('••••7890'));
  assert.ok(!page.includes('1234567890'));
  ctx.state.auth.phone='502222222';
  assert.equal(createOwnerBookingsUI(ctx).details('request'),'DENIED');
});
