const paths = {
  home: '<path d="m3 10 9-7 9 7v11h-6v-7H9v7H3Z"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',
  filter: '<path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="3" fill="currentColor"/><circle cx="15" cy="17" r="3" fill="currentColor"/>',
  heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/>',
  bookmark: '<path d="M6 3h12v18l-6-4-6 4Z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 22v-2a8 8 0 0 1 16 0v2"/>',
  pin: '<path d="M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  chat: '<path d="M21 11a9 9 0 0 1-9 9H3l2-5a9 9 0 1 1 16-4Z"/>',
  arrow: '<path d="m9 5 7 7-7 7M16 12H3"/>',
  plus: '<path d="M12 4v16M4 12h16"/>',
  shield: '<path d="m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6Z"/><path d="m8 12 3 3 5-6"/>',
  bell: '<path d="M5 17h14l-2-3V9a5 5 0 0 0-10 0v5ZM10 21h4"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 20 20 0 0 1-17.7-17.8A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7l.7 2.9a2 2 0 0 1-.5 2.1L8 10a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5l2.9.7a2 2 0 0 1 1.8 2Z"/>',
  whatsapp: '<path d="M21 11.5a9 9 0 0 1-13.4 7.9L3 21l1.6-4.6A9 9 0 1 1 21 11.5Z"/><path d="M8 7c0 5 3 8 8 9l1-2-3-2-1 1-2-2 1-1-2-3Z"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/><circle cx="12" cy="15" r="1"/>',
  share: '<path d="M12 16V3m-5 5 5-5 5 5M5 12v9h14v-9"/>',
  expand: '<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/>',
  gavel: '<path d="m14 4 6 6M12 6l6 6M8 10l6 6M6 12l6 6M5 21l9-9M3 22h7"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
  settings: '<path d="m12 3 2 3 4-1 1 4 3 3-3 2-1 5-4-1-2 3-2-3-4 1-1-5-3-2 3-3 1-4 4 1Z"/><circle cx="12" cy="12" r="3"/>',
  logout: '<path d="M9 3H3v18h6M10 12h12m-4-4 4 4-4 4"/>',
  check: '<path d="m5 12 4 4L19 6"/>'
};
paths.calendar = '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18m-13 5 2 2 5-5"/>';
paths.flag = '<path d="M5 22V3c5-3 9 3 14 0v11c-5 3-9-3-14 0"/>';
paths.award = '<circle cx="12" cy="8" r="5"/><path d="m8 12-2 9 6-3 6 3-2-9"/>';
paths.globe = '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c-6 6-6 12 0 18 6-6 6-12 0-18Z"/>';
paths.chevron = '<path d="m14 6-6 6 6 6"/>';
paths.help = '<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 0 1 6 0c0 2-3 2-3 4m0 3v1"/>';
paths.info = '<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v1"/>';
paths.file = '<path d="M5 3h9l5 5v13H5Z"/><path d="M14 3v6h5M8 13h8m-8 4h6"/>';
paths.listing = '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 8h10M7 12h10M7 16h5"/>';
paths.camera = '<path d="M3 7h5l2-3h4l2 3h5v14H3Z"/><circle cx="12" cy="13" r="4"/>';
const icon =(name, cls = '') =>`<svg class="icon icon-${name} ${cls}" viewBox="0 0 24 24" aria-hidden="true">${paths [name==='forward'?'arrow':name] || paths.home}</svg>`;
export {
  icon
};
