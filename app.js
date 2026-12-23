'use strict';
const $ = id=>document.getElementById(id);
const esc = x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const storeKey='pet-clinic-demo:03';
let saved;
try { saved=JSON.parse(sessionStorage.getItem(storeKey)); } catch {}
let hospitals=saved?.hospitals || initial(), tenant=saved?.tenant || 0, h=hospitals[tenant];
let page, owner, b, timer, filter={}, staffBooking=false;
const ownerPages={home:['在线预约','calendar'],mine:['我的预约','list'],animals:['我的宠物','paw']};
const adminPages={dashboard:['经营概览','home'],appointments:['预约管理','calendar'],clinics:['门店管理','hospital'],pets:['客户与宠物','paw'],services:['服务项目','scope'],staff:['员工与权限','users'],platform:['入驻医院','building']};
const modal=$('modal');
function save(){
  try{sessionStorage.setItem(storeKey,JSON.stringify({tenant,hospitals}))}catch{toast('浏览器未允许保存，刷新后将重置演示')}
}
function toast(t){
  $('toast').textContent=t; $('toast').classList.add('show');
  clearTimeout(timer); timer=setTimeout(()=>$('toast').classList.remove('show'),2600);
}
function pop(title,content){
  modal.innerHTML=`<div class="between"><h2 id="title">${title}</h2><button aria-label="关闭" class="quiet" onclick="modal.close()">${icon('close',22)}</button></div>${content}`;
  if(!modal.open) modal.showModal();
  modal.scrollTop=0;
}
modal.addEventListener('click',e=>{if(e.target===modal){
  const r=modal.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close();
}});
const opts=(list,chosen,first='')=>(first?`<option value="-1">${first}</option>`:'')+list.map((x,i)=>x==null?'':`<option value="${i}" ${i===chosen?'selected':''}>${esc(x)}</option>`).join('');
const button=(label,action,cls='primary')=>`<button type="button" class="${cls}" onclick="${action}">${label}</button>`;
const empty=t=>`<div class="empty">${t}</div>`;
const plus=label=>icon('plus',17)+label;
const badge=s=>`<span class="badge s${states.indexOf(s)}">${s}</span>`;
const petInfo=p=>`<span class="person">${face(p)}<span><strong>${esc(p.name)}</strong><small>${esc(owner?p.breed:p.owner)}</small></span></span>`;
const mine=()=>h.pets.findIndex(p=>p.mine);
function resetDraft(clinic=0,pet=mine()){
  b={clinic,pet,service:h.services.findIndex(s=>s.open),doctor:-1,day:tomorrow(),start:-1};
  b.doctor=doctors()[0]??-1;
}
function doctors(){
  return h.staff.map((s,i)=>s.role==='医生'&&s.clinic===b.clinic?i:-1).filter(i=>i!==-1);
}
function selectTenant(i,clinic=0){
  tenant=i; h=hospitals[i]; filter={}; resetDraft(clinic); save(); modal.close(); render();
}
function route(target){
  if(location.hash==='#'+target) loadPage();
  else location.hash=target;
}
function loadPage(){
  modal.close();
  const target=location.hash.slice(1);
  page=Object.hasOwn(ownerPages,target)||Object.hasOwn(adminPages,target)?target:'home';
  owner=Object.hasOwn(ownerPages,page); staffBooking=false;

  if(owner&&(!h.pets[b.pet]?.mine||b.day<dateKey()))resetDraft();
  if(page!=='appointments')filter={};
  render();window.scrollTo(0,0);
}
window.onhashchange=loadPage;
function render(){
  const nav=Object.entries(owner?ownerPages:adminPages).map(([key,[name,ic]])=>`<a href="#${key}" class="${page===key?'active':''}">${icon(ic)}${name}</a>`).join('');
  const logo=`<a class="logo" href="#${owner?'home':'dashboard'}"><i>${icon('paw',24)}</i>宠医预约<span>演示版</span></a>`;
  const switcher=button(icon('swap')+(owner?'医院工作台':'宠物主人端'),"route('"+(owner?'appointments':'home')+"')",'swap');
  const tenantMenu=`<label class="tenant">${icon('hospital')}<select aria-label="切换医院" onchange="selectTenant(+this.value)">${opts(hospitals.map(t=>t.name),tenant)}</select></label>`;
  const footer=`<footer>仅供体验，请使用虚构信息。演示数据保存在当前标签页内。${button(icon('reset',15)+'重置演示','resetDemo()','quiet')}</footer>`;
  $('app').innerHTML=owner?`
    <header><div class="wrap top">${logo}<nav>${nav}</nav>${switcher}</div></header>
    <main class="wrap">${page==='home'?home():`<div class="between heading"><h1>${ownerPages[page][0]}</h1>${tenantMenu}</div>${page==='mine'?myBookings():petList()}`}${footer}</main>`:
    `<div class="shell"><aside>${logo}${tenantMenu}<nav>${nav}</nav></aside>
    <div class="workspace"><header class="top"><span class="identity">${icon('users')} ${esc(h.manager)} · 医院管理员</span>${switcher}</header>
    <main class="wrap"><div class="between heading"><h1>${adminPages[page][0]}</h1>${adminAction()}</div>${adminContent()}${footer}</main></div></div>`;
  if(!owner){
    const item=document.querySelector('aside .active');
    item.parentElement.scrollLeft=item.offsetLeft-item.parentElement.offsetLeft-12;
  }
}
function restore(){
  hospitals=initial();selectTenant(0);route('home');
}
function resetDemo(){
  pop('重置演示',`<p>恢复三家医院的示例数据？本标签页内新增的预约和资料会一并清除。</p>${button('确认重置','restore()','primary wide')}`);
}
function home(){
  const c=h.clinics[b.clinic];
  return `<section class="hero"><div>
   <button class="hospitalName" onclick="pickClinic()">${h.name}${icon('down',22)}</button>
   <button class="branch" onclick="pickClinic()">${icon('pin')}${esc(c.name)}${icon('right',15)}</button>
   <div class="location"><span>${esc(c.address)}</span><span>${icon('time',15)}09:00 – 20:00</span></div>
   </div></section>
   <div class="columns"><div class="panel booking" id="choices">${choices()}</div>
   <div class="summary" id="summary">${summary()}</div></div>`;
}
function pickClinic(i=tenant){
  const t=hospitals[i];
  pop('选择医院和门店',`<label>医院品牌<select onchange="pickClinic(+this.value)">${opts(hospitals.map(x=>x.name),i)}</select></label>
    <h3>门店</h3>${t.clinics.map((c,j)=>`<button class="rowChoice ${i===tenant&&j===b.clinic?'selected':''}" onclick="selectTenant(${i},${j})"><span>${esc(c.name)}<small>${esc(c.address)} · ${c.open?'09:00 – 20:00':'暂停预约'}</small></span>${icon('right')}</button>`).join('')}`);
}
function pick(key,value){
  b[key]=value;
  if(key==='clinic')b.doctor=doctors()[0]??-1;
  if(key!=='start'&&(key!=='pet'||!free(h,b)))b.start=-1;
  if(staffBooking){showStaffBooking(true);return}
  refreshChoices();
}
function refreshChoices(){
  $('choices').innerHTML=choices();$('summary').innerHTML=summary();
}
function choices(){
  if(!h.clinics[b.clinic].open)return empty('该门店暂停预约，请选择其他门店。');
  if(!h.services[b.service]?.open)return empty('暂无开放服务，请切换医院。');
  const docs=doctors(), days=Array.from({length:7},(_,i)=>dateKey(i));
  const choose=(key,i,content,cls='')=>`<button class="${cls} ${b[key]===i?'selected':''}" aria-pressed="${b[key]===i}" onclick="pick('${key}',${typeof i==='string'?"'"+i+"'":i})">${content}</button>`;
  const slotGroup=(title,start,end)=>`<div class="period">${title}</div><div class="times">${times.filter(t=>t>=start&&t<end).map(t=>free(h,{...b,start:t})?choose('start',t,clock(t)):'<button disabled>'+clock(t)+'</button>').join('')}</div>`;
  return `<section><h2>选择服务</h2><div class="services">${h.services.map((s,i)=>s.open?choose('service',i,`<i class="${s.icon}">${icon(s.icon,23)}</i><span>${esc(s.name)}<small>${s.duration} 分钟</small></span>`):'').join('')}</div></section>
   <section><h2>选择医生</h2><div class="docs">${docs.map((i,j)=>choose('doctor',i,`<i>${esc(h.staff[i].name[0])}</i>${esc(h.staff[i].name)}`)).join('')||'当日暂无排班，请选择其他门店'}</div></section>
   <section><div class="between"><h2>预约时间</h2><span class="muted">${icon('calendar',16)}${dayText(b.day)}</span></div>
   <div class="days">${days.map((d,i)=>choose('day',d,`<small>${['今天','明天'][i]||'周'+'日一二三四五六'[new Date(d+'T12:00').getDay()]}</small>${Number(d.slice(-2))}`)).join('')}</div>
   ${!times.some(start=>free(h,{...b,start}))?empty('当天没有可约时段，请更换日期或医生。'):slotGroup('上午',540,720)+slotGroup('下午',810,1200)}
   </section>`;
}
function recap(){
  const s=h.services[b.service],d=h.staff[b.doctor];
  const info=[['就诊门店',h.name+' · '+h.clinics[b.clinic].name],['预约服务',s?.name||'暂无服务'],['接诊医生',d?.name||'暂无排班'],['预约时间',dayText(b.day)+' '+(b.start<0?'请选择时段':clock(b.start)+' – '+clock(b.start+s.duration))]];
  return `<dl>${info.map(([k,v])=>`<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl>`;
}
function summary(){
  return `<div class="panel"><section><div class="between"><h2>就诊宠物</h2>${button(plus('添加宠物'),"edit('pets')",'link')}</div>
    <div class="myPets">${h.pets.map((p,i)=>p.mine?`<button class="rowChoice ${b.pet===i?'selected':''}" onclick="pick('pet',${i})">${petInfo(p)}<i>${b.pet===i?icon('ok',14):''}</i></button>`:'').join('')}</div></section>
    <section><h2>预约信息</h2>${recap()}
    <p class="hint">提交后由门店确认，到店后付款。就诊开始前可取消预约。</p>
    <button class="primary wide" onclick="confirmBooking()" ${free(h,b)?'':'disabled'}>${b.start<0?'请选择预约时段':'确认预约信息'}</button></section></div>
    <div class="notice">${icon('shield',19)}如遇急症，请直接联系附近的急诊医院。</div>`;
}
function showStaffBooking(keep=false){
  if(!keep){resetDraft();staffBooking=true}
  const pos=keep?modal.scrollTop:0;
  pop('新建预约',`<div class="pair"><label>门店<select onchange="pick('clinic',+this.value)">${opts(h.clinics.map(c=>c.name),b.clinic)}</select></label>
  <label>宠物和主人<select onchange="pick('pet',+this.value)">${opts(h.pets.map(p=>p.name+' · '+p.owner),b.pet)}</select></label></div>
  <div class="booking">${choices()}</div>
  <button class="primary wide" onclick="confirmBooking()" ${free(h,b)?'':'disabled'}>确认预约信息</button>`);
  modal.scrollTop=pos;
}
function confirmBooking(){
  if(!free(h,b))return invalidSlot();
  pop('核对预约信息',`${petInfo(h.pets[b.pet])}${recap()}<p>这是模拟预约，不会通知真实医院。门店确认后，预约才生效。</p>
    <div class="end">${button('返回修改',owner?'modal.close()':'showStaffBooking(true)','outline')}${button('提交预约','submitBooking()')}</div>`);
}
function invalidSlot(){
  b.start=-1;
  if(owner){modal.close();render()}else showStaffBooking(true);
  fail('时段已不可用，请重新选择');
}
function submitBooking(){
  const a=book(h,b,owner);
  if(!a)return invalidSlot();
  save();filter={};resetDraft();staffBooking=false;
  modal.close();route(owner?'mine':'appointments');
  toast('预约'+a.id+' 已提交，等待门店确认');
}
function myBookings(){
  const rows=h.bookings.filter(a=>h.pets[a.pet].mine).sort((a,b)=>Number(active(b))-Number(active(a))||b.id-a.id);
  return `<div class="recordGrid">${rows.map(a=>`<div class="panel"><div class="between">${petInfo(h.pets[a.pet])}${badge(a.status)}</div>
   <h3>${esc(h.services[a.service].name)} · ${esc(h.staff[a.doctor].name)}</h3>
   <p>${dayText(a.day)} ${clock(a.start)}　${esc(h.clinics[a.clinic].name)}</p>
   <div class="between"><small>预约${a.id}</small>${button('查看详情'+icon('right',15),'detail('+a.id+')','link')}</div></div>`).join('')||empty('还没有预约')}
   </div>${button(plus('在线预约'),"route('home')",'outline more')}`;
}
const labels={'已确认':'确认预约','已取消':'取消预约','已完成':'完成接诊','未到诊':'标记未到诊','已拒绝':'拒绝预约'};
function detail(id){
  const a=h.bookings.find(x=>x.id===id);
  if(!a || (owner&&!h.pets[a.pet].mine))return;
  const p=h.pets[a.pet],c=h.clinics[a.clinic];
  pop('预约详情',`<div class="between">${petInfo(p)}${badge(a.status)}</div>
  <dl>${[['预约编号','预约'+id],['就诊门店',h.name+' · '+c.name],['门店地址',c.address],['服务项目',h.services[a.service].name],['接诊医生',h.staff[a.doctor].name],['预约时间',a.day+' '+clock(a.start)+' – '+clock(a.start+a.duration)]].map(([k,v])=>`<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
  <h3>处理记录</h3><ul>${a.log.map(l=>`<li>${l.status} · ${l.actor}<small>${l.at}</small>${esc(l.reason)}</li>`).join('')}</ul>
  <div class="end">${allowed(a,owner).map((s,i)=>button(labels[s],`processBooking(${id},'${s}')`,i||s==='已取消'?'outline':'primary')).join('')}
   ${owner&&!active(a)?button('再次预约','again('+id+')'):''}</div>`);
}
function again(id){
  const a=h.bookings.find(x=>x.id===id);
  resetDraft(a.clinic,a.pet);
  if(h.services[a.service].open)b.service=a.service;
  if(doctors().includes(a.doctor))b.doctor=a.doctor;
  route('home');
}
function processBooking(id,s){
  const a=h.bookings.find(x=>x.id===id);
  const reason=['已拒绝','已取消'].includes(s);
  const future=!reason && when(a)>Date.now();
  const finish=()=>{
    const note=$('reason')?.value.trim()||'';
    if(reason&&!note)return fail('请填写原因');
    if(!change(h,a,s,note,owner))return fail('当前预约不能执行此操作');
    modal.close();save();render();toast('预约'+id+' '+s);
  };
  if(s==='已确认')return finish();
  pop(labels[s],`<p>${esc(h.pets[a.pet].name)} · ${dayText(a.day)} ${clock(a.start)} · ${esc(h.services[a.service].name)}</p>
    ${reason?'<label>原因（必填）<input id="reason" maxlength="80" placeholder="请简要说明原因"></label>':''}
    <p>${future?'预约时间还未到，本次将模拟就诊时的处理。':''}操作后将保留记录，无法直接撤销。</p><div class="end">${button('返回','detail('+id+')','outline')}<button id="finish" class="primary">确定</button></div>`);
  $('finish').onclick=finish;
}
function adminAction(){
  if(['dashboard','appointments'].includes(page))return button(plus('新建预约'),'showStaffBooking()');
  if(page==='platform')return '';
  return button(plus({pets:'新增客户与宠物',staff:'新增员工',clinics:'新增门店',services:'新增服务'}[page]),`edit('${page}')`);
}
function adminContent(){
  if(page==='dashboard')return dashboard();
  if(page==='appointments')return appointments();
  if(page==='pets')return petList();
  if(page==='platform')return `<p>仅展示机构基本信息，客户和预约资料由各家医院独立管理。</p><div class="recordGrid">${hospitals.map(t=>`<div class="panel">${icon('hospital',28)}<h3>${t.name}</h3><p>已入驻 · ${t.clinics.length} 家门店</p></div>`).join('')}</div>`;
  return `<div class="recordGrid">${h[page].map((x,i)=>{
    let note,desc,ic;
    if(page==='clinics'){note=x.address;desc=x.open?'09:00 – 20:00 · 开放预约':'暂停预约';ic='hospital'}
    if(page==='services'){note=x.duration+' 分钟 · 全部门店';desc=x.open?'开放预约':'暂停预约';ic=x.icon}
    if(page==='staff'){note=x.role+(x.role==='医生'?' · '+x.shift+'出诊':'');desc=h.clinics[x.clinic]?.name||'全部门店';ic='users'}
    return `<div class="panel"><i class="tile">${icon(ic,22)}</i><h3>${esc(x.name)}</h3><p>${esc(note)}</p><small>${esc(desc)}</small>
    <div class="actions">${button(icon('edit',16)+(page==='staff'?'调整权限':'编辑'),`edit('${page}',${i})`,'link')}
    ${page==='clinics'?button('查看排班',`schedule(${i})`,'link'):''}</div></div>`;
  }).join('')}</div>${page==='staff'?'<p>角色和门店授权仅用于演示，未接入真实账号。</p>':''}`;
}
function dashboard(){
  const rows=h.bookings.filter(a=>a.day===dateKey());
  const metrics=[['今日预约',rows.length,'calendar'],['待确认',h.bookings.filter(a=>a.status==='待确认').length,'time'],['今日已完成',rows.filter(a=>a.status==='已完成').length,'ok'],['服务门店',h.clinics.length,'hospital']];
  return `<div class="metrics">${metrics.map(([label,n,ic],i)=>button(`<span>${label}<strong>${n}</strong></span><i class="tile">${icon(ic,22)}</i>`,`metric(${i})`,'panel between')).join('')}</div>
   <div class="panel"><div class="between"><h2>近期预约</h2>${button('查看全部'+icon('right',14),"metric(4)",'link')}</div>${table(h.bookings.slice(0,6))}</div>
   <div class="panel dist"><h2>今日预约分布</h2>${states.map(s=>{
    const n=rows.filter(a=>a.status===s).length;
    return `<div>${s}<progress max="${rows.length||1}" value="${n}"></progress>${n}</div>`;
   }).join('')}</div>`;
}
function metric(i){
  filter=[{day:0},{status:0},{day:0,status:2},{},{}][i];route(i===3?'clinics':'appointments');
}
function appointments(){
  return `<div class="filters"><input type="search" aria-label="搜索预约" value="${esc(filter.q)}" placeholder="搜索宠物、主人或预约编号" oninput="filter.q=this.value;rows()">
    <select aria-label="状态" onchange="filter.status=+this.value;rows()">${opts(states,filter.status,'全部状态')}</select>
    <select aria-label="门店" onchange="filter.clinic=+this.value;rows()">${opts(h.clinics.map(c=>c.name),filter.clinic,'全部门店')}</select>
    <select aria-label="日期" onchange="filter.day=+this.value;rows()">${opts(Array.from({length:7},(_,i)=>['今天','明天'][i]||dayText(dateKey(i))),filter.day,'全部日期')}</select>
    ${button('清空筛选','filter={};render()','quiet')}</div><div class="panel" id="results">${filtered()}</div>`;
}
function rows(){$('results').innerHTML=filtered()}
function filtered(){
  const {q='',status=-1,clinic=-1,day=-1}=filter;
  return table(h.bookings.filter(a=>{
    const p=h.pets[a.pet];
    return (p.name+p.owner+'预约'+a.id).includes(q.trim()) && (status<0||a.status===states[status]) &&
      (clinic<0||a.clinic===clinic)&&(day<0||a.day===dateKey(day));
  }));
}
function table(list){
  if(!list.length)return empty('暂无匹配的预约');
  return `<div class="table"><table><thead><tr><th>宠物与主人</th><th>服务与编号</th><th>门店与时间</th><th>接诊医生</th><th>状态</th><th>操作</th></tr></thead>
   <tbody>${list.map(a=>`<tr><td>${petInfo(h.pets[a.pet])}</td><td>${esc(h.services[a.service].name)}<small>预约${a.id}</small></td>
    <td>${dayText(a.day)} ${clock(a.start)}<small>${esc(h.clinics[a.clinic].name)}</small></td><td>${esc(h.staff[a.doctor].name)}</td>
    <td>${badge(a.status)}</td><td>${a.status==='待确认'?button('确认',`processBooking(${a.id},'已确认')`,'link'):''}
    ${button('详情','detail('+a.id+')','link')}</td></tr>`).join('')}</tbody></table></div>`;
}
function schedule(i){
  const docs=h.staff.filter(s=>s.clinic===i&&s.role==='医生');
  pop('门店排班',`<h3>${esc(h.clinics[i].name)}</h3>
    ${docs.map(d=>`<p>${esc(d.name)}　${d.shift==='下午'?'':'09:00 – 12:00'}　${d.shift==='上午'?'':'13:30 – 20:00'}</p>`).join('')||'暂无医生'}
    <small>每日固定出诊，可在员工与权限中调整班次。</small>
    <h3>待接诊预约</h3>${h.bookings.filter(a=>a.clinic===i&&active(a)).sort((a,b)=>when(a)-when(b)).map(a=>`<button class="rowChoice" onclick="detail(${a.id})">${dayText(a.day)} ${clock(a.start)} · ${esc(h.pets[a.pet].name)} · ${esc(h.staff[a.doctor].name)} ${badge(a.status)}</button>`).join('')||'暂无预约'}`);
}
function petList(){
  return `<div class="recordGrid">${h.pets.map((p,i)=>{
    if(owner&&!p.mine)return '';
    const last=h.bookings.filter(a=>a.pet===i&&a.status==='已完成').sort((a,b)=>when(b)-when(a))[0];
    return `<div class="panel">${petInfo(p)}<p>${esc(p.type)} · ${esc(owner?p.owner:p.breed)} · 138****0000</p>
    <small>最近到店　${last?last.day:'暂无记录'}</small>
    <div class="actions">${button('编辑档案',`edit('pets',${i})`,'link')}${owner?button('去预约',`resetDraft(${b.clinic},${i});route('home')`,'link'):''}</div></div>`;
  }).join('')}</div>${owner?button(plus('添加宠物'),"edit('pets')",'outline more'):''}`;
}
function fail(message){
  if(!modal.open)return toast(message);
  let error=$('error');
  if(!error){error=document.createElement('p');error.id='error';error.setAttribute('role','alert');modal.append(error)}
  error.textContent=message;modal.scrollTop=modal.scrollHeight;
}
function edit(key,i=-1){
  const list=h[key],x=list[i]||{},pet=key==='pets';
  const field=(label,id,v='',max=18)=>`<label>${label}<input id="${id}" value="${esc(v)}" maxlength="${max}" autocomplete="off"></label>`;
  const sel=(label,id,options,val,first='')=>`<label>${label}<select id="${id}">${opts(options,options.indexOf(val),first)}</select></label>`;
  const title={pets:'宠物',clinics:'门店',staff:'员工',services:'服务'}[key];
  let fields=field(key==='staff'?'员工姓名':title+'名称','name',x.name,12);
  const shifts=['全天','上午','下午'];
  if(pet){
    if(!owner)fields+=field('主人称呼','owner',x.owner);
    fields+=sel('种类','species',['犬','猫','其他'],x.type)+field('品种（选填）','breed',x.breed);
  }else if(key==='staff'){
    fields+=sel('角色','role',roles,x.role||'门店前台')+sel('授权门店','store',h.clinics.map(c=>c.name),h.clinics[x.clinic]?.name,'全部门店')+sel('医生班次（仅医生适用）','shift',shifts,x.shift);
  }else{
    if(key==='clinics')fields+=field('门店地址','address',x.address,40);
    else fields+=sel('服务时长','duration',[15,20,30,40,45,60,90,120].map(m=>m+' 分钟'),(x.duration||30)+' 分钟');
    fields+=sel('预约状态','open',['开放预约','暂停预约'],x.open===false?'暂停预约':'开放预约');
  }
  pop((i<0?'添加':'编辑')+title,`<form id="editor"><p>仅供演示，请勿填写真实个人信息。</p>${fields}<button class="primary wide">保存</button></form>`);
  $('editor').onsubmit=e=>{
    e.preventDefault();
    const val=id=>$(id).value.trim();
    const name=val('name');
    if(!name)return fail('请填写名称');
    if(!pet&&list.some((a,j)=>i!==j&&a.name===name))return fail('该名称已存在');
    const next={...x,name};
    if(pet){
      const person=owner?h.pets[mine()].owner:val('owner');
      if(!person)return fail('请填写主人称呼');
      if(list.some((p,j)=>i!==j&&p.name===name&&p.owner===person))return fail('该主人已有同名宠物');
      Object.assign(next,{type:['犬','猫','其他'][+val('species')],breed:val('breed')||'未填写品种',owner:person,mine:x.mine??owner});
      if(x.mine && !owner && person!==x.owner) return fail('演示主人账号固定，不能更改关联人');
    }else if(key==='staff'){
      Object.assign(next,{role:roles[+val('role')],clinic:+val('store'),shift:shifts[+val('shift')]});
      if(next.role==='医生'&&next.clinic<0)return fail('请为医生指定出诊门店');
      if(h.bookings.some(a=>a.doctor===i&&active(a)&&(next.role!=='医生'||next.clinic!==a.clinic||!inShift(next,a.start,a.start+a.duration))))return fail('新排班与现有预约冲突，请先处理相关预约');
    }else{
      next.open=val('open')==='0';
      if(key==='clinics'){
        next.address=val('address');
        if(!next.address)return fail('请填写门店地址');
      }else Object.assign(next,{duration:parseInt($('duration').selectedOptions[0].textContent),icon:x.icon||'scope'});
    }
    const idx=i<0?list.length:i;
    list[idx]=next;
    if(owner)b.pet=idx;else resetDraft();
    if(!free(h,b))b.start=-1;
    save();modal.close();render();toast(title+'资料已保存');
  };
}
resetDraft();
loadPage();
