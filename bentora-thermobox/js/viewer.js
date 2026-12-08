
// ═══ RENDERER + SCENE ═══════════════════════════════
const cv = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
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
  cam.updateProjectionMatrix();
}
window.addEventListener('resize', onR); onR();

// ═══ LIGHTS ═════════════════════════════════════════
scene.add(new THREE.HemisphereLight(0xbfd2f5, 0x25304a, 0.8));
const sun = new THREE.DirectionalLight(0xffffff, 1.0);
sun.position.set(200, 320, 250); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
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

// ═══ HELPERS ════════════════════════════════════════
// Rounded box — using moveTo/lineTo/quadraticCurveTo (reliable, no bevel needed)
function rbGeo(w, h, d, r) {
  r = Math.min(r, w * 0.3, h * 0.3, d * 0.3);
  const hw = w / 2, hh = h / 2;
  const s = new THREE.Shape();
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 20 });
  g.translate(0, 0, -d / 2);
  g.computeVertexNormals();
  return g;
}

function mk(geo, mat, px, py, pz, rx, ry, rz, ud) {
  px=px||0; py=py||0; pz=pz||0; rx=rx||0; ry=ry||0; rz=rz||0; ud=ud||{};
  const m = new THREE.Mesh(geo, mat);
  m.position.set(px, py, pz); m.rotation.set(rx, ry, rz);
  m.castShadow = m.receiveShadow = true; m.userData = ud; return m;
}
function rb(w, h, d, r, mat, px, py, pz, ud) { return mk(rbGeo(w,h,d,r), mat, px,py,pz, 0,0,0, ud); }
function bx(w, h, d, mat, px, py, pz, ud) { return mk(new THREE.BoxGeometry(w,h,d), mat, px,py,pz, 0,0,0, ud); }
function cy(r2, h, mat, px, py, pz, rx, ud) { return mk(new THREE.CylinderGeometry(r2,r2,h,24), mat, px,py,pz, rx||0,0,0, ud); }
function sp(r2, mat, px, py, pz, ud) { return mk(new THREE.SphereGeometry(r2,16,10), mat, px,py,pz, 0,0,0, ud); }
function add(g) { for(var i=1;i<arguments.length;i++) if(arguments[i]) g.add(arguments[i]); return g; }

function wire(pts, color, r, ud) {
  r = (r || 1.4) * 1.5;
  var vecs = pts.map(function(p){return new THREE.Vector3(p[0],p[1],p[2]);});
  var curve = new THREE.CatmullRomCurve3(vecs);
  var g = new THREE.TubeGeometry(curve, 40, r, 10, false);
  var m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({color:color,emissive:new THREE.Color(color),emissiveIntensity:.28,roughness:.55,metalness:.1}));
  m.castShadow = true; if(ud) m.userData = ud; return m;
}

// ═══ MATERIALS ══════════════════════════════════════
var M = {
  body:  new THREE.MeshStandardMaterial({color:0x2b2f36,roughness:.52,metalness:.42}),
  shell: new THREE.MeshPhysicalMaterial({color:0x8794a8,transparent:true,opacity:.22,roughness:.18,metalness:.4,side:THREE.DoubleSide,depthWrite:false}),
  steel: new THREE.MeshStandardMaterial({color:0xc8ced8,roughness:.22,metalness:.85}),
  steelT:new THREE.MeshPhysicalMaterial({color:0xcdd3dd,transparent:true,opacity:.4,roughness:.16,metalness:.6,side:THREE.DoubleSide,depthWrite:false}),
  stD:   new THREE.MeshStandardMaterial({color:0x9fa4ad,roughness:.28,metalness:.78}),
  alum:  new THREE.MeshStandardMaterial({color:0xb5b9bc,roughness:.38,metalness:.72}),
  heater: new THREE.MeshStandardMaterial({color:0xe8c590,roughness:.88,metalness:0}),
  batt:  new THREE.MeshStandardMaterial({color:0x1a3a7a,roughness:.45,metalness:.25}),
  bms:   new THREE.MeshStandardMaterial({color:0x2a7236,roughness:.68,metalness:.18}),
  pcbt:  new THREE.MeshStandardMaterial({color:0xf0e040,roughness:.8,metalness:0}),
  lid:   new THREE.MeshPhysicalMaterial({color:0xd0dcee,transparent:true,opacity:.42,roughness:.06,metalness:0}),
  gold:  new THREE.MeshStandardMaterial({color:0xd2b98c,roughness:.36,metalness:.58}),
  rub:   new THREE.MeshStandardMaterial({color:0x181a1e,roughness:.95,metalness:0}),
  dark:  new THREE.MeshStandardMaterial({color:0x1a1c20,roughness:.72,metalness:.22}),
  lr:    new THREE.MeshStandardMaterial({color:0xff3030,emissive:new THREE.Color(0xff0000),emissiveIntensity:.95,roughness:.12}),
  lg:    new THREE.MeshStandardMaterial({color:0x20d060,emissive:new THREE.Color(0x00ee44),emissiveIntensity:.95,roughness:.12}),
  lw:    new THREE.MeshStandardMaterial({color:0xf8f8ff,emissive:new THREE.Color(0xffffff),emissiveIntensity:.6,roughness:.1}),
  rice:  new THREE.MeshStandardMaterial({color:0xf5f0e0,roughness:.88}),
  brok:  new THREE.MeshStandardMaterial({color:0x2d8a2d,roughness:.85}),
  carr:  new THREE.MeshStandardMaterial({color:0xff8c20,roughness:.8}),
  egg:   new THREE.MeshStandardMaterial({color:0xfff8e8,roughness:.7}),
};

// ═══ DIMENSIONS ═════════════════════════════════════
var BW=190, BD=130, BH=22, FH=41, LH=9, TOT=72;
var BASE_Y = -TOT/2 + BH/2;           // -25
var FOOD_Y = -TOT/2 + BH + FH/2;      //  6.5
var PLT_Y  = -TOT/2 + BH + 1.5;       // -12.5
var LID_Y  = -TOT/2 + BH + FH + LH/2; //  31.5

var LCOL = '#7ec8e3', FCOL = '#c8ced8', PCOL = '#b5b9bc', BCOL = '#1a3a7a';

var pivot = new THREE.Group(); scene.add(pivot);

// ═══ LID ════════════════════════════════════════════
var gLid = new THREE.Group(); gLid.position.y = LID_Y;

add(gLid, rb(BW, LH, BD, 4.5, M.lid, 0,0,0,
  {label:'Tutup PP Food-Grade (Transparan)',layer:'Lid',lc:LCOL,
   desc:'Tutup polypropylene bening supaya isi makanan terlihat tanpa dibuka · tahan sampai 120°C · tidak melepas mikroplastik saat dipanaskan',
   spec:'Material: PP food-grade · gasket silikon di bagian dalam · sekali tekan buka/tutup'}));

var LF=7;
add(gLid,
  bx(BW,LH+2,LF,M.body, 0,0, BD/2-LF/2),
  bx(BW,LH+2,LF,M.body, 0,0,-BD/2+LF/2),
  bx(LF,LH+2,BD,M.body, -BW/2+LF/2,0,0),
  bx(LF,LH+2,BD,M.body,  BW/2-LF/2,0,0)
);

add(gLid,
  rb(36,5,16,3, M.gold, BW*.22, LH/2+2.5, 0,
    {label:'Katup Uap (Steam Vent)',layer:'Lid',lc:LCOL,
     desc:'Geser untuk mengatur pelepasan uap saat proses pemanasan · mencegah tekanan berlebih',
     spec:'Posisi buka = uap keluar bebas · tutup = tekanan minimal'}),
  bx(24,3,5,M.dark, BW*.22, LH/2+2.5, 0)
);

add(gLid, rb(60,9,22,4, M.gold, 0, LH/2+4.5, 0,
  {label:'Handle & Latch Tutup',layer:'Lid',lc:LCOL,
   desc:'Pegangan buka-tutup · mengunci tutup ke bodi food chamber saat dibawa',
   spec:'PP food-grade · satu tangan open/close'}));

var hingeUD = {label:'Engsel (Hinge)',layer:'Lid',lc:LCOL,
  desc:'3 engsel di sisi belakang · menghubungkan tutup ke bodi food chamber · pembukaan 180°',
  spec:'Stainless steel · 3 titik untuk distribusi beban merata'};
add(gLid,
  rb(14,10,10,3,M.gold,-62,0,BD/2+1,hingeUD),
  rb(14,10,10,3,M.gold,  0,0,BD/2+1,hingeUD),
  rb(14,10,10,3,M.gold, 62,0,BD/2+1,hingeUD)
);
// Gasket strip
add(gLid, bx(BW-6,2,BD-6, new THREE.MeshStandardMaterial({color:0x444444,roughness:.95}), 0,-LH/2+1,0));
pivot.add(gLid);

// ═══ FOOD CHAMBER ═══════════════════════════════════
var gFood = new THREE.Group(); gFood.position.y = FOOD_Y;

add(gFood, rb(BW,FH,BD,16, M.shell, 0,0,0,
  {label:'Bodi Outer Food Chamber',layer:'Food Chamber',lc:FCOL,
   desc:'Outer shell Stainless Steel 304 (ditampilkan tembus pandang agar isi terlihat) · menampung ruang makanan dan menahan suhu',
   spec:'190×130×41mm · SS 304 · ketebalan dinding 2.5mm · finishing powder coating'}));

add(gFood, rb(BW-7,FH-5,BD-7,10, M.steelT, 0,1.5,0,
  {label:'Ruang Dalam (Inner Chamber)',layer:'Food Chamber',lc:FCOL,
   desc:'Wadah makanan utama · Stainless Steel 304 food-grade · bebas BPA · tidak melepas mikroplastik · mudah dicuci',
   spec:'Kapasitas ~756ml · 180×120×35mm inner · 2 kompartemen (nasi + lauk)'}));

add(gFood, rb(4,FH-7,BD-12,2, M.stD, BW*.13,1.5,0,
  {label:'Sekat Kompartemen',layer:'Food Chamber',lc:FCOL,
   desc:'Memisahkan kompartemen NASI (kiri, lebih besar ~500ml) dan LAUK (kanan, lebih kecil ~250ml)',
   spec:'Stainless 304 · ketebalan 4mm · meminimalkan cross-contamination'}));

var claspUD = {label:'Clasp / Pengunci Depan',layer:'Food Chamber',lc:FCOL,
  desc:'2 pengunci di sisi depan · menjaga tutup tertutup rapat saat dibawa dan saat pemanasan · mencegah kebocoran',
  spec:'2 unit · finishing champagne · quick-release satu tangan'};
add(gFood,
  rb(26,17,12,3,M.gold,-BW/4,-FH*.07,-BD/2-6,claspUD),
  bx(16,8,4,M.dark,-BW/4,-FH*.07,-BD/2-5),
  rb(26,17,12,3,M.gold, BW/4,-FH*.07,-BD/2-6,claspUD),
  bx(16,8,4,M.dark, BW/4,-FH*.07,-BD/2-5)
);

// Decorative rim at top
add(gFood, bx(BW+2,2,BD+2,M.gold, 0,FH/2+1,0));

// — FOOD CONTENT —
// Rice base
add(gFood, rb(85,5,116,3, new THREE.MeshStandardMaterial({color:0xeeeade,roughness:.85}), -35,FH/2-12,0,
  {label:'Nasi (Visualisasi)',layer:'Food Chamber',lc:FCOL,
   desc:'Kompartemen BESAR (kiri) → nasi / makanan utama · kapasitas ~500ml · dipanaskan dari dasar via heat plate',
   spec:'Target suhu 45–55°C · ≈10,5–15,7 menit per sesi'}));

// Rice grains (simple spheres, avoid InstancedMesh)
var grainPositions = [
  [-75,FH/2-9,-50],[-63,FH/2-9,-38],[-51,FH/2-9,-26],[-39,FH/2-9,-50],[-27,FH/2-9,-38],
  [-75,FH/2-9,-14],[-63,FH/2-9, -2],[-51,FH/2-9, 10],[-39,FH/2-9,-14],[-27,FH/2-9, -2],
  [-75,FH/2-9, 22],[-63,FH/2-9, 34],[-51,FH/2-9, 46],[-39,FH/2-9, 22],[-27,FH/2-9, 34],
  [-15,FH/2-9,-38],  [-3,FH/2-9,-26], [ 9,FH/2-9,-50],[-15,FH/2-9, 10],[ -3,FH/2-9, 22],
];
var grGeo = new THREE.SphereGeometry(3,8,6);
grainPositions.forEach(function(p){
  var gm = new THREE.Mesh(grGeo, M.rice);
  gm.position.set(p[0],p[1]+1,p[2]);
  gm.scale.set(1,.6,1.7);
  gm.castShadow = true;
  gFood.add(gm);
});

// Broccoli
add(gFood,
  sp(10,M.brok, 48,FH/2-10,-30, {label:'Brokoli (Visualisasi Lauk)',layer:'Food Chamber',lc:FCOL,desc:'Kompartemen KECIL (kanan) → lauk · ~250ml · terpisah dari nasi oleh sekat',spec:''}),
  sp(9,M.brok,  55,FH/2-10,-16, {label:'Brokoli (Visualisasi Lauk)',layer:'Food Chamber',lc:FCOL,desc:'Kompartemen KECIL (kanan) → lauk · ~250ml · terpisah dari nasi oleh sekat',spec:''}),
  sp(8,M.brok,  42,FH/2-10,-16, {label:'Brokoli (Visualisasi Lauk)',layer:'Food Chamber',lc:FCOL,desc:'Kompartemen KECIL (kanan) → lauk · ~250ml · terpisah dari nasi oleh sekat',spec:''})
);
// Carrot slices
add(gFood,
  cy(9,5,M.carr, 62,FH/2-10,-10,0, {label:'Wortel (Visualisasi Lauk)',layer:'Food Chamber',lc:FCOL,desc:'Lauk dalam kompartemen kecil kanan',spec:''}),
  cy(9,5,M.carr, 60,FH/2-10, 10,0, {label:'Wortel (Visualisasi Lauk)',layer:'Food Chamber',lc:FCOL,desc:'Lauk dalam kompartemen kecil kanan',spec:''}),
  cy(9,5,M.carr, 62,FH/2-10, 30,0, {label:'Wortel (Visualisasi Lauk)',layer:'Food Chamber',lc:FCOL,desc:'Lauk dalam kompartemen kecil kanan',spec:''})
);
// Protein (tofu/egg)
add(gFood, sp(10,M.egg, 54,FH/2-10,46, {label:'Protein (Visualisasi Lauk)',layer:'Food Chamber',lc:FCOL,
  desc:'Telur / tahu putih sebagai protein di kompartemen kecil kanan',spec:''}));

pivot.add(gFood);

// ═══ HEAT PLATE + HEATER FILM POLYIMIDE ══════════════════════════════
var gPlate = new THREE.Group(); gPlate.position.y = PLT_Y;

add(gPlate, rb(BW-6,3,BD-6,3, M.alum, 0,0,0,
  {label:'Pelat Distribusi Panas',layer:'Heat Plate + Heater',lc:PCOL,
   desc:'Aluminium seri 1050 · menyebarkan panas dari heater polyimide secara merata ke seluruh dasar ruang makanan · kontak langsung dengan inner chamber SS 304',
   spec:'Konduktivitas termal 205 W/m·K · tebal 3mm · full coverage'}));

add(gPlate, rb(BW*.62,9,BD*.72,6, M.heater, 0,-6,0,
  {label:'Heater Film Polyimide 12 V',layer:'Heat Plate + Heater',lc:PCOL,
   desc:'Heater film polyimide 12 V · daya dikendalikan lewat NTC + MOSFET/PWM agar suhu makanan stabil di target · dilindungi thermal cutoff',
   spec:'12 V · controlled heating power target ±60 W'}));

add(gPlate, bx(BW*.62,1,BD*.72, M.alum, 0,-1.5,0));

add(gPlate, cy(5,2, new THREE.MeshStandardMaterial({color:0x2255aa,roughness:.5}), -30,-1.5,20,0,
  {label:'Sensor NTC (Thermistor)',layer:'Heat Plate + Heater',lc:PCOL,
   desc:'Memantau suhu baterai dan elemen pemanas secara real-time · memberi sinyal ke kontrol MOSFET/PWM dan BMS jika suhu melebihi batas aman · thermal cutoff sebagai pengaman cadangan',
   spec:'Kontrol: NTC + MOSFET/PWM · proteksi: BMS 3S + thermal cutoff + fuse'}));

pivot.add(gPlate);

// ═══ BASE / ELECTRONICS ═════════════════════════════
var gBase = new THREE.Group(); gBase.position.y = BASE_Y;

add(gBase, rb(BW,BH,BD,14, M.shell, 0,0,0,
  {label:'Bodi Base (Housing Elektronik)',layer:'Base / Electronics',lc:BCOL,
   desc:'Outer shell Stainless Steel 304 (ditampilkan tembus pandang agar baterai, BMS, dan kabel terlihat) · melindungi komponen elektronik dari benturan, air, dan debu',
   spec:'SS 304 · ketebalan dinding 2.5mm · total tinggi base 22mm'}));

add(gBase, rb(158,14,108,8, M.batt, 0,-3.5,0,
  {label:'Baterai 3S',layer:'Base / Electronics',lc:BCOL,
   desc:'Sumber daya utama · diisi ulang lewat USB-C · estimasi simulasi ≈3,88–5,83 sesi pemanasan per pengisian penuh',
   spec:'3S · 11,1 V · 5500 mAh · 61,05 Wh'}));

add(gBase, bx(158,1.5,20, new THREE.MeshStandardMaterial({color:0x0055aa}), 0,3.5,-44));

add(gBase, rb(78,5,56,2, M.bms, 20,4,30,
  {label:'BMS – Battery Management System',layer:'Base / Electronics',lc:BCOL,
   desc:'Memantau tegangan, arus, dan suhu baterai secara real-time · memutus aliran listrik otomatis jika ada anomali untuk mencegah thermal runaway',
   spec:'BMS 3S · overvoltage / overcurrent / overtemperature / short circuit'}));

for(var ti=-15;ti<=15;ti+=15){
  add(gBase, bx(60,1.5,2,M.pcbt, 20,7,ti+30));
}

add(gBase, cy(5,10, new THREE.MeshStandardMaterial({color:0xddaa00,roughness:.5,metalness:.2}), -50,5,30,Math.PI/2,
  {label:'Fuse (Sekering)',layer:'Base / Electronics',lc:BCOL,
   desc:'Memutus sirkuit jika terjadi arus berlebih · lapisan proteksi pertama sebelum BMS · non-resettable (pengganti saat putus)',
   spec:'Rating arus disesuaikan beban heater ±60 W (12 V) · proteksi bersama BMS 3S + thermal cutoff'}));

// Wires/cables
add(gBase,
  wire([[75,3,0],[55,5,8],[35,5,15],[20,4,25]],     0xdd2222, 2,
    {label:'Kabel Merah (+) Baterai → BMS',layer:'Base / Electronics',lc:BCOL,
     desc:'Jalur positif dari baterai 3S menuju modul BMS · membawa arus utama saat pemanasan',spec:'Kabel power positif · warna merah'}),
  wire([[75,2,-12],[55,3,-6],[35,3,10],[20,2,25]],   0x222222, 2,
    {label:'Kabel Hitam (−) Baterai → BMS',layer:'Base / Electronics',lc:BCOL,
     desc:'Jalur negatif / ground dari baterai 3S menuju modul BMS',spec:'Kabel power negatif · warna hitam'}),
  wire([[58,7,25],[50,8,15],[30,9,5],[0,10,0]],       0xff8800, 1.8,
    {label:'Kabel Oranye BMS → Heater Polyimide',layer:'Base / Electronics',lc:BCOL,
     desc:'Menyalurkan daya dari BMS ke heater polyimide (lewat MOSFET/PWM) saat tombol ditekan',spec:'Jalur daya pemanas · warna oranye'}),
  wire([[20,5,25],[0,4,10],[-35,2,-20],[-52,-5,-60]], 0xeeeeee, 1.5,
    {label:'Kabel Putih BMS → Port USB-C',layer:'Base / Electronics',lc:BCOL,
     desc:'Jalur pengisian daya dari port USB-C masuk ke BMS lalu ke baterai',spec:'Jalur charging · warna putih'}),
  wire([[-19,5,25],[-35,4,0],[-55,2,-35],[-63,-2,-58]],0xffff00,1.0,
    {label:'Kabel Kuning BMS → Indikator LED',layer:'Base / Electronics',lc:BCOL,
     desc:'Mengirim sinyal status dari BMS ke tiga LED indikator (merah / hijau / putih)',spec:'Jalur sinyal LED · warna kuning'})
);

// LEDs
var ledDefs = [
  [-BW/2+30, M.lr, 'LED Merah – Charging',
   'Menyala saat baterai diisi daya melalui USB-C · warna merah = sedang charging, belum siap pakai · mati otomatis saat baterai penuh',
   'Terus menyala saat charging · mati saat 100% · waktu pengisian belum ditentukan'],
  [-BW/2+42, M.lg, 'LED Hijau – Siap Makan',
   'Menyala saat suhu makanan sudah mencapai 45–55°C · sesi pemanasan selesai · makanan siap dimakan!',
   'Menyala setelah ≈10,5–15,7 menit pemanasan (estimasi) · tanda suhu target tercapai'],
  [-BW/2+54, M.lw, 'LED Putih – Pemanasan Aktif',
   'Berkedip/menyala saat proses pemanasan sedang berjalan aktif · menandakan sistem bekerja',
   'Mati saat sesi selesai → LED Hijau menyala · atau mati jika tombol ditekan lagi'],
];
ledDefs.forEach(function(ld){
  var lx=ld[0], lmat=ld[1], lname=ld[2], ldesc=ld[3], lspec=ld[4];
  var ledUD = {label:lname,layer:'Base / Electronics',lc:BCOL,desc:ldesc,spec:lspec};
  add(gBase, cy(2.6,5.5,lmat, lx,-BH*.07,-BD/2,Math.PI/2, ledUD));
  var pl = new THREE.PointLight(lmat.color.getHex(), 0.6, 20);
  pl.position.set(lx, -BH*.07, -BD/2+1);
  gBase.add(pl);
});

// USB-C
add(gBase,
  rb(14,6,5,2, M.dark, -BW/2+42,-BH*.28,-BD/2-2,
    {label:'Port USB-C',layer:'Base / Electronics',lc:BCOL,
     desc:'Pengisian daya baterai 3S · standar universal kompatibel charger smartphone / laptop · tidak perlu kabel proprietary',
     spec:'Daya & waktu pengisian belum ditentukan · tertanam di base'}),
  bx(10,3.5,2,M.steel, -BW/2+42,-BH*.28,-BD/2-1.5)
);

// Power button
add(gBase,
  rb(10,10,6,3, M.dark, BW/2-26,-BH*.07,-BD/2-3,
    {label:'Tombol Pemicu (Power Button)',layer:'Base / Electronics',lc:BCOL,
     desc:'Tekan sekali → mengaktifkan aliran daya dari baterai ke heater polyimide. Produk mulai memanaskan makanan. Tekan lagi → matikan sebelum selesai',
     spec:'Single press → start heating · LED putih menyala · press again → stop'}),
  cy(3,2.5,M.steel, BW/2-26,-BH*.08,-BD/2-1,Math.PI/2)
);

// Rubber feet
var footPositions = [[-80,-50],[80,-50],[-80,50],[80,50]];
footPositions.forEach(function(fp){
  var fx=fp[0], fz=fp[1];
  add(gBase,
    cy(7,8,M.rub, fx,-BH/2-4,fz,0,
      {label:'Rubber Feet (Kaki Karet)',layer:'Base / Electronics',lc:BCOL,
       desc:'4 kaki karet di sudut bawah · anti-slip di meja · mencegah panas langsung ke permukaan · melindungi base dari goresan',
       spec:'4 unit · tinggi 8mm · diameter 14mm · material EPDM · food-safe'}),
    mk(new THREE.TorusGeometry(7,1.8,8,20), M.dark, fx,-BH/2+1,fz, Math.PI/2,0,0)
  );
});
pivot.add(gBase);

// ═══ LAYER META ═════════════════════════════════════
var LAYERS = [
  {id:'lid',   name:'Lid',              group:gLid,   homeY:LID_Y,  explOff:120, color:LCOL,
   comps:['Tutup PP Food-Grade','Handle & Latch Tutup','Katup Uap (Steam Vent)','Engsel (Hinge)']},
  {id:'food',  name:'Food Chamber',     group:gFood,  homeY:FOOD_Y, explOff:65,  color:FCOL,
   comps:['Bodi Outer Food Chamber','Ruang Dalam (Inner Chamber)','Sekat Kompartemen','Clasp / Pengunci Depan','Visualisasi Makanan']},
  {id:'plate', name:'Heat Plate + Heater', group:gPlate, homeY:PLT_Y,  explOff:30,  color:PCOL,
   comps:['Pelat Distribusi Panas','Polyimide Flexible Heater 12 V','Sensor NTC (Thermistor)']},
  {id:'base',  name:'Base / Electronics',group:gBase, homeY:BASE_Y, explOff:0,   color:BCOL,
   comps:['Bodi Base','Baterai 3S','BMS','Fuse','Kabel Wiring (5 jalur)','LED Merah / Hijau / Putih','Port USB-C','Tombol Pemicu','Rubber Feet x4']},
];
LAYERS.forEach(function(l){ l.curY = l.homeY; l.on = false; });

// ═══ SIDEBAR ════════════════════════════════════════
var ll = document.getElementById('ll');
LAYERS.forEach(function(l){
  var d = document.createElement('div'); d.className='lc'; d.id='c-'+l.id;
  var compHTML = l.comps.map(function(c){ return '<div class="ci" data-comp="'+c+'">· '+c+'</div>'; }).join('');
  d.innerHTML =
    '<div class="lc-h"><span class="ld" style="background:'+l.color+'"></span><span class="ln">'+l.name+'</span><span class="lt">↑ DETACHED</span></div>'+
    '<div class="li">'+l.comps.length+' komponen</div>'+
    '<div class="comp-list">'+compHTML+'</div>';
  d.onclick = function(){ if(l.id!=='base') toggle(l); };
  ll.appendChild(d);
  var fl = document.createElement('div'); fl.className='fl'; fl.id='fl-'+l.id;
  fl.textContent = '↑ ' + l.name; document.body.appendChild(fl);
});

function toggle(l){
  l.on = !l.on;
  document.getElementById('c-'+l.id).classList.toggle('on', l.on);
}
document.getElementById('bExp').onclick = function(){
  LAYERS.forEach(function(l){ if(l.id!=='base'){ l.on=true; document.getElementById('c-'+l.id).classList.add('on'); }});
};
document.getElementById('bAsm').onclick = function(){
  LAYERS.forEach(function(l){ l.on=false; document.getElementById('c-'+l.id).classList.remove('on'); });
};

// ═══ TOOLTIP ════════════════════════════════════════
var tip=document.getElementById('tip');
var labelMeshes = [];
pivot.traverse(function(m){ if(m.isMesh && m.userData.label) labelMeshes.push(m); });
var raycaster = new THREE.Raycaster(), mouse2 = new THREE.Vector2();
var hovM = null, lastHT = 0;

cv.addEventListener('mousemove', function(e){
  var now = Date.now(); if(now-lastHT < 40) return; lastHT = now;
  mouse2.set((e.clientX/innerWidth)*2-1, -(e.clientY/innerHeight)*2+1);
  raycaster.setFromCamera(mouse2, cam);
  var hits = raycaster.intersectObjects(labelMeshes);
  if(hits.length){
    var h = hits[0].object;
    if(h !== hovM){
      if(hovM && hovM._origEI !== undefined) hovM.material.emissiveIntensity = hovM._origEI;
      hovM = h;
      hovM._origEI = hovM.material.emissiveIntensity || 0;
      hovM.material = hovM.material.clone();
      hovM.material.emissive = new THREE.Color(0x1f6feb);
      hovM.material.emissiveIntensity = Math.max(hovM._origEI, 0.3);
    }
    var ud = h.userData;
    document.getElementById('tname').textContent = ud.label;
    var tl = document.getElementById('tlayer');
    tl.textContent = ud.layer;
    tl.style.background = (ud.lc||'#1f6feb')+'22';
    tl.style.color = ud.lc||'#58a6ff';
    document.getElementById('tdesc').textContent = ud.desc||'';
    document.getElementById('tspec').textContent = ud.spec||'';
    tip.style.left = Math.min(e.clientX+16, innerWidth-240)+'px';
    tip.style.top  = Math.max(e.clientY-14, 10)+'px';
    tip.classList.add('vis');
    document.querySelectorAll('.ci').forEach(function(el){
      el.classList.toggle('hl', ud.label && el.dataset.comp && ud.label.indexOf(el.dataset.comp.split(' ')[0])>=0);
    });
  } else {
    if(hovM){ hovM.material.emissiveIntensity = hovM._origEI||0; hovM=null; }
    tip.classList.remove('vis');
    document.querySelectorAll('.ci').forEach(function(el){ el.classList.remove('hl'); });
  }
});
cv.addEventListener('mouseleave', function(){ tip.classList.remove('vis'); });

// ═══ MOUSE CONTROLS ═════════════════════════════════
var drag=false, lx=0, ly=0, rotX=.3, rotY=-.45, zoom=1, ltd=0;
var csX=0, csY=0, moved=false, autoRot=true;

cv.addEventListener('pointerdown', function(e){ drag=true; lx=e.clientX; ly=e.clientY; csX=e.clientX; csY=e.clientY; moved=false; autoRot=false; });
window.addEventListener('pointerup', function(e){
  if(!moved && e.target===cv){
    raycaster.setFromCamera(new THREE.Vector2((e.clientX/innerWidth)*2-1,-(e.clientY/innerHeight)*2+1), cam);
    var allMeshes=[]; pivot.traverse(function(m){ if(m.isMesh) allMeshes.push(m); });
    var hits2 = raycaster.intersectObjects(allMeshes);
    if(hits2.length){
      var hit = hits2[0].object;
      LAYERS.forEach(function(l){
        var found=false; l.group.traverse(function(c){ if(c===hit)found=true; });
        if(found && l.id!=='base') toggle(l);
      });
    }
  }
  drag=false;
});
window.addEventListener('pointermove', function(e){
  if(!drag) return;
  if(Math.abs(e.clientX-csX)>5||Math.abs(e.clientY-csY)>5) moved=true;
  rotY += (e.clientX-lx)*.005; rotX += (e.clientY-ly)*.003;
  rotX = Math.max(-.65, Math.min(.85, rotX)); lx=e.clientX; ly=e.clientY;
});
cv.addEventListener('wheel', function(e){ zoom+=e.deltaY*.001; zoom=Math.max(.32,Math.min(3,zoom)); },{passive:true});
cv.addEventListener('touchstart', function(e){
  if(e.touches.length===1){ drag=true; lx=e.touches[0].clientX; ly=e.touches[0].clientY; autoRot=false; }
  if(e.touches.length===2) ltd=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);
},{passive:true});
cv.addEventListener('touchmove', function(e){
  e.preventDefault();
  if(e.touches.length===1&&drag){ rotY+=(e.touches[0].clientX-lx)*.005; rotX+=(e.touches[0].clientY-ly)*.003; rotX=Math.max(-.65,Math.min(.85,rotX)); lx=e.touches[0].clientX; ly=e.touches[0].clientY; }
  if(e.touches.length===2){ var d=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY); zoom+=(ltd-d)*.005; zoom=Math.max(.32,Math.min(3,zoom)); ltd=d; }
},{passive:false});
cv.addEventListener('touchend', function(){ drag=false; });

// ═══ FLOAT LABELS ════════════════════════════════════
var _v3 = new THREE.Vector3();
function updateFL(l){
  var el = document.getElementById('fl-'+l.id);
  if(!l.on||l.id==='base'){ el.classList.remove('vis'); return; }
  _v3.set(0, l.curY+l.explOff*.35+30, 0).applyQuaternion(pivot.quaternion).project(cam);
  el.style.left = ((_v3.x+1)/2*innerWidth-45)+'px';
  el.style.top  = ((-_v3.y+1)/2*innerHeight-10)+'px';
  el.classList.toggle('vis', _v3.z < 1);
}

// ═══ ANIMATE ════════════════════════════════════════
window.__view3d = { active:true, resize:onR };
function frame(t){
  requestAnimationFrame(frame);
  if(!window.__view3d.active) return;        // paused on simulation tab
  if(autoRot) rotY = t * .00025;
  LAYERS.forEach(function(l){
    var tgt = l.on ? l.homeY+l.explOff : l.homeY;
    l.curY += (tgt - l.curY) * .09;
    l.group.position.y = l.curY;
    updateFL(l);
  });
  pivot.rotation.x = rotX; pivot.rotation.y = rotY;
  cam.position.set(240*zoom, 180*zoom, 340*zoom); cam.lookAt(0,0,0);
  renderer.render(scene, cam);
}
frame(0);
