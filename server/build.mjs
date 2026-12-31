import fs from 'node:fs';
import vm from 'node:vm';
const source = path=>fs.readFileSync(path,'utf8');
const goods = vm.runInNewContext(source('../catalog.js')+'\n'+source('../extra.js')+'\nproducts');
const web = {};
for(const file of fs.readdirSync('..')) {
 if(!file.match(/\.(html|css|js|webmanifest)$/)) continue;
 web['/'+file] = source('../'+file);
}
for(const p of goods) for(const suffix of p.art||p.apparel?['']:['','_LT']) {
 if(!fs.existsSync('../assets/'+(p.art||p.id)+suffix+'.webp')) throw Error(p.id);
}
const driftMedia={};
const packaged = fs.readdirSync('../assets').filter(name=>/^(icon(192|512)\.png|drift-|line[0-3]-\d+-\d\.webp|stride\.svg|inter\.woff2)/.test(name));
for(const name of packaged)driftMedia['/assets/'+name]=fs.readFileSync('../assets/'+name,'base64');
for(const p of goods)if(p.art?.startsWith('line')&&p.tone&&!packaged.includes(p.art+'-'+p.tone+'.webp'))throw Error('Missing image '+p.id);
const out = 'dist/server/';
fs.mkdirSync(out,{recursive:true});
fs.mkdirSync('dist/.openai',{recursive:true});
if(fs.existsSync('.openai/hosting.json'))fs.copyFileSync('.openai/hosting.json','dist/.openai/hosting.json');
fs.writeFileSync(out+'index.js','const driftMedia='+JSON.stringify(driftMedia)+',seed='+JSON.stringify(goods)+',web='+JSON.stringify(web)+';\n'+source('returns.js')+'\n'+source('backend.js')+'\n'+source('worker.js'));
console.log(goods.length+' SKUs in '+new Set(goods.map(p=>p.name)).size+' styles');
