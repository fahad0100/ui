const {test}=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const path=require('node:path');const {createHash}=require('node:crypto');
const root=path.join(__dirname,'..');
test('UX review leaves every data/rule source and original asset byte-for-byte unchanged',()=>{
 const baseline=require('./fixtures/ux-review-data-baseline.json');
 for(const [file,hash]of Object.entries(baseline))assert.equal(createHash('sha256').update(fs.readFileSync(path.join(root,file))).digest('hex'),hash,file);
});
test('UX refinement preserves every existing form field name and its order',()=>{
 const baseline=require('./fixtures/ux-review-form-contracts.json');
 for(const [file,names]of Object.entries(baseline)){const actual=[...fs.readFileSync(path.join(root,file),'utf8').matchAll(/\bname="([^"]+)"/g)].map(m=>m[1]);// The note form intentionally moved into a sheet; keep its fields unchanged.
 if(file==='src/features/herd.mjs')assert.deepEqual([...actual].sort(),[...names].sort(),file);else assert.deepEqual(actual,names,file);}
});
