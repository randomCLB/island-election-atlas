'use strict';
const el=id=>document.getElementById(id);
const fmt=n=>n.toLocaleString('en-US');
const esc=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const gap=e=>e.votes[0][2]-e.votes[1][2];
const color=p=>({'中國國民黨':'blue','民主進步黨':'green','台灣民眾黨':'aqua'})[p]||'other';
const option=(v,l)=>`<option value="${v}">${l}</option>`;
const by=e=>[2009,2010,2015,2019].includes(e.year);
const old=(d,e)=>d.boundary&&e.year<2020;
let current=districts[0];
function overview(){
 const order=el('sort').value, seq=districts.slice();
 if(order==='gap')seq.sort((a,b)=>gap(a.history[0])-gap(b.history[0]));
 if(order==='rate')seq.sort((a,b)=>a.history[0].turnout-b.history[0].turnout);
 el('grid').innerHTML=seq.map(d=>{
   const e=d.history[0],votes=e.votes;
   return `<a href="#${d.id}" ${current===d?'aria-current="true"':''}>
   <div class="row"><strong>${d.title}</strong><span class="${color(votes[0][1])}">${votes[0][0]}</span></div>
   <div class="strip" aria-hidden="true">${votes.map(([,p,n])=>`<i class="${color(p)}" style="width:${100*n/e.valid}%"></i>`).join('')}</div>
   <div class="row"><span>差 <b>${fmt(gap(e))}</b> 票</span><span>投票率 ${e.turnout.toFixed(2)}%</span></div></a>`;
 }).join('');
}
function yearView(y){
 const e=current.history.find(e=>e.year===+y)||current.history[0];
 el('years').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(+b.value===e.year)));
 el('results').innerHTML=`<p>${e.year} 年${by(e)?'补选':'大选'}${old(current,e)?' · 旧区界':''}　有效票 ${fmt(e.valid)}　投票率 ${e.turnout.toFixed(2)}%　前两名相差 <b>${fmt(gap(e))} 票</b></p>
 <table><thead><tr><th>候选人／政党</th><th>得票数</th><th>得票率</th></tr></thead><tbody>${e.votes.map(([name,p,n],i)=>{
 const rate=n*100/e.valid;
 return `<tr><th scope="row">${esc(name)}${!i?' <em>当选</em>':''}<small class="${color(p)}">${esc(p)}</small></th><td>${fmt(n)}</td><td>${rate.toFixed(2)}%<div class="strip"><i class="${color(p)}" style="width:${rate}%"></i></div></td></tr>`;
 }).join('')}</tbody></table>`;
}
function poll(){
 const box=el('poll');
 if(!box)return;
 const now=Date.now();
 if(now>=Date.parse('2027-03-03T00:00:00+08:00')&&now<Date.parse('2027-03-13T16:00:00+08:00')){
  box.textContent='补选民调暂停展示。';return;
 }
 box.innerHTML=`<b>${current.title} · 未查到可核实的跨党对决调查</b><small>查核至 2026.12.24</small>`;
 if(current.id==='kaohsiung'&&now<Date.parse('2026-12-29T00:00:00+08:00')){
 box.innerHTML+=`<p>另有一份民进党内人选比较。鄭光峰自行委托的调查于 12 月 14–15 日进行，21 日由本人公布。他的支持度为 45.7%，另两人为 12.9% 和 8.8%。报道未完整披露样本和抽样方法，不能用来判断跨党胜负。</p><a href="https://news.pts.org.tw/article/840880">公视 · 委托与日期 ↗</a>　<a href="https://www.taisounds.com/news/content/70/316411">太报 · 公布数字 ↗</a>`;
 }
}
function report(d){
 current=d;
 el('district').value=d.id;
 const w=d.history[0].votes[0];
 el('report').innerHTML=`<h2>${d.title}</h2><div class="area">${d.area}</div>
 <p>原任立委　${w[0]} · ${w[1]}　／　${fmt(w[2])} 票</p>
 <div class="layout"><section><h3>谁有意参选？</h3>
 ${d.people.map(([party,state,name,note])=>`<article><div class="cap">${party}　／　${state}</div><strong>${name}</strong><p>${note}</p></article>`).join('')}</section>
 <div><aside><div class="cap">选情分析</div><h3>${d.headline}</h3><p>${d.analysis}</p></aside>
 <aside><div class="cap">最新民调</div><div id="poll"></div></aside></div></div>
 <section class="history"><h3>历届得票</h3>${d.boundary?`<p>${d.boundary}</p>`:''}
 <div id="years" role="group" aria-label="选择选举年份">${d.history.map(e=>`<button value="${e.year}">${e.year}${by(e)?' 补选':''}${old(d,e)?' · 旧区':''}</button>`).join('')}</div>
 <div id="results" aria-live="polite"></div></section>
 <h3>本区来源</h3><div class="sources">${d.src.map(([title,url])=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${title} ↗</a>`).join('')}</div>
 <div class="row next"><a href="#atlas">↑ 八区总览</a><a href="#${districts[(districts.indexOf(d)+1)%8].id}">下一选区 · ${districts[(districts.indexOf(d)+1)%8].title} →</a></div>`;
 el('years').onclick=e=>{if(e.target.tagName==='BUTTON')yearView(e.target.value)};
 yearView(2024);poll();overview();
}
function route(){
 const d=districts.find(d=>location.hash==='#'+d.id);
 if(d){report(d);el('profile').focus({preventScroll:true});el('profile').scrollIntoView()}
 else if(!el('report').children.length)report(current);
}
el('district').innerHTML=districts.map(d=>option(d.id,d.title)).join('');
el('district').onchange=e=>{location.hash=e.target.value};
el('sort').onchange=overview;
document.addEventListener('click',e=>{
 const a=e.target.closest('a');
 if(a?.hash===location.hash&&location.hash==='#'+current.id)route();
});
window.addEventListener('hashchange',route);
window.addEventListener('pageshow',poll);
document.addEventListener('visibilitychange',poll);
setInterval(poll,60000);
route();
