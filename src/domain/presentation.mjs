export const regions=['الرياض','مكة المكرمة','المدينة المنورة','القصيم','الشرقية','عسير','تبوك','حائل','الحدود الشمالية','جازان','نجران','الباحة','الجوف'];
export const publicStudPrice=stud=>stud.showStudPrice===false?null:stud.price;
export function validOptionalBirthDate(value,today){
 if(!value)return true;
 if(!/^\d{4}-\d{2}-\d{2}$/.test(value)||value>today)return false;
 const parsed=new Date(value+'T12:00:00Z');return Number.isFinite(parsed.getTime())&&parsed.toISOString().slice(0,10)===value;
}
function completedBookings(records,studId,now){return records.filter(b=>b.studId===studId&&b.userPhone&&b.status!=='cancelled'&&(b.status==='completed'||Date.parse(b.date+'T23:59:59+03:00')<=now.getTime()));}
export function publicBookers(records,studId,now=new Date()){
 return [...new Map(completedBookings(records,studId,now).filter(b=>b.showBookerName===true).map(b=>[b.userPhone,{name:b.userName,phone:b.userPhone}])).values()];
}
export const completedBookerCount=(records,studId,now=new Date())=>new Set(completedBookings(records,studId,now).map(b=>b.userPhone)).size;
