const {test}=require('node:test');const assert=require('node:assert/strict');
test('Camel interface terminology is consistent and idempotent without changing stored values',async()=>{
 const {camelCopy}=await import('../src/core/camel-copy.mjs');
 const cases=[['هذا الفحل مملوك لك','هذا البعير مملوك لك'],['تفاصيل الفحل','تفاصيل البعير'],['فحول الإبل المملوكة لي','الإبل المملوكة لي'],['الحجوزات الواردة على فحولك','الحجوزات الواردة على بعارينك'],['سوم الفحل','سوم البعير']];
 const record={category:'الفحول',description:'فحل مجهم',id:'stud-1'};
 for(const [before,after]of cases){assert.equal(camelCopy(before),after);assert.equal(camelCopy(camelCopy(before)),after);}
 camelCopy(record.description);assert.deepEqual(record,{category:'الفحول',description:'فحل مجهم',id:'stud-1'});
});
