export function createActivityService({
  state, M, ar, money
}) {
  function activity(ad) {
    if (! state.activity [ad.id] || typeof state.activity [ad.id] !== 'object') state.activity [ad.id] = {
      comments: [],
      bids: [],
      messages: []
    };
    const a = state.activity [ad.id];
    for (const k of ['comments', 'bids', 'messages']) if (! Array.isArray(a [k])) a [k] = [];
    return a;
  }
  function seedComments(ad) {
    const names = ['محمد الدوسري',
    'عبدالله الشمري',
    'خالد المطيري',
    'سالم القحطاني',
    'تركي العازمي',
    'ناصر الحربي',
    'سعد الحربي',
    'بدر العتيبي'];
    const bodies = ['هل الإعلان ما زال متاحًا؟',
    'الله يبارك لك، هل تقبل المعاينة قبل الشراء؟',
    'هل يوجد توصيل؟',
    'بيض الله وجهك، إعلان واضح ومفصّل.',
    'هل وقت الزيارة متاح بعد العصر؟',
    'ما شاء الله تبارك الله، الله يرزقك.',
    'هل يمكن التنسيق للمعاينة غدًا؟',
    'الله يكتب لك البيعة الطيبة.'];
    return Array.from({
      length: ad.commentCount
    },(_, i) =>({
      name: names [i % 8], body: bodies [i % 8], at: new Date(new Date(ad.updated).getTime() - i * 1200000).toISOString()
    }));
  }
  function comments(ad) {
    return [... activity(ad).comments,
    ... seedComments(ad)].sort((a, b) => new Date(b.at) - new Date(a.at));
  }
  function bids(ad) {
    if (ad.priceType !== 'bid') return [];
    const names = ['فهد العتيبي',
    'عبدالله الشمري',
    'محمد الدوسري',
    'خالد المطيري',
    'سالم القحطاني',
    'تركي العازمي'];
    return [... activity(ad).bids,
    ... Array.from({
      length: ad.bidCount
    },(_, i) =>({
      name: names [i % 6], amount: ad.price - i * 500, at: new Date(new Date(ad.updated).getTime() - i * 900000).toISOString()
    }))].sort((a, b) => new Date(b.at) - new Date(a.at));
  }
  function price(ad) {
    return ad.priceType === 'bid' ? Math.max(ad.price, ... activity(ad).bids.map(b => b.amount)): ad.price;
  }
  const priceLabel = ad => ad.priceType === 'bid' ?`${bids(ad).length ? 'آخر سوم': 'بداية السوم'} ${money(price(ad))}`:`${money(ad.price)}${ad.unit ? ' <small>/ ' + esc(ad.unit) + '</small>': ''}`;
  const negotiation = ad => ad.priceType === 'bid' ?`${ar(bids(ad).length)} مساومة`: ad.negotiable ? 'قابل للتفاوض': 'غير قابل للتفاوض';
  return {
    activity,
    seedComments,
    comments,
    bids,
    price,
    priceLabel,
    negotiation
  };
}
