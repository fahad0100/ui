export function createEnhancements(ctx){
 const {state,read,save,esc,ar,icon,dialog,toast}=ctx;
 const views=read('views',{}),seen=new Set();
 const bank={name:'مصرف الراجحي — مثال توضيحي',owner:'صاحب التطبيق — اسم افتراضي',iban:'SA00 0000 0000 0000 0000 0000'};
 function visit(item){if(!item||seen.has(item.id))return;seen.add(item.id);views[item.id]=(Number(views[item.id])||0)+1;save('views',views);}
 function counts(item){return `<div class="engagement-counts" aria-label="إحصاءات محلية"><span>الزيارات ${ar(views[item.id]||0)}</span></div>`;}
 function description(item){const text=item.description||'',lines=(item.specs||[]).map(([key,value])=>`${key}: ${value}`).filter(line=>!text.includes(line));return text+(lines.length?'\n\n'+lines.join('\n'):'');}
 function fees(){dialog('دفع رسوم التطبيق',`<p>أتعهد أمام الله بإرسال 1% من قيمة البيع إلى صاحب التطبيق.</p><p class="notice danger-text">بيانات افتراضية للتوضيح فقط — الآيبان غير صالح للتحويل. لا تنفّذ أي تحويل لهذه البيانات.</p><dl class="spec-grid"><div class="spec-row"><dt>اسم البنك</dt><dd>${esc(bank.name)}</dd></div><div class="spec-row"><dt>اسم صاحب الحساب</dt><dd>${esc(bank.owner)}</dd></div></dl><p class="ltr">${bank.iban}</p><p class="small muted">تُحسب الرسوم من قيمة البيع الفعلية، وليس آخر سومة بالضرورة.</p>`,'<button class="outline" data-action="close-modal">إغلاق</button><button class="primary" data-action="copy-fee-iban">نسخ الآيبان التوضيحي</button>');}
 document.addEventListener('keydown',e=>{if(['Enter',' '].includes(e.key)&&e.target.matches('.avatar[role=button]')){e.preventDefault();e.target.click();}});
 document.addEventListener('click',async e=>{
  const image=e.target.closest('.avatar,.profile-photo-trigger')?.querySelector('img');
  if(image){e.preventDefault();dialog('صورة العضو',`<img class="member-photo-large" src="${esc(image.getAttribute('src'))}" alt="صورة العضو بالحجم الكبير">`);return;}
  const action=e.target.closest('[data-action]')?.dataset.action;
  if(action==='copy-fee-iban'){try{await navigator.clipboard.writeText(bank.iban.replaceAll(' ',''));toast('نُسخ الآيبان التوضيحي — غير صالح للتحويل.');}catch{toast('تعذر النسخ، يمكنك تحديد الآيبان ونسخه يدويًا.');}}
 });
 return {visit,counts,fees,description,views:item=>Number(views[item.id])||0};
}
