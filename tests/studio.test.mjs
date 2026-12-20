import test from 'node:test';
import assert from 'node:assert/strict';
import {actors as a,start,hash} from '../web/engine.mjs';
const x=hash('first'),y=hash('next'),zero='0x'+'0'.repeat(64);
const deny=async (vm,error,...args)=>{
 const n=vm.history.length;
 await assert.rejects(vm.send(...args),{message:error});
 assert.equal(vm.history.length,n);
};
test('Reject conflicting roles and duplicate voter entries',async()=>{
 await assert.rejects(start('release-log',[a[0]]),/InvalidTeam/);
 await assert.rejects(start('custody',[a[2],a[2]]),/BadRoute/);
 await assert.rejects(start('ballot',[[a[0],a[0]]]),/BadRoll/);
});
test('ReleaseLog checks reviewer, revision, digest and finality',async()=>{
 const v=await start('release-log');
 await deny(v,'WrongRole',1,'submit',x);
 await deny(v,'InvalidDigest',0,'submit',zero);
 await v.send(0,'submit',x);
 await deny(v,'WrongRole',0,'review',1,x,true);
 await v.send(1,'review',1,x,false);
 await deny(v,'InvalidDigest',0,'submit',x);
 await v.send(0,'submit',y);
 await deny(v,'StaleReview',1,'review',1,y,true);
 await deny(v,'StaleReview',1,'review',2,x,true);
 await v.send(1,'review',2,y,true);
 await deny(v,'WrongPhase',0,'submit',x);
 assert.equal(await v.read('phase'),3n);
});
test('CertCheck permits only issuer and prevents reissue after revocation',async()=>{
 const v=await start('cert-check');
 await deny(v,'IssuerOnly',2,'issue',x);
 await deny(v,'BadCertificate',0,'issue',zero);
 await v.send(0,'issue',x);
 assert.equal(await v.read('status',y),0n);
 await deny(v,'IssuerOnly',2,'revoke',x);
 await v.send(0,'revoke',x);
 await deny(v,'BadCertificate',0,'issue',x);
 assert.equal(await v.read('status',x),2n);
});
test('Ballot enforces voter list, bounds, single vote and closure',async()=>{
 const v=await start('ballot');
 await deny(v,'Ineligible',4,'vote',0);
 await deny(v,'BadChoice',0,'vote',3);
 await v.send(0,'vote',0);
 await deny(v,'AlreadyVoted',0,'vote',1);
 await v.send(1,'vote',1);await v.send(2,'vote',1);
 await deny(v,'Closed',1,'vote',2);
 assert.equal(await v.read('votes',1),2n);
});
test('Custody prevents skipped stages, stale receipts and replay',async()=>{
 const v=await start('custody');
 await deny(v,'WrongActor',1,'register',x);
 await v.send(0,'register',x);
 await v.send(0,'offer',x);
 await deny(v,'WrongActor',2,'respond',x,1,true);
 await v.send(0,'respond',x,1,false);
 await v.send(0,'offer',x);
 await deny(v,'StaleOffer',1,'respond',x,1,true);
 await v.send(1,'respond',x,2,true);
 await deny(v,'StaleOffer',1,'respond',x,2,true);
 await v.send(1,'offer',x);
 await v.send(2,'respond',x,3,true);
 await deny(v,'WrongStage',2,'offer',x);
 assert.deepEqual(await v.read('batches',x),[3n,false,3n]);
});
test('MemberPass blocks non-curators, duplicates, approvals and movement',async()=>{
 const v=await start('member-pass');
 await deny(v,'CuratorOnly',1,'grant',a[1]);
 await v.send(0,'grant',a[1]);
 await deny(v,'InvalidHolder',0,'grant',a[1]);
 await deny(v,'NonTransferable',1,'approve',a[2],1);
 await deny(v,'NonTransferable',1,'setApprovalForAll',a[2],true);
 await deny(v,'NonTransferable',1,'transferFrom',a[1],a[2],1);
 await deny(v,'NonTransferable',1,'safeTransferFrom(address,address,uint256)',a[1],a[2],1);
 await deny(v,'CuratorOnly',1,'revoke',a[1],1);
 await v.send(0,'revoke',a[1],1);
 await v.send(0,'grant',a[1]);
 await deny(v,'WrongPass',0,'revoke',a[1],1);
 assert.equal(await v.read('ownerOf',2),a[1]);
});
test('StudioToken rejects overspending and preserves supply across event replay',async()=>{
 const v=await start('flow-scope');
 await deny(v,'ERC20InsufficientBalance',2,'transfer',a[1],1);
 await deny(v,'ERC20InsufficientAllowance',1,'transferFrom',a[0],a[1],1);
 for(let i=0;i<30;i++)await v.send(i%5,'transfer',a[(i+1)%5],100-i);
 let sum=0n;
 for(const addr of a){
  const actual=await v.read('balanceOf',addr);
  const replay=v.history.reduce((n,{args:[f,t,q]})=>n+(t===addr?q:0n)-(f===addr?q:0n),0n);
  assert.equal(replay,actual);sum+=actual;
 }
 assert.equal(sum,10000n);
});
