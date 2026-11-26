export function createOverlays(ctx) {
  const {
    state,
    esc,
    ar,
    icon,
    modal,
    i18n
  } = ctx;
  function toast(message) {
    const t = document.querySelector('#toast');
    t.textContent = message;
    i18n?.apply(t);
    t.classList.add('show');
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => t.classList.remove('show'), 3400);
  }
  function dialog(title, body, footer = '', className = '') {
    modal.className = className;
    modal.innerHTML =`<div class="dialog-head">
<h2 id="modal-title">${title}</h2>
<button class="icon-btn" data-action="close-modal" aria-label="إغلاق">${icon('close')}</button>
</div>
<div class="dialog-body">${body}</div>${footer ?`<div class="dialog-footer">${footer}</div>`: ''}`;
    i18n?.apply(modal);
    if (! modal.open) modal.showModal();
  }
  function showGallery(ad, index = 0) {
    state.gallery = index;
    const src = ad.gallery [index];
    dialog(ad.stud?'صور الفحل':'صور الإعلان',`<img src="${src}" alt="${esc(ad.title)} — الصورة ${index + 1}">
<div class="gallery-toolbar">
<button class="icon-btn" data-action="gallery-prev" data-id="${ad.id}" ${index === 0 ? 'disabled': ''} aria-label="الصورة السابقة">${icon('arrow')}</button>
<span class="small">${ar(index + 1)} / ${ar(ad.gallery.length)}</span>
<button class="icon-btn" data-action="gallery-next" data-id="${ad.id}" ${index === ad.gallery.length - 1 ? 'disabled': ''} aria-label="الصورة التالية">
<span style="display:flex;transform:rotate(180deg)">${icon('arrow')}</span>
</button>
</div>`, '', 'gallery-dialog');
  }
  return {
    toast,
    dialog,
    showGallery
  };
}
