// ===== PAGE ROUTER =====
var navright=document.getElementById('navright'), tabView=document.getElementById('tabView'), tabSim=document.getElementById('tabSim');
var home=document.getElementById('home'), simPage=document.getElementById('sim');
var vEls=document.querySelectorAll('.v-only');
function hideFl(){ document.querySelectorAll('.fl').forEach(function(e){e.classList.remove('vis');}); }
function setPage(pg){
  home.style.display = pg==='home'?'block':'none';
  simPage.style.display = pg==='sim'?'block':'none';
  document.getElementById('viewPage').style.display = pg==='view'?'block':'none';
  navright.style.display = pg==='home'?'none':'flex';
  tabView.classList.toggle('on', pg==='view');
  tabSim.classList.toggle('on', pg==='sim');
  if(window.__view3d){
    window.__view3d.active = (pg==='view');
    if(pg==='view' && window.__view3d.resize) window.__view3d.resize();
  }
  if(pg!=='view') hideFl();
}
document.getElementById('goView').onclick=function(){setPage('view');};
document.getElementById('goSim').onclick=function(){setPage('sim');};
document.getElementById('btnHome').onclick=function(){setPage('home');};
document.getElementById('brandHome').onclick=function(){setPage('home');};
tabView.onclick=function(){setPage('view');};
tabSim.onclick=function(){setPage('sim');};

// subtle mouse parallax on hero
var hs=document.getElementById('heroSwing');
home.addEventListener('mousemove',function(e){
  var dx=(e.clientX/innerWidth-.5);
  hs.style.setProperty('--mx', (dx*10).toFixed(1)+'deg');
});

// ===== SIMULATION (model neraca energi dari params.json / Handoff v2) =====
// Estimasi model digital berbasis asumsi, BUKAN hasil uji prototipe fisik.
var T=window.TECH, REAL_MS=12000;
function S(){return T.S;}  // state parameter dibagi dengan panel kalkulasi
var simState='idle', t0=0, rafS=null;
var $=function(id){return document.getElementById(id);};
var elTemp=$('simTemp'), elTempLbl=$('simTempLbl'), elTempFill=$('tempFill'), elTimeFill=$('timeFill'),
    elElapsed=$('simElapsed'), elEst=$('simEst'), elNarr=$('simNarr'), elStatus=$('simStatus'), elStatusT=$('simStatusT'),
    steam=$('steam'), waves=$('heatwaves'), glow=$('ptcGlowBg');
var pR=$('pLedR'),pW=$('pLedW'),pG=$('pLedG'), sR=$('svgLedR'),sW=$('svgLedW'),sG=$('svgLedG');
var stp=[0,$('stp1'),$('stp2'),$('stp3'),$('stp4')];
function setLed(r,w,g){
  pR.classList.toggle('on',r);pW.classList.toggle('on',w);pG.classList.toggle('on',g);
  sR.setAttribute('fill',r?'#ff3b3b':'#dfe5ee'); sW.setAttribute('fill',w?'#fff':'#dfe5ee'); sG.setAttribute('fill',g?'#20b24b':'#dfe5ee');
}
function setStep(n){ for(var i=1;i<=4;i++) stp[i].classList.toggle('act', i===n); }
// suhu makanan pada menit virtual m (linear: daya x efisiensi / (massa x kalor jenis))
function tempAt(m){
  var kg=S().food_mass_g/1000, wh=S().heater_power_w*S().thermal_efficiency*m/60;
  return S().food_temp_start_c + (wh*3.6)/(kg*S().specific_heat_food_kj_kgk);
}
function paint(temp,vmin){
  elTemp.textContent=Math.round(temp);
  elTempLbl.textContent=Math.round(temp)+'°C / '+S().target_temp_c+'°C';
  elTempFill.style.width=Math.max(8,Math.min(100,((temp-25)/(60-25))*100))+'%';
  elTimeFill.style.width=Math.min(100,(vmin/S().duration_min)*100)+'%';
  elElapsed.textContent='menit '+Math.round(vmin)+' / '+S().duration_min;
  var hot=Math.max(0,Math.min(1,(temp-38)/12));
  steam.setAttribute('opacity',(simState==='ready'?1:hot).toFixed(2));
  glow.setAttribute('opacity',(simState==='heating'?0.9:(simState==='ready'?0.4:0)).toFixed(2));
  waves.setAttribute('opacity',simState==='heating'?1:0);
}
function loop(){
  var p=Math.min(1,(performance.now()-t0)/REAL_MS), vmin=p*S().duration_min, temp=tempAt(vmin);
  var usedWh=S().heater_power_w*vmin/60;
  if(temp>=S().target_temp_c){ simState='ready'; paint(S().target_temp_c,vmin); finish('ready'); return; }
  if(usedWh>=S().battery_wh){ paint(temp,vmin); finish('empty'); return; }
  paint(temp,vmin);
  if(temp<40){ elNarr.innerHTML='<b>Memanaskan…</b> Elemen PTC menyala, pelat aluminium mulai menyebarkan panas ke dasar wadah.'; setStep(2); }
  else { elNarr.innerHTML='<b>Panas naik.</b> Makanan menghangat dan <b>uap</b> mulai keluar lewat katup tutup.'; setStep(3); }
  if(p>=1){ finish('short'); return; }
  rafS=requestAnimationFrame(loop);
}
function start(){
  if(simState==='heating') return;
  simState='heating'; t0=performance.now();
  elStatus.className='chip heat'; elStatusT.textContent='Memanaskan…';
  setLed(0,1,0); setStep(1);
  elNarr.innerHTML='<b>Tombol ditekan.</b> Daya mengalir dari baterai lewat BMS ke elemen PTC. LED putih menyala.';
  $('btnStart').textContent='Memanaskan…';
  cancelAnimationFrame(rafS); rafS=requestAnimationFrame(loop);
}
function finish(kind){
  var temp=tempAt(S().duration_min);
  $('btnStart').textContent='Mulai Pemanasan';
  if(kind==='ready'){
    simState='ready'; elStatus.className='chip ready'; elStatusT.textContent='Target tercapai (estimasi)';
    setLed(0,0,1); setStep(4);
    elNarr.innerHTML='<b>Target '+S().target_temp_c+'°C tercapai dalam model.</b> Ini estimasi simulasi, bukan hasil uji. PTC menahan daya dan LED hijau menyala.';
    return;
  }
  simState='stopped'; elStatus.className='chip'; elStatusT.textContent= kind==='empty'?'Baterai habis (estimasi)':'Target belum tercapai';
  setLed(0,0,0); setStep(3);
  var t=Math.min(temp, kind==='empty'?temp:temp);
  paint(Math.min(t,S().target_temp_c), S().duration_min);
  elNarr.innerHTML='<b>'+(kind==='empty'?'Energi baterai habis':'Waktu simulasi habis')+' sebelum '+S().target_temp_c+'°C.</b> Pada asumsi ini makanan cuma mencapai ±'+Math.round(Math.min(t,S().target_temp_c))+'°C. LED hijau tidak menyala karena makanan belum siap.';
}
function reset(){
  cancelAnimationFrame(rafS); simState='idle';
  elStatus.className='chip'; elStatusT.textContent='Siaga'; setLed(0,0,0); setStep(0); paint(S().food_temp_start_c,0);
  elNarr.innerHTML='<b>Siaga.</b> Atur parameter lalu tekan <b>Mulai Pemanasan</b> untuk menyalakan elemen PTC.';
  $('btnStart').textContent='Mulai Pemanasan';
}
$('btnStart').onclick=function(){ if(simState==='stopped'||simState==='ready') reset(); start(); };
$('btnReset').onclick=reset;
T.subs.push(function(){ elEst.textContent='Durasi simulasi '+S().duration_min+' menit'; reset(); });
elEst.textContent='Durasi simulasi '+S().duration_min+' menit'; reset();
setPage('home');
