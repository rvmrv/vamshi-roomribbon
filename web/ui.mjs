import {start,actors,hash,keccak256} from './engine.mjs';
const key=document.body.dataset.key;
const $=id=>document.getElementById(id);
const panel=$('panel'),status=$('status');
const names=['Reserve','Design','Engineering','Research','Operations'];
const choices=['Public library','Community garden','Cycle lanes'];
const select=(id,label,items,selected=0)=>'<label>'+label+'<select id="'+id+'">'+items.map((n,i)=>'<option value="'+i+'" '+(i===selected?'selected':'')+'>'+n+'</option>').join('')+'</select></label>';
const btn=(id,label,secondary=false)=>'<button id="'+id+'" '+(secondary?'class="light"':'')+'>'+label+'</button>';
const field=(label,value)=>'<div class="metric"><small>'+label+'</small><strong>'+value+'</strong></div>';
const bar=(label,n,max)=>'<div class="line"><b>'+label+'</b><b>'+n+'</b></div><progress aria-label="'+label+'" value="'+n+'" max="'+max+'"></progress>';
const text=(id,value)=>{$(id).textContent=value};
const forms={
 'release-log':'<label>Milestone notes<textarea id="notes" maxlength="4000">Release 1 · Export approved invoices as CSV.</textarea></label>'+btn('submit','Submit revision')+btn('approve','Reviewer · Approve')+btn('changes','Request changes',true)+btn('self','Try self-approval',true),
 'cert-check':'<label>Certificate text<textarea id="notes" maxlength="4000">Studio Academy · Course 042 · Sam Lee</textarea></label><label>Or choose a local file (up to 5 MiB)<input type="file" id="file"></label>'+btn('verify','Verify')+btn('issue','Issue',true)+btn('revoke','Revoke',true)+btn('clear','Use text',true),
 ballot:select('actor','Voting as',['Ari','Bea','Cam','Visitor'])+select('choice','Funding priority',choices)+btn('vote','Cast vote'),
 custody:'<label>Batch reference<input id="batch" maxlength="80" value="COFFEE-024"></label>'+btn('lookup','Track batch',true)+btn('register','Register as producer')+btn('offer','Offer handover')+btn('accept','Accept')+btn('cancel','Cancel offer',true),
 'member-pass':select('holder','Member',['Ari','Bea','Cam'])+btn('grant','Curator · Issue pass')+btn('revoke','Revoke',true)+btn('move','Try a transfer',true),
 'flow-scope':select('filter','Account report',['All accounts',...names])+'<div id="report"></div><div class="row">'+select('from','From',names)+select('to','To',names,1)+'</div><label>Whole units<input id="units" inputmode="numeric" maxlength="5" value="250"></label>'+btn('send','Transfer units')
};
let app,busy=false,activeBatch='';
const show=(...ids)=>{for(const el of panel.querySelectorAll('button'))el.hidden=!ids.includes(el.id)};
function log(){
 const rows=app.history.slice(-25).reverse().map(({name,args,gas},i)=>{
  const div=document.createElement('div'),b=document.createElement('b'),p=document.createElement('p');
  b.textContent='#'+(app.history.length-i)+'  '+name+' · '+gas+' gas';
  p.textContent=args.map(x=>{
    const a=actors.indexOf(x);
    if(a>=0)return key==='flow-scope'?names[a]:x.slice(0,6)+'…'+x.slice(-4);
    return String(x).length>18?x.slice(0,8)+'…'+x.slice(-6):x;
  }).join(' / ');
  div.append(b,p);return div;
 });
 $('log').replaceChildren(...rows.length?rows:['Contract ready. No events yet.']);
}
async function perform(fn){
 if(busy)return;
 busy=true;panel.inert=true;$('restart').disabled=true;
 status.className='';
 try{const msg=await fn();await render();status.textContent=msg||'Ready to explore.'}
 catch(e){status.className='error';status.textContent='Blocked · '+e.message}
 finally{busy=false;panel.inert=false;$('restart').disabled=false}
}
function bind(id,fn,event='click'){$(id).addEventListener(event,()=>perform(fn))}
const index=id=>Number($(id).value);
function notes(){
 const s=$('notes').value;
 if(!s.trim())throw Error('Enter some text.');
 return hash(s);
}
async function fingerprint(){
 const f=$('file').files[0];
 if(!f)return notes();
 if(!f.size||f.size>5242880)throw Error('Choose a non-empty file up to 5 MiB.');
 return keccak256(new Uint8Array(await f.arrayBuffer()));
}
function batch(){
 const code=$('batch').value.trim();
 if(!code)throw Error('Enter a batch reference.');
 return hash(code);
}
async function reset(){
 app=await start(key);
 const {send,read}=app;
 panel.innerHTML='<div id="summary"></div>'+forms[key];
 switch(key){
 case 'release-log':{
  bind('submit',async()=>{await send(0,'submit',notes());return 'Submitted for review.'});
  for(const id of ['approve','changes','self'])bind(id,async()=>{
   await send(id==='self'?0:1,'review',await read('revision'),notes(),id!=='changes');
   return id==='changes'?'Edit the notes before resubmitting.':'Revision locked.';
  });break;
 }
 case 'cert-check':{
  $('notes').oninput=()=>{text('summary','Text changed. Verify again.');status.textContent=''};
  $('file').onchange=()=>{$('notes').disabled=!!$('file').files.length;text('summary','Verify the new input.');status.textContent=''};
  bind('clear',()=>{$('file').value='';$('notes').disabled=false;return 'Using text.'});
  bind('verify',async()=>['Unknown fingerprint.','Valid certificate.','Revoked certificate.'][await read('status',await fingerprint())]);
  for(const id of ['issue','revoke'])bind(id,async()=>{await send(0,id,await fingerprint());return id==='issue'?'Issued locally.':'Revoked permanently for this session.'});
  break;
 }
 case 'ballot':
  bind('actor',()=>{},'change');
  bind('vote',async()=>{await send(index('actor'),'vote',index('choice'));return 'Vote recorded.'});break;
 case 'custody':
  $('batch').oninput=()=>{show('lookup');text('summary','Track this reference to load its current stage.');status.textContent=''};
  bind('lookup',()=>{activeBatch=batch();return 'Batch checked.'});activeBatch=batch();
  for(const id of ['register','offer','accept','cancel'])bind(id,async()=>{
   if(batch()!==activeBatch)throw Error('Track this batch first.');
   const [s,,n]=await read('batches',activeBatch);
   if(id==='register')await send(0,id,activeBatch);
   else if(id==='offer')await send(Number(s)-1,id,activeBatch);
   else await send(Number(s)-(id==='accept'?0:1),'respond',activeBatch,n,id==='accept');
   return 'Batch updated.';
  });break;
 case 'member-pass':
  bind('holder',()=>{},'change');
  for(const id of ['grant','revoke','move'])bind(id,async()=>{
   const i=index('holder')+1,a=actors[i],token=await read('passOf',a);
   if(id==='grant')await send(0,id,a);
   else if(id==='revoke')await send(0,id,a,token);
   else await send(i,'transferFrom',a,actors[4],token);
   return 'Membership updated.';
  });break;
 case 'flow-scope':
  for(const [a,b,n] of [[0,1,2200],[0,2,2800],[2,3,900],[1,4,450]])await send(a,'transfer',actors[b],n);
  bind('filter',()=>{},'change');
  bind('send',async()=>{
   if(index('from')===index('to'))throw Error('Choose different accounts.');
   if(!/^[1-9][0-9]{0,4}$/.test($('units').value))throw Error('Use positive whole units.');
   await send(index('from'),'transfer',actors[index('to')],BigInt($('units').value));
   return 'Transfer recorded.';
  });
 }
 return 'Local contract ready.';
}
async function render(){
 const {read,history}=app,summary=$('summary');
 log();
 switch(key){
 case 'release-log':{
  const phase=Number(await read('phase'));
  summary.innerHTML=field('Revision '+await read('revision'),['Draft','In review','Changes requested','Approved'][phase])+(phase?'<code>'+await read('digest')+'</code>':'');
  $('notes').readOnly=phase===1||phase===3;
  show(...(phase===1?['approve','changes','self']:phase===3?[]:['submit']));break;
 }
 case 'cert-check':{
  const digest=await fingerprint();
  summary.innerHTML=field('Keccak-256', ['Unknown','Valid','Revoked'][await read('status',digest)])+'<code>'+digest+'</code>';break;
 }
 case 'ballot':{
  const remaining=Number(await read('remaining')),counts=[];
  for(let i=0;i<3;i++)counts.push(Number(await read('votes',i)));
  const winners=choices.filter((_,i)=>counts[i]===Math.max(...counts));
  summary.innerHTML=field((3-remaining)+' of 3 votes',remaining?['Ineligible','Eligible','Already voted'][await read('access',actors[index('actor')])]:winners.length===1?'Winner · '+winners[0]:'Closed · Tie')+choices.map((c,i)=>bar(c,counts[i],3)).join('');
  show(...remaining?['vote']:[]);break;
 }
 case 'custody':{
  const [s,p,n]=await read('batches',activeBatch),route=['Unregistered','Producer','Carrier','Shop'];
  summary.innerHTML=field('Holder · '+route[s],p?'Awaiting '+route[Number(s)+1]:s===3n?'Delivered':s?'In custody':'New batch')+'<code>'+activeBatch+'</code>';
  show('lookup',...(!s?['register']:s===3n?[]:p?['accept','cancel']:['offer']));
  if(s>0n&&s<3n){text('offer',route[s]+' · Offer to '+route[Number(s)+1]);text('accept',route[Number(s)+1]+' · Accept #'+n)}break;
 }
 case 'member-pass':{
  const i=index('holder')+1,token=await read('passOf',actors[i]);
  summary.innerHTML=field('Studio access · '+await read('issued')+' issued',token?'Active · Pass #'+token:'No active pass')+'<code>'+actors[i]+'</code>';
  show(...(token?['move','revoke']:['grant']));break;
 }
 case 'flow-scope':{
  const balances=actors.map(()=>0n),incoming=balances.slice(),outgoing=balances.slice();
  for(const {args:[from,to,n]} of history){
   const a=actors.indexOf(from),b=actors.indexOf(to);
   balances[b]+=n;
   if(a>=0){balances[a]-=n;outgoing[a]+=n;incoming[b]+=n}
  }
  const supply=await read('totalSupply');
  let ok=supply===balances.reduce((a,b)=>a+b);
  for(const [i,a] of actors.entries())if(await read('balanceOf',a)!==balances[i])ok=false;
  const i=index('filter')-1;
  summary.innerHTML=field(ok?'Ledger reconciled':'Ledger mismatch',supply+' UNIT · '+balances.filter(Boolean).length+' holders');
  $('report').innerHTML=i<0?names.map((n,j)=>bar(n,balances[j],supply)).join('')+'<p>Volume excluding mint · '+incoming.reduce((a,b)=>a+b)+' UNIT</p>':bar(names[i],balances[i],supply)+'<p>In '+incoming[i]+' · Out '+outgoing[i]+' · Excludes mint</p>';
 }
 }
}
bind('restart',reset);
perform(reset);
