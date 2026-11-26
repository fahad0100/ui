import {validOptionalBirthDate} from '../domain/presentation.mjs?v=stud-options2';
export function createHerdUI(ctx){
 const {state,read,save,esc,UI,layout,icon,toast,dialog}=ctx;
 let animals=read('herd',[]);if(!Array.isArray(animals))animals=[];
 const owned=()=>animals.filter(a=>a.ownerPhone===state.auth?.phone);
 const ownedStuds=()=>ctx.models.settings.owned(ctx.models.studs.items,state.auth?.phone);
 const dateTime=value=>new Intl.DateTimeFormat('ar-SA',{calendar:'gregory',dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Riyadh'}).format(new Date(value));
 const today=()=>ctx.models.studs.todayKey();
 const persist=next=>{if(!save('herd',next))return false;animals=next;return true;};
 const back=()=>`<a class="settings-back" href="#/herd">${icon('arrow')}العودة لإدارة الحلال</a>`;
 function sectionLink(title,description,glyph,href,count){return `<a class="herd-section-card card" href="${href}"><span class="herd-section-icon">${icon(glyph)}</span><div><h2>${title}</h2><p>${description}</p><span class="herd-dashboard-open">فتح القسم</span></div><span class="herd-section-arrow">${icon('chevron')}</span></a>`;}
 function render(route,id){
  if(route!=='herd'&&route!=='camel')return null;
  if(!state.auth)return ctx.notFound('سجّل دخولك لإدارة حلالك.');
  if(route==='herd'){
   const studs=ownedStuds(),notes=owned();
   if(!['notes','studs'].includes(id))return layout(`<section class="subpage"><a class="settings-back" href="#/settings">${icon('arrow')}العودة للإعدادات</a>${UI.pageHeader('إدارة الحلال','نظرة واضحة على حلالك، ومتابعته من مكان واحد.')}<section class="herd-overview" aria-label="ملخص حلالك"><div class="section-head"><h2>نظرة على حلالك</h2><span class="pill">حلالي</span></div><div class="herd-overview-grid"><a href="#/herd/notes"><span>سجلات النوق</span><strong>${ctx.ar(notes.length)}</strong></a><a href="#/herd/studs"><span>البعارين المملوكة</span><strong>${ctx.ar(studs.length)}</strong></a></div></section><div class="section-head herd-workspace-head"><h2>أقسام إدارة الحلال</h2></div><div class="herd-sections herd-dashboard-sections">${sectionLink('الملاحظات','ملفات النوق وسجل ملاحظات مؤرخ لكل ناقة.','chat','#/herd/notes',notes.length)}${sectionLink('البعارين المملوكة لي','بيانات بعارينك وصورها وإدارة إتاحة الحجز.','award','#/herd/studs',studs.length)}</div></section>`,'إدارة الحلال');
   const isStud=id==='studs';
   const list=isStud?studs:notes;
   return layout(`<section class="subpage">${back()}${UI.pageHeader(isStud?'البعارين المملوكة لي':'الملاحظات',isStud?'إدارة بيانات بعارينك وحالة الحجز.':'اختر ناقة لعرض سجلها وإضافة ملاحظة.',isStud?`<a class="primary compact-button" href="#/new-stud">${icon('plus')}إضافة بعير</a>`:UI.button('إضافة ناقة',{action:'herd-add'}))}${isStud?ctx.services.content.deletedNotice('stud'):''}${list.length?`<div class="${isStud?'ad-list':'stack'}">${list.map(a=>isStud?ctx.services.booking.card(a):`<a class="card herd-animal-card" href="#/camel/${a.id}"><div><h2 data-i18n-ignore>${esc(a.name)}</h2><p class="small muted">تاريخ الولادة: ${esc(a.birthDate||'لم يحدد')}</p><span class="pill">${ctx.ar(a.history.length)} ملاحظة</span></div>${icon('chevron')}</a>`).join('')}</div>`:UI.empty(isStud?'لا توجد بعارين مسجلة بعد':'ابدأ سجل أول ناقة',isStud?'أضف بعيرًا لعرض بياناته وإدارة الحجز عليه.':'أضف اسم الناقة ووصفها، ثم تابع ملاحظاتها مع الوقت.')}</section>`,isStud?'البعارين المملوكة لي':'الملاحظات');
  }
  const a=owned().find(a=>a.id===id);if(!a)return ctx.notFound('الناقة غير موجودة أو لا تملك صلاحية عرضها.');
  return layout(`<section class="subpage"><a class="settings-back" href="#/herd/notes">${icon('arrow')}العودة للملاحظات</a>${UI.pageHeader(a.name,'ملف الناقة وسجل ملاحظاتها')}<details class="card herd-animal-info"><summary>بيانات الناقة <span class="small muted">تاريخ الولادة: ${esc(a.birthDate||'لم يحدد')}</span></summary><p class="detail-description" data-i18n-ignore>${esc(a.description)}</p></details><div class="herd-history-head"><div><h2>سجل الملاحظات</h2><p class="small muted">الأحدث أولًا · ${ctx.ar(a.history.length)} ملاحظة</p></div><button class="primary compact-button" data-action="herd-note-add" data-id="${a.id}">${icon('plus')}إضافة ملاحظة</button></div>${a.history.length?`<ol class="herd-history">${[...a.history].sort((a,b)=>b.at.localeCompare(a.at)).map(n=>`<li class="card"><time class="small muted" datetime="${esc(n.at)}">${dateTime(n.at)}</time><p class="detail-description" data-i18n-ignore>${esc(n.body)}</p></li>`).join('')}</ol>`:UI.empty('لا توجد ملاحظات بعد','اضغط إضافة ملاحظة لبدء سجل الناقة.')}</section>`,'ملف الناقة');
 }
 document.addEventListener('click',e=>{
  if(!state.auth)return;
  if(e.target.closest('[data-action=herd-add]'))dialog('إضافة ناقة',`<form id="herd-add-form"><div class="field"><label for="herd-name">اسم الناقة</label><input id="herd-name" name="name" required maxlength="100"></div><div class="field"><label for="herd-birth">تاريخ الولادة (اختياري)</label><input id="herd-birth" name="birthDate" type="date" max="${today()}"></div><div class="field"><label for="herd-description">وصف الناقة</label><textarea id="herd-description" name="description" maxlength="3000" required></textarea></div><p class="form-error" role="alert"></p><button class="primary wide">حفظ الناقة</button></form>`);
  const button=e.target.closest('[data-action=herd-note-add]');
  const animal=button&&owned().find(a=>a.id===button.dataset.id);
  if(animal)dialog('إضافة ملاحظة',`<p class="small muted" data-i18n-ignore>${esc(animal.name)}</p><form id="herd-note-form" data-id="${animal.id}"><div class="field"><label for="herd-note">الملاحظة</label><textarea id="herd-note" name="note" maxlength="2000" rows="5" autofocus placeholder="اكتب ما تريد متابعته عن الناقة…" required></textarea></div><p class="tiny muted">تحفظ بتاريخ اليوم والوقت بتوقيت الرياض، ضمن سجل الناقة.</p><p class="form-error" role="alert"></p><div class="herd-note-actions"><button type="button" class="outline" data-action="close-modal">إلغاء</button><button class="primary" type="submit">حفظ الملاحظة</button></div></form>`,'','herd-note-sheet');
 });
 document.addEventListener('submit',e=>{
  const form=e.target;if(!['herd-add-form','herd-note-form'].includes(form.id))return;e.preventDefault();if(!state.auth)return;
  const data=new FormData(form),error=form.querySelector('.form-error'),now=new Date().toISOString();
  if(form.id==='herd-add-form'){
   const name=String(data.get('name')||'').trim(),birthDate=String(data.get('birthDate')||''),description=String(data.get('description')||'').trim();
   if(!name||name.length>100||!description||description.length>3000||!validOptionalBirthDate(birthDate,today())){error.textContent='أكمل الاسم والوصف. إذا أدخلت تاريخ ولادة فيجب أن يكون صحيحًا وغير مستقبلي.';return;}
   const a={id:crypto.randomUUID(),ownerPhone:state.auth.phone,name,birthDate,description,created:now,history:[]};if(persist([a,...animals])){ctx.modal.close();location.hash='#/camel/'+a.id;toast('تمت إضافة الناقة.');}else error.textContent='تعذر حفظ الناقة. حاول مرة أخرى.';
  }else{
   const a=owned().find(a=>a.id===form.dataset.id),body=String(data.get('note')||'').trim();if(!a)return;if(!body||body.length>2000){error.textContent='اكتب ملاحظة من ١ إلى ٢٠٠٠ حرف.';return;}
   const updated={...a,history:[...a.history,{id:crypto.randomUUID(),body,at:now}]};if(persist(animals.map(item=>item.id===a.id?updated:item))){ctx.modal.close();ctx.render();toast('حفظت الملاحظة بتاريخها ووقتها.');}else error.textContent='تعذر حفظ الملاحظة. حاول مرة أخرى.';
  }
 });
 return {render};
}
