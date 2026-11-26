export function dayBookingRules(base) {
 function dayState(stud,key,records=[],now=new Date()){
  if(stud?.hidden||!stud?.available)return {booked:true,label:'غير متاح'};
  if(Array.isArray(stud.availableDates)&&!stud.availableDates.includes(key))return {booked:true,label:'غير متاح'};
  if(records.some(b=>b.studId===stud.id&&b.date===key&&b.status!=='cancelled'))return {booked:true,label:'محجوز'};
  // Keep legacy demonstration occupancy; a partial old booking now blocks the entire day.
  if(!Array.isArray(stud.availableDates)&&base.availability(stud,key,[],now).some(s=>s.booked))return {booked:true,label:'محجوز'};
  return {booked:false,label:'متاح'};
 }
 function validateReservation(stud,d,records=[],now=new Date()){
  if(stud?.hidden||!stud?.available)return 'هذا الفحل غير متاح للإضراب حاليًا.';
  const parsed=new Date(d.date+'T00:00:00Z');
  if(!Number.isFinite(parsed.getTime())||parsed.toISOString().slice(0,10)!==d.date)return 'اختر تاريخًا صحيحًا للحجز.';
  if(base.daysUntil(d.date,now)<1||base.daysUntil(d.date,now)>90)return 'اختر موعدًا من الغد وخلال التسعين يومًا القادمة.';
  if(dayState(stud,d.date,records,now).booked)return 'هذا اليوم محجوز أو غير متاح. اختر يومًا آخر.';
  if(!Number.isInteger(Number(d.count))||d.count<1||d.count>5)return 'عدد النوق يجب أن يكون من ١ إلى ٥.';
  if(!/^[0-9]{8,16}$/.test(base.normalizeCard(d.cardNumber)))return 'أدخل رقم بطاقة تجريبي من ٨ إلى ١٦ رقمًا.';
  if(String(d.notes||'').length>500)return 'الملاحظات يجب ألا تتجاوز ٥٠٠ حرف.';
  if(!d.accepted)return 'وافق على شروط الحجز.';
  if(!d.pledge)return 'وافق على التعهد بمصداقية الحجز.';
  return '';
 }
 return {...base,dayState,validateReservation};
}
