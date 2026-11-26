import {regions} from './presentation.mjs?v=stud-options2';
export function publishingRules(base) {
 const lines=v=>String(v||'').split('\n').map(s=>s.trim()).filter(Boolean).slice(0,20);
 function validate(d,step,isStud=d.kind==='stud') {
  if(step===0)return base.validate(d,0,isStud);
  if(step===1){
   if(isStud){if(!['مجهم','أوضح','أشعل','أصفر','أحمر','أخرى'].includes(d.type))return 'اختر نوع الفحل.';if(!lines(d.conditions).length)return 'أضف شرطًا واحدًا على الأقل للحجز.';if(!d.availableDates?.length)return 'حدد أيام الحجز المتاحة من التقويم.';}
   else if(!base.sections[d.category]?.includes(d.sub))return 'اختر القسم الرئيسي والفرعي.';
  }
  if(step===2){if(!regions.includes(d.region))return 'اختر المنطقة من القائمة.';if(String(d.address||'').trim().length<5)return 'أكمل الموقع التفصيلي.';const price=base.number(d.price);if(!Number.isFinite(price)||price<(isStud?0:0.01)||price>1000000000)return 'أدخل سعرًا صحيحًا.';if(!isStud&&!['fixed','bid'].includes(d.priceType))return 'اختر نوع البيع.';if(!isStud&&!['none','both','call','whatsapp'].includes(d.contact))return 'اختر وسائل التواصل.';if(d.map&&(!Number.isFinite(d.location?.lat)||!Number.isFinite(d.location?.lng)||Math.abs(d.location.lat)>85||Math.abs(d.location.lng)>180))return 'حدد الموقع على الخريطة أولًا.';}
  if(step===3&&!d.pledge)return isStud?'وافق على التعهد بمصداقية إتاحة الحجز.':'وافق على التعهد بإرسال 1% من قيمة البيع.';
  if(step===3&&!isStud&&!d.publishingTerms)return 'وافق على الشروط والأحكام الخاصة بالإعلان والنشر.';
  return '';
 }
 function build(d,auth,existing=null,now=new Date().toISOString()) {
  for(let step=0;step<4;step++){const error=validate(d,step);if(error)throw Error(error);}
  const isStud=d.kind==='stud';if(!auth?.phone)throw Error('سجّل دخولك أولًا.');if(existing&&(!base.owns(existing,auth)||!!existing.stud!==isStud))throw Error('لا يمكنك تعديل محتوى حساب آخر.');
  const common={...existing,id:existing?.id||(isStud?'custom-stud-':'custom-ad-')+crypto.randomUUID(),custom:true,ownerPhone:auth.phone,phone:auth.phone,owner:auth.name,title:d.title.trim(),description:d.description.trim(),image:d.photos[0],gallery:[...d.photos],region:d.region.trim(),city:String(d.city||'').trim(),address:d.address.trim(),map:!!d.map,location:d.location||null,price:base.number(d.price),created:existing?.created||now,updated:now,commentCount:existing?.commentCount||0,bidCount:existing?.bidCount||0,tags:existing?.tags||[],formData:JSON.parse(JSON.stringify(d)),pledgeAcceptedAt:now,...(!isStud?{publishingTermsAcceptedAt:now}:{})};
  return isStud?{...common,stud:true,name:d.title.trim(),type:d.type,sub:d.type,category:'الفحول',age:existing?.age||'',father:existing?.father||'',mother:existing?.mother||'',verified:existing?.verified===true,available:d.available!==false,showStudPrice:d.showStudPrice!==false,availableDates:[...new Set(d.availableDates)].sort(),priceType:'fixed',negotiable:false,publicPhone:false,contact:'none',achievements:lines(d.achievements),conditions:lines(d.conditions),notes:String(d.notes||'').trim(),memberIds:existing?.memberIds||[]}
   :{...common,sold:existing?.sold===true,showBookerName:d.showBookerName===true,category:d.category,sub:d.sub,priceType:d.priceType,negotiable:d.priceType==='fixed'&&!!d.negotiable,publicPhone:d.contact!=='none',contact:d.contact,specs:existing?.specs||[],unit:existing?.unit||'',videoKey:d.videoKey||''};
 }
 function resumeDraft(saved,kind,version){if(!saved||saved.baseUpdated!==version||saved.draft?.kind!==kind||!Array.isArray(saved.draft.photos))return null;let step=Math.min(3,Math.max(0,Number(saved.step)||0));for(let i=0;i<step;i++)if(validate(saved.draft,i,kind==='stud')){step=i;break;}return {draft:saved.draft,step};}
 return {...base,validate,build,resumeDraft};
}
