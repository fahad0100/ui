export function createState(M, read, save) {
  let persisted = read('activity', {
  });
  if (! persisted || typeof persisted !== 'object' || Array.isArray(persisted)) persisted = {
  };
  let auth = read('user', null);
  if (! auth || ! M.normalizePhone(auth.phone) || typeof auth.name !== 'string') auth = null;
  let profiles = read('profiles', {
  });
  if (! profiles || typeof profiles !== 'object' || Array.isArray(profiles)) profiles = {
  };
  let savedByAccount = read('savedByAccount', {
  });
  if (! savedByAccount || typeof savedByAccount !== 'object' || Array.isArray(savedByAccount)) savedByAccount = {
  };
  if (auth && ! savedByAccount [auth.phone]) {
    const legacy = read('saved', []);
    savedByAccount [auth.phone] = Array.isArray(legacy) ? legacy: [];
    save('savedByAccount', savedByAccount);
    save('saved', []);
  }
  let saved = auth && Array.isArray(savedByAccount [auth.phone]) ? savedByAccount [auth.phone]: [];
  let pending = null;
  try {
    pending = JSON.parse(sessionStorage.getItem('badawah.design3.pending'));
  }
  catch {
  }
  if (pending &&(! M.normalizePhone(pending.phone) || ! Number.isFinite(pending.sentAt))) pending = null;
  const state = {
    filters: {
      q: '',
      category: '',
      sub: '',
      region: '',
      priceType: '',
      sort: 'newest',
      savedOnly: false
    },
    saved,
    savedByAccount,
    profiles,
    activity: persisted,
    auth,
    pending,
    returnTo: '#/market',
    route: '',
    toastTimer: null,
    gallery: 0
  };
  return state;
}
