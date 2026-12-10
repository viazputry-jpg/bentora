
// ═══ RENDERER + SCENE ═══════════════════════════════
const cv = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputEncoding = THREE.sRGBEncoding;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.2;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0e1420);
scene.fog = new THREE.FogExp2(0x0e1420, 0.00050);

const cam = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, 1, 5000);
cam.position.set(240, 180, 340);
cam.lookAt(0, 0, 0);

function onR() {
  renderer.setSize(innerWidth, innerHeight);
  cam.aspect = innerWidth / innerHeight;
  // geser pusat pandang ke kanan sebesar setengah lebar sidebar (desktop)
  if(innerWidth > 700) cam.setViewOffset(innerWidth, innerHeight, -110, 0, innerWidth, innerHeight); else cam.clearViewOffset();
  cam.updateProjectionMatrix();
}
window.addEventListener('resize', onR); onR();

// ═══ LIGHTS ═════════════════════════════════════════
scene.add(new THREE.HemisphereLight(0xbfd2f5, 0x25304a, 0.8));
const sun = new THREE.DirectionalLight(0xffffff, 1.0);
sun.position.set(200, 320, 250); sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.camera.left = -300; sun.shadow.camera.right = 300;
sun.shadow.camera.top = 300; sun.shadow.camera.bottom = -300;
scene.add(sun);
const fill = new THREE.DirectionalLight(0xdbe7ff, 0.5);
fill.position.set(-220, 80, -130); scene.add(fill);
const rim = new THREE.DirectionalLight(0xffe9cf, 0.3);
rim.position.set(40, -180, -200); scene.add(rim);

// Ground
const gnd = new THREE.Mesh(
  new THREE.PlaneGeometry(2000, 2000),
  new THREE.MeshStandardMaterial({ color: 0x0e1420, roughness: 1 })
);
gnd.rotation.x = -Math.PI / 2; gnd.position.y = -68;
gnd.receiveShadow = true; scene.add(gnd);
var _grid = new THREE.GridHelper(800, 32, 0x1d2942, 0x172034); _grid.position.y = -68; scene.add(_grid);

// ═══ MODEL (glb dari Blender: assets/bentora_thermobox.glb) ═════════
// Model asli dalam meter → diskalakan ke milimeter (1 unit = 1 mm) supaya cocok dengan kamera/ground lama.
var LCOL = '#7ec8e3', FCOL = '#c8ced8', PCOL = '#b5b9bc', BCOL = '#1a3a7a';
var pivot = new THREE.Group(); scene.add(pivot);
var gLid = new THREE.Group(), gFood = new THREE.Group(), gPlate = new THREE.Group(), gBase = new THREE.Group();
pivot.add(gBase, gPlate, gFood, gLid);

if (THREE.RoomEnvironment) {
  var _pm = new THREE.PMREMGenerator(renderer);
  scene.environment = _pm.fromScene(new THREE.RoomEnvironment(), 0.04).texture;
}

function UD(label, layer, desc, spec){
  var lc = layer==='Lid'?LCOL : layer==='Food Chamber'?FCOL : layer==='Heat Plate + Heater'?PCOL : BCOL;
  return {label:label, layer:layer, lc:lc, desc:desc||'', spec:spec||''};
}
// [regex nama objek Blender, layer, label, deskripsi, spesifikasi]
var PARTS = [
  [/^Lid_Clear/, 'Lid', 'Tutup PP Food-Grade (Transparan)',
   'Tutup polypropylene bening supaya isi makanan terlihat tanpa dibuka · tahan sampai 120°C · tidak melepas mikroplastik saat dipanaskan',
   'Material: PP food-grade · gasket silikon di bagian dalam'],
  [/^Lid_Gasket/, 'Lid', 'Gasket Silikon',
   'Karet silikon di sisi dalam tutup · mengunci rapat supaya kuah tidak bocor dan panas tidak cepat hilang', 'Silikon food-grade'],
  [/^Lid_Vent/, 'Lid', 'Katup Uap (Steam Vent)',
   'Geser untuk membuka jalur uap saat makanan dipanaskan · mencegah tekanan berlebih dan embun berlebihan', 'Slider geser buka/tutup'],
  [/^Latch_/, 'Lid', 'Latch Tutup (4 sisi)',
   'Pengunci di 4 sisi · engsel lipat menjepit tutup ke wadah agar rapat dan aman dibawa', '4 latch · PP'],
  [/^Tray_Stainless/, 'Food Chamber', 'Wadah Stainless Steel 304',
   'Wadah makanan food-grade, bebas BPA · bisa dilepas dan dicuci · menerima panas langsung dari pelat aluminium di bawahnya', 'SS 304 · removable'],
  [/^Tray_Rim/, 'Food Chamber', 'Bibir Wadah (Rim)',
   'Bibir atas wadah stainless · tempat gasket tutup menempel supaya rapat', 'SS 304'],
  [/^Heat_Plate/, 'Heat Plate + Heater', 'Pelat Distribusi Panas',
   'Aluminium · menyebarkan panas dari heater polyimide secara merata ke seluruh dasar wadah stainless', 'Aluminium · rusuk penguat 2 buah'],
  [/^(Polyimide_Heater|Heater_)/, 'Heat Plate + Heater', 'Heater Film Polyimide 12 V',
   'Heater film tipis · daya dikendalikan lewat NTC + MOSFET/PWM agar suhu makanan stabil di target · dilindungi thermal cutoff',
   '12 V · controlled heating power target ±60 W'],
  [/^Heat_Insulation/, 'Heat Plate + Heater', 'Lapisan Insulasi Panas',
   'Menahan panas heater supaya mengarah ke atas (ke makanan), bukan ke baterai dan PCB di bawahnya', 'Insulasi termal'],
  [/^NTC_Sensor/, 'Heat Plate + Heater', 'Sensor NTC (Thermistor)',
   'Memantau suhu pelat secara real-time · memberi sinyal ke kontrol MOSFET/PWM supaya suhu tetap 45–55°C', 'NTC + MOSFET/PWM'],
  [/^Thermal_Cutoff/, 'Heat Plate + Heater', 'Thermal Cutoff',
   'Pengaman cadangan · memutus heater otomatis kalau suhu melewati batas aman', 'Proteksi suhu lebih'],
  [/^Battery_/, 'Base / Electronics', 'Baterai 3S',
   'Sumber daya utama · diisi ulang lewat USB-C · estimasi simulasi ≈3,88–5,83 sesi pemanasan per pengisian penuh', '3S · 11,1 V · 5500 mAh · 61,05 Wh'],
  [/^BMS_/, 'Base / Electronics', 'BMS – Battery Management System',
   'Memantau tegangan, arus, dan suhu baterai · memutus aliran listrik otomatis jika ada anomali · mengatur daya heater lewat MOSFET/PWM',
   'BMS 3S · overvoltage / overcurrent / overtemperature / short circuit'],
  [/^Fuse/, 'Base / Electronics', 'Fuse (Sekering)',
   'Memutus sirkuit jika terjadi arus berlebih · lapisan proteksi pertama sebelum BMS', 'Disesuaikan beban heater ±60 W (12 V)'],
  [/^Wire_/, 'Base / Electronics', 'Kabel Wiring',
   'Menghubungkan baterai, fuse, BMS, port USB-C, dan heater', 'Merah (+) · hitam (−)'],
  [/^(USBC_Board|Base_USBC)/, 'Base / Electronics', 'Port USB-C',
   'Pengisian daya baterai 3S · kompatibel charger smartphone / laptop', 'USB-C PD'],
  [/^Base_LED_Red/, 'Base / Electronics', 'LED Merah – Charging',
   'Menyala saat baterai diisi daya melalui USB-C · mati otomatis saat baterai penuh', 'Indikator charging'],
  [/^Base_LED_Green/, 'Base / Electronics', 'LED Hijau – Siap Makan',
   'Menyala saat suhu makanan sudah mencapai 45–55°C · makanan siap dimakan', 'Menyala setelah ≈10,5–15,7 menit (estimasi)'],
  [/^Base_LED_White/, 'Base / Electronics', 'LED Putih – Pemanasan Aktif',
   'Menyala saat proses pemanasan sedang berjalan', 'Mati saat sesi selesai → LED hijau menyala'],
  [/^Base_PowerButton/, 'Base / Electronics', 'Tombol Pemicu (Power Button)',
   'Tekan sekali → mulai memanaskan · tekan lagi → berhenti', 'Single press start/stop'],
  [/^Base_Screw/, 'Base / Electronics', 'Baut & Boss Pengunci',
   'Mengunci rangka base dan menahan komponen elektronik di tempatnya', '4 titik'],
  [/^Base_/, 'Base / Electronics', 'Bodi Base (Housing Elektronik)',
   'Housing bawah yang menampung baterai, BMS, dan port · melindungi komponen dari benturan, air, dan debu', 'Champagne metal finish'],
];
var GROUP_OF = {'Lid':gLid, 'Food Chamber':gFood, 'Heat Plate + Heater':gPlate, 'Base / Electronics':gBase};
var heaterWires = [];

function loadModel(){
  if(!THREE.GLTFLoader){ console.error('[viewer] GLTFLoader tidak ada'); return; }
  new THREE.GLTFLoader().load('assets/bentora_thermobox.glb', function(gltf){
    var root = gltf.scene;
    // skala: panjang kotak = 190 mm (ukuran asli produk)
    var box = new THREE.Box3().setFromObject(root), c = new THREE.Vector3(), size = new THREE.Vector3();
    box.getSize(size);
    root.scale.setScalar(190 / Math.max(size.x, size.z));
    root.updateMatrixWorld(true);
    // pusatkan model di (0,0,0)
    box.setFromObject(root); box.getCenter(c); box.getSize(size);
    root.position.sub(c);
    root.updateMatrixWorld(true);
    gnd.position.y = _grid.position.y = -size.y/2 - 2;
    // pindahkan tiap objek top-level ke grup layer-nya (posisi dunia tetap)
    var tops = root.children.slice();
    tops.forEach(function(o){
      var part = null;
      for(var i=0;i<PARTS.length;i++){ if(PARTS[i][0].test(o.name)){ part = PARTS[i]; break; } }
      var layer = part ? part[1] : 'Base / Electronics';
      var ud = part ? UD(part[2], part[1], part[3], part[4]) : UD(o.name.replace(/_/g,' '), layer);
      var g = GROUP_OF[layer];
      o.updateMatrixWorld(true);
      var m = o.matrixWorld.clone();
      g.add(o);
      g.updateMatrixWorld(true);
      m.premultiply(new THREE.Matrix4().copy(g.matrixWorld).invert());
      m.decompose(o.position, o.quaternion, o.scale);
      if(/^Wire_Heater/.test(o.name)) heaterWires.push(o);
      o.traverse(function(n){
        if(!n.isMesh) return;
        n.userData = ud; n.castShadow = true; n.receiveShadow = true;
        if(n.material && n.material.transparent) n.material.depthWrite = false;
      });
    });
    LAYERS.forEach(function(l){
      var b = new THREE.Box3().setFromObject(l.group);
      l.labelY = isFinite(b.max.y) ? b.max.y - l.group.position.y : 0;
    });
    labelMeshes.length = 0;
    pivot.traverse(function(m){ if(m.isMesh && m.userData.label) labelMeshes.push(m); });
    buildCompLists();
  }, undefined, function(err){ console.error('[viewer] gagal memuat glb', err); });
}

// ═══ LAYER META ═════════════════════════════════════
var LAYERS = [
  {id:'lid',   name:'Lid',              group:gLid,   homeY:0, explOff:150, color:LCOL,
   comps:['Tutup PP Food-Grade','Gasket Silikon','Katup Uap (Steam Vent)','Latch Tutup (4 sisi)']},
  {id:'food',  name:'Food Chamber',     group:gFood,  homeY:0, explOff:95,  color:FCOL,
   comps:['Wadah Stainless Steel 304','Bibir Wadah (Rim)']},
  {id:'plate', name:'Heat Plate + Heater', group:gPlate, homeY:0, explOff:50,  color:PCOL,
   comps:['Pelat Distribusi Panas','Heater Film Polyimide 12 V','Lapisan Insulasi Panas','Sensor NTC (Thermistor)','Thermal Cutoff']},
  {id:'base',  name:'Base / Electronics',group:gBase, homeY:0, explOff:0,   color:BCOL,
   comps:['Bodi Base','Baterai 3S','BMS','Fuse','Kabel Wiring','LED Merah / Hijau / Putih','Port USB-C','Tombol Pemicu','Baut & Boss Pengunci']},
];
LAYERS.forEach(function(l){ l.curY = l.homeY; l.on = false; });

// ═══ SIDEBAR ════════════════════════════════════════
// Tiap nama komponen bisa diklik: layer dibongkar, kamera zoom ke bagian itu, info tampil.
var ll = document.getElementById('ll');
LAYERS.forEach(function(l){
  var d = document.createElement('div'); d.className='lc'; d.id='c-'+l.id;
  d.innerHTML =
    '<div class="lc-h"><span class="ld" style="background:'+l.color+'"></span><span class="ln">'+l.name+'</span><span class="lt">↑ DIBONGKAR</span></div>'+
    '<div class="comp-list" id="cl-'+l.id+'">'+l.comps.map(function(c){ return '<div class="ci">'+c+'</div>'; }).join('')+'</div>';
  d.querySelector('.lc-h').onclick = function(){ if(l.id!=='base') toggle(l); };
  ll.appendChild(d);
  var fl = document.createElement('div'); fl.className='fl'; fl.id='fl-'+l.id;
  fl.textContent = '↑ ' + l.name; document.body.appendChild(fl);
});
var LAYER_ID = {'Lid':'lid','Food Chamber':'food','Heat Plate + Heater':'plate','Base / Electronics':'base'};
function shortName(label){ return label.replace(/ \(.*\)$/,''); }
function buildCompLists(){
  var seen = {}, per = {lid:[],food:[],plate:[],base:[]};
  labelMeshes.forEach(function(m){ var u=m.userData; if(!seen[u.label]){ seen[u.label]=1; per[LAYER_ID[u.layer]||'base'].push(u.label); } });
  var order = PARTS.map(function(p){ return p[2]; });
  Object.keys(per).forEach(function(id){
    var list = per[id].sort(function(a,b){ var ia=order.indexOf(a), ib=order.indexOf(b); return (ia<0?99:ia)-(ib<0?99:ib); });
    var el = document.getElementById('cl-'+id);
    el.innerHTML = '';
    list.forEach(function(label){
      var c = document.createElement('button'); c.type='button'; c.className='ci'; c.dataset.label=label; c.textContent=shortName(label);
      c.onclick = function(e){ e.stopPropagation(); selectPart(selLabel===label?null:label, true); };
      el.appendChild(c);
    });
  });
}

function toggle(l){
  l.on = !l.on;
  document.getElementById('c-'+l.id).classList.toggle('on', l.on);
}
function setAll(on){
  LAYERS.forEach(function(l){ if(l.id!=='base'){ l.on=on; document.getElementById('c-'+l.id).classList.toggle('on', on); }});
}
document.getElementById('bExp').onclick = function(){ setAll(true); };
document.getElementById('bAsm').onclick = function(){ selectPart(null); setAll(false); };

// ═══ TOOLTIP ════════════════════════════════════════
var tip=document.getElementById('tip');
var labelMeshes = [];
var modelRequested = false;   // glb baru dimuat saat halaman Rakit & Bongkar pertama kali dibuka
var raycaster = new THREE.Raycaster(), mouse2 = new THREE.Vector2();
var hovLabel = null, selLabel = null, lastHT = 0;
var focusGoal = new THREE.Vector3(), focusCur = new THREE.Vector3(), zoomGoal = null, _bb = new THREE.Box3(), _sz = new THREE.Vector3(), selSize = 0;

// warna sorot: oranye = dipilih, biru = hover; housing base dibuat tembus pandang saat komponen di dalamnya dipilih
function stateOf(m){
  var lb = m.userData.label;
  if(selLabel && lb===selLabel) return 'sel';
  if(hovLabel && lb===hovLabel) return 'hov';
  if(selLabel) return 'ghost';   // x-ray: komponen lain transparan supaya yang dipilih kelihatan
  return '';
}
function refreshHL(){
  labelMeshes.forEach(function(m){
    var st = stateOf(m);
    if(m._hl === st) return;
    if(!m._orig) m._orig = m.material;
    if(m.material !== m._orig) m.material.dispose();
    m._hl = st;
    if(!st){ m.material = m._orig; m.renderOrder = 0; return; }
    var mt = m._orig.clone();
    if(st==='ghost'){ mt.transparent = true; mt.opacity = .08; mt.depthWrite = false; }
    else if(st==='sel'){ if(mt.color) mt.color.set(0xff7a1a); mt.map = null; mt.emissive = new THREE.Color(0xff5a00); mt.emissiveIntensity = .35; mt.metalness = 0; mt.roughness = .6; mt.transparent = true; mt.opacity = 1; mt.depthTest = false; mt.depthWrite = false; mt.toneMapped = false; mt.envMapIntensity = .25; }  // transparent supaya ikut digambar setelah komponen ghost
    else { mt.emissive = new THREE.Color(0x1f6feb); mt.emissiveIntensity = .3; }
    m.material = mt;
    m.renderOrder = st==='sel' ? 999 : 0;   // komponen terpilih digambar paling atas
  });
  document.querySelectorAll('.ci').forEach(function(el){
    el.classList.toggle('hl', el.dataset.label===hovLabel);
    el.classList.toggle('sel', el.dataset.label===selLabel);
  });
}
function fillTip(ud){
  document.getElementById('tname').textContent = ud.label;
  var tl = document.getElementById('tlayer');
  tl.textContent = ud.layer;
  tl.style.background = (ud.lc||'#1f6feb')+'22';
  tl.style.color = '#0B1F4B';
  document.getElementById('tdesc').textContent = ud.desc||'';
  document.getElementById('tspec').textContent = ud.spec||'';
}
function udOf(label){ for(var i=0;i<labelMeshes.length;i++) if(labelMeshes[i].userData.label===label) return labelMeshes[i].userData; return null; }
function pinTip(){
  var ud = selLabel && udOf(selLabel);
  if(!ud){ tip.classList.remove('vis','pin'); return; }
  fillTip(ud); tip.style.left=''; tip.style.top='';
  tip.classList.add('vis','pin');
}
// pilih komponen; focus=true → bongkar layer, kamera mendekat ke komponen itu
function selectPart(label, focus){
  selLabel = label;
  if(label && focus){
    setAll(true); autoRot = false; zoomGoal = 'fit';
  } else if(!label){ zoomGoal = 1.3; }
  refreshHL(); pinTip();
}
window.__selectPart = selectPart;

cv.addEventListener('mousemove', function(e){
  var now = Date.now(); if(now-lastHT < 40) return; lastHT = now;
  mouse2.set((e.clientX/innerWidth)*2-1, -(e.clientY/innerHeight)*2+1);
  raycaster.setFromCamera(mouse2, cam);
  var hits = raycaster.intersectObjects(labelMeshes.filter(function(m){ return m._hl!=='ghost'; }));
  var h = hits.length ? hits[0].object : null;
  var lb = h ? h.userData.label : null;
  if(lb !== hovLabel){ hovLabel = lb; refreshHL(); }
  if(h){
    fillTip(h.userData); tip.classList.remove('pin');
    tip.style.left = Math.min(e.clientX+16, innerWidth-260)+'px';
    tip.style.top  = Math.max(e.clientY-14, 64)+'px';
    tip.classList.add('vis');
  } else pinTip();
});
cv.addEventListener('mouseleave', function(){ if(hovLabel){ hovLabel=null; refreshHL(); } pinTip(); });

// ═══ MOUSE CONTROLS ═════════════════════════════════
var drag=false, lx=0, ly=0, rotX=.3, rotY=-.45, zoom=1.3, ltd=0;
var csX=0, csY=0, moved=false, autoRot=true;

cv.addEventListener('pointerdown', function(e){ drag=true; lx=e.clientX; ly=e.clientY; csX=e.clientX; csY=e.clientY; moved=false; autoRot=false; });
window.addEventListener('pointerup', function(e){
  if(!moved && e.target===cv){
    raycaster.setFromCamera(new THREE.Vector2((e.clientX/innerWidth)*2-1,-(e.clientY/innerHeight)*2+1), cam);
    var hits2 = raycaster.intersectObjects(labelMeshes.filter(function(m){ return m._hl!=='ghost'; }));
    selectPart(hits2.length ? hits2[0].object.userData.label : null, false);
  }
  drag=false;
});
window.addEventListener('pointermove', function(e){
  if(!drag) return;
  if(Math.abs(e.clientX-csX)>5||Math.abs(e.clientY-csY)>5) moved=true;
  rotY += (e.clientX-lx)*.005; rotX += (e.clientY-ly)*.003;
  rotX = Math.max(-.65, Math.min(.85, rotX)); lx=e.clientX; ly=e.clientY;
});
cv.addEventListener('wheel', function(e){ zoomGoal=null; zoom+=e.deltaY*.001; zoom=Math.max(.32,Math.min(3,zoom)); },{passive:true});
cv.addEventListener('touchstart', function(e){
  if(e.touches.length===1){ drag=true; lx=e.touches[0].clientX; ly=e.touches[0].clientY; autoRot=false; }
  if(e.touches.length===2) ltd=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);
},{passive:true});
cv.addEventListener('touchmove', function(e){
  e.preventDefault();
  if(e.touches.length===1&&drag){ rotY+=(e.touches[0].clientX-lx)*.005; rotX+=(e.touches[0].clientY-ly)*.003; rotX=Math.max(-.65,Math.min(.85,rotX)); lx=e.touches[0].clientX; ly=e.touches[0].clientY; }
  if(e.touches.length===2){ zoomGoal=null; var d=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY); zoom+=(ltd-d)*.005; zoom=Math.max(.32,Math.min(3,zoom)); ltd=d; }
},{passive:false});
cv.addEventListener('touchend', function(){ drag=false; });

// ═══ FLOAT LABELS ════════════════════════════════════
var _v3 = new THREE.Vector3();
function updateFL(l){
  var el = document.getElementById('fl-'+l.id);
  if(!l.on||l.id==='base'||selLabel){ el.classList.remove('vis'); return; }
  _v3.set(0, l.curY+(l.labelY||0)+10, 0).applyQuaternion(pivot.quaternion).project(cam);
  el.style.left = ((_v3.x+1)/2*innerWidth-45)+'px';
  el.style.top  = ((-_v3.y+1)/2*innerHeight-10)+'px';
  el.classList.toggle('vis', _v3.z < 1);
}

// ═══ ANIMATE ════════════════════════════════════════
window.__view3d = { active:true, resize:onR };
function frame(t){
  requestAnimationFrame(frame);
  if(!window.__view3d.active) return;        // paused on simulation tab
  if(!modelRequested && t>0){ modelRequested = true; loadModel(); }
  if(autoRot) rotY = t * .00025;
  LAYERS.forEach(function(l){
    var tgt = l.on ? l.homeY+l.explOff : l.homeY;
    l.curY += (tgt - l.curY) * .09;
    l.group.position.y = l.curY;
    updateFL(l);
  });
  var _pl = LAYERS[2]; heaterWires.forEach(function(w){ w.visible = _pl.curY < 2; });
  pivot.rotation.x = rotX; pivot.rotation.y = rotY;
  pivot.updateMatrixWorld(true);
  focusGoal.set(0,0,0);
  if(selLabel){
    _bb.makeEmpty();
    labelMeshes.forEach(function(m){ if(m.userData.label===selLabel) _bb.expandByObject(m); });
    if(!_bb.isEmpty()){ _bb.getCenter(focusGoal); _bb.getSize(_sz); selSize = Math.max(_sz.x,_sz.y,_sz.z); }
  }
  focusCur.lerp(focusGoal, .08);
  if(zoomGoal==='fit') zoomGoal = selSize ? Math.max(.3, Math.min(1.2, selSize/150 + .3)) * (innerWidth < 700 ? 2 : 1) : .8;
  if(zoomGoal!==null){ zoom += (zoomGoal-zoom)*.08; if(Math.abs(zoomGoal-zoom)<.004) zoomGoal=null; }
  cam.position.set(focusCur.x+240*zoom, focusCur.y+180*zoom, focusCur.z+340*zoom); cam.lookAt(focusCur);
  renderer.render(scene, cam);
}
frame(0);
