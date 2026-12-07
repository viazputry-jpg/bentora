// ===== PANEL PARAMETER & HASIL (halaman Simulasi) =====
// State parameter (window.TECH.S) dipakai bersama oleh animasi di app.js.
(function(){
const PARAMS=window.BENTORA_PARAMS,CONTRACT=window.BENTORA_CONTRACT;
const HW=PARAMS.hardware,PT=PARAMS.product_target,DEF=PARAMS.simulation_default,FIN=PARAMS.finance_reference_2027;
const PRESETS=window.BENTORA_PRESETS;
// slider range = batas UI saja; label resmi/skenario dihitung dari params.json
const fields=[["food_mass_g","Massa makanan","g",100,800,10,"A"],["food_temp_start_c","Suhu awal","°C",5,40,1,"A"],["target_temp_c","Suhu target","°C",40,65,1,"temp"],["heater_power_w","Daya heater","W",5,60,1,"pw"],["duration_min","Durasi","menit",5,40,1,"dur"],["battery_wh","Energi baterai","Wh",5,25,.25,"bat"]];
const adv=[["thermal_efficiency","Efisiensi termal","",.3,1,.05,"A"],["specific_heat_food_kj_kgk","Kalor jenis makanan","kJ/kg·K",2,4.2,.1,"A"]];
let S={...PRESETS["Baseline (BASE_CURRENT)"]};
const inR=(v,a,b)=>v>=a&&v<=b;
function badge(kind,v){
 if(kind==="A")return'<span class="badge b-A">ASUMSI</span>';
 const ok=kind==="pw"?inR(v,HW.ptc_watt_min,HW.ptc_watt_max):kind==="temp"?inR(v,PT.food_temp_min_c,PT.food_temp_max_c):kind==="dur"?inR(v,PT.heating_time_min_min,PT.heating_time_max_min):v===HW.battery_wh;
 return ok?'<span class="badge b-T">TARGET</span>':'<span class="badge b-S">'+(kind==="bat"||kind==="pw"?"ENGINEERING CHANGE":"ENGINEERING SCENARIO")+'</span>';
}
function mk(list,el){el.innerHTML=list.map(([k,l,u,mn,mx,st])=>`<div class="row"><label><span>${l}<span id="b_${k}"></span></span><output id="o_${k}"></output></label><input type=range id="r_${k}" min=${mn} max=${mx} step=${st}></div>`).join("");
list.forEach(([k])=>{const r=document.getElementById("r_"+k);r.oninput=()=>{S[k]=+r.value;mark();render()}})}
mk(fields,document.getElementById("basic"));mk(adv,document.getElementById("adv"));
const pr=document.getElementById("presets");
Object.keys(PRESETS).forEach(n=>{const b=document.createElement("button");b.textContent=n;b.onclick=()=>{S={...PRESETS[n]};mark(n);render()};b.dataset.n=n;pr.append(b)});
function mark(n){[...pr.children].forEach(b=>b.classList.toggle("on",b.dataset.n===n))}
const f=(x,d=1)=>isFinite(x)?x.toFixed(d).replace(".",","):"∞";
const rp=n=>"Rp"+n.toLocaleString("id-ID");
const B={T:'<span class="badge b-T">'+CONTRACT.badges.design_target+'</span>',R:'<span class="badge b-R">'+CONTRACT.badges.high_risk_target+'</span>',D:'<span class="badge b-D">'+CONTRACT.badges.derived+'</span>'};
// bagian statis dari params.json
document.getElementById("tgtRange").textContent=`${PT.food_temp_min_c}–${PT.food_temp_max_c}°C · permukaan luar <${PT.outer_surface_max_c}°C`;
document.getElementById("disc").textContent=CONTRACT.disclaimer+".";
document.getElementById("hw").innerHTML=`<tr><td>Baterai</td><td>${f(HW.battery_voltage_v)} V × ${HW.battery_capacity_mah.toLocaleString("id-ID")} mAh = <b>${f(HW.battery_wh,2)} Wh</b> ${B.D}</td></tr>
<tr><td>PTC heater</td><td>${HW.ptc_watt_min}–${HW.ptc_watt_max} W ${B.T}</td></tr>
<tr><td>Kapasitas</td><td>${PT.capacity_ml} ml · ${PT.dimensions_mm.length}×${PT.dimensions_mm.width}×${PT.dimensions_mm.height} mm · &lt;${PT.weight_max_g} g ${B.T}</td></tr>
<tr><td>Proteksi</td><td>${HW.protection.join(", ")}</td></tr>`;
document.getElementById("targets").innerHTML=`<tr><th>Target</th><th>Nilai</th><th>Status</th></tr>
<tr><td>Suhu makanan</td><td>${PT.food_temp_min_c}–${PT.food_temp_max_c} °C</td><td>${B.T} ${B.R.replace(CONTRACT.badges.high_risk_target,"PERLU VALIDASI")}</td></tr>
<tr><td>Waktu pemanasan</td><td>${PT.heating_time_min_min}–${PT.heating_time_max_min} menit</td><td>${B.T} ${B.R} — belum terbukti tercapai</td></tr>
<tr><td>Sesi per pengisian</td><td>${PT.sessions_per_charge_min}–${PT.sessions_per_charge_max} sesi</td><td>${B.R} — risiko tinggi, belum didukung energy budget</td></tr>
<tr><td>Suhu permukaan luar</td><td>&lt;${PT.outer_surface_max_c} °C</td><td>${B.T} — butuh pengukuran, bukan klaim lolos</td></tr>`;
document.getElementById("finref").innerHTML=`Referensi FinPro 2027 (bukan quotation vendor): harga jual <b>${rp(FIN.selling_price_rp)}</b>, COGS <b>${rp(FIN.cogs_per_unit_rp)}</b>/unit.`;
document.getElementById("opts").innerHTML=`<tr><th>Opsi</th><th>Janji produk</th><th>Dampak finance</th></tr>
<tr><td>A</td><td>Reheat ringan / jaga hangat (${HW.ptc_watt_min}–${HW.ptc_watt_max} W, ${f(HW.battery_wh,2)} Wh)</td><td>COGS referensi tetap, menunggu quote. <b>Paling jujur untuk MVP</b></td></tr>
<tr><td>B</td><td>${DEF.food_mass_g} g ${DEF.food_temp_start_c}→${DEF.target_temp_c} °C dalam ${PT.heating_time_min_min}–${PT.heating_time_max_min} mnt</td><td>REQUOTE; COGS ${Math.round(FIN.cogs_per_unit_rp/1000)}k tidak final</td></tr>
<tr><td>C</td><td>${PT.sessions_per_charge_min}–${PT.sessions_per_charge_max} sesi penuh/charge</td><td>REQUOTE + revalidasi harga; jangan diklaim sebelum uji</td></tr>`;
const WCOND={ENERGY_ONE_CYCLE:(r,s)=>r.required_input_energy_wh>s.battery_wh,POWER_TIME:(r,s)=>r.required_average_power_w>s.heater_power_w,SESSIONS_TARGET:(r)=>r.estimated_sessions_per_charge<PT.sessions_per_charge_min,REQUOTE_ENGINEERING_CHANGE:(r,s)=>s.heater_power_w>HW.ptc_watt_max||s.battery_wh>HW.battery_wh};
let LAST=null;window.TECH={get S(){return S},subs:[]};
function render(){
 [...fields,...adv].forEach(([k,,u,,,,kind])=>{document.getElementById("r_"+k).value=S[k];document.getElementById("o_"+k).textContent=f(S[k],k=="thermal_efficiency"||k=="battery_wh"||k=="specific_heat_food_kj_kgk"?2:0)+" "+u;document.getElementById("b_"+k).innerHTML=badge(kind,S[k])});
 document.getElementById("o_ambient").textContent=f(DEF.ambient_c,0)+" °C";
 const r=simulateHeating(S);LAST=r;
 const W=CONTRACT.warnings.filter(w=>WCOND[w.id](r,S));
 const dT=S.target_temp_c-S.food_temp_start_c;
 const reached=r.estimated_final_temp_c>=S.target_temp_c&&dT>=0;
 const tReach=reached?(r.estimated_final_temp_c>S.food_temp_start_c?S.duration_min*dT/(r.estimated_final_temp_c-S.food_temp_start_c):0):null;
 const shown=reached?S.target_temp_c:r.estimated_final_temp_c;
 const bad=r.model_status!=="PLAUSIBLE_IN_SIMPLE_MODEL";
 const st=document.getElementById("status");st.className="status "+(bad?"bad":"good");
 const tail=reached?`Target ${S.target_temp_c} °C tercapai pada menit ${f(tReach)}, lalu mode maintain.`:`Target ${S.target_temp_c} °C belum tercapai pada durasi ${S.duration_min} menit.`;
 st.innerHTML=(bad?"⚠ WARNING · TARGET BELUM DIDUKUNG oleh model sederhana":"✓ Layak dalam model sederhana (bukan bukti fisik)")+" <span class='badge b-A'>ESTIMASI SIMULASI</span><small>"+(bad&&!reached?"Estimasi suhu akhir "+f(shown)+" °C dari target "+S.target_temp_c+" °C. ":"")+tail+"</small>";
 const k=(l,v,u,sub)=>`<div class="kpi"><small>${l} <span class="badge b-A">ESTIMASI</span></small><strong>${v}</strong> <em>${u}</em>${sub||""}</div>`;
 document.getElementById("kpis").innerHTML=k("Suhu akhir",f(shown),"°C",reached?`<br><em>maintain di target · tercapai menit ${f(tReach)}</em>`:"")+k("Energi ideal ke makanan",f(r.ideal_food_energy_wh,2),"Wh")+k("Energi input dibutuhkan",f(r.required_input_energy_wh,2),"Wh",`<div class="meter"><i style="width:${Math.min(100,S.battery_wh/r.required_input_energy_wh*100||0)}%"></i></div><em>baterai ${f(S.battery_wh,2)} Wh · margin ${f(r.battery_margin_wh,2)}</em>`)+k("Daya rata-rata minimum",f(r.required_average_power_w),"W")+k("Sesi per pengisian",f(r.estimated_sessions_per_charge,2),"sesi");
 document.getElementById("warns").innerHTML=W.length?W.map(w=>`<div class="warn ${w.severity}"><b>${w.severity} · ${w.id}</b><br>${w.message}</div>`).join(""):"<div style='color:var(--ok)'>Tidak ada peringatan untuk konfigurasi ini.</div>";
 document.getElementById("fin").innerHTML=WCOND.REQUOTE_ENGINEERING_CHANGE(r,S)?`<div class='warn high'><b>high · REQUOTE</b><br>Hardware di atas baseline: COGS ${rp(FIN.cogs_per_unit_rp)} tidak boleh dianggap tetap.</div>`:`<div class='warn' style='border-color:#20b24b;background:#e3f6ea;color:var(--ok)'>Hardware masih dalam baseline FinPro (≤${HW.ptc_watt_max} W, ≤${f(HW.battery_wh,2)} Wh).</div>`;
 chart(r,reached,tReach,shown);
 TECH.subs.forEach(fn=>fn(r));
}
function chart(r,reached,tR,shown){
 const X0=44,X1=620,Y0=14,Y1=222,D=S.duration_min,tmax=Math.max(S.target_temp_c,shown,S.food_temp_start_c,PT.food_temp_max_c)+5,tmin=Math.min(DEF.ambient_c,S.food_temp_start_c)-3;
 const x=t=>X0+(X1-X0)*t/D,y=T=>Y1-(Y1-Y0)*(T-tmin)/(tmax-tmin);
 let g="";for(let T=Math.ceil(tmin/10)*10;T<=tmax;T+=10)g+=`<line x1=${X0} x2=${X1} y1=${y(T)} y2=${y(T)} stroke="#E2E8F0"/><text x=4 y=${y(T)+4} font-size=11 fill="#64748B">${T}°C</text>`;
 for(let t=0;t<=D;t+=D>20?10:5)g+=`<text x=${x(t)} y=250 font-size=11 fill="#64748B" text-anchor=middle>${t} mnt</text>`;
 g+=`<rect x=${x(0)} width=${X1-X0} y=${y(PT.food_temp_max_c)} height=${y(PT.food_temp_min_c)-y(PT.food_temp_max_c)} fill="#20b24b" opacity=.1 /><text x=${X0+4} y=${y(PT.food_temp_min_c)-5} font-size=10 fill="#1b7a3e">zona target ${PT.food_temp_min_c}–${PT.food_temp_max_c} °C</text>`;
 g+=`<line x1=${X0} x2=${X1} y1=${y(S.target_temp_c)} y2=${y(S.target_temp_c)} stroke="#0B1F4B" stroke-dasharray="5 4"/><text x=${X0+4} y=${y(S.target_temp_c)-4} font-size=11 fill="#0B1F4B">target ${S.target_temp_c} °C</text>`;
 const tE=reached?tR:D,TE=reached?S.target_temp_c:r.estimated_final_temp_c;
 g+=`<polyline fill=none stroke="#F59E5B" stroke-width=3 points="${x(0)},${y(S.food_temp_start_c)} ${x(tE)},${y(TE)} ${x(D)},${y(TE)}"/>`;
 if(reached)g+=`<line x1=${x(tR)} x2=${x(tR)} y1=${y(TE)} y2=${Y1} stroke="#F59E5B" stroke-dasharray="3 3"/><text x=${x(tR)} y=${Y1-4} font-size=11 fill="#b4651c" text-anchor=${tR>D*0.8?"end":"start"}>${tR>D*0.8?"":" "}menit ${f(tR)} · maintain${tR>D*0.8?" ":""}</text>`;
 g+=`<circle cx=${x(D)} cy=${y(TE)} r=5 fill="#F59E5B"/><text x=${x(D)-8} y=${y(TE)-9} font-size=12 font-weight=700 fill="#b4651c" text-anchor=end>${f(TE)} °C</text>`;
 document.getElementById("chart").innerHTML=g;
}
mark("Baseline (BASE_CURRENT)");render();

})();
