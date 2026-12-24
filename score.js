'use strict';
function scorePolls(data,from='2026-11-01',area='all',allWaves=false){
 const key=p=>p.group+'|'+p.city;
 const ordered=data.surveys.filter(p=>p.pub>=from&&p.pub<='2026-11-17')
   .sort((a,b)=>b.end.localeCompare(a.end)||b.pub.localeCompare(a.pub));
 const seen=new Set(), rows=[];
 for(const p of ordered){
  if(seen.has(key(p))&&!allWaves)continue;
  seen.add(key(p));
  if(area==='pair'?!['taipei','new-taipei'].includes(p.city):area!=='all'&&area!==p.city)continue;
  const r=data.races[p.city],poll=100*p.x/(p.x+p.y),actual=100*r.votes/(r.votes+r.v2);
  rows.push({...p,...r,poll,actual,bias:poll-actual,err:Math.abs(poll-actual),hit:p.x>p.y});
 }
 rows.sort((a,b)=>a.err-b.err);
 const groups=[...new Set(rows.map(p=>p.group))].map(group=>{
  const items=rows.filter(p=>p.group===group);
  return {group,items,n:items.length,mean:items.reduce((s,p)=>s+p.err,0)/items.length,hits:items.filter(p=>p.hit).length};
 }).sort((a,b)=>a.mean-b.mean);
 return {rows,groups,ranked:groups.filter(g=>g.n>=(area==='pair'?2:3)),cities:new Set(rows.map(p=>p.city)).size};
}
if(typeof module!=='undefined')module.exports=scorePolls;
