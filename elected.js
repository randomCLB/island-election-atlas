// CEC 中選務字第1153150417號, 2026-12-04, pp. 1–2. Winners only. Yunlin and Hualien amended 2026-12-18.
(function(root){
'use strict';
const source='https://web.cec.gov.tw/api/file/75e342d7-567e-48b9-bf11-bf9bf690df09.pdf';
const rows=[
  ["taipei","臺北市","蔣萬安","中國國民黨",781665],
  ["new-taipei","新北市","李四川","中國國民黨",1120555],
  ["taoyuan","桃園市","張善政","中國國民黨",647498],
  ["taichung","臺中市","何欣純","民主進步黨",776310],
  ["tainan","臺南市","陳亭妃","民主進步黨",521419],
  ["kaohsiung","高雄市","賴瑞隆","民主進步黨",774882],
  ["hsinchu-county","新竹縣","鄭朝方","民主進步黨",174384],
  ["miaoli","苗栗縣","鍾東錦","中國國民黨",176917],
  ["changhua","彰化縣","陳素月","民主進步黨",300929],
  ["nantou","南投縣","許淑華","中國國民黨",169905],
  ["yunlin","雲林縣","劉建國","民主進步黨",178338],
  ["chiayi-county","嘉義縣","蔡易餘","民主進步黨",149040],
  ["pingtung","屏東縣","周春米","民主進步黨",271019],
  ["yilan","宜蘭縣","林國漳","民主進步黨",131828],
  ["hualien","花蓮縣","游淑貞","中國國民黨",62786],
  ["taitung","臺東縣","吳秀華","中國國民黨",68845],
  ["penghu","澎湖縣","陳振中","中國國民黨",21832],
  ["keelung","基隆市","謝國樑","中國國民黨",99915],
  ["hsinchu-city","新竹市","高虹安","無黨籍",129159],
  ["chiayi-city","嘉義市","王美惠","民主進步黨",69815],
  ["kinmen","金門縣","陳玉珍","中國國民黨",28750],
  ["lienchiang","連江縣","王忠銘","中國國民黨",4494]
];
const byCity=Object.fromEntries(rows.map(([id,county,name,party,votes])=>[id,{county,name,party,votes}]));
if(typeof module!=='undefined'){module.exports={source,byCity};return;}
root.ATLAS.certified2026=byCity;
const table=document.getElementById('elected-body');
const partyKey=p=>p==='中國國民黨'?'blue':p==='民主進步黨'?'green':'independent';
for(const [id,county,name,party,votes] of rows){
  const row=table.insertRow();
  row.dataset.party=partyKey(party);
  const link=document.createElement('a');
  link.href='#/'+id;
  link.textContent=county;
  link.addEventListener('click',event=>{
    if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    root.AtlasMap.update(2026);
    requestAnimationFrame(()=>document.getElementById('city-panel').scrollIntoView({block:'start'}));
  });
  row.insertCell().append(link);
  for(const label of [name,party,votes.toLocaleString('en-US')])row.insertCell().textContent=label;
}
const filter=document.getElementById('elected-filter');
function show(){
  let count=0;
  for(const row of table.rows){
    row.hidden=!!filter.value&&filter.value!==row.dataset.party;
    if(!row.hidden)count++;
  }
  document.getElementById('elected-count').textContent=count+' 个县市';
}
filter.addEventListener('change',show);
show();
})(typeof window==='undefined'?globalThis:window);
