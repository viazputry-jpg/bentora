// ===== SCROLL 3D HERO =====
// ThermoBox (assets/bentora_thermobox.glb) berputar dan "exploded" mengikuti scroll di homepage.
// Animasi exploded di-bake di Blender (160 frame @30fps): rakit 0s -> terbongkar penuh ~2.33s -> rakit lagi 5.33s.
// Di sini kita hanya pakai paruh pertama (0 -> PEAK) dan menggerakkannya sesuai posisi scroll.
(function(){
  var section=document.getElementById('scrolly');
  var canvas=document.getElementById('scrollyCanvas');
  var home=document.getElementById('home');
  if(!section||!canvas||!home||!window.THREE||!THREE.GLTFLoader) return;

  var PEAK=2.3;                 // detik: posisi terbongkar penuh di animasi glb
  var EXPLODE_FROM=0.16, EXPLODE_TO=0.36;   // bagian scroll (0..1) tempat animasi bongkar berjalan
  var caps=[].slice.call(section.querySelectorAll('.scap'));
  var bar=document.getElementById('scrollyBar');
  var loadEl=document.getElementById('scrollyLoad');
  var glow=section.querySelector('.scrolly-glow');
  var heroTxt=document.getElementById('scrollyHero');
  var fadeEl=document.getElementById('scrollyFade');
  var goBtn=document.getElementById('scrollyGo');
  if(goBtn) goBtn.onclick=function(){ var b=document.getElementById('goView'); if(b) b.click(); };

  var renderer=new THREE.WebGLRenderer({canvas:canvas,antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));
  renderer.outputEncoding=THREE.sRGBEncoding;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.05;
  renderer.setClearColor(0x000000,0);

  var scene=new THREE.Scene();
  var pmrem=new THREE.PMREMGenerator(renderer);
  scene.environment=pmrem.fromScene(new THREE.RoomEnvironment(),0.04).texture;
  var key=new THREE.DirectionalLight(0xffffff,1.1); key.position.set(2,3,2); scene.add(key);
  scene.add(new THREE.HemisphereLight(0xffffff,0xc9d6ee,0.35));

  var camera=new THREE.PerspectiveCamera(30,1,0.01,50);
  var pivot=new THREE.Group(); scene.add(pivot);
  var mixer=null, model=null, radius=0.2, center=new THREE.Vector3(), heaterWires=[];

  var cur=0, target=0, ready=false, dirty=true;
  // titik fokus kamera per komponen (diisi setelah glb dimuat), dicocokkan dengan nama objek Blender
  var FOCUS=[
    {re:/^(Lid_|Latch_)/, y:0, r:0.1},
    {re:/^Tray_/, y:0, r:0.1},
    {re:/^(Heat_|Polyimide|Heater_|NTC|Thermal)/, y:0, r:0.1},
    {re:/^(Base_|Battery|BMS|Fuse|USBC|Wire)/, y:0, r:0.1}
  ];
  var CROP=0.82;   // < 1 = komponen sedikit kepotong layar (lebih dekat)
  // [progress scroll, fokus]: -1 = seluruh produk, 0..3 = indeks FOCUS
  var KEYS=[[0,-1],[0.34,-1],[0.40,0],[0.45,0],[0.52,1],[0.60,1],[0.67,2],[0.75,2],[0.83,3],[1,3]];
  function focusAt(p){
    function val(k){ return k<0?{y:0,r:radius}:{y:FOCUS[k].y,r:FOCUS[k].r*CROP}; }
    for(var i=1;i<KEYS.length;i++){
      if(p<=KEYS[i][0]){
        var a=val(KEYS[i-1][1]), b=val(KEYS[i][1]);
        var t=(p-KEYS[i-1][0])/((KEYS[i][0]-KEYS[i-1][0])||1); t=t*t*(3-2*t);
        return {y:lerp(a.y,b.y,t), r:lerp(a.r,b.r,t)};
      }
    }
    return val(KEYS[KEYS.length-1][1]);
  }
  function clamp(v,a,b){return v<a?a:v>b?b:v;}
  function ease(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;}
  function lerp(a,b,t){return a+(b-a)*t;}

  function load(){
    new THREE.GLTFLoader().load('assets/bentora_thermobox.glb',function(gltf){
      model=gltf.scene;
      mixer=new THREE.AnimationMixer(model);
      gltf.animations.forEach(function(c){ mixer.clipAction(c).play(); });
      model.traverse(function(o){
        if(/^Wire_Heater/.test(o.name)) heaterWires.push(o);   // kabel heater tidak ikut melar di glb -> disembunyikan saat dibongkar
        if(o.isMesh && o.material && o.material.transparent) o.material.depthWrite=false;
      });
      // ukur model saat terbongkar penuh supaya kamera selalu muat
      mixer.setTime(PEAK); model.updateMatrixWorld(true);
      var box=new THREE.Box3().setFromObject(model), sph=new THREE.Sphere();
      box.getBoundingSphere(sph); radius=sph.radius;
      mixer.setTime(0); model.updateMatrixWorld(true);
      new THREE.Box3().setFromObject(model).getCenter(center);
      center.y=lerp(center.y,sph.center.y,0.5);
      model.position.sub(center);
      pivot.add(model);
      // ukur tiap kelompok komponen saat terbongkar penuh -> titik fokus kamera
      var rx=pivot.rotation.x, ry=pivot.rotation.y; pivot.rotation.set(0,0,0);
      mixer.setTime(PEAK); pivot.updateMatrixWorld(true);
      FOCUS.forEach(function(f){
        var b=new THREE.Box3();
        model.children.forEach(function(o){ if(f.re.test(o.name)) b.expandByObject(o); });
        if(b.isEmpty()) return;
        var sp=new THREE.Sphere(); b.getBoundingSphere(sp);
        f.y=sp.center.y; f.r=sp.radius;
      });
      mixer.setTime(0); pivot.rotation.set(rx,ry,0);
      ready=true; dirty=true;
      if(loadEl) loadEl.style.display='none';
    },undefined,function(err){
      console.error('[scroll-hero] gagal memuat glb',err);
      if(loadEl) loadEl.textContent='Model 3D gagal dimuat.';
    });
  }

  function resize(){
    var w=canvas.clientWidth, h=canvas.clientHeight;
    if(!w||!h) return;
    renderer.setSize(w,h,false);
    camera.aspect=w/h; camera.updateProjectionMatrix();
    dirty=true;
  }

  function progress(){
    var r=section.getBoundingClientRect(), hr=home.getBoundingClientRect();
    var total=r.height-(hr.height);
    return total>0?clamp((hr.top-r.top)/total,0,1):0;
  }
  function visible(){
    if(home.style.display==='none') return false;
    var r=section.getBoundingClientRect();
    return r.bottom>0 && r.top<innerHeight;
  }

  function apply(p){
    var e=ease(clamp((p-EXPLODE_FROM)/(EXPLODE_TO-EXPLODE_FROM),0,1));
    if(mixer){ mixer.setTime(e*PEAK); }
    heaterWires.forEach(function(o){ o.visible=e<0.04; });

    // putaran: 3/4 depan -> berputar ~1,25 putaran selama scroll
    pivot.rotation.y=-0.55+p*Math.PI*2.5;
    pivot.rotation.x=0;
    // kamera naik sedikit saat terbongkar supaya lapisan terlihat
    var fc=focusAt(p);
    var elev=lerp(0.32,0.5,e), dist=fc.r/Math.sin(THREE.MathUtils.degToRad(camera.fov/2))*lerp(0.78,1.0,e);
    if(camera.aspect<0.8) dist*=lerp(1.5,1.6,e);
    var intro=clamp((p-0.02)/0.12,0,1);   // 0 = awal (judul hero tampil), 1 = judul hilang
    dist*=lerp(1.12,1,intro);
    camera.position.set(0,fc.y+Math.sin(elev)*dist,Math.cos(elev)*dist);
    camera.lookAt(0,fc.y,0);
    // desktop: geser model ke kanan saat ada caption di kiri
    var w=canvas.clientWidth, h=canvas.clientHeight;
    var shift=(w>900)?clamp((p-0.12)/0.1,0,1)*w*lerp(0.16,0.2,clamp((p-0.34)/0.06,0,1)):0;
    var lift=lerp(-h*0.07,(w<=900)?h*0.1:0,intro);   // awal: turunkan model di bawah judul; HP: naikkan, caption di bawah
    if(heroTxt){ heroTxt.style.opacity=(1-intro).toFixed(3); heroTxt.style.transform='translateY('+(-intro*40).toFixed(1)+'px)'; }
    if(shift>0.5||Math.abs(lift)>0.5) camera.setViewOffset(w,h,-shift,lift,w,h); else camera.clearViewOffset();
    if(fadeEl) fadeEl.classList.toggle('on',p>0.33);
    if(glow) glow.style.marginLeft=(shift).toFixed(0)+'px';

    caps.forEach(function(c){
      var on=p>=parseFloat(c.dataset.from) && p<parseFloat(c.dataset.to);
      c.classList.toggle('on',on);
    });
    if(bar) bar.style.height=(p*100).toFixed(1)+'%';
  }

  function tick(){
    requestAnimationFrame(tick);
    if(!visible()) return;
    target=progress();
    var d=target-cur;
    if(Math.abs(d)>0.0005){ cur+=d*0.12; dirty=true; } else if(cur!==target){ cur=target; dirty=true; }
    if(!dirty) return;
    apply(cur);
    renderer.render(scene,camera);
    dirty=false;
  }

  window.addEventListener('resize',resize);
  if(window.ResizeObserver) new ResizeObserver(resize).observe(canvas);
  resize();

  // muat glb saat user mendekati section (hemat data di awal)
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(en){
      if(en[0].isIntersecting){ io.disconnect(); load(); }
    },{root:home,rootMargin:'600px 0px'});
    io.observe(section);
  } else load();

  // tampilkan frame pertama begitu ada
  requestAnimationFrame(tick);
  window.__scrollHero={progress:function(){return cur;}};
})();
