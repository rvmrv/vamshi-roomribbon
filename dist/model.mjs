function remove(s,id){
 const at=s.rows.findIndex(r=>r.id===id);
 if(at<0)throw Error('Entry no longer available.');
 return 'Removed '+s.rows.splice(at,1)[0].name;
}
function label(v){if(!v.trim()||v.length>48)throw Error('Enter a valid label.');return v.trim()}
const same=(a,b)=>a.toLowerCase()===b.toLowerCase();
export const initial=()=>({next:1,rows:[]});
const minutes=s=>{const [h,m]=s.split(':').map(Number);return h*60+m};
const clock=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
function find(s,d){
 const start=minutes(d.start),len=minutes(d.end)-start;
 if(!(len>0))return 'End must be later than start.';
 let next=start;
 for(const r of s.rows.filter(x=>x.date===d.date&&same(x.room,d.room.trim())).sort((a,b)=>a.start.localeCompare(b.start))){
 if(next+len<=minutes(r.start))break;
 next=Math.max(next,minutes(r.end));
 }
 if(next===start)return 'Available';
 return next+len>1439?'Conflict · no later slot today.':'Conflict · try '+clock(next)+'–'+clock(next+len);
}
export function change(s,a,d,id){
 if(a==='Cancel')return remove(s,id);
 const room=label(d.room),name=label(d.title);
 if(!d.date)throw Error('Choose a date.');
 const result=find(s,d);if(result!=='Available')throw Error(result);
 s.rows.push({room,name,date:d.date,start:d.start,end:d.end,id:s.next++});return 'Booked '+room+' '+d.start;
}
export function view(s,d){
 const rows=s.rows.filter(r=>r.date===d.date).sort((a,b)=>a.start.localeCompare(b.start));
 return {metrics:[['Date',d.date||'Choose date'],['Bookings',rows.length],['Rooms used',new Set(rows.map(r=>r.room.toLowerCase())).size]],rows:rows.map(r=>[r.name,r.room,r.start+' – '+r.end,'Cancel',r.id]),help:d.room.trim()?find(s,d):'Choose a room.'}
}
