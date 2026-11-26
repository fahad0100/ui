/* Sample stud directory and local-only reservation rules. */
(function(root){
  'use strict';
  const members=[
    {id:'member-saad',name:'سعد العتيبي',city:'الرياض',bio:'مهتم بالإبل وسلالاتها، ومن أهل المراح.',since:'2024',studIds:['stud-shaheen']},
    {id:'member-khaled',name:'خالد المطيري',city:'القصيم',bio:'من أهل الحلال، ومهتم بالسلالات الأصيلة.',since:'2023',studIds:['stud-shaheen','stud-waddah']},
    {id:'member-nasser',name:'ناصر الحربي',city:'حائل',bio:'هاوي إبل ومهتم بمعرفة أهل الخبرة.',since:'2025',studIds:['stud-shaheen']},
    {id:'member-turki',name:'تركي الشمري',city:'الرياض',bio:'مهتم بالمجاهيم وتوثيق أنساب الإبل.',since:'2024',studIds:['stud-shaheen','stud-waddah']},
    {id:'member-badr',name:'بدر الدوسري',city:'الدمام',bio:'من محبي الإبل والسلالات المعروفة.',since:'2025',studIds:['stud-shaheen']}
  ];
  const common={stud:true,category:'الفحول',publicPhone:false,contact:'none',priceType:'fixed',negotiable:false,commentCount:0,bidCount:0,tags:[]};
  const items=[
    {...common,id:'stud-shaheen',name:'شاهين',title:'شاهين — فحل مجهم',type:'مجهم',sub:'مجهم',age:'٨ سنوات',image:'assets/camel.jpg',gallery:['assets/camel.jpg'],owner:'سالم العتيبي',region:'الرياض',city:'الرياض — الجنادرية',address:'مراح سالم العتيبي، حي الجنادرية بالقرب من سوق الإبل. يُنسّق وقت الوصول مع المالك قبل الزيارة.',map:true,verified:true,available:true,price:180000,created:'2026-10-14T12:00:00Z',description:'فحل مجهم أصيل، معروف بطيب سلالته وحسن إنتاجه. متاح للحجز والإضراب في المراح بعد التنسيق مع المالك، مع عناية ومتابعة أثناء الزيارة.',achievements:['المركز الأول في عرض مراح محلي — ٢٠٢٥','إنتاج معروف لدى أصحاب المراح المشاركين'],conditions:['سلامة الناقة وخلوّها من الأمراض الظاهرة.','تنسيق موعد الوصول مسبقًا والالتزام بالوقت المحدد.','الالتزام بالموعد الذي يتم تأكيده عند إكمال الحجز.'],notes:'المعاينة متاحة بعد العصر بالتنسيق. نقل الناقة وتجهيزها مسؤولية صاحبها، وتُناقش تفاصيل الإضراب مباشرةً مع المالك.',father:'الذيب — مجهم',mother:'الوضيحة — مجهم',memberIds:['member-saad','member-khaled','member-nasser','member-turki','member-badr']},
    {...common,id:'stud-waddah',name:'وضّاح',title:'وضّاح — فحل أوضح',type:'أوضح',sub:'أوضح',age:'٧ سنوات',image:'assets/stud-white.jpg',gallery:['assets/stud-white.jpg'],owner:'عبدالله الشمري',region:'القصيم',city:'بريدة — شمال المدينة',address:'مراح عبدالله، شمال بريدة. يتم توضيح طريق الوصول بعد التنسيق عبر المحادثة.',map:false,verified:true,available:false,price:145000,created:'2026-10-28T12:00:00Z',description:'فحل أوضح من سلالة معروفة، طيّب الإنتاج. غير متاح للإضراب حاليًا؛ يمكن سؤال المالك عن الموعد المتوقع لفتح الحجوزات.',achievements:['مشاركة في عرض الإبل المحلي — ٢٠٢٥'],conditions:['اختيار موعد متاح من جدول الحجز.','أن تكون الناقة سليمة وبحالة مناسبة.','يتم الاتفاق على التفاصيل مع المالك.'],notes:'الفحل في فترة راحة حاليًا. سيتم تحديث حالته عند فتح الحجوزات.',father:'برّاق — أوضح',mother:'نوف — أوضح',memberIds:['member-khaled','member-turki']},
    {...common,id:'stud-lahhab',name:'لهّاب',title:'لهّاب — فحل أشعل',type:'أشعل',sub:'أشعل',age:'٦ سنوات',image:'assets/stud-white.jpg',gallery:['assets/stud-white.jpg'],owner:'ناصر الحربي',region:'حائل',city:'حائل — طريق المزارع',address:'مراح ناصر الحربي على طريق المزارع. الوصول بعد التنسيق المسبق مع المالك.',map:true,verified:false,available:true,price:95000,created:'2026-11-18T12:00:00Z',description:'فحل أشعل طيّب، متاح للمعاينة والحجز. يمكن الاطلاع على سلالته ومناقشة تفاصيل الحجز مع المالك عبر المحادثة.',achievements:[],conditions:['الاطلاع على بيانات الفحل وشروط المالك قبل تأكيد الحجز.','أن تكون الناقة سليمة ومطعّمة.','الالتزام بوقت الوصول المتفق عليه.'],notes:'لم يكتمل توثيق الفحل بعد. يُفضّل زيارة المراح والاطلاع على التفاصيل قبل الاتفاق.',father:'مشعان — أشعل',mother:'شعلة — أشعل',memberIds:[]}
  ];
  function todayKey(now=new Date()){return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Riyadh',year:'numeric',month:'2-digit',day:'2-digit'}).format(now);}
  const slots=[{id:'morning',label:'الفترة الصباحية',hint:'من ٨ صباحًا إلى ١٢ ظهرًا'},{id:'evening',label:'الفترة المسائية',hint:'من ٤ عصرًا إلى ٨ مساءً'}];
  const femaleTypes=['مجاهيم','وضح'];
  const normalizeCard=value=>String(value||'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[ -]/g,'');
  const validCard=value=>/^\d{8,16}$/.test(normalizeCard(value));
  const maskCard=value=>'•••• '+normalizeCard(value).slice(-4);
  function addDays(key,n){const d=new Date(key+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);}
  function daysUntil(key,now=new Date()){return Math.round((new Date(key+'T00:00:00Z')-new Date(todayKey(now)+'T00:00:00Z'))/86400000);}
  function availability(stud,key,existing=[],now=new Date()){
    const offset=daysUntil(key,now);
    return slots.map(slot=>{
      const record=existing.find(b=>b.studId===stud.id&&b.date===key&&(b.slot==='afternoon'?'evening':b.slot==='noon'?'morning':b.slot)===slot.id&&b.status!=='cancelled');
      // Demonstration occupancy, without exposing other bookers' personal details.
      const demo=offset>0&&offset<=90&&(offset%7===2||(offset%7===1&&slot.id==='morning')||(offset%7===3&&slot.id==='evening'));
      return {...slot,booked:!stud.available||!!record||demo,source:!stud.available?'closed':record?'reservation':demo?'other':null};
    });
  }
  function validateReservation(stud,values,existing=[],now=new Date()){
    if(!stud||!stud.available)return 'هذا الفحل غير متاح للإضراب حاليًا.';
    const selected=String(values.date||'');
    if(!/^\d{4}-\d{2}-\d{2}$/.test(selected))return 'اختر يومًا من جدول المواعيد.';
    const parsed=new Date(selected+'T00:00:00Z');
    if(!Number.isFinite(parsed.getTime())||parsed.toISOString().slice(0,10)!==selected)return 'اختر تاريخًا صحيحًا للحجز.';
    if(daysUntil(selected,now)<1)return 'اختر موعدًا ابتداءً من الغد.';
    if(daysUntil(selected,now)>90)return 'اختر موعدًا خلال التسعين يومًا القادمة.';
    const selectedSlot=availability(stud,selected,existing,now).find(s=>s.id===values.slot);
    if(!selectedSlot)return 'اختر الفترة الصباحية أو المسائية.';
    if(selectedSlot.booked)return 'هذه الفترة محجوزة بالفعل. اختر فترة أو يومًا آخر.';
    const count=Number(values.count);
    if(!Number.isInteger(count)||count<1||count>5)return 'عدد النوق يجب أن يكون من ١ إلى ٥.';
    if(!femaleTypes.includes(values.female))return 'اختر نوع النوق: مجاهيم أو وضح.';
    if(!validCard(values.cardNumber))return 'أدخل رقم بطاقة تجريبيًا من ٨ إلى ١٦ رقمًا.';
    if(!values.accepted)return 'يلزم الموافقة على شروط الحجز والالتزام بها.';
    if(String(values.notes||'').length>500)return 'اجعل الملاحظات أقل من ٥٠٠ حرف.';
    return '';
  }
  function filterStuds(filters){const q=String(filters.q||'').trim();return items.filter(s=>(!q||[s.name,s.owner,s.city,s.type].join(' ').includes(q))&&(!filters.type||s.type===filters.type)&&(!filters.city||s.city.split(' — ')[0]===filters.city)&&(!filters.available||s.available)&&(!filters.verified||s.verified));}
  const api={items,members,slots,femaleTypes,todayKey,addDays,daysUntil,availability,normalizeCard,validCard,maskCard,validateReservation,filterStuds};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.Studs=api;
})(typeof window==='undefined'?globalThis:window);
