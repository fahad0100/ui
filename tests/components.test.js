const {test}=require('node:test');
const assert=require('node:assert/strict');
const UI=require('../src/ui/components.js');
test('The shared bottom navigation contains only market, booking and settings',()=>{
  assert.deepEqual(UI.navigation.map(n=>n.href),['#/market','#/booking','#/settings']);
  assert.equal(UI.activeTab('favorites'),'settings');
  assert.equal(UI.activeTab('my-bookings'),'settings');
  assert.equal(UI.activeTab('booking-requests'),'settings');
  assert.equal(UI.activeTab('booking-request'),'settings');
  assert.equal(UI.activeTab('booking-review'),'booking');
});
test('Profile upload rejects unsupported formats and oversized or empty files',()=>{
  for(const file of [{type:'image/svg+xml',size:100},{type:'text/plain',size:100},{type:'image/jpeg',size:0},{type:'image/png',size:9*1024*1024}])assert.notEqual(UI.photoError(file),'');
  assert.equal(UI.photoError({type:'image/jpeg',size:150000}),'');
  assert.equal(UI.photoError({type:'image/webp',size:30000}),'');
});
test('Avatar rendering accepts only bounded local raster data, never arbitrary URLs or SVG',()=>{
  assert.equal(UI.isAvatar('data:image/jpeg;base64,YWJjZA=='),true);
  for(const value of ['https://example.com/photo.jpg','javascript:alert(1)','data:image/svg+xml;base64,YWJjZA==',null,'data:image/jpeg;base64,'+'A'.repeat(700000)])assert.equal(UI.isAvatar(value),false);
});

