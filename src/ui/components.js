/* Shared mobile UI primitives. All screens use one shell, navigation and avatar. */(function(root) {
  'use strict';
  const navigation = [{
    id: 'market', label: 'السوق', icon: 'home', href: '#/market'
  }, {
    id: 'booking', label: 'الحجز', icon: 'calendar', href: '#/booking'
  }, {
    id: 'settings', label: 'الإعدادات', icon: 'settings', href: '#/settings'
  }];
  function activeTab(route) {
    if (['booking', 'stud', 'reserve', 'reservation', 'member', 'booking-review'].includes(route)) return 'booking';
    if (['new-stud', 'edit-stud', 'settings', 'account', 'account-info', 'account-edit', 'my-studs', 'my-ads', 'my-bookings', 'herd', 'camel', 'booking-requests', 'booking-request', 'contributions', 'help', 'about', 'terms', 'privacy', 'favorites'].includes(route)) return 'settings';
    return 'market';
  }
  function isAvatar(src) {
    return typeof src === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(src) && src.length < 700000;
  }
  function photoError(file) {
    if (! file || ! ['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) return 'اختر صورة بصيغة JPG أو PNG أو WebP.';
    if (! Number.isFinite(file.size) || file.size <= 0 || file.size > 8 * 1024 * 1024) return 'اختر صورة بحجم لا يتجاوز ٨ ميجابايت.';
    return '';
  }
  function create({
    esc, icon
  }) {
    function avatar(name, src = '', className = '') {
      return `<span class="avatar ${className}" ${isAvatar(src) ? (className.includes('profile-avatar') ? '' : 'role="button" tabindex="0" aria-label="تكبير صورة العضو"'): 'aria-hidden="true"'}>${isAvatar(src) ?`<img src="${esc(src)}" alt="صورة الحساب" decoding="async">`: esc(String(name || 'ب') [0])}</span>`;
    }
    function bottomNav(route) {
      const active = activeTab(route);
      return `<nav class="mobile-nav" aria-label="التنقل السفلي">${navigation.map(n =>`<a class="${n.id === active ? 'active': ''}" href="${n.href}" ${n.id === active ? 'aria-current="page"': ''}>${icon(n.icon)}<span>${n.label}</span>
</a>`).join('')}</nav>`;
    }
    function pageHeader(title, description = '', trailing = '') {
      return `<div class="page-head">
<div>
<h1>${esc(title)}</h1>${description ?`<p>${esc(description)}</p>`: ''}</div>${trailing}</div>`;
    }
    function hint(text, className = '') {
      return `<aside class="ux-hint ${esc(className)}" role="note">${icon('info')}<span>${esc(text)}</span></aside>`;
    }
    function section(title, content, {className='detail-section'} = {}) {
      return `<section class="${esc(className)}"><h2 class="section-title">${esc(title)}</h2>${content}</section>`;
    }
    function button(label, {
      action = '', href = '', glyph = '', kind = 'primary', attributes = ''
    }
    = {
    }) {
      const body =`${glyph ? icon(glyph): ''}<span>${esc(label)}</span>`;
      return href ?`<a class="${kind}" href="${esc(href)}" ${attributes}>${body}</a>`:`<button type="button" class="${kind}" ${action ?`data-action="${esc(action)}"`: ''} ${attributes}>${body}</button>`;
    }
    function empty(title, description = '', action = '') {
      return `<div class="empty">
<h2>${esc(title)}</h2>${description ?`<p class="small muted">${esc(description)}</p>`: ''}${action}</div>`;
    }
    function tabs(label, items, selected, route) {
      return `<div class="content-tabs" role="tablist" aria-label="${esc(label)}">${items.map(([id, title]) =>`<a role="tab" id="${route}-tab-${id}" aria-controls="${route}-panel" aria-selected="${id === selected}" tabindex="${id === selected ? '0': '-1'}" href="#/${route}/${id}">${esc(title)}</a>`).join('')}</div>`;
    }
    function search({
      id, label, placeholder, value = ''
    }) {
      return `<div class="searchbox">${icon('search')}<input id="${esc(id)}" type="search" aria-label="${esc(label)}" placeholder="${esc(placeholder)}" value="${esc(value)}" autocomplete="off">
<button type="button" class="search-clear icon-btn" data-action="clear-search" data-target="${esc(id)}" aria-label="مسح البحث" ${value ? '': 'hidden'}>${icon('close')}</button>
</div>`;
    }
    function managementTile(title, caption, glyph, href, count) {
      return `<a class="management-tile" href="${esc(href)}">
<span class="management-tile-top">${icon(glyph)}<b>${esc(count)}</b>
</span>
<strong>${esc(title)}</strong>
<small>${esc(caption)}</small>
<span class="management-tile-arrow">${icon('chevron')}</span>
</a>`;
    }
    function shell(content, {
      brand, route, detail = false
    }) {
      const focused = ['new-ad', 'edit-ad', 'new-stud', 'edit-stud', 'reserve', 'booking-review'].includes(route);
      return `<div class="shell ${detail ? 'detail-page': ''} ${focused ? 'focused-flow': ''}" data-route="${esc(route)}">
<div class="workspace">
<header class="topbar">
<div class="mobile-brand">${brand}</div>
<div class="topbar-actions">
<span class="demo-chip">نسخة تجريبية</span>
<button class="icon-btn" data-action="notifications" aria-label="التنبيهات">${icon('bell')}</button>
</div>
</header>
<main id="main" class="page fade-in" tabindex="-1">${content}</main>
</div>
</div>${detail || focused ? '': bottomNav(route)}`;
    }
    return {
      avatar, bottomNav, pageHeader, hint, section, button, empty, tabs, search, managementTile, shell
    };
  }
  const api = {
    navigation, activeTab, isAvatar, photoError, create
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.MobileComponents = api;
})(typeof window === 'undefined' ? globalThis: window);
