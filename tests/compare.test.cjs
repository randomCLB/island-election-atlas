const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const score=require('../public/score.js'),data=require('../public/score-data.js');
const {byCity}=require('../public/elected.js');
test('comparison data rebuilds without changes',()=>{
 require('node:child_process').execFileSync(process.execPath,['scripts/compare-polls.cjs','--check']);
 assert.equal(data.surveys.length,62);
 assert.equal(Object.keys(data.races).length,17);
 assert.equal(data.races.yunlin.votes,178338);
 assert.equal(data.races.hualien.votes,62786);
 for (const [id,r] of Object.entries(data.races))assert.equal(r.votes,byCity[id].votes);
});
test('last survey per series per city, not one vote per poll',()=>{
 const r=score(data);
 assert.deepEqual([r.rows.length,r.cities,r.groups.length,r.ranked.length],[36,13,16,7]);
 assert.equal(new Set(r.rows.map(p=>p.group+p.city)).size,36);
 assert.equal(r.ranked[0].group,'艾普罗民调');
 assert.equal(r.ranked[0].mean.toFixed(2),'0.94');
 assert.equal(r.ranked.at(-1).group,'窝窝科技');
 assert.equal(r.rows[0].err.toFixed(2),'0.12');
 assert.equal(r.rows.at(-1).err.toFixed(2),'13.89');
 assert.equal(r.rows.find(p=>p.city==='taipei'&&p.group==='ETtoday民调云').x,48.1);
 for(const p of r.rows)assert.ok(Math.abs(p.err-Math.abs(p.y/(p.x+p.y)-p.v2/(p.votes+p.v2))*100)<1e-10);
});
test('same two cities for each matched series and check alternate windows',()=>{
 const r=score(data,'2026-11-01','pair');
 assert.equal(r.ranked.length,3);
 for(const g of r.ranked)assert.deepEqual(g.items.map(p=>p.city).sort(),['new-taipei','taipei']);
 assert.equal(score(data,'2026-01-01').cities,17);
 assert.equal(score(data,'2026-11-11').ranked.length,0);
});
test('public page assets and navigation',()=>{
 for(const [,asset] of fs.readFileSync('public/compare.html','utf8').matchAll(/(?:src|href)="([a-z-]+\.(?:css|js))"/g))assert.ok(fs.existsSync('public/'+asset));
 assert.match(fs.readFileSync('public/index.html','utf8'),/href="compare.html"/);
});