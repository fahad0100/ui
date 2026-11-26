import {createUXRefinements} from '../ui/ux-refinements.mjs?v=herd-design2';
import {createMembersUI} from '../features/members.mjs?v=account-overview1';
import {createReportsUI} from '../features/reports.mjs?v=ux-review1';
import {prepareDemo} from './demo.mjs?v=ux-review1';
import {createEnhancements} from '../features/enhancements.mjs?v=ux-review1';
import {createHerdUI} from '../features/herd.mjs?v=herd-simple1';
/* بداوة — interactive local prototype. No SMS, real authentication, or external messages. */
import { models } from '../domain/index.mjs?v=ux-review1';
import { esc, createFormatters } from '../core/format.mjs?v=ux-review1';
import { createStorage } from '../core/storage.mjs?v=ux-review1';
import { i18n } from '../core/i18n.mjs?v=herd-design1';
import { icon } from '../ui/icons.mjs?v=account-actions1';
import { primitives } from '../ui/primitives.mjs?v=account-overview1';
import { createState } from './state.mjs?v=ux-review1';
import { createActivityService } from '../domain/activity.mjs?v=ux-review1';
import { createOverlays } from '../ui/overlays.mjs?v=ux-review2';
import { createListingUI } from '../ui/listing.mjs?v=account-actions1';
import { createMarketViews } from '../features/market.mjs?v=ux-review1';
import { createDetailViews } from '../features/listing-details.mjs?v=location-link1';
import { createAuthViews } from '../features/auth.mjs?v=account-actions1';
import { createBookingUI } from '../features/booking.mjs?v=account-actions1';
import { createSettingsUI } from '../features/settings.mjs?v=account-overview1';
import { createContentUI } from '../features/publishing.mjs?v=location-link1';
import { createRouter } from './router.mjs?v=account-overview1';
import { bindAppEvents } from './events.mjs?v=account-overview2';
const M = models.market;
const app = document.querySelector('#app'), modal = document.querySelector('#modal');
const services = {};
const pagePositions = new Map();
const detailOrigins = new Map();
const notices = [];
let notify = message => notices.push(message);
const {
  read,
  save
} = createStorage(message => notify(message),localStorage,'badawah.design3.');
prepareDemo(models,read,save);
const state = createState(M, read, save);
const formatters = createFormatters();
const {
  ar,
  money,
  date,
  time,
  ago,
  compactAgo
} = formatters;
const logo =() =>`<img class="brand-mark" src="assets/logo.svg" width="1360" height="1236" alt="" aria-hidden="true">`;
const brand =() =>`<a href="#/market" class="brand" aria-label="بداوة — السوق">${logo()}<div>
<span class="brand-word">بداوة</span>
<small>حلالك قريب من كل طيب</small>
</div>
</a>`;
const getAd = id => M.seed.find(ad => ad.id === id) || models.studs.items.find(ad => ad.id === id);
const detailHref = ad => ad.stud ? '#/stud/' + ad.id: '#/ad/' + ad.id;
function detailBack(ad) {
  const origin = detailOrigins.get((ad.stud ? 'stud': 'ad') + '/' + ad.id) ||(ad.stud ? '#/booking': '#/market'),
  route = origin.slice(2).split('/') [0],
  label = {
    market: 'العودة للسوق',
    booking: 'العودة للحجز',
    'my-ads': 'العودة لإعلاناتي',
    'my-studs': 'العودة لفحولي',
    favorites: 'العودة للمفضلة',
    contributions: 'العودة لمساهماتي'
  }
  [route] || 'العودة';
  return `<a href="${esc(origin)}">${icon('arrow')}${label}</a>`;
}
const render =(... args) => services.router.render(... args);
function activeRoute() {
  return location.hash.slice(2).split('/') [0] || 'market';
}
const UI = primitives.create({
  esc, icon
});
function layout(content, title = 'السوق', detail = false) {
  return UI.shell(content, {
    brand: brand(), route: activeRoute(), detail
  });
}
const ctx = {
  state,
  M,
  models,
  primitives,
  UI,
  esc,
  ... formatters,
  icon,
  modal,
  app,
  read,
  save,
  services,
  render,
  detailHref,
  getAd,
  detailBack,
  logo,
  brand,
  activeRoute,
  layout,
  pagePositions,
  detailOrigins,
  i18n
};
Object.assign(ctx, createActivityService(ctx));
Object.assign(ctx, createOverlays(ctx));
const {
  toast,
  dialog
} = ctx;
notify = toast;
function requireAuth(target) {
  if (state.auth) return true;
  state.returnTo = target || location.hash;
  location.hash = '#/login';
  toast('سجّل دخولك لإكمال هذه الخطوة.');
  return false;
}
function notFound(message = 'ما لقينا هذه الصفحة.') {
  return layout(`<div class="empty">${icon('search')}<h1>${esc(message)}</h1>
<a class="primary" href="#/market">العودة للسوق</a>
</div>`, 'الصفحة غير متاحة');
}
Object.assign(ctx, {
  requireAuth, notFound
});
Object.assign(ctx, createListingUI(ctx));
Object.assign(ctx, createMarketViews(ctx));
Object.assign(ctx, createDetailViews(ctx));
Object.assign(ctx, createAuthViews(ctx));
services.booking = createBookingUI({
  ... ctx, detailBack, ownerControls: item => services.content.controls(item), archived: id => services.content.archived(id)
});
services.settings = createSettingsUI({
  ... ctx, studCard: item => services.booking.card(item), deletedNotice: kind => services.content.deletedNotice(kind)
});
services.enhancements = createEnhancements(ctx);
services.content = createContentUI(ctx);
services.herd = createHerdUI(ctx);
services.members=createMembersUI(ctx);
services.reports=createReportsUI(ctx);
services.ux=createUXRefinements(ctx);
services.router = createRouter(ctx);
bindAppEvents(ctx);
window.addEventListener('hashchange', render);
setInterval(ctx.updateTimer, 1000);
if (! location.hash) history.replaceState(null, '', '#/market');
render();
notices.forEach(toast);
