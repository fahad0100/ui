export function createStorage(onError, storage = localStorage, prefix = 'badawah.') {
  function read(key, fallback) {
    try {
      return JSON.parse(storage.getItem(prefix + key)) ?? fallback;
    }
    catch {
      return fallback;
    }
  }
  function save(key, value) {
    try {
      storage.setItem(prefix + key, JSON.stringify(value));
      return true;
    }
    catch {
      onError('تعذّر الحفظ في هذا المتصفح. ستستمر التجربة حتى إغلاق الصفحة.');
      return false;
    }
  }
  return {
    read,
    save
  };
}
