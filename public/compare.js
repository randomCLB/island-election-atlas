'use strict';
const $=id=>document.getElementById(id);
const fmt=x=>x.toFixed(2), num=x=>x.toLocaleString('en-US');
const safe=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
let rows=[];
function fill(id,items,all){
 const select=$(id);
 select.replaceChildren(new Option(all,''));
 for(const [value,label] of items)select.add(new Option(label,value));
}
function render(){
 const pair=$('scope').value==='pair',min=pair?2:Number($('scope').value);
 const data=scorePolls(scoreData,$('period').value,pair?'pair':'all');
 const ranked=data.groups.filter(g=>g.n>=min);
 rows=pair?ranked.flatMap(g=>g.items):data.rows;
 rows.sort((a,b)=>a.err-b.err);
 const top=ranked[0],last=ranked.at(-1);
 $('summary').innerHTML=(pair?'同场比较只保留台北、新北都做过的系列。':'可比较 '+data.cities+' 个县市、'+data.groups.length+' 个系列、'+rows.length+' 场。')+
  (ranked.length>1?'共 '+ranked.length+' 个系列入榜。平均绝对偏差最小的是 <b>'+safe(top.group)+' '+fmt(top.mean)+'</b>，最大的是 <b>'+safe(last.group)+' '+fmt(last.mean)+'</b>。':'当前条件不足以比较多家，请放宽门槛或时间范围。');
 const scale=Math.max(10,Math.ceil(Math.max(0,...ranked.map(g=>g.mean))/5)*5);
 $('board').innerHTML=ranked.length?'<div class="line head"><span>调查系列</span><span>平均绝对偏差　0 – '+scale+' 个百分点</span><span>偏差</span><span>方向相符</span></div>'+ranked.map(g=>
 '<div class="line"><button data-group="'+safe(g.group)+'">'+safe(g.group)+' ↘</button><span class="track"><i style="width:'+g.mean/scale*100+'%"></i></span><strong>'+fmt(g.mean)+'</strong><span>'+g.hits+' / '+g.n+'</span></div>').join(''):'';
 const label=p=>safe(p.county)+'的'+safe(p.group)+'（'+fmt(p.err)+'）';
 $('extremes').innerHTML=rows.length?'本期单场偏差最小的是 <b>'+label(rows[0])+'</b>，最大的是 <b>'+label(rows.at(-1))+'</b>。'+(pair?'':'逐场表保留未达到入榜门槛的系列。'):'';
 const cities=Object.entries(scoreData.races).filter(([id])=>rows.some(p=>p.city===id));
 fill('county',cities.map(([id,c])=>[id,c.county]),'全部县市');
 fill('series',[...new Set(rows.map(p=>p.group))].sort((a,b)=>a.localeCompare(b,'zh')).map(x=>[x,x]),'全部系列');
 const requested=new URLSearchParams(location.search).get('city');
 if(cities.some(([id])=>id===requested))$('county').value=requested;
 renderDetails();
}
function renderDetails(){
 const list=rows.filter(p=>(!$('county').value||p.city===$('county').value)&&(!$('series').value||p.group===$('series').value));
 if($('order').value==='desc')list.reverse();
 if($('order').value==='date')list.sort((a,b)=>b.end.localeCompare(a.end));
 $('total').textContent=list.length?'共 '+list.length+' 场，方向相符 '+list.filter(p=>p.hit).length+' 场。占比均以实际前两人合计为分母。展开看原始支持度、开票数及来源。':'这组条件没有可比较的调查。可清除筛选或改选全年。';
 $('records').innerHTML=list.map(p=>{
  const {county,name,second}=p;
  return `<details><summary><span><small>${county} · ${p.pub.slice(5).replace('-','/')} 公布</small>${safe(p.group)}</span>
   <span><small>${name} · 民调 → 实际</small>${fmt(p.poll)}% → ${fmt(p.actual)}%</span>
   <span><small>偏差 · 百分点</small><strong>${fmt(p.err)}</strong> ${p.bias<0?'低估':p.bias>0?'高估':'一致'}</span>
   <b class="${p.hit?'':'miss'}">${p.hit?'方向相符':p.x===p.y?'民调持平':'方向相反'}</b></summary>
   <div class="detail">
   <p>原始支持度　${name} ${p.x}%　${second} ${p.y}%</p>
   <p>实际得票　${name} ${num(p.votes)} 票　${second} ${num(p.v2)} 票</p>
   <p>访问 ${p.start} 至 ${p.end}，公布 ${p.pub}。样本 ${num(p.n)} 人${p.sub?'，此题 '+num(p.sub)+' 人':''}。</p>
   <p>${safe(p.detail)}</p>
   ${p.sources.map((url,i)=>'<a target="_blank" rel="noopener noreferrer" href="'+safe(url)+'">调查资料 '+(i+1)+' ↗</a>').join('')}
   <a href="./#/${p.city}">${county}档案 ↗</a><a href="#method">开票来源 ↓</a></div></details>`;
 }).join('');
}
for(const id of ['scope','period'])$(id).addEventListener('change',render);
for(const id of ['county','series','order'])$(id).addEventListener('change',renderDetails);
$('board').addEventListener('click',e=>{
 const button=e.target.closest('button[data-group]'); if(!button)return;
 $('county').value='';$('series').value=button.dataset.group;renderDetails();$('races').scrollIntoView();
});
$('reset').onclick=()=>{$('county').value='';$('series').value='';$('order').value='asc';renderDetails()};
render();
