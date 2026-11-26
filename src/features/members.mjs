import {memberStats} from '../domain/member-stats.mjs?v=stud-options2';
export function createMembersUI(ctx){
 const {state,read,save,esc,ar,UI,layout}=ctx;
 let registry=read('members',{});if(!registry||typeof registry!=='object'||Array.isArray(registry))registry={};
 function ensure(name,phone){
  if(!phone)return null;
  const profile={...(state.profiles[phone]||{}),...(phone===state.auth?.phone?state.auth:{})};
  if(!registry[phone]){registry[phone]={id:profile.memberId||'BD-'+crypto.randomUUID().slice(0,8).toUpperCase(),name:profile.name||name||'عضو بداوة',joined:profile.joined||null,status:profile.accountStatus||'نشط'};save('members',registry);}
  return {...registry[phone],name:profile.name||registry[phone].name||name,avatar:profile.avatar||''};
 }
 function link(name,phone){const m=ensure(name,phone);return m?`<a class="member-name" data-i18n-ignore href="#/user/${encodeURIComponent(m.id)}">${esc(name||m.name)}</a>`:`<span data-i18n-ignore>${esc(name||'عضو بداوة')}</span>`;}
 function hydrate(){
  for(const [phone,p]of Object.entries(state.profiles))ensure(p.name,phone);
  if(state.auth)ensure(state.auth.name,state.auth.phone);
  for(const item of [...ctx.models.market.seed,...ctx.models.studs.items])ensure(item.owner,item.ownerPhone);
  for(const entry of Object.values(state.activity))for(const type of ['comments','bids','messages'])for(const record of entry[type]||[])ensure(record.name,record.userPhone);
  for(const b of state.reservations)ensure(b.userName,b.userPhone);
 }
 function profileSections(phone,name){
  const m=ensure(name,phone),stats=memberStats(phone,ctx.models.market.seed,ctx.models.studs.items,state.activity);
  const row=(label,value)=>`<div class="spec-row"><dt>${label}</dt><dd>${esc(value)}</dd></div>`;
  const joined=m.joined?new Intl.DateTimeFormat('ar-SA',{calendar:'gregory',dateStyle:'long',timeZone:'Asia/Riyadh'}).format(new Date(m.joined)):'غير مسجل';
  return `<section class="card public-member-profile">${UI.avatar(m.name,m.avatar,'member-display-avatar')}<h2 data-i18n-ignore>${esc(m.name)}</h2><span class="pill">${esc(m.status)}</span><p class="tiny muted">اضغط على الصورة لتكبيرها إذا كانت مضافة.</p><p class="ltr member-id">${esc(m.id)}</p></section><section class="detail-section" style="margin-top:16px"><h2>نشاط العضو</h2><dl class="spec-grid">${row('عدد المساومات',ar(stats.bids))}${row('عدد التعليقات',ar(stats.comments))}${row('عدد الإعلانات',ar(stats.ads))}${row('الفحول المتاحة للإضراب',ar(stats.available))}${row('الفحول غير المتاحة للإضراب',ar(stats.unavailable))}${row('تاريخ الانضمام',joined)}${row('حالة الحساب',m.status)}${row('رقم العضو',m.id)}</dl><p class="tiny muted">إحصاءات هذه النسخة التجريبية. المحتوى المخفي لا يدخل في الإحصاءات العامة.</p></section>`;
 }
 function render(route,id){if(route!=='user')return null;hydrate();
  const phone=Object.keys(registry).find(key=>registry[key].id===id);if(!phone)return ctx.notFound('العضو غير موجود.');
  return layout(`<section class="subpage"><a class="settings-back" href="#/market">${ctx.icon('arrow')}العودة للسوق</a>${UI.pageHeader('معلومات العضو','تعرف على نشاط العضو في بداوة.')}${profileSections(phone,registry[phone].name)}</section>`,'معلومات العضو');
 }
 return {link,render,profileSections};
}
