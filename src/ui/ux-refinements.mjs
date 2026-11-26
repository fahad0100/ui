/** Presentation-only guidance. This module never reads or writes application storage. */
export function createUXRefinements({UI,i18n}){
 const guides={
  booking:'سوم الفحل قيمة معروضة للفحل، وليس رسوم حجز أو إضراب. راجع التفاصيل وشروط المالك قبل اختيار اليوم.',
  'my-bookings':'هذه المواعيد التي حجزتها أنت. أما الحجوزات الواردة على فحولك فتجدها في «طلبات الحجز» داخل الإعدادات.'
 };
 let errorObserver;
 function apply(root,route){
  errorObserver?.disconnect();
  if(!root)return;
  root.querySelectorAll('.notice').forEach(el=>el.setAttribute('role','note'));
  if(guides[route]&&!root.querySelector('.ux-route-hint')){
   const anchor=route==='booking'?root.querySelector('.stud-toolbar'):root.querySelector('.page-head');
   anchor?.insertAdjacentHTML('afterend',UI.hint(guides[route],'ux-route-hint'));
  }
  const review=root.querySelector('.publish-progress [aria-current="step"] [data-step="3"]');
  if(review&&!root.querySelector('.ux-review-hint'))root.querySelector('.review-edit-links')?.insertAdjacentHTML('afterend',UI.hint('راجع الوصف والمنطقة والسعر وخيارات الظهور قبل الحفظ. تستطيع الرجوع إلى أي خطوة سابقة من الروابط أعلاه.','ux-review-hint'));
  if(['reserve','booking-review'].includes(route)){
   const button=root.querySelector('#reservation-form > button[type="submit"], [data-action="confirm-reservation"]');
   if(button&&!button.closest('.publish-actions')){const bar=document.createElement('div');bar.className='publish-actions ux-actionbar';button.before(bar);bar.append(button);}
  }
  errorObserver=new MutationObserver(records=>{
   const errors=[...new Set(records.map(record=>(record.target.nodeType===3?record.target.parentElement:record.target)?.closest?.('.form-error')).filter(Boolean))];
   const error=errors.find(el=>el.isConnected&&el.textContent.trim());
   if(error)i18n?.apply(error);
   if(error&&document.activeElement!==error){error.tabIndex=-1;error.focus({preventScroll:true});error.scrollIntoView({block:'center',behavior:'auto'});}
  });
  errorObserver.observe(root,{childList:true,characterData:true,subtree:true});
  i18n?.apply(root);
 }
 return {apply};
}
