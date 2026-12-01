// Behavioural checks for the reviewed HVAC calculators.
//   node tests/hvac.js
// U-value expectations come from the office file "معاملات انتقال الحرارة.xlsx".
const { JSDOM, VirtualConsole } = require('jsdom');
const fs = require('fs');
const path = require('path');

const html = fs.readFileSync(path.join(__dirname, '..', 'src', 'SmartEngineering_App.html'), 'utf8');
const errors = [];
const vc = new VirtualConsole();
vc.on('jsdomError', e => errors.push((e.detail && e.detail.message) || e.message));
const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc, url: 'http://localhost/', beforeParse(win) { try { win.localStorage.setItem('si_lang', 'ar'); } catch (e) {} } });
const w = dom.window;
w.alert = () => {}; w.confirm = () => true; w.scrollTo = () => {};
const doc = w.document;

let fail = 0;
function check(name, got, want, tol) {
  const ok = typeof want === 'number' ? Math.abs(got - want) <= (tol ?? 0.5) : got === want;
  if (!ok) fail++;
  console.log((ok ? 'ok   ' : 'FAIL ') + name + (ok ? '' : `  got=${JSON.stringify(got)} want=${JSON.stringify(want)}`));
}
const setVal = (id, v) => { doc.getElementById(id).value = String(v); };

// ---------- U-value: ready-made assembly, ASHRAE Fundamentals 2021 (SI) Ch.26 Table 1 k and Table 11 films ----------
// lightwell_wall: 0.13 + 0.030/0.72 + 0.200/1.4 + 0.030/0.72 + 0.13 = 0.48619 m²K/W -> U = 2.057
w.renderCalc('uvalue');
check('uvalue default film values (no preset): Table 11 wall Rsi 0.13 / Rse 0.04', doc.getElementById('uv_rsi').value + '/' + doc.getElementById('uv_rse').value, '0.13/0.04');
check('uvalue only the lightwell_wall preset remains', Object.keys(w.eval('UV_ASSEMBLIES')).join(','), 'lightwell_wall');
w.loadUvAssembly('lightwell_wall');
check('uvalue lightwell_wall = 2.057 (ASHRAE F2021 Ch.26)', w.calcUValue().U, 2.057, 0.002);
check('cooling-load lightwell assembly U = 2.06; only lightwell and custom offered', w.eval('CL_ASSEMBLY_U.lightwell.u') + ' ' + Object.keys(w.eval('CL_ASSEMBLY_U')).join(','), '2.06 lightwell,custom');
setVal('uv_elemtype', 'roof');
doc.getElementById('uv_elemtype').dispatchEvent(new w.Event('change'));
check('uvalue element type roof -> ISO 6946 Rsi 0.10', +doc.getElementById('uv_rsi').value, 0.10, 1e-9);

// ---------- CHW flow ----------
function chw(tr, dt) {
  w.renderCalc('chwflow');
  setVal('chw_tr', tr); setVal('chw_dt', dt);
  setVal('chw_hxeff', 1); // UI default is 0.9; use direct connection so the 500 rule is exact
  return w.calcChwFlow();
}
let c = chw(100, 10);
check('chw 100 TR @10°F = 240 GPM (500 rule)', c.GPM, 240, 0.1);
// 240 gpm in 5" Sch40 (ID 5.047) @ C=120: 0.2083·(100/120)^1.852·240^1.852/5.047^4.8655 ≈ 1.44 ft/100ft
// (the previous SI-constant formula returned ≈0.014 for the same case)
check('chw 5" @240 gpm H-W ≈ 1.44 ft/100ft', c.hf_per_100ft, 1.44, 0.03);
check('chw 240 gpm @4 ft/s needs 4.95" → 5" pipe', c.selPipe.nom, '5"');
// ASHRAE 90.1-2016 Table 6.5.4.6 (col 4 = >4400 h Other is the default); <=2" at 4 fps per Fundamentals 2021 Ch.22
check('chw 4.5 gpm -> ¾" (½" carries 3.79 gpm at 4 ft/s)', w.chwTableLookup(4.5).size, '¾"');
check('chw 24.5 gpm -> 1½" (25.4 gpm at 4 ft/s)', w.chwTableLookup(24.5).size, '1½"');
check('chw 0.5 gpm -> ½"', w.chwTableLookup(0.5).size, '½"');
check('chw 240 gpm >4400 h Other -> 5" (max 250)', w.chwTableLookup(240).size, '5"');
check('chw 266 gpm >4400 h Other -> 6" (5" max 250)', w.chwTableLookup(266).size, '6"');
check('chw 266 gpm <=2000 h VF/VS -> 3" (max 270)', w.chwTableLookup(266, 1).size, '3"');
check('chw 2500 gpm <=2000 h Other -> 12" (max 2500)', w.chwTableLookup(2500, 0).size, '12"');
check('chw 2000 gpm >4400 h Other -> 14" (5 ft/s in ID 13.25 = 2149 gpm)', w.chwTableLookup(2000).size, '14"');
check('chw above 20" capacity -> special design', w.chwTableLookup(20000).size.startsWith('>20'), true);
c = chw(3000, 10);
check('chw 3000 TR: selects a pipe large enough (≥20")', ['20"', '24"'].includes(c.selPipe.nom), true);

// ---------- Cooling tower guards ----------
w.renderCalc('coolingtower');
setVal('ct_t_in', 32); setVal('ct_t_out', 36);
check('cooling tower: T_in ≤ T_out flagged invalid', w.calcCoolingTower().invalid, true);
setVal('ct_t_in', 37); setVal('ct_t_out', 32); setVal('ct_coc', 1);
check('cooling tower: COC ≤ 1 flagged invalid', w.calcCoolingTower().invalid, true);
setVal('ct_coc', 3);
const ct = w.calcCoolingTower();
check('cooling tower default: heat rejection = 200×(1+1/5) = 240 TR', ct.Q_rejection_TR, 240, 0.01);
check('cooling tower default: makeup > evaporation', ct.GPM_makeup > ct.GPM_evap, true);

// ---------- Desert cooler water ----------
w.renderCalc('desertcooler');
const d = w.calcDesertCooler();
// energy balance: 1.10·CFM·(DBT−LDBT)/1050 lb/hr × 0.4536
const expect = 1.10 * d.CFM * (d.dbt - d.LDBT) / 1050 * 0.4536;
check('desert cooler water = energy balance', d.waterLph, expect, 0.01);
check('desert cooler water ≈ 15-25 L/h per 1000 CFM', d.waterLph / (d.CFM / 1000) > 15 && d.waterLph / (d.CFM / 1000) < 25, true);

// ---------- FCU: outdoor-air coil load ----------
// zone 5 TR = 60,000 BTU/h, SHR .75, OA 200 CFM, OA 43°C/14 g/kg, room 24°C/9.3 g/kg:
//   sens = 1.10·200·(19·1.8) = 7,524 · lat = 4840·200·0.0047 = 4,550 → OA 12,074 → coil 72,074 BTU/h = 6.006 TR
//   supply CFM = 45,000/(1.10·20) = 2,045 (OA is part of it) · CHW = 72,074/5000 = 14.4 GPM
w.renderCalc('fcuselection');
let f = w.calcFcuSelection();
check('fcu OA sensible = 7524 BTU/h', f.Q_oa_sens, 7524, 1);
check('fcu OA latent = 4550 BTU/h', f.Q_oa_lat, 4550, 1);
check('fcu coil load = 6.006 TR', f.TR_coil, 6.006, 0.002);
check('fcu supply CFM excludes OA addition (2045)', f.CFM_total, 2045, 1);
check('fcu CHW flow on coil load = 14.4 GPM', f.GPM_chw, 14.4, 0.05);
check('fcu std capacity for 6.006×1.10 = 6.6 TR → 7.5', f.std_cap, 7.5);
setVal('fc_oa', 0);
f = w.calcFcuSelection();
check('fcu OA=0: coil = zone load (5 TR)', f.TR_coil, 5, 1e-9);
setVal('fc_oa', 5000);
check('fcu OA > supply flagged', w.calcFcuSelection().oaExceedsSupply, true);

// ---------- Cooling load quick mode: no double counting by default ----------
w.renderCalc('coolingload');
setVal('cl_area', 200);
let cl = w.calcCoolingLoad();
check('cooling load quick (default): internal gains not added', cl.Q_people + cl.Q_light + cl.Q_equip, 0);
check('cooling load quick (default): Q = area × density × (1+10%) = 99,000', cl.Q_total, 99000, 1);
setVal('cl_mode', 'detailed');
cl = w.calcCoolingLoad();
check('cooling load detailed mode always adds internal gains', cl.Q_people > 0 && cl.Q_light > 0 && cl.Q_equip > 0, true);

check('no page-level errors', errors.length, 0);
console.log(fail ? `\n${fail} FAILED` : '\nall HVAC checks passed');
process.exit(fail ? 1 : 0);
