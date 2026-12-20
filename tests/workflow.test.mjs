import assert from 'node:assert/strict';
import test from 'node:test';
import {initial,change,view} from '../dist/model.mjs';
test('Room booking calendar',()=>{
const s=initial(),d={room:'A',title:'Daily',date:'2026-12-20',start:'09:00',end:'10:00'};
change(s,'book',d);assert.throws(()=>change(s,'book',{...d,room:'a'}),/10:00/);
change(s,'book',{...d,start:'10:00',end:'11:00'});change(s,'book',{...d,room:'B'});
assert.match(view(s,d).help,/11:00/);assert.equal(s.rows.length,3);
assert.throws(()=>change(s,'book',{...d,end:'08:00'}));
});
