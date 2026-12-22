import {places,labels} from './data.js';
import {searchPlaces,comparePlaces,auditPlaces,validateDataset} from './engine.js';
const demoPlaces=structuredClone(places);
const $=s=>document.querySelector(s);
let lang='en', selected=new Set(), needs=new Set(), current=[], lastTrace={};
const vi={
 demo:'Dữ liệu mẫu',explorer:'KHÁM PHÁ KHẢ NĂNG TIẾP CẬN',title:'Tìm không gian phù hợp với bạn.',intro:'So sánh không gian trong trường theo tính năng tiếp cận, thời gian đi bộ và nguồn thông tin.',privacy:'Không cần cung cấp thông tin cá nhân hay chẩn đoán',map:'BẢN ĐỒ MINH HỌA',preferences:'TÙY CHỌN',filterTitle:'Bộ lọc tiếp cận',filterHelp:'Chọn tính năng cần thiết. Thông tin chưa rõ vẫn được hiển thị.',features:'Tính năng tiếp cận',spaceType:'Loại không gian',walk:'Thời gian đi bộ',reset:'Đặt lại bộ lọc',discovery:'KHÁM PHÁ',spaces:'Không gian trong trường',ranked:'Xếp theo mức phù hợp',empty:'Không có kết quả. Hãy thử tăng thời gian đi bộ hoặc đổi loại không gian.',network:'MẠNG TÁC NHÂN',agentTitle:'Cách kiểm tra kết quả',agentHelp:'Bộ đối sánh xếp hạng và bộ rà soát kiểm tra nguồn ngay trong trình duyệt.',match:'Đối sánh',review:'Rà soát',guide:'Hướng dẫn',trace:'Xem nhật ký gần nhất',ai:'Bảng điều khiển AI tùy chọn',aiHelp:'Kết nối khóa mô hình của bạn. Tin nhắn được gửi đến nhà cung cấp bạn chọn.',footer:'Access Atlas · Dữ liệu minh họa. Hãy xác minh với nhà trường trước khi di chuyển.',manifest:'Tệp tác nhân',clear:'Xóa',compare:'So sánh',select:'Chọn',details:'Chi tiết',fit:'Phù hợp',unknown:'Cần xác minh',fresh:'Nguồn gần đây',older:'Nguồn cũ',source:'Nguồn',checked:'Ngày kiểm tra',caution:'Lưu ý',recorded:'Đã ghi nhận',missing:'Chưa xác minh',minutes:'phút',all:'Mọi loại',count:'không gian',selected:'đã chọn',comparison:'So sánh không gian',hours:'Giờ mở cửa'
};
const en={select:'Select',details:'Details',fit:'Features matched',unknown:'Needs verification',fresh:'Recent source',older:'Older source',source:'Source',checked:'Checked',caution:'Caution',recorded:'Recorded',missing:'Unverified',minutes:'min',all:'All spaces',count:'spaces',selected:'selected',comparison:'Space comparison',hours:'Hours'};
const featureVi={'step-free':'Lối vào không bậc','lift':'Thang máy','quiet':'Không gian yên tĩnh','accessible-wc':'Nhà vệ sinh tiếp cận','assistive-tech':'Công nghệ hỗ trợ','hearing-loop':'Vòng cảm ứng trợ thính'};
const t=k=>(lang==='vi'?vi[k]:en[k])||k;
const feature=n=>(lang==='vi'?featureVi:labels)[n]||n;
function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;}
function renderFilters(){
  const f=$('#features');f.replaceChildren();
  for(const n of Object.keys(labels)){
    const label=el('label','feature'),input=el('input');input.type='checkbox';input.checked=needs.has(n);
    input.addEventListener('change',()=>{input.checked?needs.add(n):needs.delete(n);render();});
    label.append(input,el('span','',feature(n)));f.append(label);
  }
  const type=$('#type'),old=type.value;type.replaceChildren();
  for(const v of ['All spaces',...new Set(places.map(p=>p.type))]){
    const o=el('option','',v==='All spaces'?t('all'):v);o.value=v;type.append(o);
  }
  type.value=[...type.options].some(o=>o.value===old)?old:'All spaces';
}
function options(){return {needs:[...needs],type:$('#type').value||'All spaces',maxMinutes:Number($('#minutes').value)};}
function render(){
  const opts=options();current=searchPlaces(opts);
  const audit=auditPlaces(current.map(p=>p.id));
  lastTrace={network:'access_atlas',matcher:{input:opts,ranked:current.map(p=>p.id)},reviewer:{records:audit.map(a=>({id:a.id,checked:a.checked,source:a.source,caution:a.caution}))},guide:{note:'Demo records. Confirm unknown features with campus staff.'}};
  $('#trace').textContent=JSON.stringify(lastTrace,null,2);
  $('#minute-label').textContent=opts.maxMinutes+' '+t('minutes');
  $('#count').textContent=current.length+' '+t('count');
  $('#empty').hidden=!!current.length;
  const cards=$('#cards');cards.replaceChildren();
  current.forEach((p,i)=>{
    const card=el('article','card'),top=el('div','card-top'),title=el('div','card-title');
    title.append(el('h3','',p.name),el('p','meta',p.type+' · '+p.zone+' · '+p.minutes+' '+t('minutes')));
    const badge=el('span','badge'+(p.missing.length||!p.fresh?' warn':''),p.missing.length?t('unknown'):p.fresh?t('fresh'):t('older'));
    top.append(el('span','number',String(i+1).padStart(2,'0')),title,badge);
    const chips=el('div','chips');p.features.forEach(n=>chips.append(el('span','chip',feature(n))));
    const bottom=el('div','card-bottom'),label=el('label'),check=el('input');check.type='checkbox';check.checked=selected.has(p.id);
    check.addEventListener('change',()=>{if(check.checked&&selected.size>=3){check.checked=false;return;}check.checked?selected.add(p.id):selected.delete(p.id);updateBar();});
    label.append(check,document.createTextNode(t('select')));
    const detail=el('button','detail-btn',t('details')+' →');detail.onclick=()=>showDetail(p.id);
    bottom.append(label,el('span','source',p.checked),detail);card.append(top,chips,bottom);cards.append(card);
  });
  const pins=$('#map-pins');pins.replaceChildren();
  current.forEach((p,i)=>{const b=el('button','pin',String(i+1));b.style.left=p.x+'%';b.style.top=p.y+'%';b.title=p.name;b.setAttribute('aria-label',p.name);b.onclick=()=>showDetail(p.id);pins.append(b);});
  updateBar();
}
function updateBar(){
  $('#compare-bar').hidden=!selected.size;
  $('#selection').textContent=selected.size+'/3 '+t('selected');
  $('#compare').disabled=selected.size<2;
}
const dialog=$('#dialog');
function showDetail(id){
  const p=searchPlaces({needs:[...needs]}).find(x=>x.id===id);if(!p)return;
  $('#dialog-title').textContent=p.name;const body=$('#dialog-body');body.replaceChildren();
  body.append(el('p','meta',p.type+' · '+p.zone+' · '+p.minutes+' '+t('minutes')),el('p','',p.notes),el('p','',t('hours')+' · '+p.hours));
  const chips=el('div','chips');p.features.forEach(n=>chips.append(el('span','chip',feature(n))));body.append(chips);
  body.append(el('p','',t('source')+' · '+p.source+' · '+t('checked')+' '+p.checked),el('p','',t('caution')+' · '+p.caution));
  dialog.showModal();
}
$('#compare').onclick=()=>{
  const result=comparePlaces([...selected],options());if(!result.ok)return;
  $('#dialog-title').textContent=t('comparison');const grid=el('div','compare-grid');
  for(const p of result.items){
    const cell=el('div','compare-cell');cell.append(el('h3','',p.name),el('p','',p.minutes+' '+t('minutes')+' · '+p.hours));
    cell.append(el('p','',t('recorded')+' · '+p.features.map(feature).join(', ')));
    if(p.missing.length)cell.append(el('p','',t('missing')+' · '+p.missing.map(feature).join(', ')));
    cell.append(el('p','',t('source')+' · '+p.source+' · '+p.checked),el('p','',t('caution')+' · '+p.caution));grid.append(cell);
  }
  $('#dialog-body').replaceChildren(grid);dialog.showModal();
};
$('#close').onclick=()=>dialog.close();
$('#clear').onclick=()=>{selected.clear();render();};
$('#reset').onclick=()=>{needs.clear();$('#type').value='All spaces';$('#minutes').value=15;renderFilters();render();};
function replaceDataset(records,message){
  places.splice(0,places.length,...structuredClone(records));selected.clear();needs.clear();
  $('#type').value='All spaces';$('#minutes').value=15;renderFilters();render();$('#data-status').textContent=message;
  document.querySelectorAll('.demo-pill span').forEach(e=>e.textContent=records===demoPlaces?'Demo dataset':'Imported dataset');
  document.querySelector('footer span').textContent=records===demoPlaces?'Access Atlas · Illustrative records only. Verify access with campus staff before travelling.':'Access Atlas · Imported records. Verify access with campus staff before travelling.';
}
$('#import-data').onchange=async e=>{
  const file=e.target.files[0];if(!file)return;
  try{
    if(file.size>500000)throw Error('File must be under 500 KB.');
    const result=validateDataset(JSON.parse(await file.text()));
    if(!result.ok)throw Error(result.reason);
    replaceDataset(result.places,'Imported '+result.places.length+' spaces for this tab.');
  }catch(err){$('#data-status').textContent='Import failed: '+err.message;}
  e.target.value='';
};
$('#restore-data').onclick=()=>replaceDataset(demoPlaces,'Demo dataset restored.');
$('#sample-data').onclick=()=>{
  const url=URL.createObjectURL(new Blob([JSON.stringify(demoPlaces,null,2)],{type:'application/json'}));
  const a=document.createElement('a');a.href=url;a.download='access-atlas-sample.json';a.click();URL.revokeObjectURL(url);
};
$('#type').onchange=render;$('#minutes').oninput=render;
function translate(){
  document.documentElement.lang=lang;
  document.querySelectorAll('[data-i]').forEach(e=>{
    const key=e.dataset.i;if(lang==='vi'&&vi[key]){if(!e.dataset.original)e.dataset.original=e.textContent;e.textContent=vi[key];}
    else if(e.dataset.original)e.textContent=e.dataset.original;
  });
  renderFilters();render();
}
$('#language').onclick=()=>{lang=lang==='en'?'vi':'en';translate();};
let booted=false;
$('#start-agent').onclick=()=>{$('#ai-details').open=true;$('#ai-details').scrollIntoView({block:'start'});};
async function bootConsole(){
  if(booted)return;
  booted=true;$('#ai-status').textContent='Loading agent console…';
  try{
    const {boot}=await import('./runtime/index.js');
    await boot('#agent-app',{originUrl:new URL('./',location.href).href,sandboxWorkerUrl:new URL('./runtime/sandbox-worker.js',location.href).href});
    for(const [selector,mark] of [['#ns-key','key'],['#ns-apply','key-save'],['#ns-input','input'],['#ns-send','send']]){
      const field=$(selector);if(field)field.dataset.agentCheck=mark;
    }
    $('#ai-status').textContent='Console loaded. Configure a model key in its settings to chat.';
  }catch(e){booted=false;$('#ai-status').textContent='Console could not load: '+e.message;}
}
renderFilters();render();bootConsole();
