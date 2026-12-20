import fs from 'node:fs';
import solc from 'solc';
import {build} from 'esbuild';
import {catalog,repo} from './catalog.mjs';
import {createHash} from 'node:crypto';
const sources={};
for(const [key,name] of catalog){
 const path='projects/'+key+'/'+name+'.sol';
 sources[path]={content:fs.readFileSync(path,'utf8')};
}
const out=JSON.parse(solc.compile(JSON.stringify({language:'Solidity',sources,settings:{evmVersion:'cancun',optimizer:{enabled:true,runs:200},outputSelection:{'*':{'*':['abi','evm.bytecode.object']}}}}),{import:path=>{
 if(!path.startsWith('@openzeppelin/contracts/')||path.includes('..'))return {error:'Disallowed import'};
 return {contents:fs.readFileSync('node_modules/'+path,'utf8')};
}}));
for(const err of out.errors||[]){console.log(err.formattedMessage);if(err.severity==='error')process.exit(1)}
const artifacts={};
for(const [key,name] of catalog){
 const a=out.contracts['projects/'+key+'/'+name+'.sol'][name];
 artifacts[key]={abi:a.abi,bytecode:'0x'+a.evm.bytecode.object};
}
fs.writeFileSync('web/generated.json',JSON.stringify(artifacts));
console.log(solc.version(),Object.keys(artifacts));
if(fs.existsSync('web/ui.mjs')){
 const js=(await build({entryPoints:['web/ui.mjs'],bundle:true,write:false,minify:true,platform:'browser',format:'iife',target:'es2022',legalComments:'inline',define:{'process.env.NODE_ENV':'"production"'}})).outputFiles[0].contents;
 const css=fs.readFileSync('web/site.css');
 const digest=b=>createHash('sha384').update(b).digest('base64');
 const write=(path,text)=>{fs.mkdirSync('dist/lab/'+path.split('/').slice(0,-1).join('/'),{recursive:true});fs.writeFileSync('dist/lab/'+path,text)};
 write('studio.js',js);write('site.css',css);
 const top=(title,key='')=>'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+title+' · M.R. Vamshi</title><link href="/lab/site.css" rel="stylesheet" integrity="sha384-'+digest(css)+'"></head><body data-key="'+key+'"><header><nav><a href="/lab" class="logo"><i></i>Solidity Studio</a><a href="'+repo+'">GitHub ↗</a></nav></header><main>';
 const bottom='</main><footer>M.R. Vamshi · Independent, AI-assisted portfolio work. Local execution only. No wallets or real funds. <a href="/lab/credits.txt">Licences</a></footer></body></html>';
 const num=i=>String(i+1).padStart(2,'0');
 let cards='';
 for(const [i,[key,name,title,desc,caveat]] of catalog.entries()){
   cards+='<a class="card t'+i+'" href="/lab/'+key+'"><div class="line"><small>0'+(i+1)+' / '+name+'</small><span>↗</span></div><h2>'+title+'</h2><p>'+desc+'</p></a>';
   write(key+'/index.html',top(title,key)+'<div class="line"><a href="/lab">← All projects</a><a href="'+repo+'/tree/main/projects/'+key+'">View source ↗</a></div><div class="hero"><small>'+num(i)+' / '+name+' · Local EVM</small><h1>'+title+'</h1><p>'+desc+'</p></div><div class="work"><section id="panel"><p>Starting the local contract… Enable JavaScript to run this project.</p></section><aside><div class="line"><h2>Activity</h2><button id="restart" class="plain">Reset</button></div><p id="status" role="status"></p><div id="log"></div></aside></div><p class="note">Reloading clears this session. '+caveat+'</p><script src="/lab/studio.js" defer integrity="sha384-'+digest(js)+'"></script>'+bottom);
 }
 write('index.html',top('Solidity Studio')+'<div class="hero"><small>M.R. Vamshi / Six interactive projects</small><h1>Solidity Studio</h1><p>Run Solidity contracts in your browser. Switch roles, test permission checks and follow events in a private, temporary Ethereum VM.</p></div><div class="grid">'+cards+'</div>'+bottom);
 const lock=JSON.parse(fs.readFileSync('package-lock.json','utf8'));let notes='';
 for(const dir of Object.keys(lock.packages).sort()){
   if(!dir||!fs.existsSync(dir+'/package.json')||dir.includes('@esbuild/'))continue;
   const p=JSON.parse(fs.readFileSync(dir+'/package.json','utf8'));
   const file=fs.readdirSync(dir).find(f=>/^licen[cs]e(\\.txt|\\.md)?$/i.test(f));
   notes+='\n'+p.name+' '+p.version+' '+p.license+'\n'+(file?fs.readFileSync(dir+'/'+file,'utf8'):'https://www.npmjs.com/package/'+p.name)+'\n';
 }
 write('credits.txt',notes);
}
