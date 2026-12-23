'use strict';
const pad = n => String(n).padStart(2,'0');
function dateKey(offset=0) {
  const d = new Date();
  d.setDate(d.getDate()+offset);
  return [d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-');
}
function dayText(day) {
  const [,m,d] = day.split('-');
  return Number(m)+'月'+Number(d)+'日';
}
const clock = m => pad(Math.floor(m/60))+':'+pad(m%60);
const when = a => new Date(a.day+'T'+clock(a.start)+':00').getTime();
const stamp = () => new Date().toLocaleString('zh-CN',{hour12:false});
const active = a => ['待确认','已确认'].includes(a.status);
const states = ['待确认','已确认','已完成','已拒绝','已取消','未到诊'];
const roles = ['医院管理员','门店管理员','医生','门店前台'];
const times = Array.from({length:22},(_,i)=>540+i*30);
const tomorrow = () => dateKey(1);
function seed(name, manager, stores, doctors, count, offset) {
  const clinics = stores.map(([name,address])=>({name,address,open:true}));
  const staff = doctors.map((name,i)=>({name,role:'医生',clinic:i%clinics.length,shift:i<clinics.length?'全天':'下午'}));
  staff.push({name:manager,role:'医院管理员',clinic:-1},{name:'陈前台',role:'门店前台',clinic:0});
  const services = [['基础体检',30,'scope'],['疫苗接种',20,'shot'],['皮肤检查',40,'shield'],['洗护服务',60,'drop']]
    .filter((_,i)=>offset===2 ? [0,3].includes(i) : offset!==1 || i<3)
    .map(([name,duration,icon])=>({name,duration,icon,open:true}));
  const people = [['布丁','林女士','柯基犬'],['可乐','周先生','英短猫'],['奶茶','赵女士','橘猫'],['豆豆','吴女士','柴犬'],['球球','孙先生','贵宾犬'],['幸运','高女士','拉布拉多犬'],['团子','马先生','布偶猫'],['奥利奥','郑女士','边牧犬'],['小虎','唐先生','狸花猫'],['花花','许女士','田园犬']];
  const pets = people.slice([0,5,8][offset],[5,8,10][offset]).map(([name,owner,breed],i)=>({name,owner,breed,mine:i===0,type:breed.endsWith('猫')?'猫':'犬'}));
  if(!offset) pets.push({name:'糯米',type:'猫',breed:'布偶猫',owner:'林女士',mine:true});
  const bookings = [];
  for(let i=0;i<count;i++){
    const clinic=i%clinics.length, pet=i%([5,3,2][offset]), service=i%services.length;
    const start=[540,570,630,810,870,960,1020,1080][i];
    const status=['已完成','已确认','已完成','待确认','已确认','待确认','已确认','待确认'][i];
    const day=dateKey();
    const log=[{status:'待确认',actor:'宠物主人',at:day+' 08:00'}];
    if(status!=='待确认') log.push({status:'已确认',actor:'医院前台',at:day+' 08:15'});
    if(status==='已完成') log.push({status,actor:'医院前台',at:day+' '+clock(start+services[service].duration)});
    bookings.push({id:26001+offset*10+i,pet,clinic,doctor:clinic,service,day,start,status,log,duration:services[service].duration});
  }
  return {name,manager,clinics,services,staff,pets,bookings,seq:27001+offset*1000};
}
function initial() {
  return [
    seed('暖心动物医院','王敏',[['中心院','幸福路 88 号'],['城西分院','星河街 26 号'],['滨江分院','滨江大道 100 号']],['李医生','陈医生','王医生','林医生'],8,0),
    seed('阳光宠物医疗','高敏',[['人民路店','人民路 12 号'],['大学城店','学府路 32 号']],['刘医生','何医生','周医生'],5,1),
    seed('森林动物诊所','唐经理',[['森林路总店','森林路 56 号']],['杨医生','徐医生'],4,2)
  ];
}
function inShift(d,start,end) {
  return (d.shift!=='下午' && start>=540 && end<=720) ||
         (d.shift!=='上午' && start>=810 && end<=1200);
}
function free(h,b) {
  const d=h.staff[b.doctor], s=h.services[b.service], end=b.start+s?.duration;
  if(!h.clinics[b.clinic]?.open || !s?.open || d?.role!=='医生' || d.clinic!==b.clinic ||
    !times.includes(b.start) || !inShift(d,b.start,end) || b.day<dateKey() || b.day>dateKey(6) || !(when(b)>Date.now())) return false;
  return !h.bookings.some(a=>active(a) && a.day===b.day && (a.doctor===b.doctor || a.pet===b.pet)
    && b.start<a.start+a.duration && a.start<end);
}
function book(h,b,owner) {
  if(!h.pets[b.pet] || (owner&&!h.pets[b.pet].mine) || !free(h,b)) return null;
  const status='待确认';
  const a={...b,id:h.seq++,duration:h.services[b.service].duration,status,
      log:[{status,actor:owner?'宠物主人':'医院前台',at:stamp()}]};
  h.bookings.unshift(a);
  return a;
}
function allowed(a,owner) {
  if(!active(a)) return [];
  if(owner) return when(a)>Date.now()?['已取消']:[];
  if(a.status==='待确认') return ['已确认','已拒绝','已取消'];
  return ['已完成','未到诊','已取消'];
}
function change(h,a,status,reason,owner) {
  if(!h.bookings.includes(a) || (owner&&!h.pets[a.pet].mine) || !allowed(a,owner).includes(status)) return false;
  if(['已拒绝','已取消'].includes(status)&&!reason.trim()) return false;
  a.status=status;
  a.log.push({status,actor:owner?'宠物主人':'医院前台',at:stamp(),reason});
  return true;
}
