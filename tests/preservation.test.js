const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {createHash}=require('node:crypto');
const root=path.join(__dirname,'..');
const baseline=require('./fixtures/preservation.json');
const inventory=require('./fixtures/copy-inventory.json');
const digest=file=>createHash('sha256').update(fs.readFileSync(file)).digest('hex');
function files(folder){return fs.readdirSync(folder,{withFileTypes:true}).flatMap(entry=>entry.isDirectory()?files(path.join(folder,entry.name)):[path.join(folder,entry.name)]);}
test('Every original domain source is byte-for-byte unchanged',()=>{
 for(const [file,hash]of Object.entries(baseline.domain))assert.equal(digest(path.join(root,'src/domain',file)),hash,file);
});
test('Every original asset, font and logo is byte-for-byte unchanged',()=>{
 for(const [file,hash]of Object.entries(baseline.assets))assert.equal(digest(path.join(root,file)),hash,file);
});
// The old full-copy inventory is archived only: the user explicitly requested
// replacing the previous design/data and removing specifications, lineage and periods.
test('Every translation key and value is preserved exactly',async()=>{
 const original=require('./fixtures/translations.json');const {i18n}=await import('../src/core/i18n.mjs');assert.deepEqual(i18n.dictionary,original);
});
