export const reportReasons=['مخالف','نصاب وإعلان غير حقيقي','ليس له علاقة في الحلال وأهل البادية','أخرى'];
export function createReportsUI(ctx){
 const {state,dialog,esc,read,save,toast}=ctx;
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-action=listing-report]');if(!b)return;
  const item=ctx.getAd(b.dataset.id);if(!item)return;
  dialog(item.stud?'بلاغ عن الفحل':'بلاغ عن الإعلان',`<form id="listing-report-form" data-id="${esc(item.id)}"><div class="field"><label for="listing-report-reason">نوع البلاغ</label><select id="listing-report-reason" name="reason" required><option value="">اختر نوع البلاغ</option>${reportReasons.map(r=>`<option>${esc(r)}</option>`).join('')}</select></div><div class="field"><label for="listing-report-notes">تفاصيل البلاغ</label><textarea id="listing-report-notes" name="notes" maxlength="1000" placeholder="اكتب التفاصيل التي تساعد على مراجعة البلاغ" required></textarea></div><p class="notice">بلاغ تجريبي يحفظ محليًا ولا يرسل لفريق مراجعة فعلي.</p><p class="form-error" role="alert"></p><button class="primary wide" type="submit">إرسال البلاغ</button></form>`);
 });
 document.addEventListener('submit',e=>{if(e.target.id!=='listing-report-form')return;e.preventDefault();const form=e.target,data=new FormData(form),reason=String(data.get('reason')||''),notes=String(data.get('notes')||'').trim();
  if(!reportReasons.includes(reason)||!notes||notes.length>1000){form.querySelector('.form-error').textContent='اختر نوع البلاغ واكتب التفاصيل بحد أقصى ١٠٠٠ حرف.';return;}
  const records=read('listingReports',[]),next=[{id:crypto.randomUUID(),adId:form.dataset.id,reason,notes,userPhone:state.auth?.phone||null,created:new Date().toISOString()},...(Array.isArray(records)?records:[])];
  if(!save('listingReports',next)){form.querySelector('.form-error').textContent='تعذر حفظ البلاغ. حاول مرة أخرى.';return;}ctx.modal.close();toast('تم حفظ البلاغ في النموذج التجريبي.');
 });
 return {};
}
