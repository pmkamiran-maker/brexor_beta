const assert=require('node:assert/strict'),fs=require('node:fs');
const data=require('./lib/catalog.json'),pages=require('./public/assets/js/pages.js');
for(const k of ['users','sessions','oauthStates','leads','audit'])assert.equal(data[k].length,0,k);
for(const url of [...data.products.map(p=>p.image),...data.documents.map(d=>d.fileUrl)]){
  assert(fs.statSync('public'+decodeURIComponent(url)).size>0,url);
}
for(const p of data.products)for(const lang of pages.languages){
  const view=pages.page(data,'/product/'+p.slug,lang,'https://milatransit.com');
  assert.equal(view.status,200);assert(view.meta.includes('rel="canonical"'));
}
assert.equal(typeof require('./api/site'),'function');
console.log('BREXOR build OK:',data.products.length,'products,',data.documents.length,'documents');
