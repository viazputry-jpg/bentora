// ===== PANEL PARAMETER & HASIL (halaman Simulasi) =====
// State parameter (window.TECH.S) dipakai bersama oleh animasi di app.js.
(function(){
const PARAMS=window.BENTORA_PARAMS;
const HW=PARAMS.hardware,PT=PARAMS.product_target,DEF=PARAMS.simulation_default;
const PRESETS=window.BENTORA_PRESETS;
// slider range = batas UI saja; label resmi/skenario dihitung dari params.json
const fields=[["food_mass_g","Massa makanan","g",100,800,10,"A"],["food_temp_start_c","Suhu awal","°C",5,40,1,"A"],["target_temp_c","Suhu target","°C",40,65,1,"temp"],["heater_power_w","Daya heater","W",5,100,1,"pw"],["duration_min","Durasi","menit",5,40,1,"dur"],["battery_wh","Energi baterai","Wh",5,80,.05,"bat"]];
const adv=[["thermal_efficiency","Efisiensi termal","",.3,1,.05,"A"],["specific_heat_food_kj_kgk","Kalor jenis makanan","kJ/kg·K",2,4.2,.1,"A"]];
let S={...PRESETS["Baseline 50°C"]};
const inR=(v,a,b)=>v>=a&&v<=b;
function badge(kind,v){
 if(kind==="A")return'<span class="badge b-A">ASUMSI</span>';
 const ok=kind==="pw"?v===HW.heater_power_target_w:kind==="temp"?inR(v,PT.food_temp_min_c,PT.food_temp_max_c):kind==="dur"?inR(v,PT.heating_time_min_min,PT.heating_time_max_min):v===HW.battery_wh;
 return ok?'<span class="badge b-T">TARGET</span>':'<span class="badge b-S">'+(kind==="bat"||kind==="pw"?"UBAH SPEK":"SKENARIO")+'</span>';
}
function mk(list,el){el.innerHTML=list.map(([k,l,u,mn,mx,st])=>`<div class="row"><label><span>${l}<span id="b_${k}"></span></span><output id="o_${k}"></output></label><input type=range id="r_${k}" min=${mn} max=${mx} step=${st}></div>`).join("");
list.forEach(([k])=>{const r=document.getElementById("r_"+k);r.oninput=()=>{S[k]=+r.value;mark();render()}})}
mk(fields,document.getElementById("basic"));mk(adv,document.getElementById("adv"));
const pr=document.getElementById("presets");
Object.keys(PRESETS).forEach(n=>{const b=document.createElement("button");b.textContent=n;b.onclick=()=>{S={...PRESETS[n]};mark(n);render()};b.dataset.n=n;pr.append(b)});
function mark(n){[...pr.children].forEach(b=>b.classList.toggle("on",b.dataset.n===n))}
const f=(x,d=1)=>isFinite(x)?x.toFixed(d).replace(".",","):"∞";
// bagian statis dari params.json
document.getElementById("tgtRange").textContent=`${PT.food_temp_min_c}–${PT.food_temp_max_c}°C · permukaan luar <${PT.outer_surface_max_c}°C`;
// Satu definisi "target tercapai" untuk KPI, grafik, dan animasi: memakai suhu sebelum dibulatkan.
const tempAt=m=>S.food_temp_start_c+(S.heater_power_w*S.thermal_efficiency*m/60*3.6)/(S.food_mass_g/1000*S.specific_heat_food_kj_kgk);
const isReached=T=>T>=S.target_temp_c-1e-9;
// pemanasan berhenti saat durasi habis atau energi baterai habis, mana yang lebih dulu
const emptyMin=()=>S.battery_wh/S.heater_power_w*60;
const endMin=()=>Math.min(S.duration_min,emptyMin());
const endTemp=()=>tempAt(endMin());
// menit saat target tercapai, atau null
const reachMin=()=>{const end=endTemp();if(!isReached(end))return null;const dT=S.target_temp_c-S.food_temp_start_c;return dT>0?Math.min(endMin(),endMin()*dT/(end-S.food_temp_start_c)):0};
// baterai habis sebelum target tercapai dan sebelum durasi selesai
const batteryOut=()=>reachMin()===null&&emptyMin()<S.duration_min-1e-9;
// 1 desimal; suhu di bawah target tidak boleh dibulatkan naik menjadi target
const shownTemp=T=>{const v=Math.round(T*10)/10;return !isReached(T)&&v>=S.target_temp_c?S.target_temp_c-0.1:v};
let LAST=null;window.TECH={get S(){return S},subs:[],tempAt,isReached,reachMin,endMin,endTemp,batteryOut,fmtTemp:T=>f(shownTemp(T)),fmt:f};
function render(){
 [...fields,...adv].forEach(([k,,u,,,,kind])=>{document.getElementById("r_"+k).value=S[k];document.getElementById("o_"+k).textContent=f(S[k],k=="battery_wh"?2:k=="thermal_efficiency"||k=="specific_heat_food_kj_kgk"?2:0)+" "+u;document.getElementById("b_"+k).innerHTML=badge(kind,S[k])});
 document.getElementById("o_ambient").textContent=f(DEF.ambient_c,0)+" °C";
 const r=simulateHeating(S);LAST=r;
 const tReach=reachMin(),reached=tReach!==null;
 const shown=reached?S.target_temp_c:shownTemp(endTemp());
 const habis=batteryOut();
 const k=(l,v,u,sub)=>`<div class="kpi"><small>${l} <span class="badge b-A">ESTIMASI</span></small><strong>${v}</strong> <em>${u}</em>${sub||""}</div>`;
 // ringkasan utama di bawah stage (dibaca user dulu); detail teknis di daftar KPI
 document.getElementById("sumReady").innerHTML=reached?`±${f(tReach)} <em>menit</em>`:`<span class="no">belum tercapai</span><em>${habis?"baterai habis menit "+f(endMin()):"dalam "+S.duration_min+" menit"}</em>`;
 document.getElementById("sumTemp").innerHTML=`${f(shown)} <em>°C · target ${S.target_temp_c}°C</em>`;
 document.getElementById("sumSess").innerHTML=`±${f(r.estimated_sessions_per_charge,1)} <em>kali pemanasan</em>`;
 document.getElementById("kpis").innerHTML=k("Energi ideal ke makanan",f(r.ideal_food_energy_wh,2),"Wh")+k("Energi input dibutuhkan",f(r.required_input_energy_wh,2),"Wh",`<div class="meter"><i style="width:${Math.min(100,S.battery_wh/r.required_input_energy_wh*100||0)}%"></i></div><em>baterai ${f(S.battery_wh,2)} Wh · margin ${f(r.battery_margin_wh,2)}</em>`)+k("Daya rata-rata minimum",f(r.required_average_power_w),"W")+k("Sesi per pengisian (2 desimal)",f(r.estimated_sessions_per_charge,2),"sesi");
 chart(reached,tReach,shown,habis);
 TECH.subs.forEach(fn=>fn(r));
}
function chart(reached,tR,shown,habis){
 const X0=44,X1=620,Y0=14,Y1=222,D=S.duration_min,tmax=Math.max(S.target_temp_c,shown,S.food_temp_start_c,PT.food_temp_max_c)+5,tmin=Math.min(DEF.ambient_c,S.food_temp_start_c)-3;
 const x=t=>X0+(X1-X0)*t/D,y=T=>Y1-(Y1-Y0)*(T-tmin)/(tmax-tmin);
 let g="";for(let T=Math.ceil(tmin/10)*10;T<=tmax;T+=10)g+=`<line x1=${X0} x2=${X1} y1=${y(T)} y2=${y(T)} stroke="#E2E8F0"/><text x=4 y=${y(T)+4} font-size=11 fill="#64748B">${T}°C</text>`;
 for(let t=0;t<=D;t+=D>20?10:5)g+=`<text x=${x(t)} y=250 font-size=11 fill="#64748B" text-anchor=middle>${t} mnt</text>`;
 g+=`<rect x=${x(0)} width=${X1-X0} y=${y(PT.food_temp_max_c)} height=${y(PT.food_temp_min_c)-y(PT.food_temp_max_c)} fill="#20b24b" opacity=.1 /><text x=${X0+4} y=${y(PT.food_temp_min_c)-5} font-size=10 fill="#1b7a3e">zona target ${PT.food_temp_min_c}–${PT.food_temp_max_c} °C</text>`;
 g+=`<line x1=${X0} x2=${X1} y1=${y(S.target_temp_c)} y2=${y(S.target_temp_c)} stroke="#0B1F4B" stroke-dasharray="5 4"/><text x=${X0+4} y=${y(S.target_temp_c)-4} font-size=11 fill="#0B1F4B">target ${S.target_temp_c} °C</text>`;
 // jika baterai habis, kurva berhenti di titik itu (model tidak menghitung pendinginan)
 const tEnd=habis?endMin():D,tE=reached?tR:tEnd,TE=shown;
 g+=`<polyline fill=none stroke="#F59E5B" stroke-width=3 points="${x(0)},${y(S.food_temp_start_c)} ${x(tE)},${y(TE)} ${x(tEnd)},${y(TE)}"/>`;
 if(habis)g+=`<line x1=${x(tEnd)} x2=${x(tEnd)} y1=${y(TE)} y2=${Y1} stroke="#a3361f" stroke-dasharray="3 3"/><text x=${x(tEnd)+(tEnd>D*0.7?-6:6)} y=${Y1-4} font-size=11 fill="#a3361f" text-anchor=${tEnd>D*0.7?"end":"start"}>baterai habis · menit ${f(tEnd)}</text>`;
 if(reached)g+=`<line x1=${x(tR)} x2=${x(tR)} y1=${y(TE)} y2=${Y1} stroke="#F59E5B" stroke-dasharray="3 3"/><text x=${x(tR)} y=${Y1-4} font-size=11 fill="#b4651c" text-anchor=${tR>D*0.8?"end":"start"}>${tR>D*0.8?"":" "}menit ${f(tR)} · maintain${tR>D*0.8?" ":""}</text>`;
 g+=`<circle cx=${x(tEnd)} cy=${y(TE)} r=5 fill="#F59E5B"/><text x=${tEnd<D*0.15?x(tEnd)+8:x(tEnd)-8} y=${y(TE)-9} font-size=12 font-weight=700 fill="#b4651c" text-anchor=${tEnd<D*0.15?"start":"end"}>${f(TE)} °C</text>`;
 document.getElementById("chart").innerHTML=g;
}
mark("Baseline 50°C");render();

})();
