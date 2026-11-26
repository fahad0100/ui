import {readdirSync,readFileSync,existsSync} from 'node:fs';
import {join,dirname,resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
const files=dir=>readdirSync(dir,{withFileTypes:true}).flatMap(item=>item.isDirectory()?files(join(dir,item.name)):[join(dir,item.name)]);
const sources=files('src').filter(file=>/\.(mjs|js)$/.test(file));
for(const file of sources){
 const result=spawnSync(process.execPath,['--check',file],{encoding:'utf8'});
 if(result.status!==0)throw new Error(result.stderr);
 const source=readFileSync(file,'utf8');
 for(const match of source.matchAll(/(?:from\s*|import\s*)['"](\.[^'"]+)['"]/g)){
  if(!existsSync(resolve(dirname(file),match[1].split("?")[0])))throw new Error(`Missing module in ${file}: ${match[1]}`);
 }
}
for(const file of files('src/styles')){
 for(const match of readFileSync(file,'utf8').matchAll(/url\(['"]?([^'")]+)['"]?\)/g)){
  if(!existsSync(resolve(dirname(file),match[1].split("?")[0])))throw new Error(`Missing asset in ${file}: ${match[1]}`);
 }
}
for(const match of readFileSync('index.html','utf8').matchAll(/(?:src|href)="([^"?#]+)(?:\?[^"#]*)?"/g)){
 if(!existsSync(match[1]))throw new Error(`Missing entry resource: ${match[1]}`);
}
console.log(`Checked ${sources.length} modules, stylesheet assets and the HTML entry point.`);
