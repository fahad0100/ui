import {publishingRules} from '../domain/publishing-rules.mjs?v=stud-options2';
/** A fresh, isolated presentation dataset for the redesigned day-booking prototype. */
export function prepareDemo(models,read,save){
 models.market.seed.splice(0);models.studs.items.splice(0);models.studs.members.splice(0);
 const oldProfiles=read('profiles',{});
 if(!read('memberProfilesReady',false)){save('profiles',{...oldProfiles,'500000001':{name:'مالك تجريبي',memberId:'BD-10001',joined:'2026-09-01T09:00:00Z',...(oldProfiles['500000001']||{})},'500000002':{name:'سالم — عضو تجريبي',memberId:'BD-10002',joined:'2026-10-10T09:00:00Z',...(oldProfiles['500000002']||{})}});save('memberProfilesReady',true);}
 if(read('initialized',false))return;
 const S=models.studs,M=publishingRules(models.content),now=new Date().toISOString(),today=S.todayKey();
 const owner={name:'مالك تجريبي',phone:'500000001',avatar:'',email:''},other={name:'سالم — عضو تجريبي',phone:'500000002',avatar:''};
 const dates=Array.from({length:60},(_,i)=>S.addDays(today,i+1));
 const base={photos:['assets/camel.jpg'],title:'',description:'',category:'حلال البدو',sub:'الإبل',details:{},priceType:'fixed',price:'24000',negotiable:true,region:'الرياض',city:'الرياض',address:'مراح تجريبي قرب سوق الإبل — يُنسق الوصول مسبقًا',map:false,contact:'none',available:true,type:'مجهم',conditions:'سلامة الناقة وخلوها من الأمراض\nالالتزام بتاريخ الحجز المحدد',notes:'يرجى التواصل لتنسيق الوصول.',achievements:'إنتاج معروف لدى أصحاب المراح',availableDates:dates,pledge:true,publishingTerms:true};
 const build=(d,auth,id)=>({...M.build({...base,...d},auth,null,now),id});
 const ads=[build({kind:'ad',title:'قعود مجاهيم طيب — للبيع',description:'قعود مجاهيم عمره سنتان، مطعم وبصحة طيبة وخالٍ من العذاريب. العدد واحد. المعاينة في المراح بعد التنسيق.'},owner,'demo-ad-camel'),build({kind:'ad',title:'برسيم نظيف — جودة ممتازة',description:'برسيم مجفف جيدًا وخالٍ من الشوائب. العدد ١٠٠ كيس، وزن الكيس ٥٠ كجم، السعر ٧٢ ريالًا للكيس. الشحن على المشتري.',category:'أعلاف',sub:'برسيم',price:'72',photos:['assets/feed.jpg'],negotiable:false},other,'demo-ad-feed'),build({kind:'ad',title:'نيسان باترول ٢٠٢٦',description:'نيسان باترول موديل ٢٠٢٦ جديد، الممشى ١٠ كيلومترات. البدي سليم وخالٍ من الحوادث والمحركات شرط الفحص.',category:'سيارات',sub:'سيارات صغيرة',price:'295000',photos:['assets/car.jpg']},other,'demo-ad-car')];
 const studs=[build({kind:'stud',showStudPrice:false,title:'شاهين',description:'فحل مجهم طيب الإنتاج. الحجوزات باليوم الكامل وفق الأيام المتاحة في التقويم.',price:'180000'},owner,'demo-stud-shaheen'),build({kind:'stud',title:'وضّاح',type:'أوضح',description:'فحل أوضح طيب الإنتاج. اختر اليوم المناسب من تقويم الحجز، مع الالتزام بشروط المالك.',photos:['assets/stud-white.jpg'],price:'145000'},other,'demo-stud-waddah')];
 const common={studId:studs[0].id,userPhone:other.phone,userName:other.name,count:2,slot:'day',notes:'سأصل صباح يوم الموعد بعد التنسيق.',accepted:true,pledge:true,cardMask:'••••1234',created:now};
 save('content',[...ads,...studs]);save('user',owner);save('profiles',{[owner.phone]:{...owner,memberId:'BD-10001',joined:'2026-09-01T09:00:00Z'},[other.phone]:{...other,memberId:'BD-10002',joined:'2026-10-10T09:00:00Z'}});
 save('reservations',[{...common,id:'demo-r-active',reference:'DEMO-101',date:dates[1],status:'confirmed'},{...common,id:'demo-r-complete',reference:'DEMO-102',date:S.addDays(today,-3),status:'confirmed'},{...common,id:'demo-r-cancel',reference:'DEMO-103',date:S.addDays(today,-1),status:'cancelled'}]);
 save('savedByAccount',{[owner.phone]:[ads[1].id,studs[1].id],[other.phone]:[ads[0].id,studs[0].id]});
 save('herd',[{id:'demo-camel-wadhiha',ownerPhone:owner.phone,name:'وضيحة',birthDate:'2022-03-15',description:'ناقة وضح، طيبة وبصحة جيدة. ملف توضيحي لإدارة الحلال.',created:now,history:[{id:'demo-note-1',body:'تمت متابعة الصحة والتغذية.',at:now}]}]);
 save('initialized',true);
}
