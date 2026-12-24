'use strict';
const test=require('node:test'), assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const districts=require('../public/by-data.js');
test('eight seats and complete historical totals',()=>{
 assert.equal(new Set(districts.map(d=>d.id)).size,8);
 const events=districts.flatMap(d=>d.history);
 assert.equal(events.length,44);
 assert.equal(events.flatMap(e=>e.votes).length,178);
 assert.deepEqual(districts.map(d=>d.history[0].votes[0][2]-d.history[0].votes[1][2]),[36686,14394,36780,24454,11247,76029,38462,15669]);
 for(const d of districts){
  assert(d.people.length>=2&&d.analysis&&d.area);
  assert(d.src.every(([title,url])=>title&&new URL(url).protocol==='https:'));
  assert.deepEqual(d.history.filter(e=>e.year%4===0).map(e=>e.year),[2024,2020,2016,2012,2008]);
  for(const e of d.history){
   assert.equal(e.valid,e.votes.reduce((s,v)=>s+v[2],0));
   assert(e.turnout>0&&e.turnout<=100);
   e.votes.forEach(([n,p,v],i)=>assert(n&&p&&v>0&&(!i||e.votes[i-1][2]>=v)));
  }
 }
});
function page(now){
 const elements={},document={addEventListener(){},getElementById(id){
 return elements[id]??={children:[],querySelectorAll(){return []},scrollIntoView(){},focus(){}};
 }};
 const context=vm.createContext({document,window:{addEventListener(){}},location:{hash:'#kaohsiung'},setInterval(){},districts,Date:{now:()=>Date.parse(now),parse:Date.parse}});
 vm.runInContext(fs.readFileSync('public/by.js','utf8'),context);
 return {elements,context};
}
test('all districts and every year render all candidates, including by-elections',()=>{
 const {elements:e,context:c}=page('2026-12-24');
 assert.match(e.poll.innerHTML,/45\.7%/);
 for(const d of districts){
  c.location.hash='#'+d.id;c.route();
  assert(e.report.innerHTML.includes(d.headline));
  assert.equal((e.grid.innerHTML.match(/aria-current/g)||[]).length,1);
  for(const y of d.history){
   c.yearView(y.year);
   for(const [n] of y.votes)assert(e.results.innerHTML.includes(n));
  }
 }
 e.sort.value='gap';c.overview();assert.match(e.grid.innerHTML.trim(),/^<a href="#chiayi-city"/);
});
test('unverified nomination figures expire before the announcement',()=>{
 for(const date of ['2026-12-29T00:00:00+08:00','2027-03-03T00:00:00+08:00']){
 const {elements:e}=page(date);
 assert.doesNotMatch(e.poll.innerHTML||'',/45\.7%/);
 if(date.startsWith('2027'))assert.match(e.poll.textContent,/暂停/);
 }
});
