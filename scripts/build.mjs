import {cpSync,existsSync,mkdirSync,readFileSync,readdirSync,rmSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve,relative,dirname,join} from 'node:path';
import {createHash} from 'node:crypto';
const root=fileURLToPath(new URL('../',import.meta.url));
const output=resolve(root,'dist');
const entries=['index.html','src','assets'];
for(const entry of entries)if(!existsSync(resolve(root,entry)))throw new Error(`Missing publication input: ${entry}`);
// Publish only the design runtime, never archives, screenshots, local files or review reports.
rmSync(output,{recursive:true,force:true});
mkdirSync(output,{recursive:true});
for(const entry of entries)cpSync(resolve(root,entry),resolve(output,entry),{recursive:true,filter:path=>!path.endsWith('.DS_Store')});
const walk=dir=>readdirSync(dir,{withFileTypes:true}).flatMap(item=>item.isDirectory()?walk(join(dir,item.name)):[join(dir,item.name)]);
const hash=file=>createHash('sha256').update(readFileSync(file)).digest('hex');
const files=walk(output);
for(const file of files){
 const source=resolve(root,relative(output,file));
 if(hash(source)!==hash(file))throw new Error(`Publication copy differs: ${relative(output,file)}`);
 if(/\.(mjs|js|css|html)$/.test(file)){
  const content=readFileSync(file,'utf8');
  const references=file.endsWith('.css')?[...content.matchAll(/url\(['"]?([^'")]+)['"]?\)/g)]:file.endsWith('.html')?[...content.matchAll(/(?:src|href)="([^"?#]+)(?:\?[^"#]*)?"/g)]:[...content.matchAll(/(?:from\s*|import\s*)['"](\.[^'"]+)['"]/g)];
  for(const match of references){
   if(/^(?:https?:|data:|#)/.test(match[1]))continue;
   const target=resolve(dirname(file),match[1].split('?')[0]);
   if(!existsSync(target)||relative(output,target).startsWith('..'))throw new Error(`Broken published reference: ${relative(output,file)} → ${match[1]}`);
  }
 }
}
console.log(`Render static build ready: ${files.length} verified files in dist/ (${files.reduce((n,file)=>n+readFileSync(file).length,0)} bytes).`);
