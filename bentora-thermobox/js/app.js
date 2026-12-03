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

// ===== SIMULATION (with progress bars) =====
var AMB=28, TGT=50, NEED=12, DUR=12000;
var simState='idle', t0=0, rafS=null;
var elTemp=document.getElementById('simTemp'), elTempLbl=document.getElementById('simTempLbl'),
    elTempFill=document.getElementById('tempFill'), elTimeFill=document.getElementById('timeFill'),
    elElapsed=document.getElementById('simElapsed'),
    elNarr=document.getElementById('simNarr'), elStatus=document.getElementById('simStatus'), elStatusT=document.getElementById('simStatusT'),
    steam=document.getElementById('steam'), waves=document.getElementById('heatwaves'), glow=document.getElementById('ptcGlowBg');
var pR=document.getElementById('pLedR'),pW=document.getElementById('pLedW'),pG=document.getElementById('pLedG');
var sR=document.getElementById('svgLedR'),sW=document.getElementById('svgLedW'),sG=document.getElementById('svgLedG');
var stp=[0,document.getElementById('stp1'),document.getElementById('stp2'),document.getElementById('stp3'),document.getElementById('stp4')];
function setLed(r,w,g){
  pR.classList.toggle('on',r);pW.classList.toggle('on',w);pG.classList.toggle('on',g);
  sR.setAttribute('fill',r?'#ff3b3b':'#dfe5ee'); sW.setAttribute('fill',w?'#fff':'#dfe5ee'); sG.setAttribute('fill',g?'#20b24b':'#dfe5ee');
}
function setStep(n){ for(var i=1;i<=4;i++) stp[i].classList.toggle('act', i===n); }
function paint(temp,prog){
  elTemp.textContent=Math.round(temp);
  elTempLbl.textContent=Math.round(temp)+'°C / '+TGT+'°C';
  elTempFill.style.width=Math.max(8,((temp-25)/(60-25))*100)+'%';
  elTimeFill.style.width=(prog*100)+'%';
  elElapsed.textContent='menit '+Math.round(prog*NEED)+' / '+NEED;
  var hot=Math.max(0,Math.min(1,(temp-38)/12));
  steam.setAttribute('opacity',(simState==='ready'?1:hot).toFixed(2));
  glow.setAttribute('opacity',(simState==='heating'?0.9:(simState==='ready'?0.4:0)).toFixed(2));
  waves.setAttribute('opacity',simState==='heating'?1:0);
}
function narrate(temp,prog){
  if(simState!=='heating') return;
  if(temp<40){ elNarr.innerHTML='<b>Memanaskan…</b> Elemen PTC menyala, pelat aluminium mulai menyebarkan panas ke dasar wadah.'; setStep(2); setLed(0,1,0); }
  else if(temp<TGT-1){ elNarr.innerHTML='<b>Panas naik.</b> Makanan menghangat dan <b>uap</b> mulai keluar lewat katup tutup.'; setStep(3); setLed(0,1,0); }
}
function loop(){
  var p=Math.min(1,(performance.now()-t0)/DUR);
  var temp=AMB+(TGT-AMB)*(1-Math.pow(1-p,2));
  paint(temp,p); narrate(temp,p);
  if(p>=1){ finish(); return; }
  rafS=requestAnimationFrame(loop);
}
function start(){
  if(simState==='heating') return;
  simState='heating'; t0=performance.now();
  elStatus.className='chip heat'; elStatusT.textContent='Memanaskan…';
  setLed(0,1,0); setStep(1);
  elNarr.innerHTML='<b>Tombol ditekan.</b> Daya mengalir dari baterai lewat BMS ke elemen PTC. LED putih menyala.';
  document.getElementById('btnStart').textContent='Memanaskan…';
  cancelAnimationFrame(rafS); rafS=requestAnimationFrame(loop);
}
function finish(){
  simState='ready';
  elStatus.className='chip ready'; elStatusT.textContent='Makanan Siap!';
  setLed(0,0,1); setStep(4); paint(TGT,1);
  elNarr.innerHTML='<b>Siap disantap!</b> Suhu '+TGT+'°C tercapai. PTC otomatis menahan daya (self-regulating) dan LED hijau menyala.';
  document.getElementById('btnStart').textContent='Mulai Pemanasan';
}
function reset(){
  cancelAnimationFrame(rafS); simState='idle';
  elStatus.className='chip'; elStatusT.textContent='Siaga'; setLed(0,0,0); setStep(0); paint(AMB,0);
  elNarr.innerHTML='<b>Siaga.</b> Tekan <b>Mulai Pemanasan</b> untuk menyalakan elemen PTC.';
  document.getElementById('btnStart').textContent='Mulai Pemanasan';
}
document.getElementById('btnStart').onclick=start;
document.getElementById('btnReset').onclick=reset;
reset();
setPage('home');
