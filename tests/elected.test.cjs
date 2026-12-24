const test=require('node:test'),assert=require('node:assert/strict');
const {byCity,source}=require('../public/elected.js');
const {counties}=require('../public/county-records.js');
const model=require('../public/election-map.js');
const date=new Date('2026-12-05T00:00:00+08:00');
test('CEC winners map to all 22 local ballots and replace poll patterns',()=>{
 assert.equal(Object.keys(byCity).length,22);
 assert.equal(counties.length,22);
 assert.ok(source.startsWith('https://web.cec.gov.tw/'));
 const counts={};
 for(const c of counties){
  const w=byCity[c.id];
  assert.equal(w.county,c.official);
  assert.ok(c.ballot.some(p=>p.name===w.name && model.partyKey(p.party)===model.partyKey(w.party)),w.name);
  assert.ok(Number.isSafeInteger(w.votes)&&w.votes>0);
  const d={certified2026:byCity,elections:[],mapBaseline:{[c.id]:{party:'DPP'}}};
  const r=model.assess(d,c.id,2026,date);
  assert.equal(r.state,'elected');assert.equal(r.pattern,'none');
  assert.equal(r.party,w.party);assert.equal(r.color,model.color(w.party));
  assert.equal(model.assess(d,c.id,2022,date).state,'historical');
  counts[w.party]=(counts[w.party]||0)+1;
 }
 assert.deepEqual(counts,{'中國國民黨':11,'民主進步黨':10,'無黨籍':1});
 assert.equal(byCity.taipei.votes,781665);
});
