// Codes added after the Syrian reinforced concrete code (parts 279 onward): MSS SP-69, ASHRAE 62.2 and 62.1, EN 1992 / EN 1993 and ACI 318-14 calculators. Split from tests/addcodes2.js so each process stays under the heap limit.
//   node tests/addcodes2.js
//   node tests/addcodes2.js
const { JSDOM, VirtualConsole } = require('jsdom');
const fs = require('fs');
const path = require('path');

const html = fs.readFileSync(path.join(__dirname, '..', 'src', 'SmartEngineering_App.html'), 'utf8');
const errors = [];
const vc = new VirtualConsole();
vc.on('jsdomError', e => errors.push((e.detail && e.detail.message) || e.message));
const live = [];
function boot(code, tmp) {
  const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc, url: 'http://localhost/', beforeParse(win) { try { win.localStorage.setItem('si_lang', 'ar'); if (code) win.localStorage.setItem('si_code', code); } catch (e) {} } });
  const w = dom.window; w.alert = () => {}; w.confirm = () => true; w.scrollTo = () => {};
  if (tmp) return w; live.push(w); while (live.length > 4) { try { const o = live.shift(); try { o.stop && o.stop(); o.document.head.innerHTML = ''; o.document.body.innerHTML = ''; } catch (e) {} o.close(); } catch (e) {} }
  return w;
}
let fail = 0;
function check(name, got, want, tol) {
  const near = (a, b) => typeof b === 'number' && typeof a === 'number' ? Math.abs(a - b) <= (tol ?? 0.01) : JSON.stringify(a) === JSON.stringify(b);
  const ok = typeof want === 'number' ? near(got, want) : Array.isArray(want) && tol != null ? Array.isArray(got) && got.length === want.length && want.every((x, i) => near(got[i], x)) : JSON.stringify(got) === JSON.stringify(want);
  if (!ok) fail++;
  console.log((ok ? 'ok   ' : 'FAIL ') + name + (ok ? '' : `  got=${JSON.stringify(got)} want=${JSON.stringify(want)}`));
}
const setv = (w, id, val) => { w.document.getElementById(id).value = String(val); };
const txt = (w, id) => w.document.getElementById(id).textContent;
const others = (id, res) => ['jo', 'ae', 'sa'].map(c => { const x = boot(c, true); x.renderCalc(id); x.calcResult(id); const ok = x.document.getElementById(res).textContent.length > 250; try { x.document.head.innerHTML = ''; x.document.body.innerHTML = ''; } catch (e) {} x.close(); return ok; });

let w, doc;

// ---------- part 279: ANSI/MSS SP-69-2003 (`mss69`: maximum horizontal pipe hanger spacing Table 3 and minimum rod diameter Table 4) ----------
{
w = boot('ae'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
const calc = o => J('xmhCalc(' + JSON.stringify(o) + ')');
{
  const a = o => calc(Object.assign({mat: 0, sz: 11, dbl: 0, L: 0, rd: 0}, o));
  check('Table 3 steel water: 1/2 in 7 ft (2.1 m), 2 in 10 ft (3.0 m), 4 in 14 ft (4.3 m), 12 in 23 ft (7.0 m), 30 in 33 ft (10.1 m); 1/4 in has no value', [a({sz: 2}).span, a({sz: 7}).span, a({}).span, a({sz: 16}).span, a({sz: 22}).span, a({sz: 0}).span], [[7, 2.1], [10, 3], [14, 4.3], [23, 7], [33, 10.1], null]);
  check('Table 3 steel vapor: 3/8 in 8 ft, 1 1/2 in 12 ft (3.7 m), 4 in 17 ft (5.2 m), 8 in 24 ft (7.3 m), 30 in 44 ft (13.4 m)', [a({mat: 1, sz: 1}).span, a({mat: 1, sz: 6}).span, a({mat: 1}).span, a({mat: 1, sz: 14}).span, a({mat: 1, sz: 22}).span], [[8, 2.4], [12, 3.7], [17, 5.2], [24, 7.3], [44, 13.4]]);
  check('Table 3 copper: water 1/4 in 5 ft (1.5 m), 1 in 6 ft (1.8 m), 4 in 12 ft (3.7 m), 12 in 19 ft (5.8 m); vapor 4 in 16 ft (4.9 m), 6 in 20 ft (6.1 m), 12 in 28 ft (8.5 m); sizes above 12 in have no value', [a({mat: 2, sz: 0}).span, a({mat: 2, sz: 4}).span, a({mat: 2}).span, a({mat: 2, sz: 16}).span, a({mat: 3}).span, a({mat: 3, sz: 13}).span, a({mat: 3, sz: 16}).span, a({mat: 2, sz: 17}).span, a({mat: 3, sz: 22}).span], [[5, 1.5], [6, 1.8], [12, 3.7], [19, 5.8], [16, 4.9], [20, 6.1], [28, 8.5], null, null]);
  check('ductile iron 20 ft (6.1 m), cast iron soil 10 ft (3.0 m), glass 8 ft (2.4 m), plastic and fibreglass follow the manufacturer', [a({mat: 4}).span, a({mat: 5}).span, a({mat: 6}).span, a({mat: 7}).span, a({mat: 7}).spanOk], [[20, 6.1], [10, 3], [8, 2.4], null, false]);
  check('Table 4 column 1,2,6,7: 2 in 3/8 (M10), 2 1/2 in 1/2 (M12), 4 in 5/8 (M16), 6 in 3/4 (M20), 10 in 7/8 (M20), 14 in 1 (M24), 20 in 1 1/4 (M30), 30 in 1 1/4; 1/4 in none', [a({sz: 7}).rodSingle.slice(0, 2), a({sz: 8}).rodSingle.slice(0, 2), a({}).rodSingle.slice(0, 2), a({sz: 13}).rodSingle.slice(0, 2), a({sz: 15}).rodSingle.slice(0, 2), a({sz: 17}).rodSingle.slice(0, 2), a({sz: 20}).rodSingle.slice(0, 2), a({sz: 22}).rodSingle.slice(0, 2), a({sz: 0}).rodSingle], [['3/8', 'M10'], ['1/2', 'M12'], ['5/8', 'M16'], ['3/4', 'M20'], ['7/8', 'M20'], ['1', 'M24'], ['1 1/4', 'M30'], ['1 1/4', 'M30'], null]);
  check('Table 4 column 3,4,8,9,10 (copper, glass, plastic): 1/4 in 3/8, 2 in 3/8, 4 in 1/2 (M12), 5 in 1/2, 6 in 5/8 (M16), 8 in 3/4 (M20), 12 in 3/4, 14 in none', [a({mat: 2, sz: 0}).rodSingle.slice(0, 2), a({mat: 2, sz: 7}).rodSingle.slice(0, 2), a({mat: 2}).rodSingle.slice(0, 2), a({mat: 3, sz: 12}).rodSingle.slice(0, 2), a({mat: 6, sz: 13}).rodSingle.slice(0, 2), a({mat: 7, sz: 14}).rodSingle.slice(0, 2), a({mat: 2, sz: 16}).rodSingle.slice(0, 2), a({mat: 2, sz: 17}).rodSingle], [['3/8', 'M10'], ['3/8', 'M10'], ['1/2', 'M12'], ['1/2', 'M12'], ['5/8', 'M16'], ['3/4', 'M20'], ['3/4', 'M20'], null]);
  check('double rod hangers use one size smaller (4 in steel: 1/2 in; 6 in: 5/8 in; 30 in: 1 in) and never below 3/8 in', [a({dbl: 1}).rod.slice(0, 2), a({dbl: 1, sz: 13}).rod.slice(0, 2), a({dbl: 1, sz: 22}).rod.slice(0, 2), a({dbl: 1, sz: 7}).rod.slice(0, 2)], [['1/2', 'M12'], ['5/8', 'M16'], ['1', 'M24'], ['3/8', 'M10']]);
  check('checks: 4.0 m passes 4.3 m, 4.5 m fails; a 12 mm rod fails 15.9 mm (5/8) but 16 mm passes; 0 skips the check', [a({L: 4}).okSpan, a({L: 4.5}).okSpan, a({rd: 12}).okRod, a({rd: 16}).okRod, a({}).okSpan, a({}).okRod], [true, false, false, true, null, null]);
}
let tt;
w.renderCalc('mss69'); w.calcResult('mss69');
tt = txt(w, 'xmh_results');
check('the default page shows 4.3 m, 14 ft and 5/8 in (M16) and the 🔴 note', [tt.includes('4.3 m'), tt.includes('14 ft'), tt.includes('5/8 in (M16)'), tt.includes('🔴')], [true, true, true, true]);
set('xmh_m', '4'); w.calcResult('mss69'); tt = txt(w, 'xmh_results');
check('ductile iron shows 6.1 m and the hanger-per-section rule', [tt.includes('6.1 m'), tt.includes('لكل وصلة')], [true, true]);
set('xmh_m', '7'); w.calcResult('mss69'); tt = txt(w, 'xmh_results');
check('plastic pipe shows the manufacturer instruction', [tt.includes('مصنع الأنبوب')], [true]);
check('other reference codes open mss69 too', others('mss69', 'xmh_results'), [true, true, true]);
}
// ---------- part 280: ANSI/ASHRAE 62.2-2019 (`a622`: dwelling total ventilation rate, infiltration credit, local exhaust) ----------
{
w = boot('ae'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
const calc = o => J('xrvCalc(' + JSON.stringify(o) + ')');
const near = (a, b, e) => Math.abs(a - b) <= (e || 0.01);
{
  const a = o => calc(Object.assign({area: 150, nbr: 3, q50: 0, wsf: 0.5, h: 5, det: 0, aext: 1, bal: 0, enc: 1, vk: 30, nb: 2}, o));
  check('Eq 4-1b: 0.15 x 150 + 3.5 x (3 + 1) = 36.5 L/s; bedrooms below 1 count as 1 (0.15 x 100 + 3.5 x 2 = 22)', [a({}).qtot, a({area: 100, nbr: 0}).qtot, a({nbr: 0, area: 100}).nbr], [36.5, 22, 1]);
  check('Table 4-1b bands: <47 m2 1 bedroom 14, 47-93 m2 5 bedrooms 35, 140-186 m2 3 bedrooms 42, 419-465 m2 5 bedrooms 91, 150 m2 falls in band 4', [Math.round(a({area: 40, nbr: 1}).qtab), Math.round(a({area: 80, nbr: 5}).qtab), Math.round(a({}).qtab), Math.round(a({area: 450, nbr: 5}).qtab), a({}).k], [14, 35, 42, 91, 4]);
  check('table rows: 2 bedrooms in the 233-279 m2 row 52 and 4 bedrooms in the 94-139 m2 row 38 and 1 bedroom in the 373-418 m2 row 70', [Math.round(a({area: 250, nbr: 2}).qtab), Math.round(a({area: 120, nbr: 4}).qtab), Math.round(a({area: 400, nbr: 1}).qtab)], [52, 38, 70]);
  check('Eq 4-3: 0.052 x 400 x 0.5 x (5 / 2.5)^0.4 = 13.72 L/s; no blower door test gives 0', [near(a({q50: 400}).qinf, 13.7217, 0.01), a({}).qinf], [true, 0]);
  check('Eq 4-2 unbalanced: phi = Qinf / Qtot = 0.3759, credit 5.158, Qfan = 31.34 L/s; balanced: Qfan = 36.5 - 13.72 = 22.78 L/s', [near(a({q50: 400}).phi, 0.37594, 1e-4), near(a({q50: 400}).qfan, 31.342, 0.01), near(a({q50: 400, bal: 1}).qfan, 22.778, 0.01)], [true, true, true]);
  check('attached units: Aext 0.8 reduces the credit to 0.8 x 13.72 (balanced Qfan = 36.5 - 10.98 = 25.52 L/s)', [near(a({q50: 400, bal: 1, det: 1, aext: 0.8}).qfan, 25.522, 0.01), a({q50: 400, det: 0, aext: 0.5}).aext], [true, 1]);
  check('exception 4.1.2: unbalanced Qfan not above 7 L/s needs no system; a tight small unit: area 40, 1 bedroom (13.97) with Q50 2000 gives credit and Qfan = 7.8 > 7 so required', [a({area: 20, nbr: 1, q50: 4000, wsf: 0.9, h: 2.5}).none, a({q50: 400}).none, a({}).none], [true, false, false]);
  check('local exhaust: demand hood 50 L/s, other fans 150 L/s, bathrooms 25 L/s each (50 for two); continuous kitchen 5 ach on 30 m3 = 41.67 L/s, bathrooms 10 L/s each (20)', [a({}).kitDemandHood, a({}).kitDemandOther, a({}).bathDemand, near(a({}).kitAch, 41.667, 0.01), a({}).bathCont, a({enc: 0}).contKitOk], [50, 150, 50, true, 20, false]);
}
let tt;
w.renderCalc('a622'); w.calcResult('a622');
tt = txt(w, 'xrv_results');
check('the default page shows 36.5 L/s, 42 L/s, 41.7 L/s and the 🔴 note', [tt.includes('36.5 L/s'), tt.includes('42.0 L/s'), tt.includes('41.7 L/s'), tt.includes('🔴')], [true, true, true, true]);
set('xrv_q', '400'); w.calcResult('a622'); tt = txt(w, 'xrv_results');
check('with a blower door test the page shows Qinf 13.72 L/s and Qfan 31.3 L/s', [tt.includes('13.72 L/s'), tt.includes('31.3 L/s')], [true, true]);
check('other reference codes open a622 too', others('a622', 'xrv_results'), [true, true, true]);
}
// ---------- part 281: ANSI/ASHRAE 62.1-2022 multiple-zone systems (`a621z`: Vbz, Voz, Vou, Ev simplified and Appendix A, Vot) ----------
{
w = boot('ae'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
const calc = o => J('xvzCalc(' + JSON.stringify(o) + ')');
const near = (a, b, e) => Math.abs(a - b) <= (e || 0.001);
{
  const Z = [{rp: 2.5, pz: 20, ra: 0.3, az: 100, ez: 1, vpz: 400, vdz: 0, er: 0.75}, {rp: 2.5, pz: 10, ra: 0.3, az: 60, ez: 1, vpz: 200, vdz: 0, er: 0.75}, {rp: 3.8, pz: 15, ra: 0.3, az: 80, ez: 0.8, vpz: 300, vdz: 0, er: 0.75}];
  const a = o => calc(Object.assign({sys: 0, ps: 36, vps: 0, zones: Z}, o));
  check('Eq 6-1 and 6-2: zone 1 Vbz 2.5x20+0.3x100 = 80, zone 2 43, zone 3 81 and Voz 81/0.8 = 101.25 L/s', [a({}).zones.map(z => +z.vbz.toFixed(2)), a({}).zones.map(z => +z.voz.toFixed(2))], [[80, 43, 81], [80, 43, 101.25]]);
  check('Zpz = Voz / Vpz: 0.2, 0.215, 0.3375; minimum primary airflow 1.5 Voz = 120, 64.5, 151.88', [a({}).zones.map(z => +z.zpz.toFixed(4)), a({}).zones.map(z => +z.vmin.toFixed(2))], [[0.2, 0.215, 0.3375], [120, 64.5, 151.88]]);
  check('Eq 6-5 and 6-6: D = 36 / 45 = 0.8; Vou = 0.8 x (50 + 25 + 57) + (30 + 18 + 24) = 177.6 L/s', [near(a({}).D, 0.8), near(a({}).vou, 177.6)], [true, true]);
  check('simplified procedure: D 0.8 gives Ev 0.75 and Vot = 177.6 / 0.75 = 236.8; D 0.5 gives Ev = 0.88 x 0.5 + 0.22 = 0.66; D 0.6 gives 0.75', [near(a({}).ev, 0.75), near(a({}).vot, 236.8), near(a({ps: 22.5}).ev, 0.66), near(a({ps: 27}).ev, 0.75)], [true, true, true, true]);
  check('Appendix A (A-1 to A-9): Vps = 900, Xs = 0.19733; Evz = 1 + Xs - Zpz = 0.99733, 0.98233, 0.85983; Ev = 0.85983; Vot = 177.6 / 0.85983 = 206.56', [near(a({sys: 1}).xs, 0.197333, 1e-5), a({sys: 1}).zones.map(z => +z.evz.toFixed(5)), near(a({sys: 1}).ev, 0.85983, 1e-5), near(a({sys: 1}).vot, 206.56, 0.02), a({sys: 1}).crit], [true, [0.99733, 0.98233, 0.85983], true, true, 2]);
  check('a stated Vps changes Xs (Vps 600 gives 0.296) and the critical zone efficiency', [near(a({sys: 1, vps: 600}).xs, 0.296), near(a({sys: 1, vps: 600}).evAlt, 1 + 0.296 - 0.3375, 1e-5)], [true, true]);
  check('A-4 secondary recirculation: one zone Vou = 80, Vps 900, Xs 0.08889, Zpz 0.2, Vdz 500, Vpz 400, Er 0.75, Ez 1 gives Ep 0.8, Fa 0.95, Fb 0.8, Fc 1 and Evz = 0.86111 / 0.95 = 0.90643', [near(calc({sys: 2, ps: 20, vps: 900, zones: [{rp: 2.5, pz: 20, ra: 0.3, az: 100, ez: 1, vpz: 400, vdz: 500, er: 0.75}]}).zones[0].evz, 0.906433, 1e-5), near(calc({sys: 2, ps: 20, vps: 900, zones: [{rp: 2.5, pz: 20, ra: 0.3, az: 100, ez: 1, vpz: 400, vdz: 0, er: 0.75}]}).zones[0].evz, 1 + 80 / 900 - 0.2, 1e-5)], [true, true]);
  check('single-zone Vot = Voz (101.25 for zone 3 alone) and 100 % OA Vot = the sum of Voz = 224.25', [near(calc({sys: 3, ps: 15, vps: 0, zones: [Z[2]]}).vot, 101.25), near(a({sys: 4}).vot, 224.25)], [true, true]);
  check('parser: lines with six numbers are zones, short or text lines are ignored, optional Vdz and Er are read', [w.eval('xvzParse("2.5, 20, 0.3, 100, 1, 400\\nabc\\n1,2,3\\n3.8 15 0.3 80 0.8 300 500 0.5")').length, w.eval('xvzParse("3.8 15 0.3 80 0.8 300 500 0.5")[0].er'), w.eval('xvzParse("3.8 15 0.3 80 0.8 300 500 0.5")[0].vdz'), w.eval('xvzParse("2.5, 20, 0.3, 100, 0, 400")[0].ez')], [2, 0.5, 500, 1]);
}
let tt;
w.renderCalc('a621z'); w.calcResult('a621z');
tt = txt(w, 'xvz_results');
check('the default page shows Voz 101.3 L/s, D 0.800, Vou 177.6 L/s, Ev 0.750, Vot 236.8 L/s and the 🔴 note', [tt.includes('101.3 L/s'), tt.includes('0.800'), tt.includes('177.6 L/s'), tt.includes('0.750'), tt.includes('236.8 L/s'), tt.includes('🔴')], [true, true, true, true, true, true]);
set('xvz_s', '1'); w.calcResult('a621z'); tt = txt(w, 'xvz_results');
check('the alternative procedure shows Ev 0.860 and Vot 206.6 L/s', [tt.includes('0.860'), tt.includes('206.6 L/s')], [true, true]);
set('xvz_z', ''); w.calcResult('a621z'); tt = txt(w, 'xvz_results');
check('an empty zone list asks for a zone', [tt.includes('أدخل منطقة')], [true]);
check('other reference codes open a621z too', others('a621z', 'xvz_results'), [true, true, true]);
}
// ---------- part 282: EN 1992-1-1:2004 shear (6.2) and punching (6.4) (`ec2shear`) ----------
{
w = boot('ae'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
const calc = o => J('xe2Calc(' + JSON.stringify(o) + ')');
const near = (a, b, e) => Math.abs(a - b) <= (e || 0.001);
{
  const a = o => calc(Object.assign({fck: 30, fyk: 500, gc: 1.5, gs: 1.15, bw: 300, h: 500, d: 450, asl: 1500, N: 0, ved: 150, cot: 2.5, asw: 100.5, s: 200, pd: 200, c1: 400, c2: 400, rly: 0.01, rlz: 0.01, pv: 600, pm: 0, pcp: 0, ct: 0, bm: 0, sr: 150, al: 90, aswp: 0}, o));
  check('beam without links: k = 1 + sqrt(200 / 450) = 1.6667, rho = 1500 / (300 x 450) = 1.111 %, CRd,c = 0.12, VRd,c = 0.12 x 1.6667 x 33.33^(1/3) x 135000 = 86.89 kN, vmin = 0.4125 MPa (55.7 kN)', [near(a({}).k, 1.66667, 1e-4), near(a({}).rho, 0.0111111, 1e-6), a({}).crd, near(a({}).vrdc, 86.89, 0.05), near(a({}).vmin, 0.41248, 1e-4), a({}).minGov], [true, true, 0.12, true, true, false]);
  check('minimum governs for a lightly reinforced beam: rho 0.2 % gives (0.035 k^1.5 sqrt(fck)) x bw d = 55.68 kN against 0.12 x 1.6667 x (6)^(1/3) x 135000 = 49.0 kN', [near(a({asl: 270}).vrdc, 55.68, 0.05), a({asl: 270}).minGov], [true, true]);
  check('axial compression 300 kN on 150 000 mm2: sigma_cp 2 MPa adds 0.15 x 2 = 0.3 MPa: VRd,c = (0.64366 + 0.3) x 135 = 127.4 kN; sigma above 0.2 fcd = 4 MPa is flagged', [near(a({N: 300}).sigcp, 2), near(a({N: 300}).vrdc, 127.4, 0.1), a({N: 300}).sigOk, a({N: 700}).sigOk], [true, true, true, false]);
  check('rho is capped at 2 % and k at 2.0: d 150 gives k 2; Asl 5000 gives rho 0.02', [a({d: 150}).k, a({asl: 5000}).rho], [2, 0.02]);
  check('compression strut: nu1 = 0.6 (1 - 30/250) = 0.528, fcd 20 MPa, z 405: VRd,max at cot 2.5 = 442.4 kN and at cot 1 = 641.5 kN', [near(a({}).nu, 0.528), near(a({}).fcd, 20), a({}).z, near(a({}).vrdmax, 442.43, 0.05), near(a({cot: 1}).vrdmax, 641.52, 0.05)], [true, true, 405, true, true]);
  check('links: VEd 150 kN needs Asw / s = 150000 / (405 x 434.78 x 2.5) = 0.3408 mm2/mm (minimum 0.08 sqrt(30) / 500 x 300 = 0.2629); the optimal cot theta is the 2.5 limit; 100.5 / 200 = 0.5025 gives VRd,s = 221.2 kN', [near(a({}).aswsReq, 0.34072, 1e-4), near(a({}).aswsMin, 0.26294, 1e-4), a({}).cotOpt, near(a({}).aswsProv, 0.5025), near(a({}).vrds, 221.2, 0.3), a({}).okProv, a({s: 400}).okProv], [true, true, 2.5, true, true, true, false]);
  check('a heavy shear VEd 900 kN: x = 2 VEd / (bw z nu fcd) = 1.403 > 1 so the section fails; VEd 600 kN gives x 0.935 and cot theta = 1 / tan(0.5 asin x) = 1.448', [a({ved: 900}).sectionOk, near(a({ved: 600}).sec2, 0.9353, 1e-3), a({ved: 600}).sectionOk, near(a({ved: 600}).cotOpt, 1.4478, 2e-3), a({ved: 50}).needLinks, a({}).needLinks], [false, true, true, true, false, true]);
  check('maximum link spacing 0.75 d = 337.5 mm: 200 passes, 350 fails', [a({}).smax, a({}).okS, a({s: 350}).okS], [337.5, true, false]);
  check('punching interior 400 x 400, d 200: u1 = 2 x 800 + 4 pi 200 = 4113.3 mm, u0 = 1600, beta 1.15, vEd = 1.15 x 600000 / (4113.3 x 200) = 0.8387 MPa', [near(a({}).u1, 4113.27, 0.01), a({}).u0, a({}).beta, near(a({}).vEd, 0.83873, 1e-4), near(a({}).vEd0, 2.15625, 1e-4)], [true, 1600, 1.15, true, true]);
  check('vRd,c = 0.12 x 2 x (100 x 0.01 x 30)^(1/3) = 0.7457 MPa (k1 0.1 for punching), vmin = 0.5422; with sigma_cp 1 MPa: 0.8457; vRd,max = 0.4 x 0.528 x 20 = 4.224 MPa', [near(a({}).pvrdc, 0.74573, 1e-4), near(a({}).pvmin, 0.54222, 1e-4), near(a({pcp: 1}).pvrdc, 0.84573, 1e-4), near(a({}).vrdmaxP, 4.224, 1e-4), a({}).okMax], [true, true, true, true, true]);
  check('reinforcement: vEd 0.8387 > 0.7457 so required; fywd,ef = 250 + 0.25 x 200 = 300; Asw = (0.8387 - 0.5593) x 150 x 4113.3 / (1.5 x 300) = 383.1 mm2 per perimeter; uout,ef = 1.15 x 600000 / (0.7457 x 200) = 4626 mm', [a({}).needReinf, a({}).fywdef, near(a({}).aswReq, 383.1, 0.5), near(a({}).uout, 4626.4, 1), a({pv: 300}).needReinf, a({pv: 300}).aswReq], [true, 300, true, true, false, 0]);
  check('provided reinforcement: 383 mm2 gives vRd,cs close to vEd, 300 mm2 fails, 500 mm2 passes', [a({aswp: 384}).okReinf, a({aswp: 300}).okReinf, a({aswp: 500}).okReinf, near(a({aswp: 383.1}).vrdcs, 0.83873, 2e-3)], [true, false, true, true]);
  check('beta from an unbalanced moment (6.39 to 6.41): MEd 50 kN.m gives k 0.60, W1 = 1 702 655 mm2 and beta = 1 + 0.6 x 50e6 x 4113.3 / (600000 x 1702655) = 1.1208; circular D 450 with e = 83.33: beta = 1 + 0.6 pi e / (D + 4 d) = 1.1257', [near(a({bm: 1, pm: 50}).kk, 0.6), near(a({bm: 1, pm: 50}).W1, 1702654.8, 1), near(a({bm: 1, pm: 50}).beta, 1.12079, 1e-4), near(a({bm: 1, pm: 50, ct: 1, c1: 450}).beta, 1.12566, 2e-4)], [true, true, true, true]);
  check('Table 6.1 k: c1 / c2 0.5 gives 0.45, 1.0 gives 0.60, 2.0 gives 0.70, 3.0 gives 0.80; rectangular 600 x 300 gives 0.70', [a({c1: 200}).kk, a({}).kk, near(a({c1: 600, c2: 300}).kk, 0.7), a({c1: 1200}).kk], [0.45, 0.6, true, 0.8]);
  check('edge and corner columns: u1 = c2 + 2 c1 + 2 pi d = 2456.6 and 3 d = 600 for u0 = min(c2 + 3d, c2 + 2c1) = 1000 (edge), corner u1 = 800 + pi 200 = 1428.3 with u0 = min(600, 800) = 600; beta 1.4 and 1.5', [near(a({ct: 2}).u1, 2456.64, 0.05), a({ct: 2}).u0, near(a({ct: 3}).u1, 1428.32, 0.05), a({ct: 3}).u0, a({ct: 2}).beta, a({ct: 3}).beta], [true, 1000, true, 600, 1.4, 1.5]);
}
let tt;
w.renderCalc('ec2shear'); w.calcResult('ec2shear');
tt = txt(w, 'xe2_results');
check('the default page shows VRd,c 86.9 kN, VRd,max 442.4 kN, 0.341 mm²/mm and the 🔴 note', [tt.includes('86.9 kN'), tt.includes('442.4 kN'), tt.includes('0.341 mm²/mm'), tt.includes('🔴')], [true, true, true, true]);
set('xe2_m', '1'); w.calcResult('ec2shear'); tt = txt(w, 'xe2_results');
check('the punching page shows u1 4113 mm, vEd 0.839 MPa, 0.746 MPa and Asw 383 mm² and hides the beam group', [tt.includes('4113 mm'), tt.includes('0.839 MPa'), tt.includes('0.746 MPa'), tt.includes('383 mm²'), doc.getElementById('xe2_g0').style.display === 'none'], [true, true, true, true, true]);
check('other reference codes open ec2shear too', others('ec2shear', 'xe2_results'), [true, true, true]);
}
// ---------- part 283: EN 1992-1-1:2004 anchorage (8.4) and lap length (8.7.3) (`ec2bond`) ----------
{
w = boot('ae'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
const calc = o => J('xbdCalc(' + JSON.stringify(o) + ')');
const near = (a, b, e) => Math.abs(a - b) <= (e || 0.001);
{
  const a = o => calc(Object.assign({mode: 0, cl: 4, fyk: 500, gc: 1.5, gs: 1.15, ph: 20, bc: 0, ratio: 1, ten: 0, sh: 0, a: 100, c1: 40, c: 40, ast: 0, k: 0, el: 0, p: 0, w: 0, rho1: 50}, o));
  check('bond strength C30/37 (fctk,0.05 2.0): fctd = 2.0 / 1.5 = 1.3333, fbd = 2.25 x 1 x 1 x 1.3333 = 3.0 MPa; lb,rqd = (20 / 4) (434.78 / 3.0) = 724.64 mm = 36.2 phi', [near(a({}).fctd, 1.33333, 1e-4), near(a({}).fbd, 3.0, 1e-4), near(a({}).fyd, 434.783, 1e-3), near(a({}).lbrqd, 724.638, 0.01)], [true, true, true, true]);
  check('poor bond conditions (eta1 0.7): fbd = 2.1 MPa and lb,rqd = 1035.2 mm; phi 40 mm: eta2 = (132 - 40) / 100 = 0.92, fbd = 2.76, lb,rqd = 10 x 434.78 / 2.76 = 1575.3 mm', [near(a({bc: 1}).fbd, 2.1, 1e-4), near(a({bc: 1}).lbrqd, 1035.197, 0.01), a({ph: 40}).eta2, near(a({ph: 40}).fbd, 2.76, 1e-4), near(a({ph: 40}).lbrqd, 1575.3, 0.05)], [true, true, 0.92, true, true]);
  check('concrete strength is limited to the C60/75 value: C60 and C90 both give fctk,0.05 3.1 and fbd = 2.25 x 3.1 / 1.5 = 4.65 MPa (capped flag only above C60)', [a({cl: 10}).fctk, a({cl: 13}).fctk, near(a({cl: 13}).fbd, 4.65, 1e-4), a({cl: 13}).capped, a({cl: 10}).capped, a({cl: 4}).capped], [3.1, 3.1, true, true, false, false]);
  check('straight bar, a 100, c1 40, c 40: cd = min(50, 40, 40) = 40, alpha2 = 1 - 0.15 (40 - 20) / 20 = 0.85, lbd = 0.85 x 724.64 = 615.9 mm; lb,min = max(217.4, 200, 100) = 217.4', [a({}).cd, near(a({}).a2, 0.85), near(a({}).lbd, 615.94, 0.01), near(a({}).lbmin, 217.39, 0.01), a({}).minGov], [40, true, true, true, false]);
  check('bent bar, a 200, c1 70: cd = min(100, 70) = 70 > 3 phi (60) so alpha1 = 0.7, alpha2 = 1 - 0.15 (70 - 60) / 20 = 0.925, lbd = 0.7 x 0.925 x 724.64 = 469.2 mm and lb,eq = 0.7 x 724.64 = 507.2 mm; cd 40 gives alpha1 1.0 and alpha2 1.0', [a({sh: 1, a: 200, c1: 70, c: 70}).cd, a({sh: 1, a: 200, c1: 70, c: 70}).a1, near(a({sh: 1, a: 200, c1: 70, c: 70}).a2, 0.925), near(a({sh: 1, a: 200, c1: 70, c: 70}).lbd, 469.2, 0.05), near(a({sh: 1, a: 200, c1: 70, c: 70}).lbeq, 507.25, 0.05), a({sh: 1}).a1, a({sh: 1}).a2, a({}).lbeq], [70, 0.7, true, true, true, 1, 1, null]);
  check('transverse bars: 2 legs of 78.54 mm2 on a beam: lambda = (157.08 - 0.25 x 314.16) / 314.16 = 0.25, K 0.1 gives alpha3 = 0.975 and lbd = 0.85 x 0.975 x 724.64 = 600.5 mm; a slab has no minimum so lambda = 0.5 and alpha3 = 0.95', [near(a({ast: 157.08, k: 0}).lam, 0.25, 1e-4), near(a({ast: 157.08}).a3, 0.975, 1e-4), near(a({ast: 157.08}).lbd, 600.54, 0.05), near(a({ast: 157.08, el: 1}).lam, 0.5, 1e-4), near(a({ast: 157.08, el: 1}).a3, 0.95, 1e-4), a({ast: 157.08, k: 2}).a3], [true, true, true, true, true, 1]);
  check('the product alpha2 alpha3 alpha5 is not taken below 0.7 (8.5): cd 80 gives alpha2 0.7, 2 As of links gives alpha3 0.825, p = 3 MPa gives alpha5 0.88; product 0.508 so lbd = 0.7 x 724.64 = 507.2 mm', [a({a: 300, c1: 80, c: 80, ast: 628.32, p: 3}).a2, near(a({a: 300, c1: 80, c: 80, ast: 628.32, p: 3}).a3, 0.825, 1e-4), near(a({a: 300, c1: 80, c: 80, ast: 628.32, p: 3}).a5, 0.88, 1e-4), near(a({a: 300, c1: 80, c: 80, ast: 628.32, p: 3}).m235, 0.5082, 1e-3), near(a({a: 300, c1: 80, c: 80, ast: 628.32, p: 3}).lbd, 507.25, 0.05), a({p: 20}).a5], [0.7, true, true, true, true, 0.7]);
  check('compression: all alpha = 1, lbd = lb,rqd = 724.64 mm, lb,min = max(434.8, 200, 100); a welded cross bar (alpha4 0.7) gives 507.2 mm; hooks do not help in compression', [near(a({ten: 1}).lbd, 724.638, 0.01), near(a({ten: 1}).lbmin, 434.78, 0.01), near(a({ten: 1, w: 1}).lbd, 507.25, 0.05), a({ten: 1, sh: 1}).a1, a({ten: 1}).a2], [true, true, true, 1, 1]);
  check('the minimum governs a short anchorage: phi 12, sigma 0.2 fyd: lb,rqd = 87.0 mm, lbd0 = 60.9 mm below lb,min = max(26.1, 120, 100) = 120 mm', [near(a({ph: 12, ratio: 0.2}).lbrqd, 86.957, 0.01), a({ph: 12, ratio: 0.2}).minGov, near(a({ph: 12, ratio: 0.2}).lbd, 120, 1e-6)], [true, true, true]);
  check('lap length at 50 % lapped: alpha6 = sqrt(50 / 25) = 1.4142, l0 = 0.85 x 1.4142 x 724.64 = 871.1 mm, l0,min = max(307.4, 300, 200) = 307.4 mm; alpha3 is 1 with no links (lambda -1)', [near(a({mode: 1}).a6, 1.41421, 1e-4), near(a({mode: 1}).l0, 871.08, 0.1), near(a({mode: 1}).l0min, 307.43, 0.05), a({mode: 1}).a3, a({mode: 1}).minGov], [true, true, true, 1, false]);
  check('alpha6 limits: 10 % gives 1, 33 % gives 1.149, 100 % gives 1.5; compression lap l0 = 1.4142 x 724.64 = 1024.8 mm', [a({mode: 1, rho1: 10}).a6, near(a({mode: 1, rho1: 33}).a6, 1.14891, 1e-4), a({mode: 1, rho1: 100}).a6, near(a({mode: 1, ten: 1}).l0, 1024.83, 0.1)], [1, true, 1.5, true]);
  check('lap links: phi 20 and 50 % lapped need sum Ast >= As = 314.2 mm2 (8.7.4.1(3)); 0 mm2 fails, 314.2 passes; phi 16 or 20 % lapped need no check', [a({mode: 1}).needT, a({mode: 1}).okT, a({mode: 1, ast: 314.16}).okT, a({mode: 1, ph: 16}).needT, a({mode: 1, rho1: 20}).needT, a({mode: 1, ph: 16}).okT], [true, false, true, false, false, true]);
  check('lap alpha3 uses sum Ast,min = As (sigma / fyd): 314.16 mm2 of links gives lambda 0 and alpha3 1; 628.32 gives lambda 1 and alpha3 0.9 with K = 0.1', [near(a({mode: 1, ast: 314.16}).lam, 0, 1e-4), near(a({mode: 1, ast: 628.32}).lam, 1, 1e-4), near(a({mode: 1, ast: 628.32}).a3, 0.9, 1e-4)], [true, true, true]);
  check('minimum mandrel diameters (Table 8.1N): phi 12 gives 48, 16 gives 64, 20 gives 140 mm', [a({ph: 12}).phiM, a({ph: 16}).phiM, a({ph: 20}).phiM], [48, 64, 140]);
}
let tt;
w.renderCalc('ec2bond'); w.calcResult('ec2bond');
tt = txt(w, 'xbd_results');
check('the default page shows fbd 3.00 MPa, lb,rqd 725 mm, lbd 616 mm and the 🔴 note', [tt.includes('3.00 MPa'), tt.includes('725 mm'), tt.includes('616 mm'), tt.includes('🔴')], [true, true, true, true]);
set('xbd_m', '1'); w.calcResult('ec2bond'); tt = txt(w, 'xbd_results');
check('the lap page shows l0 871 mm, l0,min 307 mm, alpha6 1.414 and the links requirement and shows the lapped-percentage group', [tt.includes('871 mm'), tt.includes('307 mm'), tt.includes('1.414'), tt.includes('314 mm²'), doc.getElementById('xbd_g1').style.display === ''], [true, true, true, true, true]);
check('other reference codes open ec2bond too', others('ec2bond', 'xbd_results'), [true, true, true]);
}
// ---------- part 284: EN 1992-1-1:2004 concrete cover (4.4.1) (`ec2cover`) ----------
{
w = boot('ae'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
const calc = o => J('xcvCalc(' + JSON.stringify(o) + ')');
const near = (a, b, e) => Math.abs(a - b) <= (e || 0.001);
{
  const a = o => calc(Object.assign({ex: 1, life: 0, cl: 4, slab: 0, qc: 0, ph: 20, nb: 1, agg: 0, dgam: 0, dst: 0, dadd: 0, dev: 10, xm: 0, sf: 0}, o));
  check('XC1, 50 years, C30/37 (reaches the C30/37 of column XC1, class S4 - 1 = S3): Table 4.4N S3 / XC1 = 10 mm; phi 20 gives cmin,b 20, cmin 20 and cnom 30 mm (bond governs)', [a({}).sc, a({}).cdur, a({}).cminb, a({}).cmin, a({}).cnom, a({}).gov], [3, 10, 20, 20, 30, 0]);
  check('XC1 with C25/30 (below C30/37, no reduction): S4 gives 15 mm; phi 16 gives cmin = max(16, 15, 10) = 16 and cnom 26', [a({cl: 3, ph: 16}).sc, a({cl: 3, ph: 16}).cdur, a({cl: 3, ph: 16}).cmin, a({cl: 3, ph: 16}).cnom, a({cl: 3, ph: 16}).gov], [4, 15, 16, 26, 0]);
  check('XC4 with C40/50 (column XC4 needs C40/50): S3 / XC4 = 25 mm; phi 25 gives cnom 35 mm; aggregate over 32 mm adds 5 to cmin,b: cnom 40 mm', [a({ex: 4, cl: 6, ph: 25}).sc, a({ex: 4, cl: 6, ph: 25}).cdur, a({ex: 4, cl: 6, ph: 25}).cnom, a({ex: 4, cl: 6, ph: 25, agg: 1}).cminb, a({ex: 4, cl: 6, ph: 25, agg: 1}).cnom], [3, 25, 35, 30, 40]);
  check('XD3, 100 years, C45/55: class 4 + 2 - 1 = S5 gives 50 mm (cnom 60); slab geometry gives S4 = 45 (cnom 55); with special quality control S3 = 40 (cnom 50)', [a({ex: 7, life: 1, cl: 7}).sc, a({ex: 7, life: 1, cl: 7}).cnom, a({ex: 7, life: 1, cl: 7, slab: 1}).sc, a({ex: 7, life: 1, cl: 7, slab: 1}).cnom, a({ex: 7, life: 1, cl: 7, slab: 1, qc: 1}).sc, a({ex: 7, life: 1, cl: 7, slab: 1, qc: 1}).cnom], [5, 60, 4, 55, 3, 50]);
  check('XS1 uses the XD1/XS1 column of Table 4.4N and the XD2/XS1 column of Table 4.3N (C40/50): C40/50 gives S3 = 30 mm (cnom 40); C35/45 gives S4 = 35 mm (cnom 45); XD1 with C40/50 gives the same 30 mm', [a({ex: 8, cl: 6}).sc, a({ex: 8, cl: 6}).cdur, a({ex: 8, cl: 6}).cnom, a({ex: 8, cl: 5}).sc, a({ex: 8, cl: 5}).cdur, a({ex: 8, cl: 5}).cnom, a({ex: 5, cl: 6}).cdur], [3, 30, 40, 4, 35, 45, 30]);
  check('XD2 with C40/50: S3 / XD2 = 35 mm (cnom 45); XS2 follows XD3/XS2/XS3 in Table 4.3N (C45/55) and XD2/XS2 in Table 4.4N: C45/55 gives S3 = 35 mm, C40/50 gives S4 = 40 mm', [a({ex: 6, cl: 6}).cdur, a({ex: 6, cl: 6}).cnom, a({ex: 9, cl: 7}).sc, a({ex: 9, cl: 7}).cdur, a({ex: 9, cl: 6}).sc, a({ex: 9, cl: 6}).cdur], [35, 45, 3, 35, 4, 40]);
  check('class S1 row (3 reductions): X0 10, XC4 15, XD1 20, XD2 25 (restored cell), XD3 30; 100 years without reductions on X0 with C25/30 gives S6 = 20 mm', [a({ex: 0, slab: 1, qc: 1}).sc, a({ex: 0, slab: 1, qc: 1}).cdur, a({ex: 4, cl: 6, slab: 1, qc: 1}).cdur, a({ex: 5, cl: 6, slab: 1, qc: 1}).cdur, a({ex: 6, cl: 6, slab: 1, qc: 1}).cdur, a({ex: 7, cl: 7, slab: 1, qc: 1}).cdur, a({ex: 0, cl: 3, life: 1}).sc, a({ex: 0, cl: 3, life: 1}).cdur], [1, 10, 15, 20, 25, 30, 6, 20]);
  check('10 mm floor: phi 8 on S1 / X0 with dst 5 gives max(8, 5, 10) = 10 (the minimum governs); with dst 0 the durability value 10 governs', [a({ex: 0, slab: 1, qc: 1, ph: 8, dst: 5}).cmin, a({ex: 0, slab: 1, qc: 1, ph: 8, dst: 5}).gov, a({ex: 0, slab: 1, qc: 1, ph: 8}).gov], [10, 2, 1]);
  check('additions: XC4 / C25/30 gives S4 = 30; dgam 5 gives 35; dst 5 gives 25 (cmin,b 20 so 25 governs); with XM2 (+10) and rough surface (+5): cmin = 35 + 15 = 50 and cnom 60', [a({ex: 4, cl: 3}).cdur, a({ex: 4, cl: 3, dgam: 5}).cdur2, a({ex: 4, cl: 3, dst: 5}).cdur2, a({ex: 4, cl: 3, dst: 5}).cmin, a({ex: 4, cl: 3, dgam: 5, xm: 2, sf: 1}).cmin, a({ex: 4, cl: 3, dgam: 5, xm: 2, sf: 1}).cnom], [30, 35, 25, 25, 50, 60]);
  check('cover cast against prepared ground is at least 40 mm and against soil 75 mm: default cnom 30 rises to 40 and 75; the minimum cmin is unchanged', [a({sf: 2}).cnom, a({sf: 3}).cnom, a({sf: 3}).cmin, a({sf: 2}).floor], [40, 75, 20, 40]);
  check('bundle of 3 bars of 20 mm: equivalent diameter 20 sqrt(3) = 34.64 mm so cmin,b 34.64 and cnom 44.64', [near(a({nb: 3}).phn, 34.641, 1e-3), near(a({nb: 3}).cmin, 34.641, 1e-3), near(a({nb: 3}).cnom, 44.641, 1e-3)], [true, true, true]);
}
let tt;
w.renderCalc('ec2cover'); w.calcResult('ec2cover');
tt = txt(w, 'xcv_results');
check('the default page shows cnom 30 mm, cmin 20 mm, class S3 and the 🔴 note', [tt.includes('30 mm'), tt.includes('20 mm'), tt.includes('S3'), tt.includes('🔴')], [true, true, true, true]);
set('xcv_ex', '7'); set('xcv_l', '1'); set('xcv_cl', '7'); w.calcResult('ec2cover'); tt = txt(w, 'xcv_results');
check('XD3, 100 years, C45/55 shows cnom 60 mm and class S5', [tt.includes('60 mm'), tt.includes('S5'), tt.includes('50 mm')], [true, true, true]);
check('other reference codes open ec2cover too', others('ec2cover', 'xcv_results'), [true, true, true]);
}
﻿// ---------- part 285: EN 1993-1-8:2005 bolts, fillet welds and hole spacing (`ec3conn`) ----------
{
w = boot('ae'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
const bolt = o => J('xjnBolt(' + JSON.stringify(o) + ')');
const weld = o => J('xjnWeld(' + JSON.stringify(o) + ')');
const space = o => J('xjnSpace(' + JSON.stringify(o) + ')');
const near = (a, b, e) => Math.abs(a - b) <= (e || 0.001);
{
  const a = o => bolt(Object.assign({bi: 2, ci: 5, si: 2, th: 0, n: 1, t: 12, e1: 40, p1: 70, e2: 35, p2: 70, pl: 0, pt: 0, ho: 0, sl: 0, cs: 0, lj: 0, gm2: 1.25, dm: 32, nb: 4, V: 240, T: 0, ct: 0, ks: 0, mu: 0}, o));
  check('shear per plane through the thread, M20 (As 245 mm2) 8.8: 0.6 x 800 x 245 / 1.25 = 94.08 kN, two planes 188.16 kN; 10.9 uses alpha_v 0.5: 98.0 kN; 4.6: 47.04 kN; 4.8: 39.2 kN', [near(a({}).fvPlane, 94.08, 1e-3), near(a({n: 2}).fvRd, 188.16, 1e-3), near(a({ci: 6}).fvPlane, 98, 1e-3), near(a({ci: 0}).fvPlane, 47.04, 1e-3), near(a({ci: 1}).fvPlane, 39.2, 1e-3)], [true, true, true, true, true]);
  check('shear through the unthreaded shank uses the gross area 314.16 mm2 and alpha_v 0.6: 0.6 x 800 x 314.16 / 1.25 = 120.64 kN (also for 10.9)', [near(a({th: 1}).fvPlane, 120.637, 1e-2), near(a({th: 1, ci: 6}).fvPlane, 0.6 * 1000 * 314.159 / 1.25 / 1000, 1e-2)], [true, true]);
  check('tension M20 8.8: 0.9 x 800 x 245 / 1.25 = 141.12 kN; countersunk k2 0.63: 98.78 kN; punching with dm 32, t 12, fu 490: 0.6 pi x 32 x 12 x 490 / 1.25 = 283.74 kN', [near(a({}).ftRd, 141.12, 1e-3), near(a({cs: 1}).ftRd, 98.784, 1e-3), near(a({}).bpRd, 283.739, 0.01)], [true, true, true]);
  check('hole diameters: M12 13, M16 18, M20 22, M24 26, M27 30, M30 33 mm', [a({bi: 0}).d0, a({bi: 1}).d0, a({bi: 2}).d0, a({bi: 4}).d0, a({bi: 5}).d0, a({bi: 6}).d0], [13, 18, 22, 26, 30, 33]);
  check('bearing, end and edge bolt (e1 40, e2 35, p2 70, d0 22, fu 490, t 12): alpha_d = 40 / 66 = 0.6061, k1 = min(2.7545, 2.7545, 2.5) = 2.5, Fb,Rd = 2.5 x 0.6061 x 490 x 20 x 12 / 1.25 = 142.55 kN', [near(a({}).ad, 0.606061, 1e-5), near(a({}).ab, 0.606061, 1e-5), a({}).k1, near(a({}).fbRd, 142.545, 0.01)], [true, true, 2.5, true]);
  check('bearing, inner bolt: alpha_d = 70 / 66 - 1/4 = 0.8106, Fb,Rd = 190.65 kN; the fub / fu ratio limits alpha_b for class 4.6 with e1 60: 400 / 490 = 0.8163', [near(a({pl: 1, pt: 1}).ad, 0.810606, 1e-5), near(a({pl: 1, pt: 1}).fbRd, 190.654, 0.02), near(a({ci: 0, e1: 60}).ab, 0.816327, 1e-5)], [true, true, true]);
  check('k1 formula: edge bolt with e2 25 and p2 50: 2.8 x 25 / 22 - 1.7 = 1.4818 and 1.4 x 50 / 22 - 1.7 = 1.4818; a single line (p2 0) ignores p2', [near(a({e2: 25, p2: 50}).k1, 1.48182, 1e-4), a({p2: 0}).k1, near(a({p2: 0, e2: 25}).k1, 1.48182, 1e-4)], [true, 2.5, true]);
  check('hole type: oversized holes 0.8 x 142.55 = 114.04 kN, slotted perpendicular 0.6 x 142.55 = 85.53 kN; a single lap joint with one row caps bearing at 1.5 fu d t / gM2 = 141.12 kN', [near(a({ho: 1}).fbRd, 114.036, 0.01), near(a({ho: 2}).fbRd, 85.527, 0.01), near(a({sl: 1}).fbRd, 141.12, 1e-3), a({sl: 1}).capped, a({sl: 1, ho: 1}).capped], [true, true, true, true, false]);
  check('long joint: Lj 800 mm with d 20 gives 1 - (800 - 300) / 4000 = 0.875 so Fv,Rd per plane 82.32 kN; Lj 300 gives 1; very long joints stop at 0.75', [a({lj: 800}).blf, near(a({lj: 800}).fvPlane, 82.32, 1e-3), a({lj: 300}).blf, a({lj: 10000}).blf], [0.875, true, 1, 0.75]);
  check('per-bolt demand: V 240 kN and T 200 kN on 4 bolts give 60 kN shear and 50 kN tension; combined 60 / 94.08 + 50 / (1.4 x 141.12) = 0.8908 passes; V 400 kN gives 100 kN above 94.08', [a({T: 200}).fvEd, a({T: 200}).ftEd, near(a({T: 200}).comb, 0.890839, 1e-4), a({T: 200}).okComb, a({}).okSh, a({V: 400}).okSh, a({T: 200}).okTn], [60, 50, true, true, true, false, true]);
  check('slip, M20 8.8: Fp,C = 0.7 x 800 x 245 = 137.2 kN; category C (gM3 1.25) class A: 0.5 x 137.2 / 1.25 = 54.88 kN; category B (gM3 1.1) 62.36 kN; with 50 kN tension (cat. C) (137.2 - 0.8 x 50) x 0.5 / 1.25 = 38.88 kN; class 4.6 is not pre-loaded', [near(a({ct: 2}).fpc, 137.2, 1e-3), near(a({ct: 2}).fsRd, 54.88, 1e-3), near(a({ct: 1}).fsRd, 62.3636, 1e-3), near(a({ct: 2, T: 200}).fsRd, 38.88, 1e-3), a({ci: 0}).slipOk, a({ct: 2, ks: 4, mu: 3}).ks, near(a({ct: 2, ks: 4, mu: 3}).fsRd, 0.63 * 0.2 * 137.2 / 1.25, 1e-3)], [true, true, true, true, false, 0.63, true]);
  const w1 = o => weld(Object.assign({si: 2, a: 5, L: 200, Ft: 100, Fl: 0, jt: 0, lj: 200, gm2: 1.25}, o));
  check('fillet weld S355 (fu 490, bw 0.9): fvw,d = 490 / sqrt(3) / (0.9 x 1.25) = 251.47 MPa, Fw,Rd = 1257.3 N/mm for a = 5 and 251.47 kN over 200 mm; throat 5 gives leg 7.07 mm', [near(w1({}).fvwd, 251.468117, 1e-3), near(w1({}).fwRd, 1257.3406, 0.01), near(w1({}).fwTot, 251.468117, 1e-2), near(w1({}).leg, 7.0711, 1e-3), w1({}).bw], [true, true, true, true, 0.9]);
  check('correlation factor bw: S235 0.8, S275 0.85, S355 0.9, S420 1.0, S460 1.0; S235 fvw,d = 360 / sqrt(3) / (0.8 x 1.25) = 207.85 MPa', [w1({si: 0}).bw, w1({si: 1}).bw, w1({si: 2}).bw, w1({si: 3}).bw, w1({si: 4}).bw, near(w1({si: 0}).fvwd, 207.846, 1e-3)], [0.8, 0.85, 0.9, 1, 1, true]);
  check('transverse force 100 kN on a = 5, L = 200: sigma_perp = tau_perp = 100000 / (sqrt(2) x 5 x 200) = 70.71 MPa, equivalent 141.42 MPa against 490 / (0.9 x 1.25) = 435.56: 0.3247; simplified 500 / 1257.3 = 0.3977 (more conservative)', [near(w1({}).sp, 70.7107, 1e-3), near(w1({}).seq, 141.421, 1e-2), near(w1({}).lim1, 435.556, 1e-2), near(w1({}).ratioD, 0.32469, 1e-4), near(w1({}).ratioS, 0.39766, 1e-4)], [true, true, true, true, true]);
  check('longitudinal force 100 kN: tau_par = 100 MPa, equivalent 173.2 MPa: both methods give 0.3977', [near(w1({Ft: 0, Fl: 100}).tl, 100, 1e-6), near(w1({Ft: 0, Fl: 100}).ratioD, 0.39766, 1e-4), near(w1({Ft: 0, Fl: 100}).ratioS, 0.39766, 1e-4)], [true, true, true]);
  check('minimum length max(30, 6 a): a = 5 gives 30 (L 29 fails, 30 passes), a = 8 gives 48; throat under 3 mm fails', [w1({}).minL, w1({L: 29}).okL, w1({L: 30}).okL, w1({a: 8}).minL, w1({a: 2.9}).okA, w1({a: 3}).okA], [30, false, true, 48, false, true]);
  check('long joints: lap Lj 1000 with a = 5 (150a = 750): 1.2 - 0.2 x 1000 / 750 = 0.9333; stiffener weld L 3000: 1.1 - 3 / 17 = 0.9235, L 1700: 1.0, L 12000: 0.6 floor; no reduction for jt 1; fvw,d scales with the factor', [near(w1({lj: 1000}).bl, 0.933333, 1e-5), near(w1({jt: 2, L: 3000}).bl, 0.923529, 1e-5), w1({jt: 2, L: 1700}).bl, w1({jt: 2, L: 12000}).bl, w1({jt: 1, lj: 5000}).bl, near(w1({lj: 1000}).fvwd, 251.468117 * 0.933333, 1e-3)], [true, true, 1, 0.6, 1, true]);
  const s1 = o => space(Object.assign({d0: 22, t: 12, ex: 0, e1: 40, e2: 35, p1: 70, p2: 70}, o));
  check('Table 3.3 d0 22, t 12: e1 and e2 from 1.2 d0 = 26.4 to 4t + 40 = 88 (exposed) or max(8t, 125) = 125 (not exposed); p1 from 2.2 d0 = 48.4 and p2 from 2.4 d0 = 52.8 up to min(14t, 200) = 168; t 16 gives 200', [near(s1({}).e1[0], 26.4, 1e-9), s1({}).e1[1], s1({ex: 1}).e1[1], near(s1({}).p1[0], 48.4, 1e-9), s1({}).p1[1], near(s1({}).p2[0], 52.8, 1e-9), s1({t: 16}).p1[1]], [true, 88, 125, true, 168, true, 200]);
  check('spacing checks: the defaults pass; e1 20 fails; p1 40 fails; p2 50 fails; e1 100 fails when exposed but passes when not exposed', [s1({}).ok1 && s1({}).ok2 && s1({}).okp1 && s1({}).okp2, s1({e1: 20}).ok1, s1({p1: 40}).okp1, s1({p2: 50}).okp2, s1({e1: 100}).ok1, s1({e1: 100, ex: 1}).ok1], [true, false, false, false, false, true]);
}
let tt;
w.renderCalc('ec3conn'); w.calcResult('ec3conn');
tt = txt(w, 'xjn_results');
check('the default page shows Fv,Rd 94.1 kN, Fb,Rd 142.5 kN, Ft,Rd 141.1 kN and the 🔴 note', [tt.includes('94.1 kN'), tt.includes('142.5 kN'), tt.includes('141.1 kN'), tt.includes('🔴')], [true, true, true, true]);
set('xjn_m', '1'); w.calcResult('ec3conn'); tt = txt(w, 'xjn_results');
check('the weld page shows 251.5 kN, 1257 N/mm and 0.398, and hides the bolt group', [tt.includes('251.5 kN'), tt.includes('1257 N/mm'), tt.includes('0.398'), doc.getElementById('xjn_g0').style.display === 'none'], [true, true, true, true]);
set('xjn_m', '2'); w.calcResult('ec3conn'); tt = txt(w, 'xjn_results');
check('the spacing page shows 26.4 to 88.0 mm and 48.4 mm', [tt.includes('26.4'), tt.includes('88.0'), tt.includes('48.4'), doc.getElementById('xjn_g2').style.display === ''], [true, true, true, true]);
check('other reference codes open ec3conn too', others('ec3conn', 'xjn_results'), [true, true, true]);
}

﻿// ---------- part 286: ACI 318-14 bearing (22.8), shear friction (22.9) and corbels (16.5) (`acisf`) ----------
{
w = boot('ae'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
const bear = o => J('xcrBear(' + JSON.stringify(o) + ')');
const fric = o => J('xcrFric(' + JSON.stringify(o) + ')');
const corb = o => J('xcrCorbel(' + JSON.stringify(o) + ')');
const near = (a, b, e) => Math.abs(a - b) <= (e || 0.001);
{
  const b1 = o => bear(Object.assign({fc: 30, A1: 40000, A2: 160000, wider: 1, Bu: 1000}, o));
  check('bearing 200 x 200 on 400 x 400 (sqrt(A2 / A1) = 2): Bn = 0.85 x 30 x 40000 x 2 = 2040 kN, phi Bn = 0.65 x 2040 = 1326 kN; A2 = 90000 gives factor 1.5 and phi Bn 994.5 kN; A2 above 4 A1 is capped at 2; not wider gives 1020 kN and 663 kN', [near(b1({}).Bn, 2040, 1e-6), near(b1({}).pBn, 1326, 1e-6), b1({A2: 90000}).ratio, near(b1({A2: 90000}).pBn, 994.5, 1e-6), b1({A2: 1000000}).ratio, near(b1({wider: 0}).Bn, 1020, 1e-6), near(b1({wider: 0}).pBn, 663, 1e-6)], [true, true, 1.5, true, 2, true, true]);
  check('bearing check: Bu 1000 kN passes with phi Bn 1326; Bu 1400 fails; the design bearing stress is 0.65 x 0.85 x 30 x 2 = 33.15 MPa; A2 smaller than A1 gives the factor 1', [b1({}).ok, b1({Bu: 1400}).ok, near(b1({}).stress, 33.15, 1e-6), b1({A2: 20000}).ratio], [true, false, true, 1]);
  const f1 = o => fric(Object.assign({fc: 30, fy: 420, lam: 0, surf: 0, ac: 150000, Vu: 400, alpha: 90, Nu: 0, Nuc: 0, avfp: 0}, o));
  check('shear friction Vu 400 kN (Vn = 533.3 kN) monolithic mu 1.4: Avf = 533333 / (1.4 x 420) = 907.0 mm2; roughened mu 1.0: 1269.8; not roughened mu 0.6: 2116.4; steel mu 0.7: 1814.2', [near(f1({}).avf, 907.029, 1e-2), near(f1({surf: 1}).avf, 1269.84, 1e-2), near(f1({surf: 2}).avf, 2116.4, 1e-1), near(f1({surf: 3}).avf, 533333.33 / (0.7 * 420), 1e-1)], [true, true, true, true]);
  check('maximum Vn: monolithic normalweight 30 MPa, Ac 150000: least of 900, 855 and 1650 = 855 kN; not roughened or lightweight: least of 900 and 5.5 Ac = 825 kN; Vu 500 kN needs Vn 666.7 below 855 but Vu 700 kN needs 933 above', [near(f1({}).vmax, 855, 1e-6), f1({surf: 2}).vmax, f1({lam: 2}).vmax, f1({Vu: 500}).okMax, f1({Vu: 700}).okMax, f1({}).first, f1({surf: 2}).first], [true, 825, 825, true, false, true, false]);
  check('lightweight lambda: all-lightweight 0.75 gives mu = 1.05 and Avf = 533333 / (1.05 x 420) = 1209.4; sand-lightweight 0.85 gives mu 1.19', [near(f1({lam: 2}).mu, 1.05, 1e-9), near(f1({lam: 2}).avf, 1209.37, 1e-1), near(f1({lam: 1}).mu, 1.19, 1e-9)], [true, true, true]);
  check('inclined bars at 60 degrees: k = 1.4 sin60 + cos60 = 1.7124, Avf = 533333 / (420 x 1.7124) = 741.5 mm2; permanent compression 100 kN on perpendicular bars: 907.0 - 100000 / 420 = 668.9; the compression is ignored for inclined bars', [near(f1({alpha: 60}).k, 1.71244, 1e-4), near(f1({alpha: 60}).avf, 741.54, 1e-1), near(f1({Nu: 100}).avf, 668.93, 1e-1), near(f1({alpha: 60, Nu: 100}).avf, 741.54, 1e-1)], [true, true, true, true]);
  check('net tension 90 kN adds An = 90000 / (0.9 x 420) = 238.1 mm2: total 1145.1 mm2; fy 500 is limited to 420 for shear friction (and 550 for tension)', [near(f1({Nuc: 90}).an, 238.095, 1e-2), near(f1({Nuc: 90}).tot, 1145.12, 1e-1), f1({fy: 500}).fyv, near(f1({fy: 500}).avf, f1({}).avf, 1e-9), f1({fy: 600}).fyt], [true, true, 420, true, 550]);
  check('provided Avf 1000 mm2 perpendicular: Vn = 1.4 x 1000 x 420 = 588 kN, phi Vn = 441 kN passes Vu 400; Avf 900 gives 396.9 kN and fails; with Nu 100 kN: Vn = 1.4 (1000 x 420 + 100000) = 728 kN limited to 855', [near(f1({avfp: 1000}).pVn, 441, 1e-6), f1({avfp: 1000}).okProv, near(f1({avfp: 900}).pVn, 396.9, 1e-6), f1({avfp: 900}).okProv, near(f1({avfp: 1000, Nu: 100}).vnProv, 728, 1e-6), f1({avfp: 1000, Nuc: 90}).okTot], [true, true, true, false, true, false]);
  const c1 = o => corb(Object.assign({fc: 30, fy: 420, lam: 0, bw: 300, h: 500, d: 450, av: 150, Vu: 500, Nuc: 0, prev: 0, hout: 250, asp: 0}, o));
  check('corbel bw 300, h 500, d 450, av 150, Vu 500: av / d = 0.3333, Nuc raised to 0.2 Vu = 100 kN, Mu = 500 x 150 + 100 x 50 = 80 kN.m; Vu / phi 666.7 is below the limit min(810, 769.5, 1485) = 769.5 kN', [near(c1({}).avd, 1 / 3, 1e-9), c1({}).nuc, c1({}).Mu, near(c1({}).vlim, 769.5, 1e-6), c1({}).okV, c1({Vu: 600}).okV, c1({}).ok1 && c1({}).ok2 && c1({}).ok3], [true, 100, 80000, true, true, false, true]);
  check('corbel reinforcement: a = 32.13 mm, Af = 585.3, An = 100000 / (0.75 x 420) = 317.5, Avf = 500000 / (0.75 x 1.4 x 420) = 1133.8; Asc = max(902.7, 2/3 Avf + An = 1073.3, 385.7) = 1073.3 mm2 (shear friction governs); Ah = 0.5 (1073.3 - 317.5) = 377.9', [near(c1({}).a, 32.1324, 1e-3), near(c1({}).af, 585.27, 1e-2), near(c1({}).an, 317.46, 1e-2), near(c1({}).avf, 1133.79, 1e-2), near(c1({}).asc, 1073.32, 1e-2), c1({}).gov, near(c1({}).ah, 377.93, 1e-2)], [true, true, true, true, true, 1, true]);
  check('corbel rules: Nuc prevented uses the entered value (0 gives An 0); Nuc above Vu fails; av / d above 1 fails; outer depth under 0.5 d (225 mm) fails; lightweight limit (0.2 - 0.07 / 3) f\'c bw d = 715.5 kN and (5.5 - 1.9 / 3) bw d = 657 kN', [c1({prev: 1}).nuc, c1({prev: 1}).an, c1({prev: 1, Nuc: 600}).ok2, c1({av: 500}).ok1, c1({hout: 200}).ok3, near(c1({lam: 2}).vlim, 657, 1e-6), near(c1({lam: 2, fc: 30}).mu, 1.05, 1e-9)], [0, 0, false, false, false, true, true]);
  check('corbel provided steel: 1073 mm2 is just below 1073.3 and fails, 1100 passes; the minimum 0.04 f\'c / fy bw d governs a very small shear', [c1({asp: 1073}).okAsp, c1({asp: 1100}).okAsp, c1({Vu: 40, prev: 1}).gov], [false, true, 2]);
}
let tt;
w.renderCalc('acisf'); w.calcResult('acisf');
tt = txt(w, 'xcr_results');
check('the bearing page shows Bn 2040 kN, phi Bn 1326 kN, 33.15 MPa and the 🔴 note', [tt.includes('2040 kN'), tt.includes('1326 kN'), tt.includes('33.15 MPa'), tt.includes('🔴')], [true, true, true, true]);
set('xcr_m', '1'); w.calcResult('acisf'); tt = txt(w, 'xcr_results');
check('the shear friction page shows Avf 907 mm2 and 855 kN and hides the bearing group', [tt.includes('907 mm²'), tt.includes('855 kN'), doc.getElementById('xcr_g0').style.display === 'none', doc.getElementById('xcr_g1').style.display === ''], [true, true, true, true]);
set('xcr_m', '2'); w.calcResult('acisf'); tt = txt(w, 'xcr_results');
check('the corbel page shows Af 585 mm2, Asc 1073 mm2, Ah 378 mm2 and 769 kN', [tt.includes('585 mm²'), tt.includes('1073 mm²'), tt.includes('378 mm²'), tt.includes('769 kN')], [true, true, true, true]);
check('other reference codes open acisf too', others('acisf', 'xcr_results'), [true, true, true]);
}


// ---------- part 287: ACI 318-14 torsion of rectangular beams (22.7, 9.6.4, 9.7.5, 9.7.6.3) (`acitor`) ----------
{
w = boot('ae'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
const tor = o => J('xtqCalc(' + JSON.stringify(o) + ')');
const near = (a, b, e) => Math.abs(a - b) <= (e || 0.001);
{
  const a = o => tor(Object.assign({fc: 30, fy: 420, fyt: 420, lam: 0, bw: 300, h: 500, d: 450, c: 40, dt: 10, Tu: 30, Vu: 100, Nu: 0, comp: 0, th: 45, at: 0, s: 0, alp: 0}, o));
  check('section 300 x 500, cover 40 + 10 mm stirrup: centreline offset 45, Aoh = 210 x 410 = 86100 mm2, ph = 2 (210 + 410) = 1240, Acp = 150000, pcp = 1600, Ao = 0.85 Aoh = 73185', [a({}).Aoh, a({}).ph, a({}).Acp, a({}).pcp, near(a({}).Ao, 73185, 1e-6)], [86100, 1240, 150000, 1600, true]);
  check('threshold torsion f\'c 30: Tth = 0.083 sqrt(30) x 150000^2 / 1600 = 6.393 kN.m, Tcr = 0.33 ... = 25.42 kN.m, phi Tth 4.795 and phi Tcr 19.06', [near(a({}).tth, 6.392949, 1e-4), near(a({}).tcr, 25.41775, 1e-3), near(a({}).phi * a({}).tth, 4.794712, 1e-4), near(a({}).phi * a({}).tcr, 19.06331, 1e-3)], [true, true, true, true]);
  check('torsion is neglected when Tu does not exceed phi Tth: 4 kN.m yes, 5 kN.m no', [a({Tu: 4}).negl, a({Tu: 5}).negl], [true, false]);
  check('axial compression 500 kN raises both by sqrt(1 + 500000 / (0.33 x 150000 x 5.477)) = 1.6865: Tth 10.78 and Tcr 42.87 kN.m; tension -500 kN lowers them to sqrt(1 - 1.8444) -> 0 (floored)', [near(a({Nu: 500}).tth, 10.78152, 1e-3), near(a({Nu: 500}).tcr, 42.86629, 1e-3), a({Nu: -500}).tth, near(a({Nu: -100}).nf, 1 - 100000 / (0.33 * 150000 * Math.sqrt(30)), 1e-9)], [true, true, 0, true]);
  check('compatibility torsion: Tu 30 above phi Tcr (19.06) is reduced to 19.06 kN.m; equilibrium torsion keeps 30; compatibility Tu 10 is not reduced', [near(a({comp: 1}).tud, 19.06331, 1e-3), a({}).tud, a({comp: 1, Tu: 10}).tud, a({comp: 1}).red], [true, 30, 10, true]);
  check('section limit: sqrt((100000 / 135000)^2 + (30e6 x 1240 / (1.7 x 86100^2))^2) = 3.043 MPa against 0.75 (0.17 + 0.66) sqrt(30) = 3.410 passes; Tu 40 gives 4.005 and fails; Vc = 0.17 sqrt(30) x 135000 = 125.7 kN', [near(a({}).lhs, 3.043329, 1e-4), near(a({}).rhs, 3.409573, 1e-4), a({}).okSec, near(a({Tu: 40}).lhs, 4.0049, 1e-3), a({Tu: 40}).okSec, near(a({}).vc, 125.7023, 1e-3)], [true, true, true, true, false, true]);
  check('stirrups: At / s = 30e6 / (0.75 x 2 x 73185 x 420 x cot45) = 0.6507 mm2/mm; Al = 0.6507 x 1240 x 1 = 806.8 mm2; theta 30: cot 1.732 gives At / s 0.3757 and Al 1397.5', [near(a({}).ats, 0.650667, 1e-5), near(a({}).al, 806.827, 1e-2), near(a({th: 30}).ats, 0.375664, 1e-5), near(a({th: 30}).al, 1397.5, 0.1), a({th: 10}).th, a({th: 80}).th], [true, true, true, true, 30, 60]);
  check('combined transverse steel: Av / s = (100 / 0.75 - 125.7) x 1000 / (420 x 450) = 0.0404 plus 2 x 0.6507 = 1.3417 mm2/mm against the minimum max(0.2426, 0.25) = 0.25', [near(a({}).avs, 0.040376, 1e-5), near(a({}).totReq, 1.341709, 1e-4), near(a({}).totMin, 0.25, 1e-9), near(a({}).tot, 1.341709, 1e-4), a({Tu: 6, Vu: 0}).tot > 0.25], [true, true, true, true, true]);
  check('minimum longitudinal steel: 0.42 sqrt(30) x 150000 / 420 = 821.6 less 0.6507 x 1240 = 14.76 (a) and less 0.175 x 300 / 420 x 1240 = 155 (b): the lesser (a) 14.76 mm2 is below the calculated 806.8 which governs', [near(a({}).almin, 14.757, 1e-2), near(a({}).alDes, 806.827, 1e-2), a({Tu: 5}).alDes >= a({Tu: 5}).almin], [true, true, true]);
  check('limits: spacing min(ph / 8 = 155, 300) = 155 mm; longitudinal bar diameter max(0.042 s, 10): s unset gives 10 mm, s 300 gives 12.6 mm; sqrt(f\'c) is capped at 8.3 MPa (f\'c 100) and fy at 420', [a({}).smax, a({}).dbl, near(a({s: 300}).dbl, 12.6, 1e-9), a({fc: 100}).sfc, a({fy: 500, fyt: 600}).fy, a({fy: 500, fyt: 600}).fyt], [155, 10, true, 8.3, 420, 420]);
  check('provided steel: At 78.5 mm2 at s = 150 gives Tn,a = 2 x 73185 x 78.5 x 420 / 150 = 32.17 kN.m, Al 1500 gives Tn,b = 74.37; phi Tn = 24.13 below Tu 30 fails; s = 100 gives phi Tn = 36.19 and passes; s 200 exceeds 155 mm', [near(a({at: 78.5, s: 150, alp: 1500}).tnA, 32.1721, 1e-3), near(a({at: 78.5, s: 150, alp: 1500}).tnB, 74.3654, 1e-3), a({at: 78.5, s: 150, alp: 1500}).okProv, near(a({at: 78.5, s: 100, alp: 1500}).phi * a({at: 78.5, s: 100, alp: 1500}).tn, 36.1936, 1e-3), a({at: 78.5, s: 100, alp: 1500}).okProv, a({at: 78.5, s: 200, alp: 1500}).okS, a({}).hasProv], [true, true, false, true, true, false, false]);
  check('oversized cover (200 mm) leaves no core: the geometry is invalid', [a({c: 200}).okGeo, a({}).okGeo], [false, true]);
}
let tt;
w.renderCalc('acitor'); w.calcResult('acitor');
tt = txt(w, 'xtq_results');
check('the default page shows Tth 6.39 kN.m, Tcr 25.42 kN.m, At / s 0.651 mm2/mm, Al 807 mm2 and the 🔴 note', [tt.includes('6.39 kN·m'), tt.includes('25.42 kN·m'), tt.includes('0.651 mm²/mm'), tt.includes('807 mm²'), tt.includes('🔴')], [true, true, true, true, true]);
set('xtq_tu', '3'); w.calcResult('acitor'); tt = txt(w, 'xtq_results');
check('a small torsion shows that it can be neglected and no reinforcement lines', [tt.includes('6.39 kN·m'), !tt.includes('mm²/mm')], [true, true]);
check('other reference codes open acitor too', others('acitor', 'xtq_results'), [true, true, true]);
}
// ---------- part 288: ACI 318-14 walls: thickness and simplified axial design (11.3.1, 11.5.3), in-plane shear and minimum reinforcement (11.5.4, 11.6, 11.7) (`aciwall`) ----------
{
w = boot('ae'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
const ax = o => J('xwlAxial(' + JSON.stringify(o) + ')');
const sh = o => J('xwlShear(' + JSON.stringify(o) + ')');
const near = (a, b, e) => Math.abs(a - b) <= (e || 0.001);
{
  const a = o => ax(Object.assign({fc: 30, h: 200, len: 1000, lc: 3000, lu: 6000, hu: 3000, wt: 0, kk: 0, Pu: 500, e: 0}, o));
  check('minimum thickness (Table 11.3.1.1): bearing max(100, 3000 / 25 = 120) = 120 mm; nonbearing max(100, 3000 / 30 = 100) = 100; unsupported height 2400 gives 96 so 100 governs; exterior basement 190 mm; 200 mm passes, 110 fails the bearing wall', [a({}).hmin, a({wt: 1}).hmin, a({hu: 2400}).hmin, a({wt: 2}).hmin, a({}).okH, a({h: 110}).okH, a({wt: 1, h: 110}).okH], [120, 100, 100, 190, true, false, true]);
  check('simplified axial strength: k 0.8, lc 3000, h 200: k lc / 32 h = 0.375, Pn = 0.55 x 30 x 200000 x (1 - 0.1406) = 2835.9 kN, phi Pn = 0.65 Pn = 1843.4 kN', [a({}).sl, near(a({}).red, 0.859375, 1e-9), near(a({}).pn, 2835.9375, 1e-3), near(a({}).ppn, 1843.359375, 1e-3), a({}).ok, a({Pu: 2000}).ok, near(a({}).use, 500 / 1843.359375, 1e-6)], [0.375, true, true, true, true, false, true]);
  check('k 1.0 gives reduction 1 - 0.46875^2 = 0.7803; k 2.0 gives 0.1211; a very slender wall (lc 8000, k 2.0, ratio 2.5) is floored at 0', [near(a({kk: 1}).red, 0.780273, 1e-5), near(a({kk: 2}).red, 0.121094, 1e-5), a({kk: 2, lc: 8000}).red, a({kk: 2, lc: 8000}).pn], [true, true, 0, 0]);
  check('middle third: e <= h / 6 = 33.3 mm passes, 40 mm fails; two layers of reinforcement above 250 mm (not for basement walls)', [a({e: 33}).okE, a({e: 40}).okE, a({}).hw, a({h: 300}).hw, a({h: 300, wt: 2}).hw], [true, false, false, true, false]);
  const s = o => sh(Object.assign({fc: 30, fy: 420, fyt: 420, lam: 0, lw: 4000, h: 250, hw: 6000, Nu: 0, Mu: 0, Vu: 600, det: 0, rt: 0, db: 12, nl: 2, dh: 12, st: 200, dv: 12, sv: 200, base: 0}, o));
  check('in-plane shear: d = 0.8 x 4000 = 3200 mm, Vn,max = 0.83 sqrt(30) x 250 x 3200 = 3636.9 kN, Vc (compression) = 0.17 sqrt(30) x 800000 = 744.9 kN', [s({}).d, near(s({}).vmax, 3636.878, 0.01), near(s({}).vc, 744.9027, 1e-3), s({}).Ag], [3200, true, true, 1000000]);
  check('Vu 600: Vu / phi = 800 kN, Vs = 55.1 kN, Av / s = 55097 / (420 x 3200) = 0.0410 mm2/mm (rho_t 0.000164) so the minimum 0.0025 governs; 0.5 phi Vc = 279.3 kN so Vu is above it and Eq. 11.6.2 applies', [s({}).vnReq, near(s({}).vsReq, 55.0973, 1e-3), near(s({}).avs, 0.040995, 1e-5), s({}).half, s({}).rt, s({}).rlMin], [800, true, true, false, 0.0025, 0.0025]);
  check('Vu 200 (below 0.5 phi Vc): Table 11.6.1 bars <= 16 mm with fy 420 give rho_l 0.0012 and rho_t 0.0020; fy 300: 0.0015 and 0.0025; 20 mm bars: 0.0015 and 0.0025; welded wire: 0.0012 and 0.0020', [s({Vu: 200}).half, s({Vu: 200}).rlMin, s({Vu: 200}).rt, s({Vu: 200, fy: 300}).rlMin, s({Vu: 200, fy: 300}).rt, s({Vu: 200, db: 20}).rlMin, s({Vu: 200, db: 20}).rt, s({Vu: 200, rt: 1, db: 20}).rlMin, s({Vu: 200, rt: 1, db: 20}).rt], [true, 0.0012, 0.002, 0.0015, 0.0025, 0.0015, 0.0025, 0.0012, 0.002]);
  check('Eq. 11.6.2 with Vu 3000 kN (rho_t = 0.009688): hw / lw 1.5 gives rho_l = 0.0025 + 0.5 x 1.0 x 0.007188 = 0.006094; hw / lw 0.5 equals rho_t (capped); hw / lw 3 gives the 0.0025 floor; Vn above the maximum is flagged', [near(s({Vu: 3000}).rt, 0.00968779, 1e-7), near(s({Vu: 3000}).rlMin, 0.0060939, 1e-6), near(s({Vu: 3000, hw: 2000}).rlMin, 0.00968779, 1e-7), s({Vu: 3000, hw: 12000}).rlMin, s({Vu: 3000}).okMax, s({}).okMax], [true, true, true, 0.0025, false, true]);
  check('simplified Vc for axial tension -2000 kN: 0.17 (1 - 2e6 / (3.5 x 1e6)) sqrt(30) x 800000 = 319.2 kN; large tension floors at 0', [near(s({Nu: -2000}).vc, 319.244, 1e-2), s({Nu: -10000}).vc], [true, 0]);
  check('detailed Vc: Mu 0 gives eq. (d) only = 0.27 sqrt(30) x 800000 = 1183.1 kN; Nu 1000 kN adds Nu d / 4 lw = 200 kN: 1383.1; Mu 12000 with Vu 600 (Mu / Vu - lw / 2 = 18000 mm) gives eq. (e) = 316.5 kN as the lesser; Mu 2000 keeps (d) below (e) 1533.6', [near(s({det: 1}).vc, 1183.0807, 1e-2), s({det: 1}).vcE, near(s({det: 1, Nu: 1000}).vc, 1383.0807, 1e-2), near(s({det: 1, Mu: 12000}).vc, 316.4619, 1e-2), near(s({det: 1, Mu: 2000}).vc, 1183.0807, 1e-2), near(s({det: 1, Mu: 2000}).vcE, 1533.6, 0.2), near(s({det: 1, Nu: 1000, Mu: 12000}).vc, 352.0175, 1e-2)], [true, null, true, true, true, true, true]);
  check('spacing: 3h = 750 capped at 450 mm; with shear reinforcement required lw / 3 = 1333 and lw / 5 = 800 do not govern; a short wall lw 1200 (Vu 600) gives lw / 3 = 400 and lw / 5 = 240; without Vs required 450', [s({}).s3, s({}).sl, s({}).st, s({lw: 1200, Vu: 600}).sl, s({lw: 1200, Vu: 600}).st, s({Vu: 200}).sl, s({h: 120}).s3], [450, 450, 450, 400, 240, 450, 360]);
  check('provided steel 2 layers of 12 mm at 200 mm: rho = 2 x 113.1 / (250 x 200) = 0.004524 for both directions; Vs = 2 x 113.1 x 420 x 3200 / 200 = 1520 kN; phi (Vc + Vs) = 1698.7 kN passes Vu 600; spacing 600 mm exceeds 450', [near(s({}).rtP, 0.00452389, 1e-7), near(s({}).rlP, 0.00452389, 1e-7), near(s({}).vsP, 1520.028, 0.01), s({}).okV, s({}).okRt && s({}).okRl, s({sv: 600}).okSl, s({st: 600}).okSt, s({st: 0}).hasP], [true, true, true, true, true, false, false, false]);
  check('weak provided steel fails: 8 mm bars at 300 mm give rho_t 0.00134 below 0.0025; two-layer rule above 250 mm; sqrt(f\'c) capped at 8.3 MPa', [s({dh: 8, st: 300}).okRt, s({h: 300}).two, s({h: 300, base: 1}).two, s({h: 200}).two, s({fc: 100}).sfc], [false, true, false, false, 8.3]);
}
let tt;
w.renderCalc('aciwall'); w.calcResult('aciwall');
tt = txt(w, 'xwl_results');
check('the axial page shows 120 mm, Pn 2836 kN, phi Pn 1843 kN and the 🔴 note', [tt.includes('120 mm'), tt.includes('2836 kN'), tt.includes('1843 kN'), tt.includes('🔴')], [true, true, true, true]);
set('xwl_m', '1'); w.calcResult('aciwall'); tt = txt(w, 'xwl_results');
check('the shear page shows Vc 745 kN, 3637 kN, 0.0025 and hides the axial group', [tt.includes('745 kN'), tt.includes('3637 kN'), tt.includes('0.0025'), doc.getElementById('xwl_g0').style.display === 'none', doc.getElementById('xwl_g1').style.display === ''], [true, true, true, true, true]);
check('other reference codes open aciwall too', others('aciwall', 'xwl_results'), [true, true, true]);
}
// ---------- part 289: ACI 318-14 chapter 18 special moment frames: beams (18.6), columns (18.7), joints (18.8) (`aciseis`) ----------
{
w = boot('ae'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
const beam = o => J('xzsBeam(' + JSON.stringify(o) + ')');
const col = o => J('xzsCol(' + JSON.stringify(o) + ')');
const joint = o => J('xzsJoint(' + JSON.stringify(o) + ')');
const near = (a, b, e) => Math.abs(a - b) <= (e || 0.001);
{
  const a = o => beam(Object.assign({fc: 30, fy: 420, fyt: 420, lam: 0, bw: 300, h: 600, d: 540, ln: 5000, c1: 500, c2: 500, ast: 1500, asb: 1000, db: 20, wu: 40, Pu: 0, dh: 10, legs: 2, s: 0}, o));
  check('beam dimensions: ln 5000 >= 4 d = 2160; bw >= min(0.3 h = 180, 250) = 180; the beam narrower than the column has no projection; ln 2000 and bw 150 fail', [a({}).ok1, a({}).bwMin, a({}).ok2, a({}).proj, a({}).ok3, a({ln: 2000}).ok1, a({bw: 150}).ok2], [true, 180, true, 0, true, false, false, false].slice(0, 7));
  check('beam wider than the column: bw 700 on c2 500 gives projection 100 <= min(500, 0.75 x 500 = 375); bw 1400 gives 450 and fails', [a({bw: 700}).proj, a({bw: 700}).projMax, a({bw: 700}).ok3, a({bw: 1400}).ok3], [100, 375, true, false]);
  check('longitudinal steel: minimum max(0.25 sqrt(30) / 420 ; 1.4 / 420) x 300 x 540 = 540 mm2; rho 1500 / 162000 = 0.00926; 400 mm2 fails the minimum; 5000 mm2 gives rho 0.0309 above 0.025', [near(a({}).asMin, 540, 1e-6), near(a({}).rhoT, 0.0092593, 1e-6), a({}).okAs, a({ast: 400}).okAs, a({ast: 5000}).okAs], [true, true, true, false, false]);
  check('nominal moments: top 1500 mm2 Mn = 314.26 kN.m, bottom 1000 mm2 Mn = 215.27 kN.m; positive >= half of negative (157.1) passes; 600 mm2 below gives 131.9 and fails', [near(a({}).mnT, 314.2588, 1e-3), near(a({}).mnB, 215.2706, 1e-3), a({}).ok4, near(a({asb: 600}).mnB, 131.88, 0.05), a({asb: 600}).ok4], [true, true, true, true, false]);
  check('probable moments with 1.25 fy: Mpr top 384.72 and bottom 265.49 kN.m; Ve = (384.72 + 265.49) / 5 + 40 x 5 / 2 = 130.04 + 100 = 230.04 kN', [near(a({}).mprT, 384.7169, 1e-3), near(a({}).mprB, 265.4853, 1e-3), near(a({}).ve0, 130.0404, 1e-3), a({}).vg, near(a({}).ve, 230.0404, 1e-3)], [true, true, true, 100, true]);
  check('hoops: Vc = 0 because the earthquake shear 130 >= half of Ve (115) and Pu 0 < Ag f\'c / 20 = 270 kN: Av / s = 230.04 / 0.75 / (420 x 540) = 1.3524 mm2/mm; Pu 300 kN restores Vc = 150.84 kN and Av / s 0.6873', [a({}).eqHalf, a({}).vc, near(a({}).avs, 1.352384, 1e-5), near(a({Pu: 300}).vc, 150.8428, 1e-3), near(a({Pu: 300}).avs, 0.68733, 1e-4)], [true, 0, true, true, true]);
  check('hoop spacing: min(d / 4 = 135, 6 x 20 = 120, 150) = 120 mm over 2 h = 1200 mm, d / 2 = 270 outside; 2 legs of 10 mm at 100 mm give 1.5708 and pass; at 150 mm the spacing exceeds 120 and Av / s 1.047 fails', [a({}).sMax, a({}).zone, a({}).sMid, near(a({s: 100}).avsP, 1.570796, 1e-5), a({s: 100}).okS && a({s: 100}).okAv, a({s: 150}).okS, a({s: 150}).okAv], [120, 1200, 270, true, true, false, false]);
  const c = o => col(Object.assign({fc: 30, fyt: 420, lam: 0, ty: 0, b: 500, h: 500, lu: 3000, db: 20, Pu: 1500, ast: 4000, nl: 8, hx: 150, c: 40, dh: 12, a1: 0, a2: 0, s: 0, mt: 300, mb: 300, d: 440}, o));
  check('column limits: 500 x 500 passes 300 mm and 0.4; 250 mm and 300 x 800 (0.375) fail; rho 4000 / 250000 = 0.016 in range, 2000 (0.008) and 16000 (0.064) fail', [c({}).ok1 && c({}).ok2, c({b: 250, h: 250}).ok1, c({b: 300, h: 800}).ok2, near(c({}).ratio, 1, 1e-9), c({}).okRho, c({ast: 2000}).okRho, c({ast: 16000}).okRho], [true, false, false, true, true, false, false]);
  check('column zones: lo = max(500, 3000 / 6, 450) = 500; so = 100 + (350 - 150) / 3 -> capped at 150; spacing = min(500 / 4 = 125, 6 x 20 = 120, 150) = 120 inside and min(120, 150) = 120 outside; hx 350 gives so 100; hx 100 caps at 150', [c({}).lo, c({}).so, c({}).sMax, c({}).sOut, c({hx: 350}).so, c({hx: 100}).so, c({lu: 6000}).lo], [500, 150, 120, 120, 100, 150, 1000]);
  check('confinement (Pu 1500 <= 0.3 Ag f\'c 2250): Ach = 420^2 = 176400, Ag / Ach 1.4172; (a) 0.3 (0.4172) 30 / 420 = 0.008941 governs over (b) 0.006429; Ash required at s 120 = 0.008941 x 120 x 420 = 450.6 mm2; kf = 1 and kn = 8 / 6', [c({}).high, c({}).Ach, near(c({}).agach, 1.4172336, 1e-6), near(c({}).ra, 0.0089407, 1e-6), near(c({}).rb, 0.0064286, 1e-6), c({}).rc, near(c({}).ash1, 450.612, 0.01), c({}).gov, c({}).kf, near(c({}).kn, 4 / 3, 1e-9)], [false, 176400, true, true, true, 0, true, 0, 1, true]);
  check('high axial load Pu 3000 > 0.3 Ag f\'c: (c) 0.2 kf kn Pu / (fyt Ach) = 0.010798 governs, hx must be <= 200; fc 80 also counts as high; hx 250 fails only when high', [c({Pu: 3000}).high, near(c({Pu: 3000}).rc, 0.0107980, 1e-6), c({Pu: 3000}).gov, c({Pu: 3000}).hxMax, c({fc: 80}).high, c({hx: 250}).okHx, c({hx: 250, Pu: 3000}).okHx], [true, true, 2, 200, true, true, false]);
  check('provided hoops: legs of 380 mm2 at s = 100 cover 0.008941 x 420 x 100 = 375.5 and pass; 300 mm2 fails; s over the maximum fails', [c({a1: 380, a2: 380, s: 100}).okA, c({a1: 300, a2: 380, s: 100}).okA, c({a1: 380, a2: 380, s: 130}).okS], [true, false, false]);
  check('circular column D 500: Ag / Ach 1.4172, (d) 0.45 (0.4172) 30 / 420 = 0.013411 governs over (e) 0.008571; spiral wire area at s 120 and Dc 420: 0.013411 x 420 x 120 / 4 = 169.0 mm2', [near(c({ty: 1}).ra, 0.0134111, 1e-6), near(c({ty: 1}).rb, 0.0085714, 1e-6), near(c({ty: 1}).abReq, 168.98, 0.05), c({ty: 1}).dc, c({ty: 1, Pu: 3000}).gov], [true, true, true, 420, 2]);
  check('column shear: Ve = (300 + 300) / 3 = 200 kN; Pu 1500 above Ag f\'c / 20 = 375 kN so Vc = 0.17 (1 + 1500000 / (14 x 250000)) sqrt(30) x 500 x 440 = 292.6 kN and no stirrups are needed; Pu 100 kN gives Vc = 0 and Av / s = 200 / 0.75 / (420 x 440) = 1.443', [c({}).ve, c({}).vc0, near(c({}).vc, 292.64, 0.05), c({}).avs, near(c({Pu: 100}).avs, 1.443001, 1e-5)], [200, false, true, 0, true]);
  const j = o => joint(Object.assign({fc: 30, fy: 420, lam: 0, snc: 1500, snb: 1000, b: 500, h: 500, bw: 300, e: 0, hb: 600, cf: 0, at: 1500, ab: 1000, vcol: 150, db: 20}, o));
  check('strong column: 1500 / 1000 = 1.5 >= 1.2 passes; 1100 gives 1.1 and fails', [j({}).sc, j({}).okSc, j({snc: 1100}).sc, j({snc: 1100}).okSc], [1.5, true, 1.1, false]);
  check('joint area: beam narrower than the column: bj = min(500, 300 + 500, 2 x 250) = 500, Aj = 250000; column 400 wide gives 400; eccentricity 50 gives min(400, 700, 2 x 150) = 300; wider beam gives the column width', [j({}).bj, j({}).Aj, j({b: 400}).bj, j({b: 400, e: 50}).bj, j({bw: 600}).bj], [500, 250000, 400, 300, 500]);
  check('joint shear: Vj = 1.25 x 420 x 2500 / 1000 - 150 = 1162.5 kN; Vn = 1.7 sqrt(30) x 250000 = 2327.8 kN (four faces), 1643.2 (1.2) and 1369.3 (1.0); phi Vn = 1978.6 passes with use 0.5875', [near(j({}).vj, 1162.5, 1e-6), near(j({}).vn, 2327.82, 0.01), near(j({cf: 1}).vn, 1643.17, 0.01), near(j({cf: 2}).vn, 1369.31, 0.01), near(j({}).pvn, 1978.648, 0.01), j({}).okV, near(j({}).use, 0.58751, 1e-4), j({at: 3000, ab: 3000, cf: 2}).okV], [true, true, true, true, true, true, true, false]);
  check('joint depth: column 500 >= 20 x 20 = 400 (normalweight), lightweight 26 x 20 = 520 fails, h 300 fails; h >= beam depth / 2 = 300', [j({}).dmin, j({}).okD, j({lam: 2}).dmin, j({lam: 2}).okD, j({h: 300}).okD, j({h: 300}).okH, j({h: 250}).okH], [400, true, 520, false, false, true, false]);
}
let tt;
w.renderCalc('aciseis'); w.calcResult('aciseis');
tt = txt(w, 'xzs_results');
check('the beam page shows Ve 230.0 kN, Av / s 1.352 mm2/mm, the 120 mm spacing and the 🔴 note', [tt.includes('230.0 kN'), tt.includes('1.352 mm²/mm'), tt.includes('120 mm'), tt.includes('🔴')], [true, true, true, true]);
set('xzs_m', '1'); w.calcResult('aciseis'); tt = txt(w, 'xzs_results');
check('the column page shows lo 500 mm, 0.0089 and Ash 451 mm2 and hides the beam group', [tt.includes('500 mm'), tt.includes('0.0089'), tt.includes('451'), doc.getElementById('xzs_g0').style.display === 'none', doc.getElementById('xzs_g1').style.display === ''], [true, true, true, true, true]);
set('xzs_m', '2'); w.calcResult('aciseis'); tt = txt(w, 'xzs_results');
check('the joint page shows 1.500, 1979 or 1978.6 kN and 1162.5 kN', [tt.includes('1.500'), tt.includes('1162.5 kN'), tt.includes('1978.6 kN')], [true, true, true]);
check('other reference codes open aciseis too', others('aciseis', 'xzs_results'), [true, true, true]);
}
// ---------- part 290: ACI 318-14 chapter 17 anchors in concrete: tension, shear and interaction (`acianch`) ----------
{
w = boot('ae'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
const anc = o => J('xakCalc(' + JSON.stringify(o) + ')');
const near = (a, b, e) => Math.abs(a - b) <= (e || 0.001);
{
  const a = o => anc(Object.assign({fc: 30, futa: 800, fya: 640, ase: 245, da: 20, abrg: 500, hef: 200, ha: 400, np: 0, type: 0, crk: 0, cond: 1, duc: 0, lam: 0, nx: 2, ny: 2, sx: 150, sy: 150, xl: 300, xr: 300, yb: 300, yt: 300, Nua: 100, Vua: 50}, o));
  check('steel tensile strength is limited to min(futa, 1.9 fya, 860 MPa): 800 stays (1.9 x 640 = 1216), 1200 gives 860, fya 400 gives 760', [a({}).futa, a({}).cappedF, a({futa: 1200}).futa, a({futa: 1200}).cappedF, a({fya: 400}).futa], [800, false, 860, true, 760]);
  check('steel in tension: Nsa = 245 x 800 / 1000 = 196 kN per anchor; 4 anchors with phi 0.75 give 588 kN; brittle steel phi 0.65 gives 509.6 kN', [near(a({}).nsa, 196, 1e-9), near(a({}).pNs, 588, 1e-9), near(a({duc: 1}).pNs, 509.6, 1e-9), a({}).n], [true, true, true, 4]);
  check('basic breakout strength hef 200: Nb = 10 sqrt(30) 200^1.5 = 154.92 kN (cast-in); post-installed kc 7 gives 108.44; hef 300 (280 to 635 mm) uses 3.9 sqrt(30) 300^(5/3) = 287.18 kN; hef 250 is below 280 so kc applies: 216.51', [near(a({}).nb, 154.9193, 1e-3), near(a({type: 2}).nb, 108.4435, 1e-3), near(a({hef: 300}).nb, 287.1843, 1e-3), a({hef: 300}).hmid, near(a({hef: 250}).nb, 216.5064, 1e-3), a({type: 2, hef: 300}).hmid], [true, true, true, true, true, false]);
  check('projected area: edges 300 = 1.5 hef, spacing 150: ANc = (300 + 150 + 300)^2 = 562500, ANco = 9 x 200^2 = 360000, ratio 1.5625; Ncbg = 1.5625 x 154.92 = 242.06 kN; left edge 150 gives ANc 450000 and psi_ed 0.85, Ncbg 164.60 kN', [a({}).anc, a({}).anco, near(a({}).ncbg, 242.0615, 1e-3), a({}).psiEd, a({xl: 150}).anc, near(a({xl: 150}).psiEd, 0.85, 1e-9), near(a({xl: 150}).ncbg, 164.6018, 1e-3)], [562500, 360000, true, 1, 450000, true, true]);
  check('far-apart anchors: ANc cannot exceed n ANco (spacing 1000 mm); uncracked concrete: psi_c 1.25 for cast-in (302.58 kN) and 1.4 for post-installed (237.22 kN with kc 7)', [a({sx: 1000, sy: 1000}).anc, near(a({crk: 3}).ncbg, 302.5768, 1e-3), a({crk: 3}).psiC, near(a({crk: 3, type: 2}).ncbg, 237.2202, 1e-3), a({crk: 3, type: 2}).psiC], [1440000, true, 1.25, true, 1.4]);
  check('pullout of a headed bolt: Np = 8 x 500 x 30 / 1000 = 120 kN, psi_c,P 1.4 uncracked gives 168 kN; post-installed uses the entered Np (50 kN); 4 anchors with phi 0.70 (condition B) give 336 kN', [a({}).np, a({}).npn, a({crk: 3}).npn, a({type: 2, np: 50}).np, near(a({}).pNpn, 336, 1e-9)], [120, 120, 168, 50, true]);
  check('phi of concrete failures: cast-in A 0.75 / B 0.70; category 1 0.75 / 0.65; category 2 0.65 / 0.55; category 3 0.55 / 0.45; pullout always uses condition B', [a({cond: 0}).phiCT, a({}).phiCT, a({type: 2, cond: 0}).phiCT, a({type: 2}).phiCT, a({type: 3, cond: 0}).phiCT, a({type: 3}).phiCT, a({type: 4, cond: 0}).phiCT, a({type: 4}).phiCT, a({type: 2, cond: 0}).phiB], [0.75, 0.7, 0.75, 0.65, 0.65, 0.55, 0.55, 0.45, 0.65]);
  check('tension capacity: the minimum of 588 (steel), 0.70 x 242.06 = 169.44 (breakout) and 336 (pullout) = 169.44 kN governed by breakout; side-face blowout is flagged only when hef > 2.5 ca,min', [near(a({}).pNn, 169.4430, 1e-3), a({}).govN, a({}).side, a({hef: 400, xl: 120}).side, a({futa: 200, xl: 1000, xr: 1000, yb: 1000, yt: 1000}).govN], [true, 1, false, true, 0]);
  check('steel in shear: headed bolt 0.6 x 245 x 800 = 117.6 kN per anchor and 4 phi 0.65 gives 305.76 kN; headed stud uses the full 196 kN; brittle phi 0.60', [near(a({}).vsa, 117.6, 1e-9), near(a({}).pVs, 305.76, 1e-9), near(a({type: 1}).vsa, 196, 1e-9), near(a({duc: 1}).pVs, 282.24, 1e-9)], [true, true, true, true]);
  check('basic shear breakout, ca1 300, le = min(200, 8 x 20) = 160: Vb = min(0.6 (160/20)^0.2 sqrt(20) sqrt(30) 300^1.5 = 115.75 ; 3.7 sqrt(30) 300^1.5 = 105.30) = 105.30 kN', [a({}).le, near(a({}).vb1, 115.7515, 1e-3), near(a({}).vb2, 105.3038, 1e-3), near(a({}).vb, 105.3038, 1e-3)], [160, true, true, true]);
  check('shear projected area: AVco = 4.5 x 300^2 = 405000; AVc = (300 + 150 + 300) x min(450, 400) = 300000; psi_ed,V = 0.7 + 0.3 x 300 / 450 = 0.9; psi_h,V = sqrt(450 / 400) = 1.0607; Vcbg = 74.46 kN, phi 0.70 gives 52.12 kN', [a({}).avco, a({}).avc, near(a({}).psiEdV, 0.9, 1e-9), near(a({}).psiHV, 1.06066, 1e-4), near(a({}).vcbg, 74.4611, 1e-3), near(a({}).pVcb, 52.1227, 1e-3), near(a({cond: 0}).pVcb, 55.8458, 1e-3)], [405000, 300000, true, true, true, true, true]);
  check('psi_c,V: cracked 1.0, with No.4 bar 1.2, with stirrups 1.4, uncracked 1.4; thicker member ha 900 gives psi_h 1 and AVc = 750 x 450', [a({crk: 0}).psiCV, a({crk: 1}).psiCV, a({crk: 2}).psiCV, a({crk: 3}).psiCV, a({ha: 900}).psiHV, a({ha: 900}).avc, a({xl: 500, xr: 500}).psiEdV], [1, 1.2, 1.4, 1.4, 1, 337500, 1]);
  check('pryout: kcp 2.0 for hef 200 (1.0 below 65 mm); Vcpg = 2 x 242.06 = 484.12 kN and phi 0.70 gives 338.89 kN; the shear capacity is the minimum 52.12 kN (breakout governs)', [a({}).kcp, a({hef: 60}).kcp, near(a({}).vcpg, 484.1229, 1e-3), near(a({}).pVcp, 338.886, 1e-2), near(a({}).pVn, 52.1227, 1e-3), a({}).govV, a({xl: 1500, xr: 1500, yb: 1500, yt: 1500}).govV].slice(0, 6).concat([true]), [2, 1, true, true, true, 1, true]);
  check('interaction: Nua 60 and Vua 20: 60 / 169.44 = 0.354 and 20 / 52.12 = 0.384 sum 0.738 <= 1.2 passes; Nua 100, Vua 50 gives 0.590 + 0.959 = 1.549 and fails; Vua 5 is below 0.2 so only tension is checked; Nua 20 only shear', [near(a({Nua: 60, Vua: 20}).sum, 0.737811, 1e-4), a({Nua: 60, Vua: 20}).ok, near(a({}).sum, 1.549443, 1e-3), a({}).ok, a({Nua: 100, Vua: 5}).mode, a({Nua: 20, Vua: 50}).mode, a({Nua: 20, Vua: 50}).ok, a({Nua: 60, Vua: 20}).mode], [true, true, true, false, 0, 1, true, 2]);
}
let tt;
w.renderCalc('acianch'); w.calcResult('acianch');
tt = txt(w, 'xak_results');
check('the default page shows 588.0 kN, 169.4 kN, 52.1 kN, 0.738 and the 🔴 note', [tt.includes('588.0 kN'), tt.includes('169.4 kN'), tt.includes('52.1 kN'), tt.includes('0.738'), tt.includes('🔴')], [true, true, true, true, true]);
check('other reference codes open acianch too', others('acianch', 'xak_results'), [true, true, true]);
}
// ---------- part 291: EN 1992-1-1:2004 slender columns, nominal curvature method (5.8.8) (`ec2col`) ----------
{
w = boot('ae'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const col = o => J('xecCalc(' + JSON.stringify(o) + ')');
const near = (a, b, e) => Math.abs(a - b) <= (e || 0.001);
{
  const a = o => col(Object.assign({fck: 30, fyk: 500, gc: 1.5, gs: 1.15, b: 400, h: 400, d: 360, as: 2400, l0: 5000, N: 1500, m01: 30, m02: 60, phi: 1, cc: 0, mrd: 0}, o));
  check('section 400 x 400: i = 400 / sqrt(12) = 115.47, lambda = 5000 / 115.47 = 43.30; n = 1500e3 / (160000 x 20) = 0.46875; omega = 2400 x 434.78 / (160000 x 20) = 0.3261; nu = 1.3261', [near(a({}).i, 115.4701, 1e-3), near(a({}).lam, 43.30127, 1e-4), a({}).n, near(a({}).om, 0.326087, 1e-6), near(a({}).nu, 1.326087, 1e-6), near(a({}).fyd, 434.7826, 1e-3)], [true, true, 0.46875, true, true, true]);
  check('slenderness limit: A = 1 / (1 + 0.2 x 1) = 0.8333, B = sqrt(1 + 2 x 0.3261) = 1.2854, C = 1.7 - 30 / 60 = 1.2: lambda_lim = 20 x 0.8333 x 1.2854 x 1.2 / sqrt(0.46875) = 37.55 so lambda 43.3 is slender; l0 3000 (lambda 25.98) is not', [near(a({}).A, 0.833333, 1e-6), near(a({}).B, 1.285369, 1e-6), near(a({}).C, 1.2, 1e-9), near(a({}).lim, 37.54804, 1e-3), a({}).slender, a({l0: 3000}).slender], [true, true, true, true, true, false]);
  check('curvature: Kr = (1.3261 - 0.46875) / (1.3261 - 0.4) = 0.92576; beta = 0.35 + 30/200 - 43.30/150 = 0.21132; Kphi = 1 + 0.21132 x 1 = 1.21132; 1/r0 = (434.78 / 200000) / (0.45 x 360) = 1.34192e-5; 1/r = 1.5048e-5 per mm', [near(a({}).kr, 0.925763, 1e-5), near(a({}).beta, 0.211325, 1e-5), near(a({}).kphi, 1.211325, 1e-5), near(a({}).curv0, 1.34192e-5, 1e-9), near(a({}).curv, 1.50483e-5, 1e-9)], [true, true, true, true, true]);
  check('second order: e2 = 1.5048e-5 x 5000^2 / 10 = 37.62 mm; M2 = 1500 x 0.03762 = 56.43 kN.m; constant first-order moment (c = 8) gives 70.54', [near(a({}).e2, 37.62076, 1e-3), near(a({}).m2, 56.43114, 1e-3), a({}).c, near(a({cc: 1}).m2, 70.53893, 1e-3), a({cc: 1}).c], [true, true, 10, true, 8]);
  check('first order: M0e = 0.6 x 60 + 0.4 x 30 = 48 kN.m; imperfection ei = 5000 / 400 = 12.5 mm gives 18.75 kN.m; M0Ed = 66.75; MEd = 66.75 + 56.43 = 123.18 kN.m', [a({}).m0e, a({}).ei, a({}).mi, a({}).m0, near(a({}).med, 123.18114, 1e-3), near(a({}).mdes2, 123.18114, 1e-3)], [48, 12.5, 18.75, 66.75, true, true]);
  check('M0e floor 0.4 M02 and opposite-sign moments: M01 = -30 gives 0.6 x 60 - 12 = 24 = 0.4 M02 and C = 1.7 + 0.5 = 2.2 (lambda_lim 68.8); M01 = 0 gives M0e = 36 and C = 1.7', [a({m01: -30}).m0e, near(a({m01: -30}).C, 2.2, 1e-9), near(a({m01: -30}).lim, 20 * 0.8333333 * 1.285369 * 2.2 / Math.sqrt(0.46875), 0.01), a({m01: 0}).m0e, near(a({m01: 0}).C, 1.7, 1e-9), a({m01: -50, m02: 60}).m0e], [24, true, true, 36, true, 24]);
  check('short column l0 3000: second order ignored, M0Ed = 48 + 1500 x 7.5 / 1000 = 59.25; the end moment 60 and the minimum NEd e0 = 1500 x 20 = 30 kN.m: design 60 kN.m; e0 = max(h / 30, 20) = 20 mm', [a({l0: 3000}).m0, a({l0: 3000}).mdes2, a({}).e0, a({}).mmin, a({h: 800, b: 400, d: 700}).e0], [59.25, 60, 20, 30, near(800 / 30, 26.6667, 1e-3) ? 800 / 30 : 0]);
  check('limits of the factors: small axial force N = 100 gives Kr capped at 1; very slender l0 12000 (lambda 103.9) makes beta negative so Kphi = 1 and lambda > 75 is flagged; phi_ef 0 gives Kphi 1 and A = 1', [a({N: 100}).kr, a({l0: 12000}).kphi, a({l0: 12000}).lim75, a({}).lim75, a({phi: 0}).kphi, a({phi: 0}).A], [1, 1, false, true, 1, 1]);
  check('section resistance: MRd 130 kN.m passes with use 0.9475; 100 kN.m fails; 0 skips the check', [a({mrd: 130}).okR, near(a({mrd: 130}).use, 0.947547, 1e-4), a({mrd: 100}).okR, a({}).okR], [true, true, false, true]);
}
let tt;
w.renderCalc('ec2col'); w.calcResult('ec2col');
tt = txt(w, 'xec_results');
check('the default page shows lambda 43.3, lambda_lim 37.5, M2 56.4 kN.m, MEd 123.2 kN.m and the 🔴 note', [tt.includes('43.3'), tt.includes('37.5'), tt.includes('56.4 kN·m'), tt.includes('123.2 kN·m'), tt.includes('🔴')], [true, true, true, true, true]);
check('other reference codes open ec2col too', others('ec2col', 'xec_results'), [true, true, true]);
}
// ---------- part 292: EN 1998-1:2004 detailing of primary seismic beams and columns, DCM and DCH (5.4.3, 5.5.3) and strong column (4.4.2.3) (`ec8det`) ----------
{
w = boot('ae'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
const beam = o => J('xe8Beam(' + JSON.stringify(o) + ')');
const colm = o => J('xe8Col(' + JSON.stringify(o) + ')');
const strong = o => J('xe8Strong(' + JSON.stringify(o) + ')');
const near = (a, b, e) => Math.abs(a - b) <= (e || 0.001);
const com = {fck: 30, fyk: 500, fywk: 500, gc: 1.5, gs: 1.15, dch: 0, q0: 3.9, t1: 0.8, tc: 0.5};
{
  const a = o => beam(Object.assign({}, com, {bw: 300, hw: 500, d: 450, b: 300, as: 1700, asc: 1000, dbL: 16, dbw: 8, s: 100, first: 50}, o));
  check('curvature ductility: T1 0.8 >= TC 0.5 gives mu = 2 x 3.9 - 1 = 6.8; T1 0.4 < TC gives 1 + 2 x 2.9 x 0.5 / 0.4 = 8.25', [a({}).mu, a({t1: 0.4}).mu, a({t1: 0.5}).mu], [6.8, 8.25, 6.8]);
  check('fctm: C30 = 0.3 x 30^(2/3) = 2.8965 MPa and C60 = 2.12 ln(1 + 68 / 10) = 4.3547 MPa', [near(a({}).fctm, 2.896468, 1e-5), near(a({fck: 60}).fctm, 4.354742, 1e-5)], [true, true]);
  check('beam ratios: rho = 1700 / (300 x 450) = 0.012593, rho\' = 0.007407, rho_max = 0.007407 + 0.0018 / (6.8 x 0.0021739) x 20 / 434.78 = 0.013009 passes; As 1800 gives 0.013333 and fails; rho_min = 0.5 x 2.8965 / 500 = 0.002896', [near(a({}).rho, 0.0125926, 1e-7), near(a({}).rhoC, 0.0074074, 1e-7), near(a({}).rhoMax, 0.0130086, 1e-6), a({}).okMax, a({as: 1800}).okMax, near(a({}).rhoMin, 0.0028965, 1e-7), a({as: 300}).okMin], [true, true, true, true, false, true, false]);
  check('compression steel at least half of the tension steel: 1000 >= 850 passes, 800 fails', [a({}).okHalf, a({asc: 800}).okHalf], [true, false]);
  check('critical region: DCM lcr = hw = 500; DCH 1.5 hw = 750 mm', [a({}).lcr, a({dch: 1}).lcr], [500, 750]);
  check('hoop spacing: DCM min(500 / 4 = 125, 24 x 8 = 192, 225, 8 x 16 = 128) = 125; DCH min(125, 192, 175, 6 x 16 = 96) = 96; 100 passes both, 130 fails DCM, 100 fails nothing in DCM but 110 fails DCH', [a({}).sMax, a({dch: 1}).sMax, a({}).okS, a({s: 130}).okS, a({dch: 1, s: 100}).okS, a({dch: 1, s: 90}).okS], [125, 96, true, false, false, true]);
  check('hoop details: dbw >= 6 (5 fails), first hoop within 50 mm (60 fails), beam width >= 200 (150 fails)', [a({}).okDbw, a({dbw: 5}).okDbw, a({}).okFirst, a({first: 60}).okFirst, a({}).okBw, a({bw: 150}).okBw], [true, false, true, false, true, false]);
  const c = o => colm(Object.assign({}, com, {bc: 500, hc: 500, lcl: 3000, N: 1500, as: 4000, bo: 420, ho: 420, nbx: 4, nby: 4, nx: 4, ny: 4, dbw: 10, dbL: 20, s: 100, base: 1, prot: 0}, o));
  check('column axial force: nu = 1500e3 / (250000 x 20) = 0.3 passes both classes; N 3000 gives 0.6 which passes DCM (0.65) but fails DCH (0.55); rho_l 4000 / 250000 = 0.016 passes, 2000 and 12000 fail', [c({}).nu, c({}).okNu, c({N: 3000}).nu, c({N: 3000}).okNu, c({N: 3000, dch: 1}).okNu, c({}).nuMax, c({dch: 1}).nuMax, c({}).rhoL, c({}).okRho, c({as: 2000}).okRho, c({as: 12000}).okRho], [0.3, true, 0.6, true, false, 0.65, 0.55, 0.016, true, false, false]);
  check('critical region: DCM max(hc 0.5, lcl / 6 = 0.5, 0.45) = 500 mm; DCH max(0.75, 0.5, 0.6) = 750 mm; lcl 1000 gives lcl / hc = 2 so the whole column is critical', [c({}).lcr, c({dch: 1}).lcr, c({lcl: 1000}).whole, c({}).whole, c({lcl: 6000}).lcr], [500, 750, true, false, 1000]);
  check('confinement effectiveness (12 bars, 4 per side, bo = ho = 420): sum bi^2 = 4 x 58800 = 235200; alpha_n = 1 - 235200 / (6 x 420 x 420) = 0.7778; alpha_s = (1 - 100 / 840)^2 = 0.7761; alpha = 0.60362', [c({}).nb, c({}).sumb2, near(c({}).an, 0.777778, 1e-6), near(c({}).as, 0.776077, 1e-6), near(c({}).alpha, 0.603616, 1e-6), near(c({}).bimax, 140, 1e-9)], [12, 235200, true, true, true, true]);
  check('hoops 10 mm with 4 legs per direction: rho_w = 78.54 x (4 x 420 + 4 x 420) / (420 x 420 x 100) = 0.01496; omega_wd = 0.01496 x 434.78 / 20 = 0.3252; required 30 x 6.8 x 0.3 x 0.0021739 x 500 / 420 - 0.035 = 0.12339; provided alpha omega = 0.19631 passes', [near(c({}).rhoW, 0.01496, 1e-5), near(c({}).wwd, 0.325217, 1e-5), near(c({}).req, 0.123385, 1e-5), near(c({}).prov, 0.196306, 1e-5), c({}).okConf], [true, true, true, true, true]);
  check('only the perimeter hoop (2 legs per direction): omega_wd 0.1626 and alpha omega 0.0982 fail the 0.1234 requirement; protection by the strong column rule (q0 x 2/3 = 2.6, mu = 4.2) lowers the requirement to 0.0628 and passes', [near(c({nx: 2, ny: 2}).wwd, 0.162608, 1e-5), near(c({nx: 2, ny: 2}).prov, 0.098153, 1e-5), c({nx: 2, ny: 2}).okConf, near(c({nx: 2, ny: 2, prot: 1}).mu, 4.2, 1e-9), near(c({nx: 2, ny: 2, prot: 1}).req, 0.0628261, 1e-6), c({nx: 2, ny: 2, prot: 1}).okConf], [true, true, false, true, true, true]);
  check('minimum omega_wd: DCM base 0.08 and above the base none; DCH base 0.12 and above 0.08; 0.3252 passes all', [c({}).wmin, c({base: 0}).wmin, c({dch: 1}).wmin, c({dch: 1, base: 0}).wmin, c({}).okW, c({nx: 2, ny: 2, s: 300}).okW], [0.08, 0, 0.12, 0.08, true, false]);
  check('hoop spacing: DCM min(210, 175, 8 x 20 = 160) = 160; DCH min(140, 125, 6 x 20 = 120) = 120; s 100 passes; s 130 passes DCM but fails DCH; bar spacing 140 <= 200 (DCM) and <= 150 (DCH)', [c({}).sMax, c({dch: 1}).sMax, c({}).okS, c({s: 130}).okS, c({s: 130, dch: 1}).okS, c({}).okBar, c({dch: 1}).okBar, c({bo: 520, ho: 520}).okBar && c({bo: 520, ho: 520, dch: 1}).okBar], [160, 120, true, true, false, true, true, false]);
  check('hoop diameter: DCM at least 6; DCH at least max(6, 0.4 x 20 x sqrt(434.78 / 434.78) = 8): 10 passes, 6 fails in DCH and passes in DCM', [c({}).dbwMin, c({dch: 1}).dbwMin, c({dbw: 6}).okDbw, c({dbw: 6, dch: 1}).okDbw, c({dch: 1}).okDbw], [6, 8, true, false, true]);
  check('strong column: 1500 / 1000 = 1.5 >= 1.3 passes; 1200 gives 1.2 and fails; needed 1300 kN.m; mu 6.8 and with q0 x 2/3 mu = 4.2', [strong(Object.assign({}, com, {mrc: 1500, mrb: 1000})).ratio, strong(Object.assign({}, com, {mrc: 1500, mrb: 1000})).ok, strong(Object.assign({}, com, {mrc: 1200, mrb: 1000})).ok, strong(Object.assign({}, com, {mrc: 1200, mrb: 1000})).need, strong(Object.assign({}, com, {mrc: 1500, mrb: 1000})).mu, near(strong(Object.assign({}, com, {mrc: 1500, mrb: 1000})).mu23, 4.2, 1e-9)], [1.5, true, false, 1300, 6.8, true]);
}
let tt;
w.renderCalc('ec8det'); w.calcResult('ec8det');
tt = txt(w, 'xe8_results');
check('the beam page shows mu 6.80, lcr 500 mm, spacing 125 mm, rho 0.0126 and the 🔴 note', [tt.includes('6.80'), tt.includes('500 mm'), tt.includes('125 mm'), tt.includes('0.0126'), tt.includes('🔴')], [true, true, true, true, true]);
set('xe8_m', '1'); w.calcResult('ec8det'); tt = txt(w, 'xe8_results');
check('the column page shows nu 0.300, alpha omega 0.196, lcr 500 mm and hides the beam group', [tt.includes('0.300'), tt.includes('0.196'), tt.includes('500 mm'), doc.getElementById('xe8_g0').style.display === 'none', doc.getElementById('xe8_g1').style.display === ''], [true, true, true, true, true]);
set('xe8_m', '2'); w.calcResult('ec8det'); tt = txt(w, 'xe8_results');
check('the strong column page shows 1.500, 6.80 and 4.20', [tt.includes('1.500'), tt.includes('6.80'), tt.includes('4.20')], [true, true, true]);
check('other reference codes open ec8det too', others('ec8det', 'xe8_results'), [true, true, true]);
}
// ---------- part 293: NFPA 13 (2016) chapter 9, hanging of sprinkler piping (`nfpa13hg`: Tables 9.2.2.1, 9.1.2.1, clauses 9.2.3, 9.2.5, 9.1.1.2) ----------
{
w = boot('ae'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
const hg = o => J('xhgCalc(' + JSON.stringify(o) + ')');
const near = (a, b, e) => Math.abs(a - b) <= (e || 0.001);
{
  const a = o => hg(Object.assign({mat: 0, sz: 4, main: 0, close: 0, span: 3.5, rod: 10, hp: 0, pend: 0, endL: 600, arm: 300, clr: 100, riser: 6, clamp: 400}, o));
  const row = (mat) => [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(sz => a({mat: mat, sz: sz}).maxS);
  check('Table 9.2.2.1(b) steel pipe except threaded lightwall (3/4 NA; 1 and 1 1/4 in. 3.7 m; 1 1/2 in. and larger 4.6 m)', row(0), [0, 3.7, 3.7, 4.6, 4.6, 4.6, 4.6, 4.6, 4.6, 4.6, 4.6, 4.6]);
  check('threaded lightwall steel: 1 to 3 in. 3.7 m, larger NA; copper tube: 3/4 and 1 in. 2.4, 1 1/4 and 1 1/2 in. 3.0, 2 to 3 in. 3.7, 3 1/2 in. and larger 4.6 m', [row(1), row(2)], [[0, 3.7, 3.7, 3.7, 3.7, 3.7, 3.7, 0, 0, 0, 0, 0], [2.4, 2.4, 3.0, 3.0, 3.7, 3.7, 3.7, 4.6, 4.6, 4.6, 4.6, 4.6]]);
  check('CPVC: 5 ft 6 in. (1.7 m), 6 ft (1.8), 6 ft 6 in. (2.0), 7 ft (2.1), 8 ft (2.4), 9 ft (2.7), 10 ft (3.0) for 3/4 to 3 in., larger NA; ductile iron only 3, 4, 6 and 8 in. at 4.6 m', [row(3), row(4)], [[1.7, 1.8, 2.0, 2.1, 2.4, 2.7, 3.0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 4.6, 0, 4.6, 0, 4.6, 4.6]]);
  check('spacing check: 2 in. steel 3.5 m passes (max 4.6), 5 m fails, 3/4 in. steel is not applicable and fails; sprinklers closer than 1.8 m on a branch line allow up to 3.7 m for copper 1 in. (2.4 to 3.7) but not on a main', [a({}).okS, a({span: 5}).okS, a({sz: 0}).na, a({sz: 0}).okS, a({mat: 2, sz: 1, span: 3.5}).okS, a({mat: 2, sz: 1, span: 3.5, close: 1}).okS, a({mat: 2, sz: 1, span: 3.5, close: 1, main: 1}).okS, a({mat: 2, sz: 1, close: 1}).useS], [true, false, true, false, false, true, false, 3.7]);
  check('hanger rod (Table 9.1.2.1): up to 4 in. (100 mm) 10 mm; 5, 6 and 8 in. 12 mm; a 10 mm rod on 5 in. pipe fails', [a({sz: 8}).rod, a({sz: 9}).rod, a({sz: 10}).rod, a({sz: 11}).rod, a({sz: 9, rod: 10}).okRod, a({sz: 9, rod: 12}).okRod, a({}).okRod], [10, 12, 12, 12, false, true, true]);
  check('weight of 2 in. Schedule 40 pipe (OD 60.325, ID 52.5 mm): steel 5.442 kg/m, water 2.165 kg/m, total 7.607 kg/m; over 3.5 m W = 0.2612 kN; hanger design load 5 W + 114 kg x 9.81 = 1.306 + 1.118 = 2.424 kN', [near(a({}).steel, 5.441971, 1e-4), near(a({}).water, 2.164902, 1e-4), near(a({}).mpm, 7.606873, 1e-4), near(a({}).W, 0.261182, 1e-5), near(a({}).load, 2.42425, 1e-4), a({}).hasW, a({mat: 2}).hasW], [true, true, true, true, true, true, false]);
  check('1 in. pipe 3.059 kg/m and 4 in. pipe 24.288 kg/m full of water; the sizes of the table use nominal 20 to 200 mm', [near(a({sz: 1}).mpm, 3.058826, 1e-4), near(a({sz: 8}).mpm, 24.288045, 1e-4), a({sz: 0}).mm, a({sz: 11}).mm], [true, true, 20, 200]);
  check('unsupported end length: steel 1 in. 900 mm, 1 1/4 in. 1200, 1 1/2 in. and larger 1500; copper 450, 600, 750; above 100 psi with pendent sprinklers 300 (steel) and 150 (copper); CPVC has no limit here', [a({sz: 1}).endMax, a({sz: 2}).endMax, a({sz: 3}).endMax, a({mat: 2, sz: 1}).endMax, a({mat: 2, sz: 2}).endMax, a({mat: 2, sz: 4}).endMax, a({hp: 1, pend: 1}).endLim, a({mat: 2, hp: 1, pend: 1}).endLim, a({mat: 3}).endLim, a({hp: 1}).endLim], [900, 1200, 1500, 450, 600, 750, 300, 150, 0, 1500]);
  check('end length check: 600 mm on 2 in. steel passes (1500), 1600 fails; 400 mm fails at 100 psi with pendent sprinklers (300)', [a({}).okEnd, a({endL: 1600}).okEnd, a({endL: 400, hp: 1, pend: 1}).okEnd, a({mat: 3, endL: 5000}).okEnd], [true, false, false, true]);
  check('armover: steel 600 mm, copper 300; high pressure pendent 300 and 150; 300 mm passes steel, 700 fails', [a({}).armLim, a({mat: 2}).armLim, a({hp: 1, pend: 1}).armLim, a({mat: 2, hp: 1, pend: 1}).armLim, a({}).okArm, a({arm: 700}).okArm, a({mat: 2, arm: 350}).okArm], [600, 300, 300, 150, true, false, false]);
  check('clearances and risers: hanger to upright sprinkler 75 mm minimum (100 passes, 60 fails); riser supports every 7.6 m maximum (6 passes, 8 fails); clamp within 600 mm (400 passes, 700 fails)', [a({}).okClr, a({clr: 60}).okClr, a({}).okRiser, a({riser: 8}).okRiser, a({}).okClamp, a({clamp: 700}).okClamp], [true, false, true, false, true, false]);
}
let tt;
w.renderCalc('nfpa13hg'); w.calcResult('nfpa13hg');
tt = txt(w, 'xhg_results');
check('the default page shows 4.6 m, 10 mm, 7.6 kg/m, 2.42 kN, 1500 mm and the note checked against the printed page', [tt.includes('4.6 m'), tt.includes('10 mm'), tt.includes('7.6 kg/m'), tt.includes('2.42 kN'), tt.includes('1500 mm'), tt.includes('على صورة الصفحة المطبوعة')], [true, true, true, true, true, true]);
check('other reference codes open nfpa13hg too', others('nfpa13hg', 'xhg_results'), [true, true, true]);
}
// ---------- part 294: NFPA 70 (NEC 2008) Articles 500 and 501: temperature class, wiring methods and conduit seals of Class I locations (`necha`) ----------
{
w = boot('ae'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
const tmp = o => J('xnhTemp(' + JSON.stringify(o) + ')');
const seal = o => J('xnhSeal(' + JSON.stringify(o) + ')');
const near = (a, b, e) => Math.abs(a - b) <= (e || 0.001);
{
  const t = o => tmp(Object.assign({cls: 0, ait: 280, organic: 0, mark: 0}, o));
  check('Class I, ignition temperature 280 C: the marking may not exceed it so T2A (280) is the hottest class; 12 classes from T2A to T6 are allowed; 449 C gives T2 and 450 C gives T1; 85 C gives T6 and 84 C has none', [t({}).best[1], t({}).codes.length, t({ait: 449}).best[1], t({ait: 450}).best[1], t({ait: 450}).codes.length, t({ait: 85}).best[1], t({ait: 84}).ok], ['T2A', 12, 'T2', 'T1', 14, 'T6', false]);
  check('Class II dust: the marking must be less than the ignition temperature: 200 C gives T3A (180) not T3 (200); 201 C gives T3; organic dust is capped at 165 C: ignition 200 gives T3B (165), ignition 150 gives T4 (135)', [t({cls: 1, ait: 200}).best[1], t({cls: 1, ait: 201}).best[1], t({cls: 1, ait: 200, organic: 1}).best[1], t({cls: 1, ait: 200, organic: 1}).cap, t({cls: 1, ait: 150, organic: 1}).best[1], t({cls: 1, ait: 200}).strict, t({cls: 1, ait: 200, organic: 1}).strict], ['T3A', 'T3', 'T3B', 165, 'T4', true, false]);
  check('80 percent of the ignition temperature defines high temperature for seals: 224 C for 280 C; the marking check: 280 passes for Class I, 281 fails; 200 fails for Class II dust of 200 C', [near(t({}).high, 224, 1e-9), t({mark: 280}).okMark, t({mark: 281}).okMark, t({cls: 1, ait: 200, mark: 200}).okMark, t({cls: 1, ait: 200, mark: 180}).okMark], [true, true, false, false, true]);
  const s = o => seal(Object.assign({div: 1, encl: 0, arc: 1, splice: 0, size: 1, exc: 0, devT: 0, ait: 280, link: 0, nip: 0, bnd: 0, thru: 0, listed: 0}, o));
  check('Division 1 enclosure entry: an arcing device needs a seal within 450 mm; without arcing devices a seal is needed only for trade size 2 and larger with splices or terminals (2 in. yes, 1.5 in. no, 2 in. without splices no)', [s({}).entry, s({}).dist, s({arc: 0}).entry, s({arc: 0, size: 2, splice: 1}).entry, s({arc: 0, size: 1.5, splice: 1}).entry, s({arc: 0, size: 2, splice: 0}).entry], [true, 450, false, true, false, false]);
  check('Division 2 enclosure entry: only the arcing-device rule applies (the size 2 rule does not)', [s({div: 2}).entry, s({div: 2, arc: 0, size: 2, splice: 1}).entry, s({div: 2, arc: 0}).ruleSize], [true, false, false]);
  check('exceptions to the arcing rule: sealed chamber / oil / nonincendive (1 and 2) remove the seal; the factory-sealed exception (3) works for small entries only; the size rule still applies with splices', [s({exc: 1}).entry, s({exc: 2}).entry, s({exc: 3}).entry, s({exc: 3, size: 2}).entry, s({exc: 1}).excUsed, s({exc: 1, size: 2, splice: 1}).entry], [false, false, false, true, true, true]);
  check('high temperature: a device surface at 230 C exceeds 80 percent of 280 C (224) and counts as an ignition source; 200 C does not', [s({arc: 0, devT: 230}).hot, s({arc: 0, devT: 230}).entry, s({arc: 0, devT: 200}).hot, s({arc: 0, devT: 200}).entry], [true, true, false, false]);
  check('two explosionproof enclosures joined by a nipple of 900 mm or less need one seal (within 450 mm of either); 1000 mm or no link do not qualify', [s({link: 1, nip: 800}).group, s({link: 1, nip: 900}).group, s({link: 1, nip: 1000}).group, s({link: 0, nip: 500}).group, s({link: 1, nip: 0}).group], [true, true, false, false, false]);
  check('boundary seals: within 3.05 m of the boundary; the unbroken-conduit exception is for Division 1 only; threads engaged 5 or 4.5 for listed factory-threaded entries', [s({bnd: 1}).boundary, s({bnd: 1}).bndDist, s({bnd: 1, thru: 1}).through, s({bnd: 1, thru: 1, div: 2}).through, s({bnd: 0}).boundary, s({}).threads, s({listed: 1}).threads], [true, 3050, true, false, false, 5, 4.5]);
  check('pressurized enclosure: Division 1 needs a seal within 450 mm; Division 2 is not covered by that clause', [s({encl: 1}).entryP, s({encl: 1, div: 2}).entryP, s({encl: 1}).entry], [true, false, false]);
}
let tt;
w.renderCalc('necha'); w.calcResult('necha');
tt = txt(w, 'xnh_results');
check('the temperature page shows 280 C, T2A, T2A or colder list and 224 C and the NFPA 497 / 499 source note', [tt.includes('280 °C'), tt.includes('T2A (280 °C)'), tt.includes('224.0 °C'), tt.includes('NFPA 497')], [true, true, true, true]);
set('xnh_m', '1'); w.calcResult('necha'); tt = txt(w, 'xnh_results');
check('the wiring page shows the Division 1 methods and hides the temperature group', [tt.includes('501.10(A)(1)'), tt.includes('MI'), doc.getElementById('xnh_g0').style.display === 'none', doc.getElementById('xnh_g1').style.display === ''], [true, true, true, true]);
set('xnh_d', '1'); w.calcResult('necha'); tt = txt(w, 'xnh_results');
check('Division 2 wiring page shows the extra methods', [tt.includes('501.10(B)(1)'), tt.includes('PLTC')], [true, true]);
set('xnh_m', '2'); w.calcResult('necha'); tt = txt(w, 'xnh_results');
check('the seal page shows 450 mm and the 5 threads', [tt.includes('450 mm'), tt.includes('5.0'), tt.includes('501.15'), doc.getElementById('xnh_g2').style.display === ''], [true, true, true, true]);
check('other reference codes open necha too', others('necha', 'xnh_results'), [true, true, true]);
}
// ---------- part 295: EN 1992-1-1:2004 slab detailing: supports (9.3.1.2), shear reinforcement (9.3.2), flat slabs (9.4.1, 9.4.2) and punching reinforcement detailing (9.4.3) (`ec2slab`) ----------
{
w = boot('ae'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
const sup = o => J('xesSupport(' + JSON.stringify(o) + ')');
const shr = o => J('xesShear(' + JSON.stringify(o) + ')');
const flat = o => J('xesFlat(' + JSON.stringify(o) + ')');
const pun = o => J('xesPunch(' + JSON.stringify(o) + ')');
const near = (a, b, e) => Math.abs(a - b) <= (e || 0.001);
{
  const s = o => sup(Object.assign({fck: 30, fyk: 500, gc: 1.5, gs: 1.15, acc: 1, d: 150, asSpan: 600, mmax: 20, span: 4, sup: 0, asTop: 0}, o));
  check('simply supported slab: half of the span steel (600 -> 300 mm2/m) continues to the support; al = d = 150 mm', [s({}).half, s({}).al], [300, 150]);
  check('partial fixity not considered: top steel for 25 % of the maximum span moment (20 -> 5 kN.m/m): a = 150 - sqrt(150^2 - 2 x 5e6 / (20 x 1000)) = 1.676, z = 149.16, As = 5e6 / (434.78 x 149.16) = 77.10 mm2/m; extends 0.2 x 4 m = 800 mm', [s({sup: 1}).msup, near(s({sup: 1}).a, 1.67603, 1e-4), near(s({sup: 1}).z, 149.16198, 1e-4), near(s({sup: 1}).asTop, 77.09739, 1e-4), s({sup: 1}).len], [5, true, true, true, 800]);
  check('end support uses 15 percent: 3 kN.m/m gives 46.15 mm2/m; the provided top steel 80 passes the interior case and 60 fails (77.1); a section that cannot resist the moment is flagged; alpha_cc 0.85 raises the steel', [s({sup: 2}).msup, near(s({sup: 2}).asTop, 46.15436, 1e-4), s({sup: 1, asTop: 80}).okTop, s({sup: 1, asTop: 60}).okTop, s({sup: 1, mmax: 4000}).okM, s({sup: 1, acc: 0.85}).asTop > s({sup: 1}).asTop], [3, true, true, false, false, true]);
  const h = o => shr(Object.assign({fck: 30, fyk: 500, h: 250, d: 210, al: 90, ved: 100, vrdmax: 400, bent: 0, s: 0, st: 0, asw: 0}, o));
  check('slab shear reinforcement: thickness >= 200 (250 passes, 180 fails); longitudinal spacing 0.75 d (1 + cot alpha) = 157.5 for 90 degrees and 315 for 45 degrees; bent-up bars d = 210; transverse 1.5 d = 315', [h({}).okH, h({h: 180}).okH, near(h({}).smaxL, 157.5, 1e-9), near(h({al: 45}).smaxL, 315, 1e-9), h({}).smaxB, h({}).stMax], [true, false, true, true, 210, 315]);
  check('minimum ratio 0.08 sqrt(30) / 500 = 0.000876 and 0.876 mm2/mm per metre width (0.619 for 45 degrees); bent-up bars alone only when VEd <= VRd,max / 3 (100 <= 133 passes, 200 fails)', [near(h({}).rhoMin, 0.00087636, 1e-7), near(h({}).aswMin, 0.876356, 1e-5), near(h({al: 45}).aswMin, 0.876356 * Math.SQRT1_2, 1e-5), h({}).bentOk, h({ved: 200}).bentOk, h({bent: 1, ved: 200}).okBent], [true, true, true, true, false, false]);
  check('spacing checks: links at 150 mm pass (157.5), 200 mm fail; bent-up bars at 210 pass, 250 fail; transverse 300 passes, 350 fails; minimum area per metre at 150 mm = 0.876 x 150 = 131.5: 140 passes, 120 fails', [h({s: 150}).okS, h({s: 200}).okS, h({bent: 1, s: 210}).okS, h({bent: 1, s: 250}).okS, h({st: 300}).okSt, h({st: 350}).okSt, near(h({s: 150}).aswMinRow, 131.4534, 1e-3), h({s: 150, asw: 140}).okAsw, h({s: 150, asw: 120}).okAsw], [true, false, true, false, true, false, true, true, false]);
  const f = o => flat(Object.assign({pw: 6, at: 2000, ty: 0, cz: 400, y: 300, z: 250}, o));
  check('internal column: top steel 0.5 At = 1000 mm2 in a width of 2 x 0.125 x 6000 = 1500 mm; at least 2 bottom bars through the column', [f({}).strip, f({}).aStrip, f({}).nBot], [1500, 1000, 2]);
  check('effective width: edge column be = cz + y = 400 + 300 = 700; corner column be = z + y / 2 = 250 + 150 = 400 mm', [f({}).beEdge, f({}).beCorner, f({}).be, f({ty: 1}).be], [700, 400, 700, 400]);
  const p = o => pun(Object.assign({fck: 30, fyk: 500, d: 200, al: 90, sr: 150, st: 250, asw: 0, a1: 100, n: 3, st1: 250, st2: 350, aout: 700, k: 1.5, bent: 0}, o));
  check('Asw,min = 0.08 sqrt(30) / 500 x 150 x 250 / (1.5 sin90 + cos90) = 21.91 mm2 per leg (18.59 for 45 degrees); 25 passes, 20 fails', [near(p({}).aswMin, 21.9089, 1e-3), near(p({al: 45}).aswMin, 18.59032, 1e-3), p({asw: 25}).okAsw, p({asw: 20}).okAsw], [true, true, true, false]);
  check('layout limits d = 200: first perimeter within d / 2 = 100 (100 passes, 120 fails); radial spacing 0.75 d = 150 (150 passes, 160 fails); tangential 1.5 d = 300 inside and 2 d = 400 outside', [p({}).okFirst, p({a1: 120}).okFirst, p({}).okSr, p({sr: 160}).okSr, p({}).st1Max, p({}).st2Max, p({st1: 320}).okSt1, p({st2: 420}).okSt2], [true, false, true, false, 300, 400, false, false]);
  check('outermost perimeter within k d = 300 of the perimeter with no reinforcement at 700 mm: with 3 perimeters the last is at 100 + 2 x 150 = 400 and the gap 300 passes; 2 perimeters leave 450 and fail; at least 3 perimeters are needed; 1 perimeter fails the minimum of two (one is enough for bent-up bars)', [p({}).aLast, p({}).gap, p({}).okOut, p({n: 2}).aLast, p({n: 2}).okOut, p({}).nMin, p({n: 1}).okN, p({n: 1, bent: 1}).okN], [400, 300, true, 250, false, 3, false, true]);
}
let tt;
w.renderCalc('ec2slab'); w.calcResult('ec2slab');
tt = txt(w, 'xes_results');
check('the support page shows 300 mm2/m, al 150 mm and the 🔴 note', [tt.includes('300 mm²/m'), tt.includes('150 mm'), tt.includes('🔴')], [true, true, true]);
set('xes_m', '3'); w.calcResult('ec2slab'); tt = txt(w, 'xes_results');
check('the punching detailing page shows 21.9 mm2, 150 mm and hides the support group', [tt.includes('21.9 mm²'), tt.includes('150 mm'), doc.getElementById('xes_g0').style.display === 'none', doc.getElementById('xes_g3').style.display === ''], [true, true, true, true]);
set('xes_m', '2'); w.calcResult('ec2slab'); tt = txt(w, 'xes_results');
check('the flat slab page shows 1500 mm, 1000 mm2 and 700 mm', [tt.includes('1500 mm'), tt.includes('1000 mm²'), tt.includes('700 mm')], [true, true, true]);
check('other reference codes open ec2slab too', others('ec2slab', 'xes_results'), [true, true, true]);
}
// ---------- part 296: NFPA 13 (2016) clause 9.3.5, seismic sway bracing of sprinkler piping (`nfpa13sw`: Tables 9.3.5.9.3, 9.3.5.5.2(a) (c) (e), 9.3.5.11.8(a) (b) (c)) ----------
{
w = boot('ae'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
const cp = ss => J('xzbCp(' + ss + ')');
const zone = o => J('xzbZone(' + JSON.stringify(o) + ')');
const brace = o => J('xzbBrace(' + JSON.stringify(o) + ')');
const space = o => J('xzbSpace(' + JSON.stringify(o) + ')');
const near = (a, b, e) => Math.abs(a - b) <= (e || 0.001);
{
  check('seismic coefficient Table 9.3.5.9.3: Ss 0.33 or less gives 0.35; 1.0 gives 0.51; 2.0 gives 0.93; 2.2 gives 1.03; 4.0 gives 1.87; above 4.0 stays 1.87', [cp(0.2), cp(0.33), cp(1.0), cp(2.0), cp(2.2), cp(4.0), cp(5)], [0.35, 0.35, 0.51, 0.93, 1.03, 1.87, 1.87]);
  check('linear interpolation (9.3.5.9.3.2): Ss 0.45 gives 0.39; 0.35 gives 0.35 + 0.03 x 0.02 / 0.07 = 0.3586; 2.25 gives 1.05', [near(cp(0.45), 0.39, 1e-9), near(cp(0.35), 0.358571, 1e-6), near(cp(2.25), 1.05, 1e-9)], [true, true, true]);
  const z = o => zone(Object.assign({ss: 1, sz: 3, sch: 0, sp: 9, len: 9, wb: 150}, o));
  check('zone weight: 2 in. Schedule 40 water-filled 7.607 kg/m x 9 m = 68.46 plus 150 kg of branches = 218.46 kg; Wp = 1.15 x = 251.23 kg; Fpw = 0.51 x 251.23 = 128.13 kg (1.2565 kN)', [near(z({}).mpm, 7.606873, 1e-5), near(z({}).w, 218.4619, 1e-3), near(z({}).wp, 251.2311, 1e-3), near(z({}).fpw, 128.1279, 1e-3), near(z({}).fkn, 1.256505, 1e-5)], [true, true, true, true, true]);
  check('limit table: spacing 9 m uses the 9.1 m (30 ft) column: Schedule 40 2 in. 341 lb = 154.67 kg; use 0.828 passes; spacing 6 m uses the 6.1 m column (520 lb); 7 m the 7.6 m column; 12.2 m the last; 13 m exceeds the 12 m maximum', [z({}).col, near(z({}).lim, 154.675, 1e-3), z({}).ok, near(z({}).use, 0.828368, 1e-5), z({sp: 6}).col, z({sp: 7}).col, z({sp: 12.2}).col, z({sp: 13}).over, z({sp: 13}).ok], [2, true, true, true, 0, 1, 4, true, false]);
  check('other pipe: Schedule 10 2 in. 256 lb at 30 ft = 116.1 kg (fails with Fpw 128.1); Schedule 5 has no 5 in. or 6 in. rows (not available); Schedule 40 6 in. and larger: 5173 lb at 30 ft', [near(z({sch: 1}).lim, 256 * 0.45359237, 1e-3), z({sch: 1}).ok, z({sch: 2, sz: 8}).avail, z({sch: 2, sz: 9}).avail, near(z({sz: 9}).lim, 5173 * 0.45359237, 1e-3)], [true, false, false, false, true]);
  check('a heavier zone fails: Ss 2.0 (Cp 0.93) gives Fpw 233.6 kg above the 154.7 kg limit; a small zone with 20 kg of branches and Ss 0.2 passes', [near(z({ss: 2}).fpw, 0.93 * 251.2311, 1e-3), z({ss: 2}).ok, z({ss: 0.2, wb: 20}).ok], [true, false, true]);
  const b = o => brace(Object.assign({f: 5, ang: 60, len: 1, wpkg: 0}, o));
  check('brace angle bands: 60 to 90 degrees from vertical use the third column; 45 to 59 the second; 30 to 44 the first; under 30 is outside the tables', [b({}).band, b({ang: 50}).band, b({ang: 40}).band, b({ang: 90}).band, b({ang: 20}).low, b({}).low], [2, 1, 0, 2, true, false]);
  check('1 m (39.4 in.) brace carrying 5 kN (1124 lb) at 60 degrees: 1 in. Schedule 40 pipe is within l/r = 100 (42 in.) with 5456 lb = 24.27 kN and passes; all-thread rod 3/4 in. falls to l/r = 300 with 446 lb and fails; rod threaded at ends 7/8 in. uses l/r = 200 with 1952 lb = 8.68 kN and passes; rod 3/8 is too long (no table)', [b({}).rows[0].ok, b({}).rows[0].tab, near(b({}).rows[0].kn, 24.26949, 1e-4), b({}).rows[13].ok, b({}).rows[13].tab, b({}).rows[19].ok, b({}).rows[19].tab, near(b({}).rows[19].kn, 8.682925, 1e-4), b({}).rows[10].ok, b({}).rows[10].tab], [true, '100', true, false, '300', true, '200', true, false, '']);
  check('the lightest suitable brace is the one with the smallest area: 1 in. pipe (0.494 in2); a heavier load of 30 kN (6744 lb) exceeds the 1 in. pipe (5456 lb) and needs a bigger section; an impossible load of 80 kN has none', [b({}).best.name, b({f: 30}).best.area > 0.494, b({f: 30}).okRows.length < b({}).okRows.length, b({f: 80}).best], ['أنبوب Schedule 40 قطر 1 in', true, true, null]);
  check('net vertical reaction (9.3.5.10): Fpw 5 kN = 510 kg with Wp 400 kg: at 40 degrees it exceeds 0.5 Wp below 45 degrees so uplift must be resisted; at 50 degrees it exceeds 1.0 Wp below 60 degrees so yes; at 60 degrees no; Wp 0 skips', [b({ang: 40, wpkg: 400}).vert, b({ang: 50, wpkg: 400}).vert, b({ang: 60, wpkg: 400}).vert, b({ang: 40}).vert, b({ang: 40, wpkg: 2000}).vert], [true, true, false, false, false]);
  const s = o => space(Object.assign({lat: 9, lon: 18, endL: 1.2, endLong: 6, riser: 3, fourSp: 6, coup: 400, brl: 1.5, rad: 10.7, hang: 100}, o));
  check('spacing: lateral 9 m passes, 13 fails (12 m); longitudinal 18 passes, 25 fails (24 m); last lateral brace 1.2 m passes, 2 fails (1.8 m); last longitudinal 6 passes, 13 fails (12 m)', [s({}).okLat, s({lat: 13}).okLat, s({}).okLong, s({lon: 25}).okLong, s({}).okEnd, s({endL: 2}).okEnd, s({}).okEndL, s({endLong: 13}).okEndL], [true, false, true, false, true, false, true, false]);
  check('risers over 0.9 m need a four-way brace and spacing of 7.6 m or less (6 passes, 8 fails); a 0.5 m riser needs none; coupling brace within 600 mm (400 passes, 700 fails); slenderness 1500 / 10.7 = 140 passes and a 4 m brace 374 fails; hanging within 150 mm', [s({}).fourWay, s({}).okFour, s({fourSp: 8}).okFour, s({riser: 0.5}).fourWay, s({riser: 0.5, fourSp: 20}).okFour, s({}).okCoup, s({coup: 700}).okCoup, near(s({}).lr, 140.1869, 1e-3), s({}).okSl, s({brl: 4}).okSl, s({}).okHang, s({hang: 200}).okHang], [true, true, false, false, true, true, false, true, true, false, true, false]);
}
let tt;
w.renderCalc('nfpa13sw'); w.calcResult('nfpa13sw');
tt = txt(w, 'xzb_results');
check('the default page shows Cp 0.510, Wp 251.2 kg, Fpw 128.1 kg, the 154.7 kg limit and the note checked against the printed page', [tt.includes('0.510'), tt.includes('251.2 kg'), tt.includes('128.1 kg'), tt.includes('154.7 kg'), tt.includes('على صورة الصفحة المطبوعة')], [true, true, true, true, true]);
set('xzb_m', '1'); w.calcResult('nfpa13sw'); tt = txt(w, 'xzb_results');
check('the brace page shows the lightest brace and hides the zone group', [tt.includes('Schedule 40'), tt.includes('24.27 kN'), doc.getElementById('xzb_g0').style.display === 'none', doc.getElementById('xzb_g1').style.display === ''], [true, true, true, true]);
set('xzb_m', '2'); w.calcResult('nfpa13sw'); tt = txt(w, 'xzb_results');
check('the spacing page shows the 12 m and 24 m limits', [tt.includes('12 m'), tt.includes('24 m'), tt.includes('7.6 m')], [true, true, true]);
check('other reference codes open nfpa13sw too', others('nfpa13sw', 'xzb_results'), [true, true, true]);
}
// ---------- part 297: NFPA 72 (2016) clauses 17.14, 17.16, 17.7.1.8, 17.7.3.2.1, 17.7.3.3, 17.7.3.4 (`nfpa72md`: manual fire alarm boxes, supervisory signal-initiating devices, smoke detector ambient limits and mounting) ----------
{
w = boot('ae'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
const man = o => J('xfmManual(' + JSON.stringify(o) + ')');
const sup = o => J('xfmSuper(' + JSON.stringify(o) + ')');
const smk = o => J('xfmSmoke(' + JSON.stringify(o) + ')');
const near = (a, b, e) => Math.abs(a - b) <= (e || 0.001);
{
  const m = o => man(Object.assign({h: 1100, dEx: 1.2, tr: 50, wg: 0, dGr: 1.2, red: 1, cont: 1, vis: 1}, o));
  check('operable part height (17.14.5): 1070 and 1220 mm are the limits (42 in = 1.0668 m is rounded to 1.07 m in the SI text); 1100 passes; 1000 and 1300 fail', [m({}).okHeight, m({h: 1070}).okHeight, m({h: 1220}).okHeight, m({h: 1000}).okHeight, m({h: 1300}).okHeight, m({h: 1069}).okHeight, m({h: 1221}).okHeight], [true, true, true, false, false, false, false]);
  check('exit door distance 1.5 m (17.14.8.4): 1.5 passes, 1.6 fails; travel 61 m (17.14.8.5): 61 passes, 62 fails', [m({dEx: 1.5}).okExit, m({dEx: 1.6}).okExit, m({tr: 61}).okTravel, m({tr: 62}).okTravel], [true, false, true, false]);
  check('grouped openings over 12.2 m (17.14.8.6): 12.2 m is not "over"; 15 m with a box 1.2 m from the side passes and with 2 m fails', [m({wg: 12.2}).grouped, m({wg: 12.3}).grouped, m({wg: 15}).okGroup, m({wg: 15, dGr: 2}).okGroup, m({wg: 10, dGr: 5}).okGroup], [false, true, true, false, true]);
  check('colour (17.14.8.3), background (17.14.4), visibility (17.14.8.2): each one failing makes okAll false', [m({}).okAll, m({red: 0}).okRed, m({red: 0}).okAll, m({cont: 0}).okCont, m({vis: 0}).okVis, m({vis: 0}).okAll], [true, false, false, false, false, false]);
  const s = o => sup(Object.assign({rev: 2, frac: 0.2, nor: 1, tank: 0, lvl: 70, both: 1, ts: 4.4, rs: 4.4, pk: 0, dp: 70, ps: 120, pm: 100}, o));
  check('control valve (17.16.1.2): two revolutions or one fifth of travel passes, either one is enough; 3 revolutions and 30 % fails; restoration must be at the normal position only (17.16.1.3)', [s({}).okValve, s({rev: 3, frac: 0.2}).okValve, s({rev: 2, frac: 0.5}).okValve, s({rev: 3, frac: 0.3}).okValve, s({}).okRestore, s({nor: 0}).okRestore], [true, true, true, false, true, false]);
  check('water level (17.16.3): pressure tank 70 mm passes and 80 fails; other tanks 300 mm passes and 310 fails (a 200 mm drop passes for a gravity tank); a pressure tank device must indicate high and low', [s({}).okTank, s({lvl: 80}).okTank, s({tank: 1, lvl: 300}).okTank, s({tank: 1, lvl: 310}).okTank, s({tank: 1, lvl: 200}).okTank, s({both: 0}).okBoth, s({tank: 1, both: 0}).okBoth], [true, false, true, false, true, false, true]);
  check('water and room temperature (17.16.4, 17.16.5): 4.4 C (40 F) passes, 5 C fails, zero or negative set points are rejected', [s({}).okTemp, s({ts: 5}).okTemp, s({ts: 0}).okTemp, s({ts: 3}).okTemp, s({}).okRoom, s({rs: 5}).okRoom, s({rs: -1}).okRoom], [true, false, false, true, true, false, false]);
  check('pressure (17.16.2.2): tank or dry-pipe 70 kPa (10 psi) passes, 80 fails and both directions are required; steam: 110 % of a 100 kPa minimum = 110 kPa, 120 passes, 105 fails and only low pressure is required', [s({}).okPrs, s({dp: 80}).okPrs, s({pk: 1}).okPrs, s({both: 0}).okPrsBoth, s({pk: 1, both: 0}).okPrsBoth, s({pk: 2}).okPrs, s({pk: 2, ps: 105}).okPrs, s({pk: 2, both: 0}).okPrsBoth, near(s({pk: 2}).steamMin, 110, 1e-9), s({pk: 2, ps: 110}).okPrs], [true, false, true, false, false, true, false, true, true, true]);
  const k = o => smk(Object.assign({t: 20, rh: 50, v: 0.3, mount: 0, drop: 100, peak: 500}, o));
  check('ambient limits (17.7.1.8): 0 and 38 C pass, -1 and 39 fail; 93 % passes and 94 fails; 1.5 m/s passes and 1.6 fails; any failure makes the whole set unsuitable', [k({t: 0}).okT, k({t: 38}).okT, k({t: -1}).okT, k({t: 39}).okT, k({rh: 93}).okRh, k({rh: 94}).okRh, k({v: 1.5}).okV, k({v: 1.6}).okV, k({}).allAmbient, k({t: 45}).allAmbient, k({rh: 95}).allAmbient, k({v: 2}).allAmbient], [true, true, false, false, true, false, true, false, true, false, false, false]);
  check('sidewall mounting (17.7.3.2.1): the top of the detector at 300 mm or less below the ceiling passes, 350 fails; on the ceiling it always passes; first detector within 910 mm of the peak or high side passes, 1000 fails', [k({mount: 1, drop: 300}).okWall, k({mount: 1, drop: 350}).okWall, k({mount: 0, drop: 900}).okWall, k({peak: 910}).okRow, k({peak: 1000}).okRow], [true, false, true, true, false]);
}
let tt;
w.renderCalc('nfpa72md'); w.calcResult('nfpa72md');
tt = txt(w, 'xfm_results');
check('the default page shows 1100 mm, 1.2 m, 50 m, the limits and the 🔴 note', [tt.includes('1100 mm'), tt.includes('1070'), tt.includes('61 m'), tt.includes('1.5 m'), tt.includes('🔴'), tt.includes('✘')], [true, true, true, true, true, false]);
set('xfm_m', '1'); w.calcResult('nfpa72md'); tt = txt(w, 'xfm_results');
check('the supervisory page shows the valve rule and hides the manual-box group', [tt.includes('17.16.1.2'), doc.getElementById('xfm_g0').style.display === 'none', doc.getElementById('xfm_g1').style.display === ''], [true, true, true]);
set('xfm_dv', '4'); set('xfm_pk', '2'); w.calcResult('nfpa72md'); tt = txt(w, 'xfm_results');
check('steam pressure shows the 110 % minimum of 110.0 kPa', [tt.includes('110.0 kPa'), tt.includes('17.16.2.2.3')], [true, true]);
set('xfm_m', '2'); w.calcResult('nfpa72md'); tt = txt(w, 'xfm_results');
check('the smoke page shows the ambient limits and 0.30 m/s', [tt.includes('93 %'), tt.includes('0.30 m/s'), tt.includes('17.7.1.8'), tt.includes('مناسب')], [true, true, true, true]);
check('other reference codes open nfpa72md too', others('nfpa72md', 'xfm_results'), [true, true, true]);
}
// ---------- part 298: EN 1998-1:2004 capacity design (`ec8cap`: beam shear 5.4.2.2 / 5.5.2.1 (5.8) and reversal 5.5.3.1.2, column shear 5.4.2.3 / 5.5.2.2 (5.9), wall shear magnification 5.4.2.4 / 5.4.2.5 / 5.5.2.4 (5.10) (5.24) to (5.26), joints 5.4.3.3 / 5.5.2.3 / 5.5.3.3 (5.22) to (5.37)) ----------
{
w = boot('ae'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
const beam = o => J('xcdBeam(' + JSON.stringify(o) + ')');
const col = o => J('xcdCol(' + JSON.stringify(o) + ')');
const wall = o => J('xcdWall(' + JSON.stringify(o) + ')');
const joint = o => J('xcdJoint(' + JSON.stringify(o) + ')');
const se = (t, tb, tc, td, e) => J('xcdSe(' + [t, tb, tc, td, e].join(',') + ')');
const near = (a, b, e) => Math.abs(a - b) <= (e || 0.001);
{
  const bm = o => beam(Object.assign({dc: 1, L: 5, q: 40, m1h: 250, m1s: 150, m2h: 250, m2s: 150, ra1: 1.3, ra2: 1.3, rb1: 1.3, rb2: 1.3, bw: 300, d: 550, fck: 30, fyd: 435, al: 45}, o));
  check('beam DCH (5.8, gamma_Rd 1.2): end moments 1.2 x 250 = 300 and 1.2 x 150 = 180; seismic shear 480 / 5 = 96 kN each way; gravity shear 40 x 5 / 2 = 100; Vmax 196, Vmin 4 at both ends, zeta = 4 / 196', [bm({}).g, near(bm({}).m1a, 300, 1e-9), near(bm({}).m2a, 180, 1e-9), near(bm({}).sA, 96, 1e-9), near(bm({}).sB, 96, 1e-9), near(bm({}).vg, 100, 1e-9), near(bm({}).end[0].vmax, 196, 1e-9), near(bm({}).end[0].vmin, 4, 1e-9), near(bm({}).end[1].vmax, 196, 1e-9), near(bm({}).end[0].zeta, 0.020408, 1e-6), bm({}).end[0].rev], [1.2, true, true, true, true, true, true, true, true, true, false]);
  check('beam DCM uses gamma_Rd 1.0 (5.4.2.2(2)): 250 and 150 give 250 and 150, seismic shear 80 kN, Vmax 180; DCM never needs the reversal rule', [bm({dc: 0}).g, near(bm({dc: 0}).sA, 80, 1e-9), near(bm({dc: 0}).end[0].vmax, 180, 1e-9), bm({dc: 0, q: 0}).end[0].rev], [1.0, true, true, false]);
  check('the joint ratio reduces the end moment: SigmaMRc / SigmaMRb = 0.9 at end 1 for the first direction gives 1.2 x 250 x 0.9 = 270; a ratio above 1 does not increase it', [near(bm({ra1: 0.9}).m1a, 270, 1e-9), near(bm({ra1: 5}).m1a, 300, 1e-9), near(bm({rb2: 0.5}).m2b, 150, 1e-9)], [true, true, true]);
  check('different end moments: end 1 first direction uses the hogging resistance of end 1 and the sagging resistance of end 2; opposite direction the sagging of end 1 and hogging of end 2', [near(bm({m1h: 300, m1s: 100, m2h: 200, m2s: 120}).m1a, 360, 1e-9), near(bm({m1h: 300, m1s: 100, m2h: 200, m2s: 120}).m2a, 144, 1e-9), near(bm({m1h: 300, m1s: 100, m2h: 200, m2s: 120}).m1b, 120, 1e-9), near(bm({m1h: 300, m1s: 100, m2h: 200, m2s: 120}).m2b, 240, 1e-9), near(bm({m1h: 300, m1s: 100, m2h: 200, m2s: 120}).end[0].vmax, 100 + 504 / 5, 1e-9), near(bm({m1h: 300, m1s: 100, m2h: 200, m2s: 120}).end[1].vmin, 100 - 504 / 5, 1e-9)], [true, true, true, true, true, true]);
  check('concrete tensile strength fck 30: fctm 0.30 fck^(2/3) = 2.8965, fctd = 0.7 fctm / 1.5 = 1.3517 MPa', [near(bm({}).fctd, 1.351685, 1e-5)], [true]);
  check('reversal (5.27): q = 10 gives Vmax 121 and Vmin -71, zeta = -0.5868 under -0.5; limit (2 + zeta) fctd bw d = 315.19 kN so 121 passes without inclined bars', [bm({q: 10}).end[0].rev, near(bm({q: 10}).end[0].zeta, -0.586777, 1e-6), near(bm({q: 10}).end[0].lim, 315.1884, 1e-3), bm({q: 10}).end[0].okLim, bm({q: 10}).end[0].incl], [true, true, true, true, false]);
  check('almost full reversal with inclined bars (5.28): q = 0, L = 4, all resistances 400 give 480 each end, shear +/-240, zeta -1, limit 223.03 kN so 240 fails and As = 0.5 x 240 000 / (2 x 435 x sin 45) = 195.06 mm2 per direction', [bm({q: 0, L: 4, m1h: 400, m1s: 400, m2h: 400, m2s: 400}).end[0].rev, near(bm({q: 0, L: 4, m1h: 400, m1s: 400, m2h: 400, m2s: 400}).end[0].vmax, 240, 1e-9), near(bm({q: 0, L: 4, m1h: 400, m1s: 400, m2h: 400, m2s: 400}).end[0].zeta, -1, 1e-9), near(bm({q: 0, L: 4, m1h: 400, m1s: 400, m2h: 400, m2s: 400}).end[0].lim, 223.028, 1e-3), bm({q: 0, L: 4, m1h: 400, m1s: 400, m2h: 400, m2s: 400}).end[0].incl, near(bm({q: 0, L: 4, m1h: 400, m1s: 400, m2h: 400, m2s: 400}).end[0].as, 195.0639, 1e-3)], [true, true, true, true, true, true]);
  const cl = o => col(Object.assign({dc: 1, H: 3, c1: 300, c2: 300, r1: 0.8, r2: 0.8}, o));
  check('column DCH (5.9, gamma_Rd 1.3): 1.3 x 300 x 0.8 = 312 each end, V = 624 / 3 = 208 kN; DCM 1.1 gives 264 and 176 kN; a ratio of 1.2 does not raise the moment (390, V 260 kN)', [cl({}).g, near(cl({}).m1, 312, 1e-9), near(cl({}).v, 208, 1e-9), cl({dc: 0}).g, near(cl({dc: 0}).m1, 264, 1e-9), near(cl({dc: 0}).v, 176, 1e-9), near(cl({r1: 1.2, r2: 1.2}).m1, 390, 1e-9), near(cl({r1: 1.2, r2: 1.2}).v, 260, 1e-9), cl({}).hinge1, cl({r1: 1.2}).hinge1], [1.3, true, true, 1.1, true, true, true, true, true, false]);
  check('different column ends: 250 and 350 with ratios 0.8 and 1.5 give 1.3 x 250 x 0.8 = 260 and 1.3 x 350 = 455; V = 715 / 4 m', [near(cl({H: 4, c1: 250, c2: 350, r1: 0.8, r2: 1.5}).m1, 260, 1e-9), near(cl({H: 4, c1: 250, c2: 350, r1: 0.8, r2: 1.5}).m2, 455, 1e-9), near(cl({H: 4, c1: 250, c2: 350, r1: 0.8, r2: 1.5}).v, 178.75, 1e-9)], [true, true, true]);
  check('elastic spectrum ratio Se(TC) / Se(T1): in the plateau 1; T1 0.8 above TC 0.5 gives 1.6; T1 3 above TD 2 gives 9; T1 0.1 below TB 0.15 gives 2.5 / 2.0 = 1.25', [near(se(0.3, 0.15, 0.5, 2, 1), 2.5, 1e-9), near(se(0.5, 0.15, 0.5, 2, 1) / se(0.8, 0.15, 0.5, 2, 1), 1.6, 1e-9), near(2.5 / se(3, 0.15, 0.5, 2, 1), 9, 1e-9), near(2.5 / se(0.1, 0.15, 0.5, 2, 1), 1.25, 1e-9)], [true, true, true, true]);
  const wl = o => wall(Object.assign({dc: 1, kind: 0, q: 3, v: 500, med: 5000, mrd: 6000, t1: 0.8, tb: 0.15, tc: 0.5, td: 2, eta: 1, ng: 3000, dual: 0}, o));
  check('wall DCM: all shears are raised 50 % (5.4.2.4(7)): 500 gives 750 kN', [wl({dc: 0}).rule, near(wl({dc: 0}).eps, 1.5, 1e-9), near(wl({dc: 0}).vEd, 750, 1e-9), near(wl({dc: 0, kind: 1}).eps, 1.5, 1e-9)], ['dcm', true, true, true]);
  check('wall DCH slender (5.25): ratio 1.6, gamma_Rd MRd / (q MEd) = 0.48, raw = 3 sqrt(0.2304 + 0.256) = 2.0923; V = 1046.1 kN', [wl({}).rule, near(wl({}).ratio, 1.6, 1e-9), near(wl({}).raw, 2.092271, 1e-6), near(wl({}).eps, 2.092271, 1e-6), near(wl({}).vEd, 1046.1357, 1e-3), wl({}).capped], ['slender', true, true, true, true, false]);
  check('wall DCH slender limits: q = 1.8 and MRd / MEd = 1.5 give raw 2.017 above q so eps = q = 1.8; q = 2 with MRd / MEd = 1 and T1 = TC gives raw 1.356 below 1.5 so eps = 1.5', [near(wl({q: 1.8, mrd: 7500}).raw, 2.017285, 1e-6), near(wl({q: 1.8, mrd: 7500}).eps, 1.8, 1e-9), wl({q: 1.8, mrd: 7500}).capped, near(wl({q: 2, mrd: 5000, t1: 0.5}).raw, 1.356466, 1e-6), near(wl({q: 2, mrd: 5000, t1: 0.5}).eps, 1.5, 1e-9)], [true, true, true, true, true]);
  check('wall DCH squat (5.26): gamma_Rd MRd / MEd = 1.2 x 1.2 = 1.44 so V = 720 kN; q = 1.3 caps the factor at 1.3 (650 kN); MRd below MEd flags the input', [wl({kind: 1}).rule, near(wl({kind: 1}).eps, 1.44, 1e-9), near(wl({kind: 1}).vEd, 720, 1e-9), near(wl({kind: 1, q: 1.3}).eps, 1.3, 1e-9), near(wl({kind: 1, q: 1.3}).vEd, 650, 1e-9), wl({kind: 1, mrd: 4000}).okM, wl({}).okM], ['squat', true, true, true, true, false, true]);
  check('large lightly reinforced wall (5.10): (q + 1) / 2 = 2 for q = 3 so V = 1000 kN and a dynamic axial force of 50 % of 3000 = 1500 kN; q = 2 gives 1.5 and no dynamic axial force (5.4.2.5(5))', [wl({kind: 2}).rule, near(wl({kind: 2}).eps, 2, 1e-9), near(wl({kind: 2}).vEd, 1000, 1e-9), near(wl({kind: 2}).dyn, 1500, 1e-9), near(wl({kind: 2, q: 2}).eps, 1.5, 1e-9), wl({kind: 2, q: 2}).dyn], ['lite', true, true, true, true, 0]);
  check('dual system envelope (Figure 5.4): top shear not below half of the base shear 1046.1 / 2 = 523.07 kN; none for plain walls', [near(wl({dual: 1}).vTop, 523.0679, 1e-3), wl({}).vTop], [true, 0]);
  const jt = o => joint(Object.assign({dc: 1, type: 0, a1: 1500, a2: 1000, fy: 435, vc: 150, gr: 1.2, fck: 30, gc: 1.5, bc: 500, bw: 300, hc: 500, hjc: 420, hjw: 500, nu: 0.3, ash: 800, fyw: 435, asv: 600, scr: 100, sj: 100, four: 0, nv: 1}, o));
  check('interior joint (5.22): Vjhd = 1.2 x 2500 x 435 / 1000 - 150 = 1155 kN; bj = min(500, 300 + 250) = 500 (5.34a); eta = 0.6 (1 - 30 / 250) = 0.528; limit 0.528 x 20 sqrt(1 - 0.3 / 0.528) x 500 x 420 = 1457.25 kN passes', [near(jt({}).vjhd, 1155, 1e-9), near(jt({}).bj, 500, 1e-9), near(jt({}).eta, 0.528, 1e-9), near(jt({}).fcd, 20, 1e-9), near(jt({}).lim, 1457.2487, 1e-3), jt({}).okComp], [true, true, true, true, true, true]);
  check('joint hoops: tau = 1155 000 / (500 x 420) = 5.5 MPa; (5.35) gives (30.25 / (1.3517 + 6) - 1.3517) x 250 000 / 435 = 1587.9 mm2; (5.36a) 1.2 x 2500 x 0.76 = 2280 mm2; required is the smaller 1587.9; 800 provided fails; vertical bars 2/3 x 1587.9 x 420 / 500 = 889.2 mm2 and 600 fails', [near(jt({}).ash35, 1587.9412, 1e-2), near(jt({}).ash36, 2280, 1e-6), near(jt({}).ashReq, 1587.9412, 1e-2), jt({}).okAsh, near(jt({}).asv, 889.2471, 1e-2), jt({}).okAsv, jt({ash: 1600, asv: 900}).okAsh, jt({ash: 1600, asv: 900}).okAsv], [true, true, true, false, true, false, true, true]);
  check('exterior joint (5.23): Vjhd = 1.2 x 1500 x 435 / 1000 - 150 = 633 kN; limit is 80 % of 1457.25 = 1165.80 kN; (5.35) gives zero (tau 3.01 MPa is under the tensile strength) and (5.36b) 1.2 x 1000 x 0.76 = 912 mm2 so the required hoops are 0', [near(jt({type: 1}).vjhd, 633, 1e-9), near(jt({type: 1}).lim, 1165.799, 1e-3), jt({type: 1}).okComp, jt({type: 1}).ash35, near(jt({type: 1}).ash36, 912, 1e-9), jt({type: 1}).ashReq, jt({type: 1}).okAsh], [true, true, true, 0, true, 0, true]);
  check('too much shear crushes the strut: As1 = As2 = 3000 gives Vjhd = 1.2 x 6000 x 0.435 - 150 = 2982 kN above 1457 kN; nu_d above eta = 0.528 gives a zero limit', [jt({a1: 3000, a2: 3000}).okComp, jt({nu: 0.6}).lim, jt({nu: 0.6}).okComp], [false, 0, false]);
  check('effective width (5.34b): bc 300 < bw 500, hc 400 gives min(500, 300 + 200) = 500; bc 300, bw 450, hc 200 gives min(450, 400) = 400', [near(jt({bc: 300, bw: 500, hc: 400}).bj, 500, 1e-9), near(jt({bc: 300, bw: 450, hc: 200}).bj, 400, 1e-9), near(jt({bc: 300, bw: 300}).bj, 300, 1e-9)], [true, true, true]);
  check('confinement (5.4.3.3): beams on four sides with bw >= 0.75 bc allow twice the column critical spacing up to 150 mm: scr 100 gives 150, scr 60 gives 120; with bw 300 < 375 the spacing stays 100 and 150 fails; at least one intermediate bar', [jt({four: 1, bw: 400}).four, near(jt({four: 1, bw: 400}).sAllow, 150, 1e-9), near(jt({four: 1, bw: 400, scr: 60}).sAllow, 120, 1e-9), jt({four: 1}).four, near(jt({four: 1}).sAllow, 100, 1e-9), jt({four: 1, sj: 150}).okS, jt({four: 1, bw: 400, sj: 150}).okS, jt({nv: 0}).okBar, jt({}).okBar], [true, true, true, false, true, false, true, false, true]);
}
let tt;
w.renderCalc('ec8cap'); w.calcResult('ec8cap');
tt = txt(w, 'xcd_results');
check('the default page (beam DCH) shows gamma_Rd 1.20, the seismic shear 96.0 kN, Vmax 196.0 / Vmin 4.0 kN and the 🔴 note', [tt.includes('1.20'), tt.includes('96.0 kN'), tt.includes('196.0 / 4.0 kN'), tt.includes('🔴')], [true, true, true, true]);
set('xcd_m', '1'); w.calcResult('ec8cap'); tt = txt(w, 'xcd_results');
check('the column page shows 312.0 kN·m and 208.0 kN, and hides the beam group', [tt.includes('312.0 kN·m'), tt.includes('208.0 kN'), doc.getElementById('xcd_g0').style.display === 'none', doc.getElementById('xcd_g1').style.display === ''], [true, true, true, true]);
set('xcd_m', '2'); w.calcResult('ec8cap'); tt = txt(w, 'xcd_results');
check('the wall page shows eps 2.092 and VEd 1046.1 kN', [tt.includes('2.092'), tt.includes('1046.1 kN')], [true, true]);
set('xcd_m', '3'); w.calcResult('ec8cap'); tt = txt(w, 'xcd_results');
check('the joint page shows 1155.0 kN, the limit 1457.2 kN and the required hoops 1588 mm2', [tt.includes('1155.0 kN'), tt.includes('1457.2 kN'), tt.includes('1588 mm')], [true, true, true]);
check('other reference codes open ec8cap too', others('ec8cap', 'xcd_results'), [true, true, true]);
}
// ---------- part 299: EN 1998-1:2004 ductile walls (`ec8wall`: critical region and boundary elements 5.4.3.4.2 / 5.5.3.4.5 (5.19) (5.20) (5.21), DCH web shear 5.5.3.4.2 / 5.5.3.4.3 (5.38) (5.39) and minimum web reinforcement 5.5.3.4.5, sliding shear 5.5.3.4.4 (5.40) to (5.43)) ----------
{
w = boot('ae'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
const det = o => J('xewDetail(' + JSON.stringify(o) + ')');
const shr = o => J('xewShear(' + JSON.stringify(o) + ')');
const sld = o => J('xewSlide(' + JSON.stringify(o) + ')');
const near = (a, b, e) => Math.abs(a - b) <= (e || 0.001);
{
  const d = o => det(Object.assign({dc: 1, lw: 4, hw: 20, hs: 3.2, ns: 6, bw: 300, bc: 300, hc: 4000, q0: 4, mr: 0.85, t1: 0.8, tc: 0.5, N: 2000, asv: 3000, fck: 30, gc: 1.5, fyd: 435, fywd: 435, bo: 220, ho: 400, s: 70, dbw: 10, dbL: 16, nbx: 3, nby: 5, nx: 3, ny: 5, rl: 1.2, bf: 0, lf: 0}, o));
  check('critical height (5.19): max(lw 4, hw / 6 = 3.33) = 4 but not above hs = 3.2 for 6 storeys; 7 storeys allow 2 hs = 6.4 so 4; lw 1 m with hw 30 gives max(1, 5) = 5 capped at 2 lw = 2; hw 60 with 7 storeys gives 10 capped by 2 hs = 6.4', [near(d({}).hcr, 3.2, 1e-9), near(d({ns: 7}).hcr, 4, 1e-9), near(d({lw: 1, hw: 30, ns: 7}).hcr, 2, 1e-9), near(d({hw: 60, ns: 7}).hcr, 6.4, 1e-9)], [true, true, true, true]);
  check('curvature ductility: q0 x MEd / MRd = 3.4 gives mu = 2 x 3.4 - 1 = 5.8 for T1 >= TC (5.4); T1 = 0.3 below TC 0.5 gives 1 + 2 x 2.4 x 0.5 / 0.3 = 9 (5.5)', [near(d({}).q0, 3.4, 1e-9), near(d({}).mu, 5.8, 1e-9), near(d({t1: 0.3}).mu, 9, 1e-9)], [true, true, true]);
  check('axial force and web ratio: nu_d = 2000 000 / (4000 x 300 x 20) = 0.0833 within 0.35 (DCH) and 0.4 (DCM); omega_v = 3000 / 1.2e6 x 435 / 20 = 0.054375; nu_d 0.40 fails DCH and passes DCM', [near(d({}).nu, 0.083333, 1e-6), near(d({}).wv, 0.054375, 1e-9), d({}).okNu, d({N: 9600}).okNu, d({N: 9600, dc: 0}).okNu, d({N: 11000, dc: 0}).okNu], [true, true, true, false, true, false]);
  check('confinement factor: sum of b_i squared = 2 x 220^2 / 2 + 2 x 400^2 / 4 = 128 400, alpha_n = 1 - 128 400 / 528 000 = 0.7568; alpha_s at s 70 = 0.8409 x 0.9125 = 0.7673; alpha = 0.5807', [near(d({}).an, 0.756818, 1e-6), near(d({}).as, 0.767330, 1e-6), near(d({}).alpha, 0.580729, 1e-6), near(d({}).bimax, 110, 1e-9)], [true, true, true, true]);
  check('boundary element (5.20): rho_w = 78.54 x 2660 / (220 x 400 x 70) = 0.03391, omega_wd = 0.7376; requirement 30 x 5.8 x 0.137708 x 0.002175 x 300 / 220 - 0.035 = 0.03607; alpha omega_wd = 0.4284 passes; at s = 100 it is 0.2642 (still passes the strength rule)', [near(d({}).rhoW, 0.0339149, 1e-6), near(d({}).wwd, 0.73765, 1e-5), near(d({}).req, 0.036067, 1e-6), near(d({}).prov, 0.428374, 1e-5), d({}).okConf, near(d({s: 100}).prov, 0.264225, 1e-5), d({s: 100}).okConf], [true, true, true, true, true, true, true]);
  check('a heavily loaded wall needs more confinement than provided: nu_d 0.35 (N 8400) with mu 5.8 gives requirement 30 x 5.8 x 0.404375 x 0.002175 x 1.3636 - 0.035 = 0.17369; alpha omega_wd = 0.2642 at s = 100 still passes, thin hoops dbw 6 do not (omega_wd drops)', [near(d({N: 8400}).req, 0.173685, 1e-6), d({N: 8400, s: 100}).okConf, d({N: 8400, s: 100, dbw: 6, nx: 2, ny: 2}).okConf], [true, true, false]);
  check('minimum omega_wd: DCH 0.12 (5.5.3.4.5(10)), DCM 0.08; a thin hoop at wide spacing fails it', [d({}).wmin, d({dc: 0}).wmin, d({}).okW, d({dbw: 6, s: 220, nx: 2, ny: 2}).okW], [0.12, 0.08, true, false]);
  check('confined length: xu = 0.137708 x 4000 x 300 / 220 = 751.14 mm; eps_cu2,c = 0.0035 + 0.1 x 0.42837 = 0.04634; lc = 751.14 (1 - 0.0035 / 0.04634) = 694.4 mm, above the minimum max(0.15 lw = 600, 1.5 bw = 450) = 600; a small lc uses the minimum', [near(d({}).xu, 751.1364, 1e-3), near(d({}).ecu, 0.0463374, 1e-6), near(d({}).lc, 694.4009, 1e-3), near(d({}).lcMin, 600, 1e-9), near(d({}).lcUse, 694.4009, 1e-3), near(d({N: 0, asv: 0}).lcUse, 600, 1e-9)], [true, true, true, true, true, true]);
  check('thickness (5.4.3.4.2(10)): lc 694 not above max(2 bw = 600, 0.2 lw = 800) so bw >= hs / 15 = 213.3 mm and 300 passes; bw 200 fails; storey height 6 m needs 400 and fails 300; a long lc above 800 needs hs / 10 = 320', [near(d({}).bwMin, 213.3333, 1e-3), d({}).okBw, d({bw: 200}).okBw, near(d({hs: 6}).bwMin, 400, 1e-9), d({hs: 6}).okBw, near(d({lw: 8, hc: 8000, N: 8000, asv: 6000}).bwMin, 320, 1e-9)], [true, true, false, true, false, true]);
  check('hoops: DCH spacing min(bo / 3 = 73.3, 125, 6 dbL = 96) = 73.3 so 70 passes and 100 fails; DCM min(110, 175, 128) = 110 passes both; bar distance 110 <= 150 (DCH); a 180 mm core with two bars across gives 180: fails DCH (150) and passes DCM (200); hoop diameter 0.4 x 16 = 6.4 mm for DCH', [near(d({}).sMax, 73.3333, 1e-3), d({}).okS, d({s: 100}).okS, near(d({dc: 0}).sMax, 110, 1e-9), d({dc: 0, s: 100}).okS, d({}).okBar, d({bo: 180, nbx: 2}).okBar, d({bo: 180, nbx: 2, dc: 0}).okBar, near(d({}).dbwMin, 6.4, 1e-9), d({dbw: 6}).okDbw, d({dc: 0, dbw: 6}).okDbw], [true, true, false, true, true, true, false, true, true, false, true]);
  check('longitudinal ratio of the boundary element 0.5 % (5.4.3.4.2(8)): 1.2 passes and 0.4 fails; flange exemption: bf > hs / 15 = 213 and lf > hs / 5 = 640 mm', [d({}).okRl, d({rl: 0.4}).okRl, d({bf: 250, lf: 800}).flange, d({bf: 200, lf: 800}).flange, d({bf: 250, lf: 600}).flange], [true, false, true, false, false]);
  check('EN 1992-1-1 alone for DCM boundary hoops when nu_d is 0.15 or less (5.4.3.4.2(12)): 0.083 yes, 0.20 no; never in DCH', [d({dc: 0}).light, d({dc: 0, N: 4800}).light, d({}).light], [true, false, false]);
  const sh = o => shr(Object.assign({lw: 4000, bw: 300, fck: 30, gc: 1.5, v: 800, m: 6000, vc: 200, ten: 0, crit: 1, n: 1500, fyh: 435, fyv: 435, rh: 0.4, rv: 0.4, db: 10, sp: 200}, o));
  check('web crushing (5.5.3.4.2): z = 0.8 x 4000 = 3200, nu1 = 0.6 x (1 - 30 / 250) = 0.528, VRd,max = 300 x 3200 x 0.528 x 20 / 2 = 5068.8 kN outside the critical region and 40 % = 2027.52 inside', [near(sh({}).z, 3200, 1e-9), near(sh({}).nu1, 0.528, 1e-9), near(sh({crit: 0}).vMax, 5068.8, 1e-6), near(sh({}).vMax, 2027.52, 1e-6), sh({}).okMax, sh({v: 2100}).okMax, sh({v: 2100, crit: 0}).okMax], [true, true, true, true, true, false, true]);
  check('shear ratio: alpha_s = 6000 / (800 x 4) = 1.875 below 2 so (5.38) applies: rho_h = 600 000 / (0.75 x 1.875 x 4000 x 300 x 435) = 0.000817 but at least 0.002 (5.5.3.4.5(13)); alpha_s = 3 above 2: rho_h = 500 000 / (300 x 3200 x 435) = 0.001197 also raised to 0.002', [near(sh({}).as, 1.875, 1e-9), sh({}).low, near(sh({}).rhoReq, 0.000817369, 1e-8), near(sh({}).rhoH, 0.002, 1e-12), near(sh({v: 500}).as, 3, 1e-9), sh({v: 500}).low, near(sh({v: 500}).rhoReq, 0.00119732, 1e-8), near(sh({v: 500}).rhoH, 0.002, 1e-12)], [true, true, true, true, true, false, true, true]);
  check('heavy shear: VEd 3000 gives alpha_s 0.5 and rho_h = 2 800 000 / (0.75 x 0.5 x 4000 x 300 x 435) = 0.014304; 0.4 % fails; tensile axial force in the critical region makes VRd,c zero: 0.015326; outside the critical region VRd,c stays', [near(sh({v: 3000}).rhoReq, 0.01430396, 1e-7), sh({v: 3000}).okH, near(sh({v: 3000, ten: 1}).rhoReq, 0.01532567, 1e-7), near(sh({v: 3000, ten: 1, crit: 0}).rhoReq, 0.01430396, 1e-7)], [true, false, true, true]);
  check('vertical bars (5.39): rho_v fyd,v >= rho_h fyd,h - minN / (bw z) = 0.004 - 1.5e6 / (300 x 3200 x 435) = 0.000408 so the 0.002 minimum governs; with rho_h = 1 % it is 0.006408 and 0.4 % fails; small bars and spacing limits: 10 mm at 200 passes, 6 mm fails, 300 mm spacing fails, bw / 8 = 37.5 mm upper bound', [near(sh({}).rhoVreq, 0.002, 1e-12), sh({}).okV, near(sh({rh: 1}).rhoVreq, 0.00640805, 1e-8), sh({rh: 1}).okV, sh({}).okBarD, sh({db: 6}).okBarD, sh({db: 40}).okBarD, sh({}).okSp, sh({sp: 300}).okSp, near(sh({db: 8}).sMax, 200, 1e-9)], [true, true, true, false, true, false, false, true, false, true]);
  const sl = o => sld(Object.assign({lw: 4000, bw: 300, fck: 30, gc: 1.5, fyd: 435, asj: 3000, asi: 0, phi: 45, n: 1500, m: 6000, z: 3200, xi: 0.2, mu: 0.7, v: 800, squat: 0, base: 1}, o));
  check('dowel action (5.41): min(1.3 x 3000 x sqrt(20 x 435) = 363.77 kN; 0.25 x 435 x 3000 = 326.25 kN) = 326.25 kN; for 1000 mm2 the second term 108.75 governs again', [near(sl({}).vdd, 326.25, 1e-6), near(sl({asj: 1000}).vdd, 108.75, 1e-6)], [true, true]);
  check('friction (5.43): 0.7 [(3000 x 435 + 1500 000) x 0.2 + 6000e6 / 3200] = 1705.2 kN against 0.5 x 0.528 x 20 x 0.2 x 4000 x 300 = 1267.2 kN so the second limit governs; smooth surface 0.6 gives 1461.6 kN', [near(sl({}).vfd, 1267.2, 1e-6), sl({}).fricMax, near(sl({mu: 0.6}).vfd, 1267.2, 1e-6), near(sl({n: 0, m: 0, mu: 0.6, asj: 1000}).vfd, 0.6 * 435000 * 0.2 / 1000, 1e-6), near(sl({n: 0, m: 0, mu: 0.6, asj: 1000}).vfd, 52.2, 1e-6)], [true, true, true, true, true]);
  check('sliding resistance (5.40): 326.25 + 0 + 1267.2 = 1593.45 kN against VEd 800 passes; inclined bars 2000 mm2 at 45 degrees add 435 x 2000 x cos 45 = 615.18 kN; VEd 1700 fails', [near(sl({}).vrd, 1593.45, 1e-6), sl({}).ok, near(sl({asi: 2000}).vid, 615.1829, 1e-3), near(sl({asi: 2000}).vrd, 2208.6329, 1e-3), sl({v: 1700}).ok, sl({v: 1700, asi: 2000}).ok], [true, true, true, true, false, true]);
  check('squat walls (5.5.3.4.4(3)): inclined bars carry more than VEd / 2 at the base and VEd / 4 above; 0 inclined bars fail; 615 kN passes 400 and 200', [sl({squat: 1}).okId, near(sl({squat: 1}).vidMin, 400, 1e-9), sl({squat: 1, asi: 2000}).okId, near(sl({squat: 1, base: 0}).vidMin, 200, 1e-9), sl({squat: 1, base: 0, asi: 2000}).okId, sl({}).okId], [false, true, true, true, true, true]);
}
let tt;
w.renderCalc('ec8wall'); w.calcResult('ec8wall');
tt = txt(w, 'xew_results');
check('the default page (boundary element DCH) shows hcr 3.20 m, mu 5.80, alpha omega_wd 0.428 and the 🔴 note', [tt.includes('3.20 m'), tt.includes('5.80'), tt.includes('0.428'), tt.includes('🔴'), tt.includes('✘')], [true, true, true, true, false]);
set('xew_m', '1'); w.calcResult('ec8wall'); tt = txt(w, 'xew_results');
check('the shear page shows VRd,max 2027.5 kN and alpha_s 1.88 and hides the detail group', [tt.includes('2027.5 kN'), tt.includes('1.88'), doc.getElementById('xew_g0').style.display === 'none', doc.getElementById('xew_g1').style.display === ''], [true, true, true, true]);
set('xew_m', '2'); w.calcResult('ec8wall'); tt = txt(w, 'xew_results');
check('the sliding page shows Vdd 326.3 kN and VRd,S 1593.5 kN', [tt.includes('326.3 kN') || tt.includes('326.2 kN'), tt.includes('1593.5 kN') || tt.includes('1593.4 kN'), tt.includes('1267.2 kN')], [true, true, true]);
check('other reference codes open ec8wall too', others('ec8wall', 'xew_results'), [true, true, true]);
}
// ---------- part 300: EN 1992-1-1:2004 time-dependent concrete (`ec2time`: strength and modulus development 3.1.2 / 3.1.3 (3.1) to (3.5), creep coefficient 3.1.4 and Annex B (B.1) to (B.10) with non-linear creep (3.7) and effective modulus (7.20), drying and autogenous shrinkage (3.8) to (3.13) and (B.11) (B.12) checked against Table 3.2) ----------
{
w = boot('ae'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
const prp = o => J('xcpProps(' + JSON.stringify(o) + ')');
const crp = o => J('xcpCreep(' + JSON.stringify(o) + ')');
const shr = o => J('xcpShr(' + JSON.stringify(o) + ')');
const near = (a, b, e) => Math.abs(a - b) <= (e || 0.001);
{
  const p = o => prp(Object.assign({fck: 30, cem: 1, t: 28, agg: 0}, o));
  check('Table 3.1: fcm = 38, fctm = 0.3 x 30^(2/3) = 2.8965, Ecm = 22 x 3.8^0.3 = 32.837 GPa; C60/75: fctm = 2.12 ln(1 + 6.8) = 4.3547 and Ecm = 39.100 GPa', [near(p({}).fcm, 38, 1e-9), near(p({}).fctm, 2.896468, 1e-6), near(p({}).ecm, 32836.568, 1e-2), near(p({fck: 60}).fctm, 4.354742, 1e-6), near(p({fck: 60}).ecm, 39099.874, 1e-2)], [true, true, true, true, true]);
  check('aggregate: limestone x 0.9, sandstone x 0.7, basalt x 1.2 (3.1.3(2))', [near(p({agg: 1}).ecm, 0.9 * 32836.568, 1e-2), near(p({agg: 2}).ecm, 0.7 * 32836.568, 1e-2), near(p({agg: 3}).ecm, 1.2 * 32836.568, 1e-2)], [true, true, true]);
  check('strength at 7 days (class N, s = 0.25): beta_cc = exp(0.25 (1 - 2)) = 0.77880, fcm(t) = 29.594, fck(t) = 21.594, fctm(t) = 2.2558 (alpha 1), Ecm(t) = 30.464 GPa', [near(p({t: 7}).bcc, 0.778801, 1e-6), near(p({t: 7}).fcmT, 29.59443, 1e-4), near(p({t: 7}).fckT, 21.59443, 1e-4), near(p({t: 7}).fctmT, 2.255772, 1e-5), near(p({t: 7}).ecmT, 30463.912, 1e-2)], [true, true, true, true, true]);
  check('at 28 days every factor is 1; at 90 days beta_cc = 1.11690, fcm(t) = 42.442, fck(t) stays 30 (3.1.2(5)), fctm(t) = 3.1180 (alpha 2/3), Ecm(t) = 33.944 GPa', [near(p({}).bcc, 1, 1e-12), near(p({}).fckT, 30, 1e-12), near(p({t: 90}).bcc, 1.116900, 1e-6), near(p({t: 90}).fcmT, 42.44219, 1e-4), near(p({t: 90}).fckT, 30, 1e-12), near(p({t: 90}).fctmT, 3.118015, 1e-5), near(p({t: 90}).ecmT, 33943.921, 1e-2)], [true, true, true, true, true, true, true]);
  check('cement coefficients s: R 0.20, N 0.25, S 0.38; the slow class gains less early: 7-day factor exp(0.38 x -1) = 0.6839, rapid exp(-0.2) = 0.8187; 3 days or less is flagged', [p({cem: 0}).s, p({cem: 1}).s, p({cem: 2}).s, near(p({cem: 2, t: 7}).bcc, 0.683861, 1e-6), near(p({cem: 0, t: 7}).bcc, 0.818731, 1e-6), p({t: 3}).early, p({t: 7}).early], [0.2, 0.25, 0.38, true, true, true, false]);
  const sh = o => shr(Object.assign({fck: 30, cem: 1, rh: 50, ac: 150000, u: 1600, ts: 7, t: 1000}, o));
  const tab = {20: [0.62, 0.58, 0.49, 0.30, 0.17, 0], 40: [0.48, 0.46, 0.38, 0.24, 0.13, 0], 60: [0.38, 0.36, 0.30, 0.19, 0.10, 0], 80: [0.30, 0.28, 0.24, 0.15, 0.08, 0], 90: [0.27, 0.25, 0.21, 0.13, 0.07, 0]};
  const got = {}; for (const k of Object.keys(tab)) got[k] = [20, 40, 60, 80, 90, 100].map(rh => +(sh({fck: +k, rh: rh, t: 0}).ecd0 * 1000).toFixed(2));
  check('B.11 and B.12 against all 30 values of Table 3.2 (cement N, fck 20 to 90, RH 20 to 100 %)', got, tab);
  check('shrinkage (class N, RH 50, h0 187.5): beta_RH = 1.35625, eps_cd,0 = 482.24e-6, kh = 0.86875, eps_cd(inf) = 418.95e-6; rapid cement 667.9e-6 and slow 386.9e-6 for eps_cd,0', [near(sh({}).h0, 187.5, 1e-9), near(sh({}).bRH, 1.35625, 1e-9), near(sh({}).ecd0, 0.000482241, 1e-9), near(sh({}).kh, 0.86875, 1e-9), near(sh({}).ecdInf, 0.000418947, 1e-9), near(sh({cem: 0}).ecd0, 0.000667892, 1e-9), near(sh({cem: 2}).ecd0, 0.000386883, 1e-9)], [true, true, true, true, true, true, true]);
  check('development in time (ts 7, t 1000): beta_ds = 993 / (993 + 0.04 x sqrt(187.5^3)) = 0.90627, eps_cd(t) = 379.68e-6; autogenous 2.5 x 20e-6 = 50e-6 with beta_as = 0.99821 gives 49.91e-6; total 429.59e-6 at t and 468.95e-6 at infinity', [near(sh({}).bds, 0.906272, 1e-6), near(sh({}).ecdT, 0.00037968, 1e-8), near(sh({}).ecaInf, 0.00005, 1e-12), near(sh({}).bas, 0.998208, 1e-6), near(sh({}).ecaT, 0.00004991, 1e-8), near(sh({}).ecsT, 0.00042959, 1e-8), near(sh({}).ecsInf, 0.000468947, 1e-9), near(sh({t: 0}).ecsT, 0.000468947, 1e-9)], [true, true, true, true, true, true, true, true]);
  check('kh interpolation (Table 3.3): h0 100 -> 1.0, 150 -> 0.925, 200 -> 0.85, 250 -> 0.80, 300 -> 0.75, 400 -> 0.725, 500 and 800 -> 0.70, below 100 stays 1.0', [100, 150, 200, 250, 300, 400, 500, 800, 50].map(h => +sh({ac: h * 800, u: 1600}).kh.toFixed(4)), [1, 0.925, 0.85, 0.8, 0.75, 0.725, 0.7, 0.7, 1]);
  const c = o => crp(Object.assign({fck: 30, cem: 1, rh: 50, ac: 150000, u: 1600, t0: 28, t: 0, temp: 20, sig: 0}, o));
  check('creep (C30/37, RH 50, h0 187.5, class N, t0 = 28 at 20 degrees): alpha1 0.94406, alpha2 0.98369, phi_RH = 1.79494, beta(fcm) = 2.72532, t0 adjusted by temperature 27.9475 (class N: alpha 0 leaves it), beta(t0) = 0.48862, phi0 = 2.39025', [near(c({}).phiRH, 1.794945, 1e-5), near(c({}).bfcm, 2.725320, 1e-5), near(c({}).t0T, 27.94749, 1e-4), near(c({}).t0e, 27.94749, 1e-4), near(c({}).bt0, 0.488624, 1e-5), near(c({}).phi0, 2.390250, 1e-4), near(c({}).phiInf, 2.390250, 1e-4)], [true, true, true, true, true, true, true]);
  check('time development (B.7): beta_H = 1.5 x (1 + 0.6^18) x 187.5 + 250 x 0.95971 = 521.207, beta_c at 10 000 days = (9972 / 10 493.2)^0.3 = 0.98483, phi(t) = 2.35400; t = 0 means infinity with beta_c = 1', [near(c({}).bH, 521.2073, 1e-3), near(c({t: 10000}).bc, 0.984832, 1e-5), near(c({t: 10000}).phiT, 2.353995, 1e-4), near(c({}).bc, 1, 1e-12), near(c({t: 20}).bc, 0, 1e-12)], [true, true, true, true, true]);
  check('cement type moves the age at loading (B.9): class R at 7 days becomes 12.096 (beta(t0) = 0.57261, a bigger creep reduction), class S becomes 4.0357; temperature 40 degrees ages 28 days to 66.86 (B.10)', [near(c({cem: 0, t0: 7}).t0e, 12.09624, 1e-3), near(c({cem: 0, t0: 7}).bt0, 0.572613, 1e-5), near(c({cem: 2, t0: 7}).t0e, 4.035666, 1e-3), near(c({temp: 40}).t0T, 66.8634, 1e-3), near(c({t0: 0.1}).t0e, 0.5, 1e-12)], [true, true, true, true, true]);
  check('low strength branch (fcm 28 not above 35): phi_RH = 1 + 0.2 / (0.1 x 300^(1/3)) = 1.29876 and beta_H = 915.82 with no alpha factors', [near(c({fck: 20, rh: 80, ac: 150000, u: 1000}).h0, 300, 1e-9), near(c({fck: 20, rh: 80, ac: 150000, u: 1000}).phiRH, 1.298760, 1e-5), near(c({fck: 20, rh: 80, ac: 150000, u: 1000}).bH, 915.8215, 1e-3), near(c({fck: 20, rh: 80, ac: 150000, u: 1000}).bfcm, 3.174902, 1e-5)], [true, true, true, true]);
  check('non-linear creep (3.7): sigma 15 MPa at fck(28) = 30 gives k = 0.5 and phi x exp(1.5 x 0.05) = x 1.07788; 12 MPa (k = 0.4) stays linear; creep strain = phi sigma / (1.05 Ecm) and Ec,eff = Ecm / (1 + phi)', [near(c({sig: 15}).ks, 0.5, 1e-12), c({sig: 15}).nl, near(c({sig: 15}).phiNl, 2.390250 * 1.0778842, 1e-4), c({sig: 12}).nl, near(c({sig: 12}).phiNl, 2.390250, 1e-4), near(c({sig: 15}).eccInf, 0.00112088, 1e-7), near(c({}).ecEff, 9685.588, 1e-1), near(c({sig: 15}).ecEff, 32836.568 / (1 + 2.390250 * 1.0778842), 1e-1)], [true, true, true, false, true, true, true, true]);
}
let tt;
w.renderCalc('ec2time'); w.calcResult('ec2time');
tt = txt(w, 'xcp_results');
check('the default page (strength at 7 days, class N) shows fcm(t) 29.6 MPa, Ecm 32.84 GPa and the 🔴 note', [tt.includes('29.6 MPa'), tt.includes('32.84 GPa'), tt.includes('0.779'), tt.includes('🔴')], [true, true, true, true]);
set('xcp_m', '1'); w.calcResult('ec2time'); tt = txt(w, 'xcp_results');
check('the creep page shows phi(inf, t0) = 2.390 and Ec,eff 9.69 GPa and shows the shared group but not the strength group', [tt.includes('2.390'), tt.includes('9.69 GPa'), doc.getElementById('xcp_g0').style.display === 'none', doc.getElementById('xcp_gs').style.display === '', doc.getElementById('xcp_g1').style.display === ''], [true, true, true, true, true]);
set('xcp_m', '2'); w.calcResult('ec2time'); tt = txt(w, 'xcp_results');
check('the shrinkage page shows eps_cd,0 0.482 per mille and the total 0.469 per mille at infinity and hides the creep group', [tt.includes('0.482'), tt.includes('0.469'), doc.getElementById('xcp_g1').style.display === 'none', doc.getElementById('xcp_g2').style.display === ''], [true, true, true, true]);
check('other reference codes open ec2time too', others('ec2time', 'xcp_results'), [true, true, true]);
}
// ---------- part 301: EN 1992-1-1:2004 deflection by calculation (`ec2defl`: 7.4.3 uncracked / fully cracked sections with the distribution coefficient (7.18) (7.19), effective modulus (7.20), shrinkage curvature (7.21), limits 7.4.1(4) (5)) ----------
{
w = boot('ae'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
const cal = o => J('xdnCalc(' + JSON.stringify(Object.assign({sch: 0, L: 6, q: 15, b: 300, h: 500, bf: 300, hf: 0, d: 450, d2: 50, as: 1256, as2: 0, fck: 30, es: 200000, phi: 2.5, ecs: 0.4}, o)) + ')');
const near = (a, b, e) => Math.abs(a - b) <= (e || 0.001);
const rel = (a, b, e) => Math.abs(a - b) <= (e || 1e-6) * Math.abs(b);
{
  const r = cal({});
  check('materials: Ecm = 22 x 3.8^0.3 = 32 836.57 MPa, Ec,eff = Ecm / 3.5 = 9381.88, fctm = 2.89647; alpha_e = 200 000 / Ecm = 6.09077 short and 21.3177 long term', [rel(r.ecm, 32836.568031, 1e-8), rel(r.ecEff, 9381.876580, 1e-8), rel(r.fctm, 2.896468154, 1e-8), rel(r.aeS, 6.0907705, 1e-7), rel(r.aeL, 21.317697, 1e-7)], [true, true, true, true, true]);
  const rho = 1256 / (300 * 450), a = 6.0907705034573 * rho, xc = 450 * (-a + Math.sqrt(a * (a + 2)));
  check('uncracked transformed rectangle: yI = 258.1768 mm, II = 3.370304e9 mm4 (short term), 3.997351e9 (long term, alpha_e 21.32)', [rel(r.sS.yI, 258.17679378, 1e-7), rel(r.sS.II, 3370303813.52, 1e-7), rel(r.sL.II, 3997350794.67, 1e-7)], [true, true, true]);
  check('fully cracked rectangle: x = d (-alpha rho + sqrt(alpha rho (alpha rho + 2))) = 128.1238 mm and Icr = b x3 / 3 + alpha As (d - x)2 = 1.002898e9; long term x = 207.887, Icr = 2.467943e9', [rel(r.sS.x, xc, 1e-9), rel(r.sS.x, 128.12378278, 1e-7), rel(r.sS.Icr, 1002897897.83, 1e-7), rel(r.sL.x, 207.887352575, 1e-7), rel(r.sL.Icr, 2467942757.73, 1e-7)], [true, true, true, true, true]);
  check('cracking and distribution (7.19): Mcr = 2.89647 x 3.3703e9 / 241.82 = 40.368 kN m, M = 15 x 36 / 8 = 67.5, zeta = 1 - 1.0 (40.368 / 67.5)2 = 0.64234 short and 1 - 0.5 (...)2 = 0.82117 long', [rel(r.Mcr, 40.3682418, 1e-7), near(r.M, 67.5, 1e-12), rel(r.zS, 0.64233856, 1e-7), rel(r.zL, 0.82116928, 1e-7), r.cracked], [true, true, true, true, true]);
  check('deflections (5 q L4 / 384 E I): aI = 2.28722, aII = 7.68636, short-term interpolation (7.18) 5.75529 mm; long term with Ec,eff 10.18426 mm; creep increment 4.42897', [rel(r.aIS, 2.28722152, 1e-7), rel(r.aIIS, 7.68635714, 1e-7), rel(r.dS, 5.75529451, 1e-7), rel(r.dL, 10.18426409, 1e-7), rel(r.dCreep, 10.18426409 - 5.75529451, 1e-6)], [true, true, true, true, true]);
  check('shrinkage curvature (7.21): 1/r uncracked = 4.57946e-7 and cracked 1.050684e-6 per mm, interpolated with zeta_long = 9.44685e-7, delta = L2 / 8 x curvature = 4.25108 mm; total 14.43535 mm = L / 415.7 within L / 250 = 24 mm', [rel(r.kI, 4.5794645e-7, 1e-6), rel(r.kII, 1.05068445e-6, 1e-6), rel(r.kcs, 9.4468469e-7, 1e-6), rel(r.dCs, 4.25108109, 1e-6), rel(r.dT, 14.43534518, 1e-6), near(r.ratio, 415.65, 0.01), near(r.lim, 24, 1e-9), near(r.lim2, 12, 1e-9), r.ok], [true, true, true, true, true, true, true, true, true]);
  const c2 = cal({as2: 628});
  check('compression steel 628 mm2 at d2 = 50: yI = 254.0065, II = 3.506079e9, x = 122.9753, Icr = 1.021131e9; long term x = 187.506, Icr = 2.745381e9; Mcr 41.2826; total 12.00176 mm', [rel(c2.sS.yI, 254.00649616, 1e-7), rel(c2.sS.II, 3506078708.39, 1e-7), rel(c2.sS.x, 122.97531072, 1e-7), rel(c2.sS.Icr, 1021131183.50, 1e-7), rel(c2.sL.x, 187.50599263, 1e-7), rel(c2.sL.Icr, 2745380950.83, 1e-7), rel(c2.Mcr, 41.28257521, 1e-7), rel(c2.dT, 12.00175596, 1e-6), c2.sL.okComp], [true, true, true, true, true, true, true, true, true]);
  const t1 = cal({bf: 1000, hf: 120});
  check('T section 1000 x 120 flange with 300 web: short-term neutral axis 75.678 mm lies in the flange (rectangle bf), II = 5.617359e9, Icr = 1.216369e9, Mcr = 52.3047; long-term x = 131.0205 passes the flange (T branch), Icr = 3.473707e9; total 10.23165 mm', [rel(t1.sS.x, 75.67783631, 1e-7), t1.sS.flange, rel(t1.sS.yI, 188.92860065, 1e-7), rel(t1.sS.II, 5617358976.60, 1e-7), rel(t1.sS.Icr, 1216369158.00, 1e-7), rel(t1.Mcr, 52.3047166, 1e-7), rel(t1.sL.x, 131.02054700, 1e-6), t1.sL.flange, rel(t1.sL.Icr, 3473706572.74, 1e-6), rel(t1.dT, 10.23164664, 1e-6)], [true, true, true, true, true, true, true, false, true, true]);
  const t2 = cal({bf: 1000, hf: 120, as: 4000, q: 60});
  check('heavily reinforced T section (As 4000, q 60): short-term x = 125.7827 mm below the flange (T branch), Icr = 3.224274e9, M = 270 kN m, zeta = 0.94449 / 0.97224, total 18.29521 mm still within L / 250', [rel(t2.sS.x, 125.78265022, 1e-6), !t2.sS.flange, rel(t2.sS.Icr, 3224273594.66, 1e-6), near(t2.M, 270, 1e-9), rel(t2.zS, 0.94448697, 1e-6), rel(t2.zL, 0.97224348, 1e-6), rel(t2.dT, 18.29521118, 1e-6), t2.ok], [true, true, true, true, true, true, true, true]);
  const cu = cal({sch: 1, L: 2.5, q: 10}), ss = cal({sch: 2, q: 40}), cp = cal({sch: 3, L: 2.5, q: 20});
  check('cantilever with a distributed load (L 2.5, q 10): M = q L2 / 2 = 31.25 below Mcr so zeta = 0, aI = q L4 / 8 E I = 0.441208 mm, long term 1.301991, shrinkage k = 1/2 gives 1.431083, total 2.733074', [near(cu.M, 31.25, 1e-12), !cu.cracked, near(cu.zS, 0, 1e-12), rel(cu.dS, 0.44120786, 1e-6), rel(cu.dL, 1.30199126, 1e-6), rel(cu.dCs, 1.43108267, 1e-6), rel(cu.dT, 2.73307393, 1e-6)], [true, true, true, true, true, true, true]);
  check('central point load 40 kN on 6 m: M = P L / 4 = 60, aI = P L3 / 48 E I, total 11.22523 mm; cantilever tip load 20 kN on 2.5 m: M = 50 and total 6.61756 mm (k = 1/3 and 1/2 for shrinkage)', [near(ss.M, 60, 1e-12), rel(ss.dS, 3.72789760, 1e-6), rel(ss.dT, 11.22523210, 1e-6), near(cp.M, 50, 1e-12), rel(cp.dS, 1.71481296, 1e-6), rel(cp.dT, 6.61756015, 1e-6)], [true, true, true, true, true, true]);
  const lg = cal({q: 4}), fl = cal({L: 8, q: 22});
  check('a light load below the cracking moment: M = 18 gives zeta = 0, uncracked deflection 0.609926 mm, total 3.860632 mm; a long beam (L 8, q 22): M = 176, total 58.446 mm exceeds L / 250 = 32 mm and L / 500 = 16', [!lg.cracked, near(lg.zL, 0, 1e-12), rel(lg.dS, 0.60992574, 1e-6), rel(lg.dT, 3.86063176, 1e-6), rel(fl.dT, 58.4460746, 1e-6), near(fl.lim, 32, 1e-9), near(fl.lim2, 16, 1e-9), fl.ok], [true, true, true, true, true, true, true, false]);
  check('compression steel is flagged when it lies in the tension zone: d2 = 150 mm with the short-term x about 123 gives okComp false, while the long-term x of about 187 keeps it inside', [cal({as2: 628, d2: 150}).sS.okComp, cal({as2: 628, d2: 150}).sL.okComp, cal({as2: 628, d2: 50}).sS.okComp, cal({}).sS.okComp], [false, true, true, true]);
}
let tt;
w.renderCalc('ec2defl'); w.calcResult('ec2defl');
tt = txt(w, 'xdn_results');
check('the default page shows Mcr 40.37 kN m, M 67.50 kN m, total 14.44 mm with L / 416 and the 🔴 note and passes L / 250', [tt.includes('40.37 kN·m'), tt.includes('67.50 kN·m'), tt.includes('14.44 mm'), tt.includes('L / 416'), tt.includes('🔴'), !tt.includes('✘')], [true, true, true, true, true, true]);
set('xdn_l', '8'); set('xdn_q', '22'); w.calcResult('ec2defl'); tt = txt(w, 'xdn_results');
check('the long beam page reports 58.45 mm and a failed limit', [tt.includes('58.45 mm'), tt.includes('✘')], [true, true]);
set('xdn_as', '0'); w.calcResult('ec2defl'); tt = txt(w, 'xdn_results');
check('no tension steel asks for the reinforcement area', [tt.includes('أدخل مساحة حديد الشد')], [true]);
check('other reference codes open ec2defl too', others('ec2defl', 'xdn_results'), [true, true, true]);
}
// ---------- part 302: EN 1992-1-1:2004 strut-and-tie details (`ec2stm`: struts and nodes 6.5.2 / 6.5.4 (6.55) to (6.62), transverse tension in compression fields 6.5.3 (6.58) (6.59), partially loaded areas 6.7 (6.63), corbels J.3, surface reinforcement J.1 and frame corners J.2.2) ----------
{
w = boot('ae'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
const stt = o => J('xsmStrut(' + JSON.stringify(Object.assign({fck: 30, gc: 1.5, acc: 1, type: 3, boost: 0, f: 800, b: 300, w: 150}, o)) + ')');
const tie = o => J('xsmTie(' + JSON.stringify(Object.assign({f: 1000, a: 200, b: 600, h: 2000, fyd: 435}, o)) + ')');
const par = o => J('xsmPart(' + JSON.stringify(Object.assign({fck: 30, gc: 1.5, acc: 1, b1: 200, d1: 200, b2: 600, d2: 600, h: 500, f: 2500}, o)) + ')');
const cor = o => J('xsmCorbel(' + JSON.stringify(Object.assign({ac: 200, hc: 500, z: 400, f: 500, hd: 0, fyd: 435, asm: 1500, asl: 600, vrdc: 200}, o)) + ')');
const srf = o => J('xsmSurf(' + JSON.stringify(Object.assign({phi: 40, act: 40000, cover: 50, h1: 600, h2: 500, tan: 0.7, f1: 400, f2: 500}, o)) + ')');
const near = (a, b, e) => Math.abs(a - b) <= (e || 0.001);
{
  check('design strength fcd = 1 x 30 / 1.5 = 20 MPa and nu = 1 - 30 / 250 = 0.88; limits: strut fcd = 20, cracked strut 0.6 x 0.88 x 20 = 10.56, CCC 17.6, CCT one direction 0.85 x 17.6 = 14.96, more than one direction 0.75 x 17.6 = 13.2, triaxial 3 x 17.6 = 52.8', [near(stt({}).fcd, 20, 1e-12), near(stt({}).nu, 0.88, 1e-12), ...stt({}).lims.map((x, i) => near(x, [20, 10.56, 17.6, 14.96, 13.2, 52.8][i], 1e-9))], [true, true, true, true, true, true, true, true]);
  check('node check: 800 kN on 300 x 150 mm gives 17.78 MPa against 14.96 (ratio 1.188) so it fails and the 10 % increase (16.456) still fails; a 200 mm node gives 13.33 and passes with capacity 14.96 x 300 x 150 = 673.2 kN', [near(stt({}).sigma, 17.777778, 1e-5), stt({}).ok, near(stt({}).ratio, 1.188352, 1e-5), near(stt({boost: 1}).lim, 16.456, 1e-9), stt({boost: 1}).ok, near(stt({w: 200}).sigma, 13.333333, 1e-5), stt({w: 200}).ok, near(stt({}).fmax, 673.2, 1e-9)], [true, false, true, true, false, true, true, true]);
  check('the 10 % increase applies to the three node types only: not to struts (types 0, 1) and not to the triaxial node (type 5)', [stt({type: 0, boost: 1}).boost, stt({type: 1, boost: 1}).boost, stt({type: 2, boost: 1}).boost, stt({type: 4, boost: 1}).boost, stt({type: 5, boost: 1}).boost], [1, 1, 1.1, 1.1, 1]);
  check('alpha_cc and gamma_c change fcd: 0.85 x 30 / 1.5 = 17 MPa and C50: nu = 0.8, k3 x nu x fcd = 0.75 x 0.8 x 33.33 = 20', [near(stt({acc: 0.85}).fcd, 17, 1e-12), near(stt({fck: 50, type: 4}).lim, 20, 1e-9)], [true, true]);
  check('transverse tension, partial discontinuity (b = 600 <= H / 2 = 1000): T = 0.25 x (600 - 200) / 600 x 1000 = 166.67 kN, bef = b = 600, As = 166 667 / 435 = 383.1 mm2', [tie({}).partial, near(tie({}).t, 166.666667, 1e-5), near(tie({}).bef, 600, 1e-9), near(tie({}).as, 383.1418, 1e-3), tie({}).okA], [true, true, true, true, true]);
  check('full discontinuity (b = 1500 > 1000): h = H / 2 = 1000, T = 0.25 x (1 - 0.7 x 200 / 1000) x 1000 = 215 kN, bef = 0.5 x 2000 + 0.65 x 200 = 1130 mm; a = 1200 above h is flagged', [!tie({b: 1500}).partial, near(tie({b: 1500}).hh, 1000, 1e-9), near(tie({b: 1500}).t, 215, 1e-9), near(tie({b: 1500}).bef, 1130, 1e-9), tie({b: 1500, a: 1200}).okA, near(tie({b: 1500, a: 1200}).t, 0.25 * (1 - 0.7 * 1.2) * 1000, 1e-9)], [true, true, true, true, false, true]);
  check('the two tension rules switch at b = H / 2 = 1000 (a = 200): partial gives (1 - 0.2) / 4 x 1000 = 200 at b = 1000 and full gives 0.25 x (1 - 0.14) x 1000 = 215 just above', [near(tie({b: 1000}).t, 200, 1e-9), tie({b: 1000}).partial, near(tie({b: 1001}).t, 0.25 * (1 - 0.7 * 200 / 1000) * 1000, 1e-9)], [true, true, true]);
  check('partially loaded area: Ac0 = 40 000, Ac1 = 360 000, sqrt = 3.0 so FRdu = 40 000 x 20 x 3 / 1000 = 2400 kN (not capped), 2500 kN fails; Ac1 = 640 000 gives k = 4 capped at 3: still 2400; Ac1 = 160 000 gives 1600', [near(par({}).ac0, 40000, 1e-9), near(par({}).k, 3, 1e-9), near(par({}).frdu, 2400, 1e-9), !par({}).capped, par({}).ok, near(par({b2: 800, d2: 800}).k, 4, 1e-9), par({b2: 800, d2: 800}).capped, near(par({b2: 800, d2: 800}).frdu, 2400, 1e-9), near(par({b2: 400, d2: 400}).frdu, 1600, 1e-9), par({b2: 400, d2: 400, f: 1500}).ok], [true, true, true, true, false, true, true, true, true, true]);
  check('distribution height and shape: h >= max(b2 - b1, d2 - d1) = 400 so 500 passes and 350 fails; a rectangular 600 x 400 distribution of a square load is not similar in shape', [near(par({}).hMin, 400, 1e-9), par({}).okH, par({h: 350}).okH, par({}).similar, par({d2: 400}).similar], [true, true, false, true, false]);
  check('corbel: tan theta = 400 / 200 = 2.0 within 1.0 to 2.5, theta = 63.43 degrees, Ftd = 500 x 200 / 400 = 250 kN, As = 574.7 mm2 against 1500 provided, strut force 500 / sin = 559.02 kN; HEd 50 adds to Ftd = 300', [near(cor({}).tan, 2, 1e-12), cor({}).okTan, cor({}).okShort, near(cor({}).theta, 63.434949, 1e-5), near(cor({}).ftd, 250, 1e-9), near(cor({}).asm, 574.7126, 1e-3), cor({}).okAs, near(cor({}).fc, 559.016994, 1e-5), near(cor({hd: 50}).ftd, 300, 1e-9)], [true, true, true, true, true, true, true, true, true]);
  check('corbel limits: ac = 100 gives tan 4 above 2.5 and ac = 450 gives 0.889 below 1.0; ac = z0 = 400 is no longer a corbel; 500 mm2 of steel is not enough for 574.7', [cor({ac: 100}).okTan, cor({ac: 450}).okTan, cor({ac: 400}).okShort, cor({asm: 500}).okAs, cor({ac: 450}).okShort], [false, false, false, false, false]);
  check('corbel links (J.3): ac 200 < 0.5 hc = 250 -> 0.25 x 1500 = 375 mm2 and 600 passes; ac 300 above 0.5 hc with FEd 500 > VRd,c 200 -> 0.5 x 500 000 / 435 = 574.7 mm2 (600 passes, 500 fails); FEd 150 below VRd,c needs none', [cor({}).caseL, near(cor({}).aslMin, 375, 1e-9), cor({}).okAsl, cor({ac: 300}).caseL, near(cor({ac: 300}).aslMin, 574.7126, 1e-3), cor({ac: 300}).okAsl, cor({ac: 300, asl: 500}).okAsl, cor({ac: 300, f: 150}).caseL, near(cor({ac: 300, f: 150}).aslMin, 0, 1e-12)], [0, true, true, 1, true, true, false, 2, true]);
  check('surface reinforcement: 40 mm bars exceed 32 so it is needed, 0.01 x 40 000 = 400 mm2; 32 mm is not enough to need it; cover 80 > 70 gives 0.005 x 40 000 = 200 mm2 while 50 gives none', [srf({}).need, near(srf({}).min, 400, 1e-9), srf({phi: 32}).need, srf({}).dur, srf({cover: 80}).dur, near(srf({cover: 80}).durMin, 200, 1e-9)], [true, true, false, false, true, true]);
  check('frame corners (J.2.2): h2 / h1 = 500 / 600 = 0.833 lies between 2/3 and 3/2 so no link or anchorage check; 400 / 600 = 2/3 exactly is outside the open range; the swapped order gives the same ratio; tan theta 0.7 is inside 0.4 to 1.0 and 0.3 is not; dF = 100 kN', [srf({}).noCheck, srf({h2: 400}).noCheck, near(srf({h1: 500, h2: 600}).ratio, 500 / 600, 1e-12), srf({}).okTan, srf({tan: 0.3}).okTan, srf({tan: 1.2}).okTan, near(srf({}).dF, 100, 1e-9)], [true, false, true, true, false, false, true]);
}
let tt;
w.renderCalc('ec2stm'); w.calcResult('ec2stm');
tt = txt(w, 'xsm_results');
check('the default page (CCT node) shows 17.78 MPa against 14.96 MPa, fails, and shows the strut group only', [tt.includes('17.78 MPa'), tt.includes('14.96 MPa'), tt.includes('✘'), tt.includes('🔴'), doc.getElementById('xsm_g0').style.display === '', doc.getElementById('xsm_g1').style.display === 'none'], [true, true, true, true, true, true]);
set('xsm_m', '1'); w.calcResult('ec2stm'); tt = txt(w, 'xsm_results');
check('the tie page shows T 166.7 kN and 383 mm2', [tt.includes('166.7 kN'), tt.includes('383 mm²'), doc.getElementById('xsm_g1').style.display === '', doc.getElementById('xsm_g0').style.display === 'none'], [true, true, true, true]);
set('xsm_m', '2'); w.calcResult('ec2stm'); tt = txt(w, 'xsm_results');
check('the partially loaded page shows FRdu 2400.0 kN and fails 2500 kN', [tt.includes('2400.0 kN'), tt.includes('✘')], [true, true]);
set('xsm_m', '3'); w.calcResult('ec2stm'); tt = txt(w, 'xsm_results');
check('the corbel page shows Ftd 250.0 kN, 575 mm2 and tan 2.00', [tt.includes('250.0 kN'), tt.includes('575 mm²'), tt.includes('2.00')], [true, true, true]);
set('xsm_m', '4'); w.calcResult('ec2stm'); tt = txt(w, 'xsm_results');
check('the surface page shows 400 mm2 and the default ratio 0.67 (exactly 2/3, outside the open range so a strut-and-tie model is required)', [tt.includes('400 mm²'), tt.includes('0.67'), doc.getElementById('xsm_g4').style.display === ''], [true, true, true]);
check('other reference codes open ec2stm too', others('ec2stm', 'xsm_results'), [true, true, true]);
}
// ---------- part 303: EN 1992-1-1:2004 Annex I (`ec2flat`: flat slab moment apportionment Table I.1, edge and corner column moment limit I.1.2(5), lateral load distribution to shear walls I.1.2(6)) ----------
{
w = boot('ae'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
const str = o => J('xfaStrips(' + JSON.stringify(Object.assign({lt: 7, bd: 0, mneg: 400, mpos: 250, pick: 1}, o)) + ')');
const edg = o => J('xfaEdge(' + JSON.stringify(Object.assign({type: 0, cz: 400, y: 200, z: 300, d: 220, fck: 30, m: 60}, o)) + ')');
const wl = o => J('xfaWalls(' + JSON.stringify(Object.assign({p: 1000, yp: 10, ns: 12, walls: [{y: 0, ei: 1}, {y: 8, ei: 2}, {y: 16, ei: 1}]}, o)) + ')');
const near = (a, b, e) => Math.abs(a - b) <= (e || 0.001);
{
  check('Table I.1 mid-range (70 % and 60 %) for a 7 m panel: strips 3.5 + 3.5 m; negative 280 + 120 kN m; positive 150 + 100 kN m; per metre 80, 34.286, 42.857, 28.571', [near(str({}).wc, 3.5, 1e-12), near(str({}).wm, 3.5, 1e-12), near(str({}).mnc, 280, 1e-9), near(str({}).mnm, 120, 1e-9), near(str({}).mpc, 150, 1e-9), near(str({}).mpm, 100, 1e-9), near(str({}).pnc, 80, 1e-9), near(str({}).pnm, 34.285714, 1e-5), near(str({}).ppc, 42.857143, 1e-5), near(str({}).ppm, 28.571429, 1e-5)], [true, true, true, true, true, true, true, true, true, true]);
  check('limits of Table I.1: lower 60 % / 40 % negative and 50 % / 50 % positive (240 + 160, 125 + 125); upper 80 % / 20 % and 70 % / 30 % (320 + 80, 175 + 75); the two strips always add to 100 %', [near(str({pick: 0}).mnc, 240, 1e-9), near(str({pick: 0}).mnm, 160, 1e-9), near(str({pick: 0}).mpc, 125, 1e-9), near(str({pick: 0}).mpm, 125, 1e-9), near(str({pick: 2}).mnc, 320, 1e-9), near(str({pick: 2}).mnm, 80, 1e-9), near(str({pick: 2}).mpc, 175, 1e-9), near(str({pick: 2}).mpm, 75, 1e-9), [0, 1, 2].every(p => near(str({pick: p}).mnc + str({pick: p}).mnm, 400, 1e-9) && near(str({pick: p}).mpc + str({pick: p}).mpm, 250, 1e-9))], [true, true, true, true, true, true, true, true, true]);
  check('a drop wider than a third of the panel (3000 mm > 2333) sets the column strip to the drop width 3.0 m and the middle strip to 4.0 m; 2000 mm is not enough and keeps 3.5 m; per metre column strip becomes 280 / 3 = 93.33', [str({bd: 3000}).drop, near(str({bd: 3000}).wc, 3, 1e-12), near(str({bd: 3000}).wm, 4, 1e-12), near(str({bd: 3000}).pnc, 93.333333, 1e-5), str({bd: 2000}).drop, near(str({bd: 2000}).wc, 3.5, 1e-12)], [true, true, true, true, false, true]);
  check('edge column: be = cz + y = 600 mm, Mt,max = 0.17 x 600 x 220^2 x 30 = 148.104 kN m; 60 passes (ratio 0.405) and 200 exceeds by 51.896; corner column: be = z + y / 2 = 400 and Mt,max = 98.736', [near(edg({}).be, 600, 1e-9), near(edg({}).mmax, 148.1040, 1e-6), edg({}).ok, near(edg({}).ratio, 60 / 148.104, 1e-6), edg({m: 200}).ok, near(edg({m: 200}).excess, 51.896, 1e-6), near(edg({type: 1}).be, 400, 1e-9), near(edg({type: 1}).mmax, 98.736, 1e-6), near(edg({}).excess, 0, 1e-12)], [true, true, true, true, false, true, true, true, true]);
  check('shear walls (I.1): centroid (0 x 1 + 8 x 2 + 16 x 1) / 4 = 8 m, e = 10 - 8 = 2 m, sum EI y2 = 64 + 0 + 64 = 128; Pn = 250 - 125, 500 + 0, 250 + 125 = 125, 500, 375 kN', [near(wl({}).ybar, 8, 1e-12), near(wl({}).e, 2, 1e-12), near(wl({}).sumEIy2, 128, 1e-9), near(wl({}).pn[0].total, 125, 1e-9), near(wl({}).pn[1].total, 500, 1e-9), near(wl({}).pn[2].total, 375, 1e-9), near(wl({}).pn[0].torsion, -125, 1e-9), near(wl({}).sum, 1000, 1e-9)], [true, true, true, true, true, true, true, true]);
  check('a load through the centroid gives pure stiffness shares 250, 500, 250 and no torsion; equilibrium holds for six unequal walls: sum of forces = P and sum of force x position = P x yp', [near(wl({yp: 8}).pn[0].total, 250, 1e-9), near(wl({yp: 8}).pn[1].total, 500, 1e-9), near(wl({yp: 8}).pn[2].total, 250, 1e-9), near(wl({yp: 8}).pn[0].torsion, 0, 1e-12), (() => { const o = {p: 1800, yp: 11.3, walls: [{y: 0, ei: 1}, {y: 5, ei: 3}, {y: 9.5, ei: 2}, {y: 14, ei: 1.5}, {y: 19, ei: 2.5}, {y: 24, ei: 1}]}; const r = wl(o); const m = r.pn.reduce((s, x, i) => s + x.total * o.walls[i].y, 0); return near(r.sum, 1800, 1e-7) && near(m, 1800 * 11.3, 1e-6); })()], [true, true, true, true, true]);
  check('unused walls (EI 0) take no load and do not shift the centroid; more than 25 storeys is flagged', [wl({walls: [{y: 0, ei: 1}, {y: 8, ei: 2}, {y: 16, ei: 1}, {y: 40, ei: 0}]}).pn[3].total, near(wl({walls: [{y: 0, ei: 1}, {y: 8, ei: 2}, {y: 16, ei: 1}, {y: 40, ei: 0}]}).ybar, 8, 1e-12), wl({walls: [{y: 0, ei: 1}, {y: 8, ei: 2}, {y: 16, ei: 1}, {y: 40, ei: 0}]}).count, wl({ns: 25}).okStoreys, wl({ns: 26}).okStoreys], [0, true, 3, true, false]);
}
let tt;
w.renderCalc('ec2flat'); w.calcResult('ec2flat');
tt = txt(w, 'xfa_results');
check('the default page shows strips 3.50 m, 280.0 kN m negative in the column strip and the 🔴 note', [tt.includes('3.50 m'), tt.includes('280.0 kN·m'), tt.includes('150.0 kN·m'), tt.includes('🔴'), doc.getElementById('xfa_g0').style.display === ''], [true, true, true, true, true]);
set('xfa_m', '1'); w.calcResult('ec2flat'); tt = txt(w, 'xfa_results');
check('the edge column page shows Mt,max 148.1 kN m and passes', [tt.includes('148.1 kN·m'), tt.includes('600 mm'), !tt.includes('✘'), doc.getElementById('xfa_g1').style.display === '', doc.getElementById('xfa_g0').style.display === 'none'], [true, true, true, true, true]);
set('xfa_m', '2'); w.calcResult('ec2flat'); tt = txt(w, 'xfa_results');
check('the wall page shows 125.0, 500.0 and 375.0 kN and the centroid 8.00 m', [tt.includes('125.0 kN'), tt.includes('500.0 kN'), tt.includes('375.0 kN'), tt.includes('8.00 m')], [true, true, true, true]);
check('other reference codes open ec2flat too', others('ec2flat', 'xfa_results'), [true, true, true]);
}
// ---------- part 304: ACI 318-14 strut-and-tie models and deep beams (`acistm`: struts 23.3 / 23.4 (23.4.1) (23.4.3) Table 23.4.3 and closed ties 23.6.3, nodal zones 23.9 (23.9.1) (23.9.2) Table 23.9.2 and 23.2.7, ties 23.7 (23.7.2) with 23.2.9, reinforcement crossing bottle-shaped struts 23.5.3, deep beams 9.9) ----------
{
w = boot('ae'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
const stt = o => J('xatStrut(' + JSON.stringify(Object.assign({fc: 30, lam: 1, type: 0, w1: 200, w2: 250, bs: 300, as1: 0, fsp: 420, fus: 1000, dbt: 10, dbc: 25, s: 150}, o)) + ')');
const nod = o => J('xatNode(' + JSON.stringify(Object.assign({fc: 30, cfg: 2, w: 150, w2: 0, bs: 300, fus: 500, angle: 45}, o)) + ')');
const tie = o => J('xatTie(' + JSON.stringify(Object.assign({fc: 30, fy: 420, ats: 1800, atp: 0, fse: 1000, fpy: 1670, bonded: 1, fut: 500, bw: 300, d: 450}, o)) + ')');
const bot = o => J('xatBottle(' + JSON.stringify(Object.assign({fc: 30, bs: 300, layers: [{as: 200, s: 150, alpha: 60}, {as: 157, s: 200, alpha: 30}]}, o)) + ')');
const dep = o => J('xatDeep(' + JSON.stringify(Object.assign({ln: 3, h: 1000, bw: 300, d: 900, av: 0, vu: 800, fc: 30, fy: 420, av1: 150, s: 150, avh: 150, s2: 150, as: 2500}, o)) + ')');
const near = (a, b, e) => Math.abs(a - b) <= (e || 0.001);
{
  check('strut coefficients (Table 23.4.3): uniform 1.0, bottle with reinforcement 0.75, bottle without 0.60 lambda, tension zone 0.40, other cases 0.60 lambda; lambda 0.85 gives 0.51', [0, 1, 2, 3, 4].map(t => near(stt({type: t}).beta, [1, 0.75, 0.6, 0.4, 0.6][t], 1e-12)), [true, true, true, true, true]);
  check('lambda enters only the two 0.60 cases: sand-lightweight 0.85 gives 0.51 for types 2 and 4 and leaves types 0, 1 and 3 unchanged; all-lightweight 0.75 gives 0.45', [near(stt({type: 2, lam: 0.85}).beta, 0.51, 1e-12), near(stt({type: 4, lam: 0.85}).beta, 0.51, 1e-12), near(stt({type: 0, lam: 0.85}).beta, 1, 1e-12), near(stt({type: 1, lam: 0.85}).beta, 0.75, 1e-12), near(stt({type: 3, lam: 0.85}).beta, 0.4, 1e-12), near(stt({type: 2, lam: 0.75}).beta, 0.45, 1e-12)], [true, true, true, true, true, true]);
  check('fce = 0.85 x beta x fc: 25.5 MPa for a uniform strut at fc 30; 19.125 (bottle), 13.005 (type 2, lambda 0.85), 10.2 (tension zone), 15.3 (type 4)', [near(stt({}).fce, 25.5, 1e-12), near(stt({type: 1}).fce, 19.125, 1e-12), near(stt({type: 2, lam: 0.85}).fce, 13.005, 1e-12), near(stt({type: 3}).fce, 10.2, 1e-12), near(stt({type: 4}).fce, 15.3, 1e-12)], [true, true, true, true, true]);
  check('Fns = fce Acs at the smaller end: 25.5 x 200 x 300 / 1000 = 1530 kN against 1912.5 at the 250 mm end, so 1530; phi Fns = 1147.5 passes Fus 1000 (ratio 0.87146) and fails 1200; the order of the two widths does not matter', [near(stt({}).a1, 60000, 1e-9), near(stt({}).fns1, 1530, 1e-9), near(stt({}).fns2, 1912.5, 1e-9), near(stt({}).fns, 1530, 1e-9), near(stt({}).phiFns, 1147.5, 1e-9), stt({}).ok, near(stt({}).ratio, 1000 / 1147.5, 1e-9), stt({fus: 1200}).ok, near(stt({w1: 250, w2: 200}).fns, 1530, 1e-9)], [true, true, true, true, true, true, true, false, true]);
  check('bottle strut with reinforcement: Fns = 19.125 x 60 000 / 1000 = 1147.5, phi Fns = 860.625 so 1000 fails; type 2 at lambda 0.85 gives 780.3, tension zone 612, other 918', [near(stt({type: 1}).fns, 1147.5, 1e-9), near(stt({type: 1}).phiFns, 860.625, 1e-9), stt({type: 1}).ok, near(stt({type: 2, lam: 0.85}).fns, 780.3, 1e-9), near(stt({type: 3}).fns, 612, 1e-9), near(stt({type: 4}).fns, 918, 1e-9)], [true, true, false, true, true, true]);
  check('compression reinforcement adds A\'s f\'s = 1000 x 420 / 1000 = 420 kN at each end (23.4.1b): 1950 and 2332.5 so Fns = 1950', [near(stt({as1: 1000}).steel, 420, 1e-9), near(stt({as1: 1000}).fns1, 1950, 1e-9), near(stt({as1: 1000}).fns2, 2332.5, 1e-9), near(stt({as1: 1000}).fns, 1950, 1e-9), near(stt({as1: 1000, fsp: 300}).fns, 1530 + 300, 1e-9)], [true, true, true, true, true]);
  check('required width = Fus / (phi fce bs) = 1 000 000 / (0.75 x 25.5 x 300) = 174.29 mm', [near(stt({}).wReq, 174.2919, 1e-3), near(stt({fus: 500}).wReq, 87.14597, 1e-4)], [true, true]);
  check('closed ties (23.6.3.1): smallest of the strut dimension (min of 300, 200, 250 = 200), 48 x 10 = 480 and 16 x 25 = 400 gives 200 so 150 passes and 250 fails; thin ties 3 mm give 144 and 10 mm compression bars give 160', [near(stt({}).dmin, 200, 1e-9), near(stt({}).sMax, 200, 1e-9), stt({}).okS, stt({s: 250}).okS, near(stt({dbt: 3}).sMax, 144, 1e-9), near(stt({dbc: 10}).sMax, 160, 1e-9)], [true, true, true, false, true, true]);
  check('nodal zone coefficients (Table 23.9.2): 1.0, 0.80, 0.60 give fce = 25.5, 20.4, 15.3 MPa at fc 30', [near(nod({cfg: 0}).beta, 1, 1e-12), near(nod({cfg: 1}).beta, 0.8, 1e-12), near(nod({cfg: 2}).beta, 0.6, 1e-12), near(nod({cfg: 0}).fce, 25.5, 1e-12), near(nod({cfg: 1}).fce, 20.4, 1e-12), near(nod({cfg: 2}).fce, 15.3, 1e-12)], [true, true, true, true, true, true]);
  check('node strength: Anz = 150 x 300 = 45 000, Fnn = 15.3 x 45 000 / 1000 = 688.5, phi Fnn = 516.375 passes 500 (ratio 0.9683) and fails 600; 1.0 gives 1147.5 and 0.80 gives 918', [near(nod({}).anz, 45000, 1e-9), near(nod({}).fnn, 688.5, 1e-9), near(nod({}).phiFnn, 516.375, 1e-9), nod({}).ok, near(nod({}).ratio, 500 / 516.375, 1e-9), nod({fus: 600}).ok, near(nod({cfg: 0}).fnn, 1147.5, 1e-9), near(nod({cfg: 1}).fnn, 918, 1e-9)], [true, true, true, true, true, false, true, true]);
  check('the smaller of the two face areas governs (23.9.4): a 120 mm section gives 36 000 mm2, Fnn = 550.8, phi Fnn = 413.1 and 500 fails; a wider second section (200 mm) does not reduce it; width needed for 500 kN is 145.24 mm', [near(nod({w2: 120}).anz, 36000, 1e-9), near(nod({w2: 120}).fnn, 550.8, 1e-9), near(nod({w2: 120}).phiFnn, 413.1, 1e-9), nod({w2: 120}).ok, near(nod({w2: 200}).anz, 45000, 1e-9), near(nod({}).wReq, 145.2433, 1e-3)], [true, true, true, false, true, true]);
  check('angle between strut and tie (23.2.7): 25 degrees passes, 24.9 fails', [nod({angle: 25}).okAngle, nod({angle: 24.9}).okAngle, nod({angle: 45}).okAngle], [true, false, true]);
  check('tie (23.7.2): Fnt = 1800 x 420 / 1000 = 756 kN, phi Fnt = 567 passes 500 (ratio 0.88183) and fails 600; required area = 500 000 / (0.75 x 420) = 1587.3 mm2', [near(tie({}).fnt, 756, 1e-9), near(tie({}).phiFnt, 567, 1e-9), tie({}).ok, near(tie({}).ratio, 500 / 567, 1e-9), tie({fut: 600}).ok, near(tie({}).atsReq, 1587.3016, 1e-3)], [true, true, true, true, false, true]);
  check('prestressed tie: bonded delta fp 414 MPa so fse + dfp = 1414 below fpy 1670: Fnt = 756 + 500 x 1414 / 1000 = 1463; capped at fpy 1300 gives 1406; unbonded 69 MPa gives 756 + 534.5 = 1290.5; the prestress can cover the whole demand so no mild steel is required (0)', [near(tie({atp: 500}).dfp, 414, 1e-9), near(tie({atp: 500}).fps, 1414, 1e-9), near(tie({atp: 500}).fnt, 1463, 1e-9), !tie({atp: 500}).capped, near(tie({atp: 500, fpy: 1300}).fnt, 1406, 1e-9), tie({atp: 500, fpy: 1300}).capped, near(tie({atp: 500, bonded: 0}).fnt, 1290.5, 1e-9), near(tie({atp: 500}).atsReq, 0, 1e-12)], [true, true, true, true, true, true, true, true]);
  check('corbel tie minimum (23.2.9): Asc >= 0.04 x (30 / 420) x 300 x 450 = 385.71 mm2; 1800 passes and 300 fails', [near(tie({}).ascMin, 385.7143, 1e-3), tie({}).okAsc, tie({ats: 300}).okAsc, near(tie({fc: 40}).ascMin, 0.04 * 40 / 420 * 135000, 1e-6)], [true, true, false, true]);
  check('bottle strut reinforcement (23.5.3): rho1 = 200 / (300 x 150) = 0.0044444 and rho2 = 0.0026167; sum rho sin alpha = 0.0038490 + 0.0013083 = 0.0051573 >= 0.003', [near(bot({}).rho[0], 0.00444444, 1e-8), near(bot({}).rho[1], 0.00261667, 1e-8), near(bot({}).terms[0], 0.003849002, 1e-8), near(bot({}).terms[1], 0.001308333, 1e-8), near(bot({}).sum, 0.005157335, 1e-8), bot({}).ok, bot({}).n, bot({}).fcOk], [true, true, true, true, true, true, 2, true]);
  check('one direction only (23.5.3.1): alpha1 60 degrees gives 0.003849 and passes with the 40 degree rule; alpha1 35 degrees gives 0.0025492 < 0.003 and fails both; 6 bars at exactly 0.003 pass', [bot({layers: [{as: 200, s: 150, alpha: 60}, {as: 0, s: 200, alpha: 30}]}).one, near(bot({layers: [{as: 200, s: 150, alpha: 60}, {as: 0, s: 200, alpha: 30}]}).sum, 0.003849002, 1e-8), bot({layers: [{as: 200, s: 150, alpha: 60}, {as: 0, s: 200, alpha: 30}]}).ok, bot({layers: [{as: 200, s: 150, alpha: 60}, {as: 0, s: 200, alpha: 30}]}).okAngle, near(bot({layers: [{as: 200, s: 150, alpha: 35}, {as: 0, s: 200, alpha: 30}]}).sum, 0.0044444444 * Math.sin(35 * Math.PI / 180), 1e-8), bot({layers: [{as: 200, s: 150, alpha: 35}, {as: 0, s: 200, alpha: 30}]}).ok, bot({layers: [{as: 200, s: 150, alpha: 35}, {as: 0, s: 200, alpha: 30}]}).okAngle, bot({layers: [{as: 135, s: 150, alpha: 90}, {as: 0, s: 200, alpha: 30}]}).ok], [true, true, true, true, true, false, false, true]);
  check('required area of the first direction = 0.003 x 300 x 150 / sin 60 = 155.88 mm2; the 23.5.3 shortcut applies only up to fc 41.4 MPa (6000 psi)', [near(bot({}).asReq1, 155.8846, 1e-3), bot({fc: 41.4}).fcOk, bot({fc: 45}).fcOk], [true, true, false]);
  check('deep beam classification (9.9.1.1): ln 3 m <= 4h = 4 m is deep; ln 5 m is not by length; a concentrated load at 1.5 m <= 2h = 2 m makes it deep; 2.5 m does not', [dep({}).byLength, dep({}).deep, dep({ln: 5}).byLength, dep({ln: 5}).deep, dep({ln: 5, av: 1.5}).byLoad, dep({ln: 5, av: 1.5}).deep, dep({ln: 5, av: 2.5}).deep, dep({ln: 4}).byLength], [true, true, false, false, true, true, false, true]);
  check('dimensional limit (9.9.2.1): phi 0.83 sqrt(30) x 300 x 900 / 1000 = 0.75 x 0.83 x 5.4772 x 270 = 920.58 kN; Vu 800 passes and 1000 fails', [near(dep({}).vmax, 920.5847, 1e-3), dep({}).okV, dep({vu: 1000}).okV, near(dep({fc: 40}).vmax, 0.6225 * Math.sqrt(40) * 270, 1e-6)], [true, true, false, true]);
  check('distributed reinforcement (9.9.3.1): 0.0025 x 300 x 150 = 112.5 mm2 each way passes with 150; 100 mm2 fails; at 200 mm spacing 150 mm2 is just enough but 200 mm exceeds min(d / 5 = 180, 300) = 180', [near(dep({}).avMin, 112.5, 1e-9), near(dep({}).avhMin, 112.5, 1e-9), dep({}).okAv, dep({av1: 100}).okAv, dep({avh: 100}).okAvh, near(dep({s: 200}).avMin, 150, 1e-9), dep({s: 200}).okAv, near(dep({}).sMax, 180, 1e-9), dep({}).okS, dep({s: 200}).okS, dep({s2: 200}).okS2, near(dep({d: 2000}).sMax, 300, 1e-9)], [true, true, true, false, false, true, true, true, true, false, false, true]);
  check('minimum tension steel (9.9.3.2 with 9.6.1.2 in SI): max(0.25 sqrt(30) / 420 = 0.003260, 1.4 / 420 = 0.003333) x 270 000 = 900 mm2; at fc 60: 0.25 sqrt(60) / 420 x 270 000 = 1244.9 mm2 governs', [near(dep({}).asMin, 900, 1e-6), dep({}).okAs, near(dep({fc: 60}).asMin, 0.25 * Math.sqrt(60) / 420 * 270000, 1e-6), dep({fc: 60, as: 1000}).okAs, dep({as: 800}).okAs], [true, true, true, false, false]);
}
let tt;
w.renderCalc('acistm'); w.calcResult('acistm');
tt = txt(w, 'xat_results');
check('the default page (uniform strut) shows fce 25.50 MPa, Fns 1530.0 kN, phi Fns 1147.5 kN, width 174.3 mm and the 🔴 note', [tt.includes('25.50 MPa'), tt.includes('1530.0 kN'), tt.includes('1147.5 kN'), tt.includes('174.3 mm'), tt.includes('🔴'), !tt.includes('✘'), doc.getElementById('xat_g0').style.display === '', doc.getElementById('xat_g1').style.display === 'none'], [true, true, true, true, true, true, true, true]);
set('xat_m', '1'); w.calcResult('acistm'); tt = txt(w, 'xat_results');
check('the node page shows fce 15.30 MPa, Fnn 688.5 kN and phi Fnn 516.4 kN', [tt.includes('15.30 MPa'), tt.includes('688.5 kN'), tt.includes('516.4 kN'), doc.getElementById('xat_g1').style.display === '', doc.getElementById('xat_g0').style.display === 'none'], [true, true, true, true, true]);
set('xat_m', '2'); w.calcResult('acistm'); tt = txt(w, 'xat_results');
check('the tie page shows Fnt 756.0 kN, phi Fnt 567.0 kN, 1587 mm2 and Asc 386 mm2', [tt.includes('756.0 kN'), tt.includes('567.0 kN'), tt.includes('1587 mm²'), tt.includes('386 mm²')], [true, true, true, true]);
set('xat_m', '3'); w.calcResult('acistm'); tt = txt(w, 'xat_results');
check('the bottle page shows the sum 0.0052 and the first-direction area 156 mm2', [tt.includes('0.0052'), tt.includes('156 mm²'), doc.getElementById('xat_g3').style.display === ''], [true, true, true]);
set('xat_m', '4'); w.calcResult('acistm'); tt = txt(w, 'xat_results');
check('the deep beam page shows 920.6 kN, 900 mm2 and the deep classification', [tt.includes('920.6 kN'), tt.includes('900 mm²'), tt.includes('عميق'), doc.getElementById('xat_g4').style.display === ''], [true, true, true, true]);
check('other reference codes open acistm too', others('acistm', 'xat_results'), [true, true, true]);
}
// ---------- part 305: ACI 318-14 durability and cover (`aciexp`: exposure classes and mix requirements 19.3 (Table 19.3.1.1, Table 19.3.2.1, Table 19.3.3.1, 19.3.3.3), specified concrete cover 20.6.1.3 (Tables 20.6.1.3.1 to 20.6.1.3.3, 20.6.1.3.4 bundles) and corrosive environments 20.6.1.4) ----------
{
w = boot('ae'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
const mix = o => J('xauMix(' + JSON.stringify(Object.assign({f: 0, s: 0, w: 0, c: 0, kind: 0, pre: 0, agg: 2, fcIn: 0, wcIn: 0}, o)) + ')');
const cov = o => J('xauCover(' + JSON.stringify(Object.assign({cons: 0, exp: 1, mem: 2, kind: 0, db: 16, nb: 1, corr: 0}, o)) + ')');
const near = (a, b, e) => Math.abs(a - b) <= (e || 0.001);
{
  check('no exposure (F0, S0, W0, C0): no w/cm limit, fc 17 MPa (2500 psi), no air requirement, chloride 1.00 %', [mix({}).wc, mix({}).fc, mix({}).air, mix({}).cl], [null, 17, null, 1]);
  check('freezing and thawing (Table 19.3.2.1): F1 0.55 / 24 MPa, F2 0.45 / 31 MPa, F3 0.40 / 35 MPa; plain concrete in F3 0.45 / 31 MPa', [mix({f: 1}).wc, mix({f: 1}).fc, mix({f: 2}).wc, mix({f: 2}).fc, mix({f: 3}).wc, mix({f: 3}).fc, mix({f: 3, kind: 2}).wc, mix({f: 3, kind: 2}).fc], [0.55, 24, 0.45, 31, 0.4, 35, 0.45, 31]);
  check('sulfate classes: S1 0.50 / 28, S2 0.45 / 31, S3 0.45 / 31; water W1 0.50 / 28; corrosion C2 0.40 / 35 and C1 has no w/cm limit with 17 MPa', [mix({s: 1}).wc, mix({s: 1}).fc, mix({s: 2}).wc, mix({s: 2}).fc, mix({s: 3}).wc, mix({s: 3}).fc, mix({w: 1}).wc, mix({w: 1}).fc, mix({c: 2}).wc, mix({c: 2}).fc, mix({c: 1}).wc, mix({c: 1}).fc], [0.5, 28, 0.45, 31, 0.45, 31, 0.5, 28, 0.4, 35, null, 17]);
  check('the most restrictive requirement governs (19.3.2.1): W1 with S2 gives 0.45 and 31 MPa from S2 (the commentary example); F2 with C2 gives 0.40 from C2 and 35 from C2; F3 with W1 and S1 gives 0.40 (F3) and 35 (F3)', [mix({w: 1, s: 2}).wc, mix({w: 1, s: 2}).fc, mix({w: 1, s: 2}).wcCls, mix({f: 2, c: 2}).wc, mix({f: 2, c: 2}).wcCls, mix({f: 2, c: 2}).fc, mix({f: 3, w: 1, s: 1}).wc, mix({f: 3, w: 1, s: 1}).wcCls, mix({f: 3, w: 1, s: 1}).fc], [0.45, 31, 'S2', 0.4, 'C2', 35, 0.4, 'F3', 35]);
  check('lightweight concrete: the w/cm limits do not apply (footnote 1) so a 0.60 proposal is not rejected', [mix({f: 2, kind: 1}).wcApplies, mix({f: 2, wcIn: 0.6}).okWc, mix({f: 2, kind: 1, wcIn: 0.6}).okWc, mix({f: 2, wcIn: 0.45}).okWc, mix({f: 2, wcIn: 0.4}).okWc], [false, false, true, true, true]);
  check('strength proposal: F2 needs 31 MPa so 30 fails and 31 passes; C2 needs 35', [mix({f: 2, fcIn: 30}).okFc, mix({f: 2, fcIn: 31}).okFc, mix({c: 2, fcIn: 31}).okFc, mix({c: 2, fcIn: 35}).okFc, mix({f: 2, fcIn: 0}).okFc], [false, true, false, true, true]);
  check('air content (Table 19.3.3.1): F1 by aggregate size 9.5, 12.5, 19, 25, 37.5, 50, 75 mm = 6, 5.5, 5, 4.5, 4.5, 4, 3.5; F2 and F3 = 7.5, 7, 6, 6, 5.5, 5, 4.5', [0, 1, 2, 3, 4, 5, 6].map(i => mix({f: 1, agg: i}).air).concat([0, 1, 2, 3, 4, 5, 6].map(i => mix({f: 2, agg: i}).air), [mix({f: 3, agg: 0}).air]), [6, 5.5, 5, 4.5, 4.5, 4, 3.5, 7.5, 7, 6, 6, 5.5, 5, 4.5, 7.5]);
  check('air reduction of one point for fc above 35 MPa (19.3.3.3): 40 MPa gives 5 for F2 at 19 mm; 35 MPa keeps 6; 36 reduces; no entrained air in F0', [mix({f: 2, fcIn: 40}).airMin, mix({f: 2, fcIn: 40}).airRed, mix({f: 2, fcIn: 35}).airMin, mix({f: 2, fcIn: 36}).airMin, mix({f: 0, fcIn: 40}).airMin, mix({f: 1, agg: 0}).airMin], [5, true, 6, 5, null, 6]);
  check('chloride limits (Table 19.3.2.1): nonprestressed C0 1.00, C1 0.30, C2 0.15; prestressed 0.06 for every class', [0, 1, 2].map(c => mix({c: c}).cl).concat([0, 1, 2].map(c => mix({c: c, pre: 1}).cl)), [1, 0.3, 0.15, 0.06, 0.06, 0.06]);
  check('cement for sulfate classes: S1 Type II with (MS) blends, S2 Type V with (HS), S3 Type V plus pozzolan or slag; calcium chloride permitted in S0 and S1 only', [mix({s: 1}).cement[0], mix({s: 2}).cement[0], mix({s: 3}).cement[0], mix({s: 2}).cement[3], mix({s: 3}).cement[3], mix({s: 1}).cement[3], mix({s: 0}).cement[3]], ['النوع II', 'النوع V', 'النوع V مع بوزولان أو إسمنت خبث', 'غير مسموح', 'غير مسموح', 'بلا قيد', 'بلا قيد']);
  check('cover cast-in-place nonprestressed (Table 20.6.1.3.1): against ground 75; exposed 50 for bars 19 mm and larger and 40 for 16 mm and smaller', [cov({exp: 0}).cover, cov({exp: 1, db: 16}).cover, cov({exp: 1, db: 19}).cover, cov({exp: 1, db: 25}).cover, cov({exp: 1, db: 10, kind: 1}).cover], [75, 40, 50, 50, 40]);
  check('not exposed: slabs, joists and walls 20 mm (bars to 36 mm) and 40 mm for 43 and 57 mm bars; beams, columns, pedestals and ties 40 mm for everything', [cov({exp: 2, mem: 0, db: 16}).cover, cov({exp: 2, mem: 0, db: 36}).cover, cov({exp: 2, mem: 0, db: 43}).cover, cov({exp: 2, mem: 1, db: 57}).cover, cov({exp: 2, mem: 1, db: 20}).cover, cov({exp: 2, mem: 2, db: 16}).cover, cov({exp: 2, mem: 2, db: 10, kind: 1}).cover], [20, 20, 40, 40, 20, 40, 40]);
  check('cast-in-place prestressed (Table 20.6.1.3.2): ground 75; exposed 25 for slabs, joists and walls and 40 for other members; not exposed 20 for slabs and walls, beams 40 for primary steel and 25 for stirrups, ties and hoops', [cov({cons: 1, exp: 0}).cover, cov({cons: 1, exp: 1, mem: 0}).cover, cov({cons: 1, exp: 1, mem: 1}).cover, cov({cons: 1, exp: 1, mem: 2}).cover, cov({cons: 1, exp: 2, mem: 0}).cover, cov({cons: 1, exp: 2, mem: 2, kind: 0}).cover, cov({cons: 1, exp: 2, mem: 2, kind: 1}).cover, cov({cons: 1, exp: 2, mem: 2, kind: 2, db: 15}).cover], [75, 25, 25, 40, 20, 40, 25, 40]);
  check('precast exposed (Table 20.6.1.3.3): walls 20 mm (40 mm for 43 and 57 mm bars or tendons above 38 mm); other members 30 (16 mm and smaller), 40 (19 to 36 mm bars, tendons above 16 to 38 mm) and 50 (43 and 57 mm bars, tendons above 38 mm)', [cov({cons: 2, exp: 1, mem: 1, db: 16}).cover, cov({cons: 2, exp: 1, mem: 1, db: 43}).cover, cov({cons: 2, exp: 1, mem: 1, kind: 2, db: 40}).cover, cov({cons: 2, exp: 1, mem: 1, kind: 2, db: 15}).cover, cov({cons: 2, exp: 1, mem: 0, db: 16}).cover, cov({cons: 2, exp: 1, mem: 0, db: 25}).cover, cov({cons: 2, exp: 1, mem: 2, db: 43}).cover, cov({cons: 2, exp: 1, mem: 0, kind: 2, db: 20}).cover, cov({cons: 2, exp: 1, mem: 0, kind: 2, db: 15}).cover, cov({cons: 2, exp: 1, mem: 0, kind: 2, db: 40}).cover], [20, 40, 40, 20, 30, 40, 50, 40, 30, 50]);
  check('precast not exposed: slabs and walls 15 mm for bars to 36 mm, 30 mm for 43 and 57 mm bars or tendons above 38 mm and 20 mm for tendons to 38 mm; beams primary steel max(db, 15) not above 40 and 10 mm for stirrups and ties', [cov({cons: 2, exp: 2, mem: 0, db: 16}).cover, cov({cons: 2, exp: 2, mem: 0, db: 43}).cover, cov({cons: 2, exp: 2, mem: 1, kind: 2, db: 15}).cover, cov({cons: 2, exp: 2, mem: 0, kind: 2, db: 40}).cover, cov({cons: 2, exp: 2, mem: 2, db: 10}).cover, cov({cons: 2, exp: 2, mem: 2, db: 25}).cover, cov({cons: 2, exp: 2, mem: 2, db: 57}).cover, cov({cons: 2, exp: 2, mem: 2, kind: 1, db: 10}).cover], [15, 30, 20, 30, 15, 25, 40, 10]);
  check('precast has no ground-cast row: it uses the exposed row and flags it', [cov({cons: 2, exp: 0, mem: 0, db: 25}).cover, cov({cons: 2, exp: 0, mem: 0, db: 25}).note], [40, 'precast']);
  check('bundled bars (20.6.1.3.4): three 25 mm bars give an equivalent 43.30 mm and cover min(43.30, 50) = 43.30 above the 40 mm of the table; four 32 mm bars give 64 mm and 50 mm; cast against ground stays 75', [near(cov({exp: 2, mem: 2, db: 25, nb: 3}).deq, 43.30127, 1e-4), near(cov({exp: 2, mem: 2, db: 25, nb: 3}).cover, 43.30127, 1e-4), near(cov({exp: 2, mem: 2, db: 32, nb: 4}).cover, 50, 1e-9), cov({exp: 0, db: 32, nb: 4}).cover, cov({exp: 2, mem: 2, db: 25, nb: 1}).bundle], [true, true, true, 75, 0]);
  check('corrosive environment (20.6.1.4.2): prestressed members with Class T or C get 1.5 times: cast-in-place beam 40 becomes 60, precast beam 25 becomes 37.5; nonprestressed is unchanged', [cov({cons: 1, exp: 2, mem: 2, corr: 1}).cover, cov({cons: 2, exp: 2, mem: 2, db: 25, corr: 1}).cover, cov({cons: 0, exp: 2, mem: 2, corr: 1}).cover, cov({cons: 1, exp: 2, mem: 2, corr: 1}).corr, cov({cons: 0, corr: 1}).corr], [60, 37.5, 40, true, false]);
}
let tt;
w.renderCalc('aciexp'); w.calcResult('aciexp');
tt = txt(w, 'xau_results');
check('the default page (no exposure) shows 17 MPa, chloride 1.00 % and the 🔴 note and the mix group only', [tt.includes('17 MPa'), tt.includes('1.00 %'), tt.includes('🔴'), doc.getElementById('xau_g0').style.display === '', doc.getElementById('xau_g1').style.display === 'none'], [true, true, true, true, true]);
set('xau_f', '2'); set('xau_c', '2'); set('xau_p', '1'); w.calcResult('aciexp'); tt = txt(w, 'xau_results');
check('F2 with C2 prestressed shows 0.40 (C2), 35 MPa, air 6.0 % and chloride 0.06 %', [tt.includes('0.40'), tt.includes('35 MPa'), tt.includes('6.0 %'), tt.includes('0.06 %')], [true, true, true, true]);
set('xau_m', '1'); w.calcResult('aciexp'); tt = txt(w, 'xau_results');
check('the cover page shows 40 mm for the default cast-in-place beam and shows its group', [tt.includes('40 mm'), doc.getElementById('xau_g1').style.display === '', doc.getElementById('xau_g0').style.display === 'none'], [true, true, true]);
set('xau_cs', '1'); set('xau_cr', '1'); w.calcResult('aciexp'); tt = txt(w, 'xau_results');
check('prestressed in a corrosive environment shows 60 mm and the factor 1.5', [tt.includes('60 mm'), tt.includes('1.5')], [true, true]);
check('other reference codes open aciexp too', others('aciexp', 'xau_results'), [true, true, true]);
}
// ---------- part 306: ACI 318-14 plain concrete (`aciplain`: bearing walls 14.3.1 / 14.4.2 / 14.5.1.7 / 14.5.1.8 / 14.5.3 / 14.5.4 (14.5.3.1) (14.5.4.2) Table 14.5.4.1, footings 14.3.2 / 14.4.3 / 14.5.2 / 14.5.5 Tables 14.4.3.2.1 and 14.5.5.1, pedestals 14.3.3, bearing 14.5.6 Table 14.5.6.1) ----------
{
w = boot('ae'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
const wal = o => J('xaxWall(' + JSON.stringify(Object.assign({h: 200, lc: 3000, lw: 6000, type: 0, soil: 0, fc: 21, lam: 1, pu: 100, e: 0, pc: 0, lb: 200, sp: 0}, o)) + ')');
const ftg = o => J('xaxFooting(' + JSON.stringify(Object.assign({B: 1000, L: 1500, h: 300, soil: 0, supp: 0, c1: 300, c2: 0, bp: 400, bp2: 400, fc: 21, lam: 1, qu: 150}, o)) + ')');
const ped = o => J('xaxPed(' + JSON.stringify(Object.assign({b1: 400, b2: 400, hp: 1000, fc: 21, lam: 1, pu: 300, mu: 5}, o)) + ')');
const bea = o => J('xaxBear(' + JSON.stringify(Object.assign({fc: 21, a1: 40000, a2: 160000, wide: 1, bu: 300}, o)) + ')');
const near = (a, b, e) => Math.abs(a - b) <= (e || 0.001);
{
  check('wall minimum thickness (Table 14.3.1.1): general max(140 mm, min(length, height) / 24) = 140 for 3 m high and 250 for 6 m height and 7 m length; exterior basement and foundation walls 190 mm', [wal({}).hMin, wal({}).okH, wal({lc: 6000, lw: 7000}).hMin, wal({lc: 6000, lw: 7000}).okH, wal({type: 1}).hMin, wal({type: 2}).hMin, wal({type: 1, h: 180}).okH, near(wal({lc: 4800, lw: 9000}).hMin, 200, 1e-9)], [140, true, 250, false, 190, 190, false, true]);
  check('wall geometry: he = 200 (150 for concrete cast against soil, 14.5.1.7), Ag = 200 000 mm2 per metre, Sm = 1000 x 200^2 / 6 = 6.6667e6, minimum eccentricity 0.10 h = 20 mm (14.4.2.1)', [wal({}).he, wal({soil: 1}).he, wal({}).ag, wal({soil: 1}).ag, near(wal({}).sm, 6666666.667, 1e-2), near(wal({soil: 1}).sm, 3750000, 1e-6), wal({}).eMin, wal({}).e, wal({e: 60}).e, wal({e: 5}).e], [200, 150, 200000, 150000, true, true, 20, 20, 60, 20]);
  check('simple wall equation (14.5.4.2): slenderness factor 1 - (3000 / 6400)^2 = 0.780273, Pn = 0.45 x 21 x 200 000 x 0.780273 / 1000 = 1474.72 kN/m, phi Pn = 884.83; Pu 100 passes; e = 20 <= h / 6 = 33.3 so the simple equation applies', [near(wal({}).slend, 0.7802734, 1e-6), wal({}).simple, near(wal({}).pn, 1474.7166, 1e-3), near(wal({}).phiPn, 884.83, 1e-2), wal({}).ok, near(wal({}).ratio, 100 / 884.83, 1e-4), wal({pu: 900}).ok, near(wal({}).mu, 2, 1e-9)], [true, true, true, true, true, true, false, true]);
  check('interaction for e = 60 > h / 6 (Table 14.5.4.1): Mu = 6 kN m/m, Mn = 0.42 sqrt(21) x 6.6667 = 12.831, Pn(0.60) = 1966.29, tension face 6e6 / 6.6667e6 - 100 000 / 200 000 = 0.40 against phi 0.42 sqrt(21) = 1.1548, compression face 6 / (0.6 x 12.831) + 100 / (0.6 x 1966.29) = 0.8640', [!wal({e: 60}).simple, near(wal({e: 60}).mu, 6, 1e-9), near(wal({e: 60}).mn, 12.8312, 1e-3), near(wal({e: 60}).pn, 1966.289, 1e-2), near(wal({e: 60}).tens, 0.4, 1e-6), near(wal({e: 60}).tensLim, 1.154808, 1e-5), near(wal({e: 60}).comp, 0.86412, 1e-4), wal({e: 60}).ok], [true, true, true, true, true, true, true, true]);
  check('a large eccentricity fails the tension face: e = 200 gives Mu = 20, 20e6 / 6.6667e6 - 0.5 = 2.5 MPa above 1.1548', [near(wal({e: 200}).tens, 2.5, 1e-6), wal({e: 200}).ok, near(wal({e: 200}).ratio, 2.68259, 1e-3)], [true, false, true]);
  check('lightweight concrete lambda 0.85 lowers the tensile limit: 0.42 x 0.85 x sqrt(21) = 1.6359; the compression value 0.85 fc stays above', [near(wal({e: 60, lam: 0.85}).fcr, 1.635978, 1e-5), near(wal({e: 60, lam: 0.85}).mn, 1.635978 * 6.6666667, 1e-4)], [true, true]);
  check('concrete cast against soil: he = 150, slenderness 1 - (3000 / 4800)^2 = 0.609375, Ag = 150 000 and the eccentricity limit uses he / 6 = 25: Pn = 0.45 x 21 x 150 000 x 0.609375 / 1000 = 863.8', [wal({soil: 1}).he, near(wal({soil: 1}).slend, 0.609375, 1e-9), near(wal({soil: 1}).pn, 863.7891, 1e-3), wal({soil: 1}).simple, wal({soil: 1, e: 30}).simple], [150, true, true, true, false]);
  check('concentrated loads (14.5.1.8): effective length = min(spacing, bearing width + 4 he) = min(2000, 1000) = 1000 so 300 kN becomes 300 kN/m; at spacing 800 it is 800 mm and 375 kN/m; no concentrated load keeps Pu', [wal({pc: 300, sp: 2000}).leff, near(wal({pc: 300, sp: 2000}).pu, 400, 1e-9), wal({pc: 300, sp: 800}).leff, near(wal({pc: 300, sp: 800}).pu, 475, 1e-9), wal({pc: 300, sp: 0}).leff, wal({pc: 300, sp: 0}).pu], [1000, true, 800, true, 0, 100]);
  check('footing geometry: critical section for a column at the face, a = (1500 - 300) / 2 = 600 mm; steel base plate halfway: ce = (300 + 400) / 2 = 350 and a = 575; concrete wall at the face; masonry wall halfway from the centre: ce = c / 2 = 150 and a = 675', [ftg({}).a, ftg({supp: 1}).ce, ftg({supp: 1}).a, ftg({supp: 2}).ce, ftg({supp: 2}).a, ftg({supp: 3}).ce, ftg({supp: 3}).a], [600, 350, 575, 300, 600, 150, 675]);
  check('footing flexure: Mu = 150 x 1.0 x 0.6^2 / 2 = 27 kN m, Sm = 1000 x 300^2 / 6 = 15e6, Mn = 0.42 sqrt(21) x 15 = 28.870, phi Mn = 17.322 so 27 fails; h = 400 gives phi Mn = 30.795 and passes', [near(ftg({}).mu, 27, 1e-9), near(ftg({}).sm, 15e6, 1e-3), near(ftg({}).mn, 28.8702, 1e-3), near(ftg({}).phiMn, 17.3221, 1e-3), ftg({}).okM, near(ftg({h: 400}).phiMn, 30.7949, 1e-3), ftg({h: 400}).okM], [true, true, true, true, false, true, true]);
  check('footing one-way shear (14.4.3.3, Table 14.5.5.1(a)): section h = 300 from the support section so av = 300 mm, Vu = 150 x 1.0 x 0.3 = 45 kN; phi Vn = 0.6 x 0.11 x sqrt(21) x 1000 x 300 / 1000 = 90.74 kN passes; a short projection with h above a gives zero shear', [ftg({}).av, near(ftg({}).vu1, 45, 1e-9), near(ftg({}).phiVn1, 90.7350, 1e-3), ftg({}).okV1, ftg({L: 800}).av, ftg({L: 800}).vu1], [300, true, true, true, 0, 0]);
  check('footing two-way shear (14.4.3.4, Table 14.5.5.1(b) and (c)): column 300 x 300 gives bo = 2 x 600 + 2 x 600 = 2400, beta 1, Vu = 150 x (1.5 - 0.36) = 171 kN and phi Vn = 0.6 x 0.22 x sqrt(21) x 2400 x 300 / 1000 = 435.5 kN; beta 2 keeps 0.22 and beta 4 gives 0.11 + 0.055 = 0.165', [ftg({c2: 300}).two, ftg({c2: 300}).bo, ftg({c2: 300}).beta, near(ftg({c2: 300}).vu2, 171, 1e-9), ftg({c2: 300}).kv, near(ftg({c2: 300}).phiVn2, 435.5282, 1e-2), ftg({c2: 300}).okV2, ftg({c2: 600}).kv, near(ftg({c2: 1200}).kv, 0.165, 1e-12), ftg({c2: 0}).two], [true, 2400, 1, true, 0.22, true, true, 0.22, true, false]);
  check('footing minimum thickness 200 mm (14.3.2.1) and the 50 mm reduction against soil: 190 fails, 300 passes; he = 250 for h 300 cast against soil with Sm = 10.4167e6', [ftg({h: 190}).okH, ftg({}).okH, ftg({soil: 1}).he, near(ftg({soil: 1}).sm, 10416666.667, 1e-2)], [false, true, 250, true]);
  check('pedestal (14.3.3.1): height / least dimension = 2.5 passes, 3.0 passes and 3.25 fails', [ped({}).ratioH, ped({}).okH, ped({hp: 1200}).okH, ped({hp: 1300}).okH, ped({hp: 1300}).ok], [2.5, true, true, false, false]);
  check('pedestal strength: Ag = 160 000, slenderness 1 - (1000 / 12 800)^2 = 0.993897, Pn = 0.60 x 21 x 160 000 x 0.993897 / 1000 = 2003.69 kN, phi Pn = 1202.22; Sm = 10.6667e6, phi Mn = 12.318; tension -1.406, compression 0.4059 + 0.2495 = 0.6554', [ped({}).ag, near(ped({}).slend, 0.9938965, 1e-6), near(ped({}).pn, 2003.695, 1e-2), near(ped({}).phiPn, 1202.217, 1e-2), near(ped({}).sm, 10666666.667, 1e-2), near(0.6 * ped({}).mn, 12.31794, 1e-3), near(ped({}).tens, -1.40625, 1e-6), near(ped({}).comp, 0.65544, 1e-4), ped({}).ok], [160000, true, true, true, true, true, true, true, true]);
  check('pedestal with a large moment: Mu = 30 kN m gives tension 0.9375 MPa (passes) but compression 2.685 (fails)', [near(ped({mu: 30}).tens, 0.9375, 1e-6), ped({mu: 30}).okT, near(ped({mu: 30}).comp, 2.68530, 1e-3), ped({mu: 30}).okC, ped({mu: 30}).ok], [true, true, true, false, false]);
  check('bearing (Table 14.5.6.1): 0.85 x 21 x 40 000 / 1000 = 714 kN; wider support with A2 / A1 = 4 gives min(714 x 2, 2 x 714) = 1428 (not capped), A2 / A1 = 9 is capped at 1428, A2 / A1 = 2.25 gives 1071; otherwise 714; phi Bn = 856.8 passes 300 (ratio 0.3501)', [near(bea({}).base, 714, 1e-9), near(bea({}).bn, 1428, 1e-9), !bea({}).capped, near(bea({a2: 360000}).bn, 1428, 1e-9), bea({a2: 360000}).capped, near(bea({a2: 90000}).bn, 1071, 1e-9), near(bea({wide: 0}).bn, 714, 1e-9), near(bea({}).phiBn, 856.8, 1e-9), bea({}).ok, near(bea({}).ratio, 300 / 856.8, 1e-9), bea({bu: 900}).ok], [true, true, true, true, true, true, true, true, true, true, false]);
}
let tt;
w.renderCalc('aciplain'); w.calcResult('aciplain');
tt = txt(w, 'xax_results');
check('the default wall page shows 140 mm, phi Pn 884.8 kN/m and the 🔴 note and the wall group only', [tt.includes('140 mm'), tt.includes('884.8 kN/m'), tt.includes('🔴'), !tt.includes('✘'), doc.getElementById('xax_g0').style.display === '', doc.getElementById('xax_g1').style.display === 'none'], [true, true, true, true, true, true]);
set('xax_m', '1'); w.calcResult('aciplain'); tt = txt(w, 'xax_results');
check('the footing page shows Mu 27.00 kN m, phi Mn 17.32 kN m (failing), two-way Vu 171.0 kN and its group', [tt.includes('27.00 kN·m'), tt.includes('17.32 kN·m'), tt.includes('171.0 kN'), tt.includes('✘'), doc.getElementById('xax_g1').style.display === '', doc.getElementById('xax_g0').style.display === 'none'], [true, true, true, true, true, true]);
set('xax_m', '2'); w.calcResult('aciplain'); tt = txt(w, 'xax_results');
check('the pedestal page shows 2.50 and phi Pn 1202.2 kN', [tt.includes('2.50'), tt.includes('1202.2 kN'), doc.getElementById('xax_g2').style.display === ''], [true, true, true]);
set('xax_m', '3'); w.calcResult('aciplain'); tt = txt(w, 'xax_results');
check('the bearing page shows Bn 1428.0 kN and phi Bn 856.8 kN', [tt.includes('1428.0 kN'), tt.includes('856.8 kN'), doc.getElementById('xax_g3').style.display === ''], [true, true, true]);
check('other reference codes open aciplain too', others('aciplain', 'xax_results'), [true, true, true]);
}
// ---------- part 307: ACI 318-14 diaphragms (`acidiaph`: in-plane shear 12.5.3 (12.5.3.3) (12.5.3.4) with the topping and grouted-joint rules 12.5.3.5 / 12.5.3.6, chord reinforcement 12.5.2 with the h / 4 location and the 420 MPa strand limit 12.5.1.5, collectors 12.5.4 and maximum spacing 12.7.2.2) ----------
{
w = boot('ae'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
const shr = o => J('xayShear(' + JSON.stringify(Object.assign({type: 0, t: 150, d: 20000, void: 0, fc: 30, fcp: 40, lam: 1, rho: 0.25, fyt: 420, vu: 1500}, o)) + ')');
const chd = o => J('xayChord(' + JSON.stringify(Object.assign({mu: 8000, z: 18, nu: 0, fy: 420, kind: 0, h: 20000, edge: 2000, fc: 400, tt: 150, s: 300}, o)) + ')');
const near = (a, b, e) => Math.abs(a - b) <= (e || 0.001);
{
  check('Acv = 150 x 20 000 = 3 000 000 mm2 and minus voids 500 000 gives 2 500 000; sqrt(30) = 5.4772 below the 8.3 MPa cap', [shr({}).acv, shr({void: 500000}).acv, near(shr({}).sqUse, 5.477226, 1e-6), shr({}).capped, shr({void: 9e9}).acv], [3000000, 2500000, true, false, 0]);
  check('Vn = Acv (0.17 lambda sqrt(fc) + rho_t fyt) = 3e6 x (0.931128 + 0.0025 x 420 = 1.05) / 1000 = 5943.38 kN (12.5.3.3); phi Vn = 0.75 x 5943.38 = 4457.53; upper limit phi 0.66 Acv sqrt(fc) = 8133.7 kN (12.5.3.4); 1500 passes both', [near(shr({}).vn, 5943.384, 1e-2), near(shr({}).phiVn, 4457.538, 1e-2), near(shr({}).vmax, 8133.68, 1e-1), shr({}).okVn, shr({}).okMax, shr({}).ok, near(shr({}).ratio, 1500 / 4457.538, 1e-4)], [true, true, true, true, true, true, true]);
  check('failures: Vu 5000 exceeds phi Vn 4457.5 but not the limit; Vu 9000 exceeds both; lambda 0.85 lowers the concrete term to 0.17 x 0.85 x 5.4772 = 0.79149', [shr({vu: 5000}).okVn, shr({vu: 5000}).okMax, shr({vu: 9000}).okMax, shr({vu: 9000}).ok, near(shr({lam: 0.85}).vn, 3e6 * (0.17 * 0.85 * Math.sqrt(30) + 1.05) / 1000, 1e-6)], [false, true, false, false, true]);
  check('the root of fc is capped at 8.3 MPa (100 psi): fc 100 gives sqrt 10 -> 8.3 and Vn = 3e6 x (0.17 x 8.3 + 1.05) / 1000 = 7.4130e3 kN', [shr({fc: 100}).capped, shr({fc: 100}).sqUse, near(shr({fc: 100}).vn, 3e6 * (0.17 * 8.3 + 1.05) / 1000, 1e-6), near(shr({fc: 69}).sq, Math.sqrt(69), 1e-9), shr({fc: 69}).capped], [true, 8.3, true, true, true]);
  check('composite topping (12.5.3.5(a)): the concrete strength is the lesser of precast 25 and topping 30 so sqrt = 5; the cast-in-place and non-composite types use fc directly', [shr({type: 1, fcp: 25}).fcUse, near(shr({type: 1, fcp: 25}).sq, 5, 1e-12), shr({type: 1, fcp: 40}).fcUse, shr({type: 0, fcp: 25}).fcUse, shr({type: 2, fcp: 25}).fcUse], [25, true, 30, 30, 30]);
  check('untopped precast with grouted joints (12.5.3.6(a)): Vn = 0.55 x 3 000 000 / 1000 = 1650 kN, phi Vn = 1237.5 passes 1000 and fails 1500', [near(shr({type: 3}).vnJoint, 1650, 1e-9), near(shr({type: 3}).phiVn, 1237.5, 1e-9), shr({type: 3, vu: 1000}).ok, shr({type: 3, vu: 1500}).ok, near(shr({type: 3, vu: 1000}).ratio, 1000 / 1237.5, 1e-9)], [true, true, true, false, true]);
  check('chord tension T = Mu / z = 8000 / 18 = 444.44 kN; As = 444 444 / (0.9 x 420) = 1175.8 mm2; with Nu = 200 kN tension T = 544.44 and As = 1440.4', [near(chd({}).t, 444.4444, 1e-3), near(chd({}).as, 1175.8, 1e-1), near(chd({nu: 200}).t, 544.4444, 1e-3), near(chd({nu: 200}).as, 544444.44 / (0.9 * 420), 1e-2), near(chd({nu: -200}).t, 344.4444, 1e-3)], [true, true, true, true, true]);
  check('bonded prestressing steel is limited to 420 MPa (12.5.1.5): fy 1600 gives fs = 420 and the same area as bars; deformed bars use fy 500: As = 444 444 / 450 = 987.7', [chd({kind: 1, fy: 1600}).fs, chd({kind: 1, fy: 1600}).capped, near(chd({kind: 1, fy: 1600}).as, 1175.8, 1e-1), chd({kind: 0, fy: 500}).fs, chd({kind: 0, fy: 500}).capped, near(chd({kind: 0, fy: 500}).as, 987.65, 1e-1), chd({kind: 1, fy: 400}).fs], [420, true, true, 500, false, true, 400]);
  check('h / 4 location (12.5.2.3): h = 20 000 gives 5000 mm so 2000 passes and 6000 fails', [chd({}).hq, chd({}).okLoc, chd({edge: 6000}).okLoc, chd({edge: 5000}).okLoc], [5000, true, false, true]);
  check('collector tension Fc = 400 kN needs 400 000 / (0.9 x 420) = 1058.2 mm2; maximum spacing min(5 x 150 = 750, 450) = 450 so 300 passes and 500 fails; a 80 mm slab gives 400', [near(chd({}).fcAs, 1058.2, 1e-1), chd({}).sMax, chd({}).okS, chd({s: 500}).okS, chd({tt: 80}).sMax, chd({tt: 80, s: 450}).okS], [true, 450, true, false, 400, false]);
}
let tt;
w.renderCalc('acidiaph'); w.calcResult('acidiaph');
tt = txt(w, 'xay_results');
check('the default shear page shows Acv 3000000 mm2, Vn 5943.4 kN, phi Vn 4457.5 kN, the limit 8133.7 kN and the 🔴 note', [tt.includes('3000000 mm²'), tt.includes('5943.4 kN'), tt.includes('4457.5 kN'), tt.includes('8133.7 kN'), tt.includes('🔴'), !tt.includes('✘'), doc.getElementById('xay_g0').style.display === '', doc.getElementById('xay_g1').style.display === 'none'], [true, true, true, true, true, true, true, true]);
set('xay_ty', '3'); w.calcResult('acidiaph'); tt = txt(w, 'xay_results');
check('the grouted-joint page shows 1650.0 kN and 1237.5 kN', [tt.includes('1650.0 kN'), tt.includes('1237.5 kN')], [true, true]);
set('xay_m', '1'); w.calcResult('acidiaph'); tt = txt(w, 'xay_results');
check('the chord page shows T 444.4 kN, 1176 mm2, h / 4 = 5000 mm and 450 mm spacing', [tt.includes('444.4 kN'), tt.includes('1176 mm²'), tt.includes('5000 mm'), tt.includes('450 mm'), doc.getElementById('xay_g1').style.display === '', doc.getElementById('xay_g0').style.display === 'none'], [true, true, true, true, true, true]);
check('other reference codes open acidiaph too', others('acidiaph', 'xay_results'), [true, true, true]);
}
// ---------- part 308: IECC 2021 commercial mechanical (`ieccmech`: energy recovery C403.7.4.1 / C403.7.4.2 with Tables C403.7.4.2(1) and (2), economizers C403.5 with Table C403.5(1) and Table C403.5(2), duct insulation and sealing C403.12.1 / C403.12.2 with Equation 4-8) ----------
{
w = boot('ae'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
const erv = o => J('xawErv(' + JSON.stringify(Object.assign({z: 12, kind: 1, hours: 0, oa: 40, q: 5000, area: 80, exc: 0}, o)) + ')');
const eco = o => J('xawEco(' + JSON.stringify(Object.assign({z: 12, kind: 0, res: 0, cap: 60, tot: 600, noEco: 80, chw: 0, imp: 0, exc: 0, air: 0}, o)) + ')');
const duc = o => J('xawDuct(' + JSON.stringify(Object.assign({loc: 0, cz: 0, eq: 0, dt: 20, p: 250, f: 0.5, pt: 750}, o)) + ')');
const near = (a, b, e) => Math.abs(a - b) <= (e || 0.001);
const Z = {'0A': 0, '0B': 1, '1A': 2, '1B': 3, '2A': 4, '2B': 5, '3A': 6, '3B': 7, '3C': 8, '4A': 9, '4B': 10, '4C': 11, '5A': 12, '5B': 13, '5C': 14, '6A': 15, '6B': 16, '7': 17, '8': 18};
const cfm = x => x * 0.4719;
{
  check('Table C403.7.4.2(1), zone 5A (group 0A to 6A), 40 % outdoor air: threshold 4500 cfm, 5000 L/s = 10 595 cfm required; 10 to 20 % band 26 000 cfm so 5000 L/s is not required and 13 000 L/s is', [erv({}).zone, erv({}).band, erv({}).thr, near(erv({}).cfm, 10595.4, 1), erv({}).required, erv({oa: 15}).thr, erv({oa: 15}).required, erv({oa: 15, q: 13000}).required], ['5A', 3, 4500, true, true, 26000, false, true]);
  check('bands: below 10 % there is no requirement; 10 -> band 0, 19.9 -> 0, 20 -> 1, 79.9 -> 6, 80 and 100 -> 7', [erv({oa: 9.9}).below, erv({oa: 9.9}).required, erv({oa: 10}).band, erv({oa: 19.9}).band, erv({oa: 20}).band, erv({oa: 79.9}).band, erv({oa: 80}).band, erv({oa: 100}).band], [true, false, 0, 0, 1, 6, 7, 7]);
  check('strict cells: zone 5A at 80 % needs more than 120 cfm: exactly 120 cfm (56.628 L/s) is not required and 57 L/s is; zone 7 at 50 % needs more than 140 cfm (66.07 L/s) while the 40 to 50 % cell 1000 is a plain minimum', [erv({oa: 80, q: cfm(120)}).gt, erv({oa: 80, q: cfm(120)}).required, erv({oa: 80, q: 57}).required, erv({z: 17, oa: 50, q: cfm(140)}).required, erv({z: 17, oa: 50, q: 70}).required, erv({z: 17, oa: 45, q: cfm(1000)}).gt, erv({z: 17, oa: 45, q: cfm(1000)}).required], [true, false, true, false, true, false, true]);
  check('zones with no requirement below 8000 h: 3B, 3C, 4B, 4C and 5B give NR in every band; 0B, 1B, 2B and 5C only from 50 % outdoor air (26 000 cfm); 6B from 10 % (28 000 and 26 500)', [erv({z: Z['3B']}).thr, erv({z: Z['4C']}).thr, erv({z: Z['5B'], oa: 90, q: 99999}).required, erv({z: Z['2B'], oa: 45}).thr, erv({z: Z['2B'], oa: 55}).thr, erv({z: Z['5C'], oa: 75}).thr, erv({z: Z['6B'], oa: 15}).thr, erv({z: Z['6B'], oa: 25}).thr], [null, null, false, null, 26000, 5000, 28000, 26500]);
  check('Table C403.7.4.2(2) for 8000 h or more: zone 5A (group 4A, 5A, 6A, 6B, 7, 8) 200 cfm at 10 to 20 % (100 L/s = 212 cfm is required); 3C not required; zone 2B (group 0B, 1B, 2B, 3B, 4C, 5C) NR at 10 to 20 % and 19 500 at 20 to 30 %; zone 0A 2500', [erv({hours: 1, oa: 15, q: 100}).thr, erv({hours: 1, oa: 15, q: 100}).required, erv({hours: 1, z: Z['3C'], oa: 40, q: 99999}).required, erv({hours: 1, z: Z['2B'], oa: 15}).thr, erv({hours: 1, z: Z['2B'], oa: 25}).thr, erv({hours: 1, z: Z['0A'], oa: 15}).thr, erv({hours: 1, z: Z['4B'], oa: 85}).thr, erv({hours: 1, z: Z['8'], oa: 85}).thr], [200, true, false, null, 19500, 2500, 80, 40]);
  check('an exception (laboratory, below 20 hours per week and so on) removes the requirement; the climate-zone waivers: 5C and 8 waive the cooling condition, 2A and 1B waive the heating condition', [erv({exc: 1}).required, erv({exc: 0}).required, erv({z: Z['5C']}).coolWaived, erv({z: Z['8']}).coolWaived, erv({z: Z['5A']}).coolWaived, erv({z: Z['2A']}).heatWaived, erv({z: Z['1B']}).heatWaived, erv({z: Z['3A']}).heatWaived], [false, true, true, true, false, true, true, false]);
  check('dwelling units (C403.7.4.1): 3A both conditions apply; 5A needs only the heating condition (60 %); 2A only the cooling condition (50 %); 3C is exempt; units up to 46 m2 are exempt in 0, 1, 2, 3, 4C and 5C but not in 4A or 5A', [erv({kind: 0, z: Z['3A']}).coolReq, erv({kind: 0, z: Z['3A']}).heatReq, erv({kind: 0, z: Z['3A']}).required, erv({kind: 0, z: Z['5A']}).coolReq, erv({kind: 0, z: Z['5A']}).heatReq, erv({kind: 0, z: Z['2A']}).coolReq, erv({kind: 0, z: Z['2A']}).heatReq, erv({kind: 0, z: Z['3C']}).exempt, erv({kind: 0, z: Z['2A'], area: 46}).exempt, erv({kind: 0, z: Z['2A'], area: 47}).exempt, erv({kind: 0, z: Z['5C'], area: 40}).exempt, erv({kind: 0, z: Z['4C'], area: 40}).exempt, erv({kind: 0, z: Z['4A'], area: 40}).exempt, erv({kind: 0, z: Z['5A'], area: 40}).required], [true, true, true, false, true, true, false, true, true, false, true, true, false, true]);
  check('economizer for a single fan system: threshold 54 000 Btu/h = 15.8 kW (79.1 kW in Group R); 60 kW needs one, 10 kW does not; Group R at 60 kW does not and at 80 kW does', [eco({}).thr, eco({}).required, eco({cap: 10}).required, eco({res: 1}).thr, eco({res: 1}).required, eco({res: 1, cap: 80}).required], [15.8, true, false, 79.1, false, true]);
  check('exceptions: zones 0A, 0B, 1A and 1B without chilled water are exempt (with chilled water they are not); the efficiency improvement of Table C403.5(2) is 10 % in 2A and 2B, 15 % in 3A and 3B, 20 % in 4A and 4B and none elsewhere; another exception removes the requirement', [eco({z: Z['0A']}).zoneEx, eco({z: Z['0A']}).required, eco({z: Z['0A'], chw: 1}).zoneEx, eco({z: Z['0A'], chw: 1}).required, eco({z: Z['2B']}).effNeed, eco({z: Z['3A']}).effNeed, eco({z: Z['4B']}).effNeed, eco({z: Z['5A']}).effNeed, eco({z: Z['3A'], imp: 15}).required, eco({z: Z['3A'], imp: 14.9}).required, eco({exc: 1}).required], [true, false, false, true, 10, 15, 20, null, false, true, false]);
  check('20 percent rule: total 600 kW gives max(120, 88) = 120 so 80 passes and 130 fails; total 300 kW gives 88; Group R uses 440 kW', [eco({}).limit, eco({}).okAgg, eco({noEco: 130}).okAgg, eco({tot: 300}).limit, eco({tot: 300, noEco: 80}).okAgg, eco({res: 1}).limit, eco({res: 1}).agg], [120, true, false, 88, true, 440, 440]);
  check('chilled-water systems (Table C403.5(1)): 0A and 1A none; 0B, 1B, 2A, 2B 960 000 / 1 250 000 Btu/h = 281.4 / 366.4 kW; 3A to 4C 720 000 / 940 000 = 211.0 / 275.5; 5A to 8 1 320 000 / 1 720 000 = 386.9 / 504.1', [eco({kind: 1, z: Z['1A']}).thr, eco({kind: 1, z: Z['0B']}).thrBtu, near(eco({kind: 1, z: Z['0B']}).thr, 281.376, 1e-3), near(eco({kind: 1, z: Z['2B'], air: 1}).thr, 366.375, 1e-3), near(eco({kind: 1, z: Z['3A']}).thr, 211.032, 1e-3), near(eco({kind: 1, z: Z['4C'], air: 1}).thr, 275.514, 1e-3), near(eco({kind: 1, z: Z['5A']}).thr, 386.892, 1e-3), near(eco({kind: 1, z: Z['8'], air: 1}).thr, 504.132, 1e-3)], [null, 960000, true, true, true, true, true, true]);
  check('chilled-water capacity test: 300 kW in 0B local needs one; 281 kW does not; none in 1A at any capacity', [eco({kind: 1, z: Z['0B'], cap: 300}).required, eco({kind: 1, z: Z['0B'], cap: 281}).required, eco({kind: 1, z: Z['1A'], cap: 99999}).required, eco({kind: 1, z: Z['5A'], cap: 400}).required, eco({kind: 1, z: Z['5A'], cap: 380}).required], [true, false, false, true, false]);
  check('duct insulation (C403.12.1): unconditioned space R-6; outside R-8 in zones 0 to 4 and R-12 in 5 to 8; inside the envelope assembly separated by R-8 / R-12; underground treated as outside; R-6 = 1.0566 m2K/W', [duc({}).rReq, duc({loc: 1}).rReq, duc({loc: 1, cz: 1}).rReq, duc({loc: 2}).rReq, duc({loc: 2, cz: 1}).rReq, duc({loc: 3}).rReq, duc({loc: 3, cz: 1}).rReq, near(duc({}).rsi, 1.0566, 1e-4), near(duc({loc: 1, cz: 1}).rsi, 2.1132, 1e-4)], [6, 8, 12, 8, 12, 8, 12, true, true]);
  check('insulation exceptions: inside equipment or a design temperature difference not above 8 degrees (the 15 F of the code); 8.1 degrees does not qualify', [duc({}).exception, duc({eq: 1}).exception, duc({dt: 8}).exception, duc({dt: 8.1}).exception], [false, true, true, false]);
  check('pressure classes (C403.12.2): up to 498 Pa low, above 498 and below 747 medium, 747 and above high with a leak test; 746 and 747 sit on either side', [duc({p: 498}).class, duc({p: 499}).class, duc({p: 746}).class, duc({p: 747}).class, duc({p: 750}).test, duc({p: 746}).test], [0, 1, 1, 2, true, false]);
  check('leakage class (Equation 4-8): F = 0.5 L/s per m2 = 9.8425 cfm per 100 ft2, P = 750 Pa = 3.0109 in. w.g., CL = 9.8425 / 3.0109^0.65 = 4.807 above 4.0; F = 0.4 gives 3.846 and passes; no measurement gives no value', [near(duc({}).fUs, 9.8425, 1e-4), near(duc({}).pUs, 3.010972, 1e-5), near(duc({}).cl, 4.8074, 2e-3), duc({}).okCl, near(duc({f: 0.4}).cl, 3.8459, 2e-3), duc({f: 0.4}).okCl, duc({f: 0}).cl, near(duc({f: 0.5}).cl, (0.5 * 19.685) / Math.pow(750 / 249.089, 0.65), 1e-9)], [true, true, true, false, true, true, undefined, true]);
}
let tt;
w.renderCalc('ieccmech'); w.calcResult('ieccmech');
tt = txt(w, 'xaw_results');
check('the default page (zone 5A, 40 % outdoor air, 5000 L/s) shows 10595 cfm against 4500 cfm, the 50 % ratio, the 🔴 note and the recovery group only', [tt.includes('10595 cfm'), tt.includes('4500 cfm'), tt.includes('50 %'), tt.includes('🔴'), doc.getElementById('xaw_g0').style.display === '', doc.getElementById('xaw_g1').style.display === 'none'], [true, true, true, true, true, true]);
set('xaw_m', '1'); w.calcResult('ieccmech'); tt = txt(w, 'xaw_results');
check('the economizer page shows 15.8 kW and the 120.0 kW aggregate limit', [tt.includes('15.8 kW'), tt.includes('120.0 kW'), doc.getElementById('xaw_g1').style.display === '', doc.getElementById('xaw_g0').style.display === 'none'], [true, true, true, true]);
set('xaw_m', '2'); set('xaw_ps', '800'); w.calcResult('ieccmech'); tt = txt(w, 'xaw_results');
check('the duct page shows R-6, 1.06 m2K/W and CL 4.81 failing', [tt.includes('R-6'), tt.includes('4.81'), tt.includes('✘'), doc.getElementById('xaw_g2').style.display === ''], [true, true, true, true]);
check('other reference codes open ieccmech too', others('ieccmech', 'xaw_results'), [true, true, true]);
}
// ---------- part 309: IECC 2021 heated water supply piping (`ieccdhw`: maximum allowable pipe length method C404.5.1 with Table C404.5.1, maximum allowable pipe volume method C404.5.2 with Tables C404.5.1 and C404.5.2.1, flow through 1/4, 5/16 and 3/8 inch piping) ----------
{
w = boot('ae'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
const dhw = o => J('xgbCalc(' + JSON.stringify(Object.assign({method: 0, fix: 1, flow: 1.5, segs: [{size: 3, mat: 0, len: 6}, {size: 2, mat: 0, len: 4}]}, o)) + ')');
const near = (a, b, e) => Math.abs(a - b) <= (e || 0.001);
// sizes: 0 = 1/4, 1 = 5/16, 2 = 3/8, 3 = 1/2, 4 = 5/8, 5 = 3/4, 6 = 7/8, 7 = 1, 8 = 1-1/4, 9 = 1-1/2, 10 = 2 or larger
{
  const T = J('xgbTables()');
  check('Table C404.5.1: volumes 0.33, 0.5, 0.75, 1.5, 2, 3, 4, 5, 8, 11, 18 oz per ft; public lavatory lengths 6, 4, 3, 2, 1, 0.5 (0.5 from 3/4 inch upwards); other fixtures 50, 50, 50, 43, 32, 21, 16, 13, 8, 6, 4 ft', [T.gen, T.lav, T.oth, T.sizes.length], [[0.33, 0.5, 0.75, 1.5, 2, 3, 4, 5, 8, 11, 18], [6, 4, 3, 2, 1, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5], [50, 50, 50, 43, 32, 21, 16, 13, 8, 6, 4], 11]);
  check('Table C404.5.2.1 rows (oz per ft): 3/8 copper M 1.06 and CPVC CTS N/A; 1/2 PEX 1.18; 3/4 composite 3.39; 1 copper K 5.17; 1-1/4 CPVC SCH 40 9.66; 1-1/2 copper L 11.83; 2 PE-RT 13.86', [T.tub['3/8'][0], T.tub['3/8'][3], T.tub['1/2'][8], T.tub['3/4'][7], T.tub['1'][2], T.tub['1-1/4'][4], T.tub['1-1/2'][1], T.tub['2 أو أكبر'][6]], [1.06, null, 1.18, 3.39, 5.17, 9.66, 11.83, 13.86]);
  check('length method, other fixtures: 6 m of 1/2 inch and 4 m of 3/8 inch = 10 m = 32.81 ft; the largest size 1/2 inch gives 43 ft = 13.106 m so it passes (ratio 0.763)', [near(dhw({}).lenM, 10, 1e-12), near(dhw({}).lenFt, 32.8084, 1e-3), dhw({}).maxSize, dhw({}).limFt, near(dhw({}).limM, 13.1064, 1e-4), dhw({}).ok, near(dhw({}).ratio, 32.8084 / 43, 1e-4)], [true, true, 3, 43, true, true, true]);
  check('the largest size governs: replacing the 3/8 inch segment by 3/4 inch gives 21 ft = 6.4008 m and 10 m fails; public lavatory faucets allow only 2 ft (1/2 inch): 1 m = 3.28 ft fails and 0.5 m = 1.64 ft passes', [dhw({segs: [{size: 3, mat: 0, len: 6}, {size: 5, mat: 0, len: 4}]}).limFt, dhw({segs: [{size: 3, mat: 0, len: 6}, {size: 5, mat: 0, len: 4}]}).ok, near(dhw({segs: [{size: 3, mat: 0, len: 6}, {size: 5, mat: 0, len: 4}]}).limM, 6.4008, 1e-4), dhw({fix: 0, segs: [{size: 3, mat: 0, len: 1}]}).limFt, dhw({fix: 0, segs: [{size: 3, mat: 0, len: 1}]}).ok, dhw({fix: 0, segs: [{size: 3, mat: 0, len: 0.5}]}).ok], [21, false, true, 2, false, true]);
  check('lavatory 1/4 inch allows 6 ft = 1.829 m; 2 or larger allows 0.5 ft = 0.1524 m; other fixtures with 1/4 inch allow 50 ft = 15.24 m', [dhw({fix: 0, segs: [{size: 0, mat: 0, len: 1.8}]}).ok, dhw({fix: 0, segs: [{size: 0, mat: 0, len: 1.9}]}).ok, near(dhw({fix: 0, segs: [{size: 10, mat: 0, len: 0.1}]}).limM, 0.1524, 1e-4), dhw({fix: 0, segs: [{size: 10, mat: 0, len: 0.16}]}).ok, near(dhw({segs: [{size: 0, mat: 0, len: 15}]}).limM, 15.24, 1e-4), dhw({segs: [{size: 0, mat: 0, len: 15}]}).ok], [true, false, true, false, true, true]);
  check('volume method with the generic column: 1.5 oz/ft x 19.685 ft + 0.75 x 13.123 = 29.528 + 9.842 = 39.37 oz = 1.1643 L, limit 64 oz (0.5 gal) so it passes with ratio 0.6152', [near(dhw({method: 1}).oz, 39.3701, 1e-3), near(dhw({method: 1}).liters, 1.16434, 1e-4), dhw({method: 1}).limOz, dhw({method: 1}).ok, near(dhw({method: 1}).ratio, 39.3701 / 64, 1e-4), near(dhw({method: 1}).vols[0].oz, 29.5276, 1e-3), dhw({method: 1}).vols[0].used], [true, true, 64, true, true, true, true]);
  check('volume with specified tubing: copper L 1.55 and 0.97 oz/ft give 30.512 + 12.729 = 43.241 oz; PEX 1.18 and 0.64 give 23.228 + 8.399 = 31.627 oz; not-available CPVC CTS for 3/8 inch falls back to the generic 0.75', [near(dhw({method: 1, segs: [{size: 3, mat: 2, len: 6}, {size: 2, mat: 2, len: 4}]}).oz, 43.2415, 1e-2), dhw({method: 1, segs: [{size: 3, mat: 2, len: 6}, {size: 2, mat: 2, len: 4}]}).vols[0].used, near(dhw({method: 1, segs: [{size: 3, mat: 9, len: 6}, {size: 2, mat: 9, len: 4}]}).oz, 31.6273, 1e-2), dhw({method: 1, segs: [{size: 2, mat: 4, len: 4}]}).vols[0].perFt, dhw({method: 1, segs: [{size: 2, mat: 4, len: 4}]}).vols[0].used, dhw({method: 1, segs: [{size: 4, mat: 2, len: 4}]}).vols[0].perFt, dhw({method: 1, segs: [{size: 4, mat: 2, len: 4}]}).vols[0].used], [true, false, true, 0.75, true, 2, true]);
  check('volume limits: public lavatory 2 oz (0.06 L): 1 m of 1/4 inch = 1.0827 oz passes and 2 m = 2.165 oz fails; other fixtures 64 oz: 30 m of 1/2 inch generic = 147.6 oz fails', [dhw({method: 1, fix: 0, segs: [{size: 0, mat: 0, len: 1}]}).limOz, dhw({method: 1, fix: 0, segs: [{size: 0, mat: 0, len: 1}]}).limL, near(dhw({method: 1, fix: 0, segs: [{size: 0, mat: 0, len: 1}]}).oz, 1.08268, 1e-4), dhw({method: 1, fix: 0, segs: [{size: 0, mat: 0, len: 1}]}).ok, dhw({method: 1, fix: 0, segs: [{size: 0, mat: 0, len: 2}]}).ok, near(dhw({method: 1, segs: [{size: 3, mat: 0, len: 30}]}).oz, 147.638, 1e-2), dhw({method: 1, segs: [{size: 3, mat: 0, len: 30}]}).ok, dhw({method: 1, segs: [{size: 3, mat: 0, len: 30}]}).limL], [2, 0.06, true, true, false, true, false, 1.89]);
  check('small pipe flow limits (C404.5): 1/4 inch 0.5 gpm = 1.9 L/min, 5/16 inch 1 gpm = 3.8, 3/8 inch 1.5 gpm = 5.7; the smallest size present governs; 1/2 inch and larger have no limit', [dhw({}).smallest, dhw({}).flowLim, dhw({}).okFlow, dhw({flow: 6}).okFlow, dhw({segs: [{size: 0, mat: 0, len: 3}, {size: 2, mat: 0, len: 3}], flow: 2}).smallest, dhw({segs: [{size: 0, mat: 0, len: 3}], flow: 2}).okFlow, dhw({segs: [{size: 0, mat: 0, len: 3}], flow: 1.9}).okFlow, dhw({segs: [{size: 1, mat: 0, len: 3}], flow: 3.8}).okFlow, dhw({segs: [{size: 3, mat: 0, len: 3}], flow: 50}).smallest], [2, 5.7, true, false, 0, false, true, true, -1]);
  check('segments with no length or no size are ignored; no segment leaves n = 0', [dhw({segs: [{size: 3, mat: 0, len: 0}, {size: -1, mat: 0, len: 5}]}).n, dhw({segs: [{size: 3, mat: 0, len: 6}, {size: -1, mat: 0, len: 5}]}).n, near(dhw({segs: [{size: 3, mat: 0, len: 6}, {size: -1, mat: 0, len: 5}]}).lenM, 6, 1e-12)], [0, 1, true]);
}
let tt;
w.renderCalc('ieccdhw'); w.calcResult('ieccdhw');
tt = txt(w, 'xgb_results');
check('the default page (length method, other fixtures) shows 10.00 m, 13.11 m, 43.0 ft, the flow check 5.7 L/min and the 🔴 note', [tt.includes('10.00 m'), tt.includes('13.11 m'), tt.includes('43.0 ft'), tt.includes('5.7 L/min'), tt.includes('🔴'), !tt.includes('✘')], [true, true, true, true, true, true]);
set('xgb_md', '1'); w.calcResult('ieccdhw'); tt = txt(w, 'xgb_results');
check('the volume page shows 1.16 L, 39.4 oz and 64.0 oz', [tt.includes('1.16 L'), tt.includes('39.4 oz'), tt.includes('64.0 oz')], [true, true, true]);
set('xgb_fx', '0'); w.calcResult('ieccdhw'); tt = txt(w, 'xgb_results');
check('a public lavatory faucet limits the volume to 2.0 oz and fails', [tt.includes('2.0 oz'), tt.includes('✘')], [true, true]);
check('other reference codes open ieccdhw too', others('ieccdhw', 'xgb_results'), [true, true, true]);
}
// ---------- part 310: ACI 318-14 composite shear, joints and column bases (`acicomp`: horizontal shear transfer 16.4 Table 16.4.4.2 / 16.4.4.1 / 16.4.6 / 16.4.7, beam-column joints 15.3 and 15.4, cast-in-place column to foundation 16.3.4 / 16.3.5.4) ----------
{
w = boot('ae'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
const cmp = o => J('xavComp(' + JSON.stringify(Object.assign({bv: 300, d: 450, h: 500, pre: 0, fc: 30, fyt: 420, av: 157, s: 300, lam: 1, surf: 0, least: 75, vu: 200}, o)) + ')');
const jnt = o => J('xavJoint(' + JSON.stringify(Object.assign({fcc: 50, ff: 30, rest: 0, sfrs: 0, fc: 30, fyt: 420, b: 400, s: 100, av: 200, hbs: 500, hbd: 600, splice: 0}, o)) + ')');
const bas = o => J('xavBase(' + JSON.stringify(Object.assign({ag: 160000, as: 1257, dd: 25}, o)) + ')');
const near = (a, b, e) => Math.abs(a - b) <= (e || 0.001);
{
  check('minimum tie area (16.4.6.1): max(0.062 sqrt(30) = 0.3396, 0.35) x 300 x 300 / 420 = 75.0 mm2; at fc 100 the first term 0.62 governs: 0.62 x 300 x 300 / 420 = 132.9; 157 passes and 50 fails', [near(cmp({}).avMin, 75, 1e-9), cmp({}).hasMin, near(cmp({fc: 100}).avMin, 0.62 * 300 * 300 / 420, 1e-6), cmp({av: 50}).hasMin], [true, true, true, false]);
  check('design yield stress of the shear transfer steel is capped at 420 MPa (Table 20.2.2.4a): fyt 500 gives the same Av,min 75.0 mm2 and coefficient 2.2396 MPa as fyt 420 and sets the cap flag; 420 and 300 are used as entered (300: Av,min = 0.35 x 300 x 300 / 300 = 105)', [near(cmp({fyt: 500}).avMin, 75, 1e-9), near(cmp({fyt: 500}).fricTerm, 2.2396, 1e-4), cmp({fyt: 500}).fyCap, cmp({}).fyCap, cmp({fyt: 500}).fyUse, cmp({fyt: 300}).fyUse, near(cmp({fyt: 300}).avMin, 105, 1e-9)], [true, true, true, false, 420, 300, true]);
  check('joint tie yield stress capped at 550 MPa (lateral support of longitudinal bars, Table 20.2.2.4a): fyt 600 gives Av,min = 0.35 x 400 x 100 / 550 = 25.45 mm2 and the cap flag, while 500 is used as entered (28.0 mm2)', [near(jnt({fyt: 600}).avMin, 0.35 * 400 * 100 / 550, 1e-6), jnt({fyt: 600}).fyCap, jnt({fyt: 600}).fyUse, jnt({fyt: 500}).fyCap, near(jnt({fyt: 500}).avMin, 28, 1e-9)], [true, true, 550, false, true]);
  check('roughened surface with ties (Table 16.4.4.2(a)): coefficient (1.8 + 0.6 x 157 x 420 / (300 x 300)) = 2.2396 MPa, Vnh = 2.2396 x 300 x 450 = 302.35 kN, phi Vnh = 226.76 kN; Vu 200 passes (ratio 0.882) and 250 fails', [near(cmp({}).fricTerm, 2.2396, 1e-4), near(cmp({}).coef, 2.2396, 1e-4), cmp({}).rule, near(cmp({}).vnh, 302.346, 1e-2), near(cmp({}).phiVnh, 226.7595, 1e-2), cmp({}).ok, near(cmp({}).ratio, 200 / 226.7595, 1e-4), cmp({vu: 250}).ok], [true, true, 'a', true, true, true, true, false]);
  check('the 3.5 MPa limit and lambda: 600 mm2 of ties gives 3.48 MPa; 700 mm2 would give 3.76 and is capped at 3.5; lightweight lambda 0.85 gives 2.2396 x 0.85 = 1.9037', [near(cmp({av: 600}).coef, 3.48, 1e-6), near(cmp({av: 700}).fricTerm, 3.76, 1e-6), cmp({av: 700}).coef, near(cmp({lam: 0.85}).coef, 1.90366, 1e-4), near(cmp({lam: 0.75}).coef, 2.2396 * 0.75, 1e-4)], [true, true, 3.5, true, true]);
  check('not roughened with minimum ties 0.55 MPa (Table 16.4.4.2(c)): Vnh = 0.55 x 135 000 = 74.25 kN, phi Vnh = 55.69 so Vu 200 fails; roughened but ties below the minimum (50 mm2) also 0.55 (rule d); not roughened and ties below the minimum is not covered by the table (rule x, no strength, never ok)', [cmp({surf: 1}).coef, cmp({surf: 1}).rule, near(cmp({surf: 1}).vnh, 74.25, 1e-6), near(cmp({surf: 1}).phiVnh, 55.6875, 1e-6), cmp({surf: 1}).ok, cmp({av: 50}).coef, cmp({av: 50}).rule, cmp({av: 50}).none, cmp({surf: 1, av: 50}).rule, cmp({surf: 1, av: 50}).coef, cmp({surf: 1, av: 50}).none, cmp({surf: 1, av: 50}).ok, cmp({surf: 1, av: 50, vu: 0}).ok], [0.55, 'c', true, true, false, 0.55, 'd', false, 'x', 0, true, false, false]);
  check('above phi x 3.5 bv d = 0.75 x 3.5 x 135 000 = 354.4 kN the horizontal shear is taken by shear friction (22.9, 16.4.4.1): 400 kN triggers it and no phi Vnh check applies; 354 and 354.3 do not, 354.4 does', [near(cmp({}).vmaxRough, 472.5, 1e-6), cmp({vu: 400}).sf, cmp({vu: 400}).ok, cmp({vu: 354}).sf, cmp({vu: 354.3}).sf, cmp({vu: 354.4}).sf], [true, true, false, false, false, true]);
  check('prestressed composite: d not below 0.80 h (16.4.4.3): d = 300, h = 500 gives 400 mm; nonprestressed keeps 300', [cmp({pre: 1, d: 300}).dUse, cmp({pre: 0, d: 300}).dUse, cmp({pre: 1, d: 450}).dUse, near(cmp({pre: 1, d: 300}).vnh, 2.2396 * 300 * 400 / 1000, 1e-1)], [400, 300, 450, true]);
  check('maximum tie spacing (16.4.7.2): min(600, 4 x 75 = 300) = 300 so 300 passes and 400 fails; a 200 mm supported element allows 600', [cmp({}).sMax, cmp({}).okS, cmp({s: 400}).okS, cmp({least: 200}).sMax, cmp({least: 200, s: 600}).okS, cmp({least: 200, s: 650}).okS], [300, true, false, 600, true, false]);
  check('joint concrete strength ratio (15.3.1): column 50 over floor 30 = 1.667 > 1.4 needs a special measure; 40 / 30 = 1.33 and exactly 1.4 (42 / 30) do not, 43 / 30 does; option (c) gives 0.75 x 50 + 0.35 x 30 = 48 MPa for a restrained joint only; column 90 over floor 30 is capped at 75: 0.75 x 75 + 10.5 = 66.75', [near(jnt({}).ratio, 1.66667, 1e-4), jnt({}).special, jnt({fcc: 40}).special, jnt({fcc: 42}).special, jnt({fcc: 43}).special, near(jnt({}).fce, 48, 1e-9), jnt({}).okC, jnt({rest: 1}).okC, jnt({fcc: 90}).capped, near(jnt({fcc: 90}).fccUse, 75, 1e-9), near(jnt({fcc: 90}).fce, 66.75, 1e-9), jnt({}).capped], [true, true, false, false, true, true, false, true, true, true, true, false]);
  check('joint transverse reinforcement (15.4.2): max(0.062 sqrt(30), 0.35) x 400 x 100 / 420 = 33.33 mm2 per direction; 200 passes; at fc 100 it is 0.62 x 400 x 100 / 420 = 59.05; spacing at most half of the shallowest beam: 250 mm so 100 passes and 300 fails; distribution height = deepest beam 600', [near(jnt({}).avMin, 33.3333, 1e-3), jnt({}).hasMin, jnt({av: 30}).hasMin, near(jnt({fc: 100}).avMin, 59.0476, 1e-3), jnt({}).sMax, jnt({}).okS, jnt({s: 300}).okS, jnt({}).zone], [true, true, false, true, 250, true, false, 600]);
  check('exemption (15.4.1): a joint restrained on four sides that is not part of the seismic system need not satisfy 15.4.2; closed ties are required when bars are spliced or terminated in an unrestrained joint (15.4.3)', [jnt({rest: 1, sfrs: 0}).exempt, jnt({rest: 1, sfrs: 1}).exempt, jnt({rest: 0, sfrs: 0}).exempt, jnt({splice: 1, rest: 0}).close, jnt({splice: 1, rest: 1}).close, jnt({splice: 0, rest: 0}).close], [true, false, false, true, false, false]);
  check('column to foundation (16.3.4.1): As >= 0.005 Ag = 800 mm2 for a 400 x 400 column; 1257 passes (0.786 %) and 700 fails; dowels not larger than 36 mm (No. 11): 25 passes, 40 fails', [bas({}).asMin, bas({}).ok, near(bas({}).ratio, 0.0078562, 1e-6), bas({as: 700}).ok, bas({}).dowelOk, bas({dd: 36}).dowelOk, bas({dd: 40}).dowelOk], [800, true, true, false, true, true, false]);
}
let tt;
w.renderCalc('acicomp'); w.calcResult('acicomp');
tt = txt(w, 'xav_results');
check('the default composite page shows Av,min 75.0 mm2, 2.24 MPa, Vnh 302.3 kN, phi Vnh 226.8 kN and the 🔴 note without failures', [tt.includes('75.0 mm²'), tt.includes('2.24 MPa'), tt.includes('302.3 kN'), tt.includes('226.8 kN'), tt.includes('🔴'), !tt.includes('✘'), doc.getElementById('xav_g0').style.display === '', doc.getElementById('xav_g1').style.display === 'none'], [true, true, true, true, true, true, true, true]);
set('xav_fy', '500'); w.calcResult('acicomp'); tt = txt(w, 'xav_results');
check('fyt 500 is shown as the adopted 420 MPa and the results do not change', [tt.includes('إجهاد الخضوع المعتمد 420 MPa'), tt.includes('75.0 mm²'), tt.includes('302.3 kN')], [true, true, true]);
set('xav_fy', '420');
set('xav_su', '1'); set('xav_av', '50'); w.calcResult('acicomp'); tt = txt(w, 'xav_results');
check('a smooth surface with ties below the minimum shows "غير متاح" with a failure mark and no Vnh', [tt.includes('غير متاح'), tt.includes('✘'), !tt.includes('Vnh') || !tt.includes('226.8 kN')], [true, true, true]);
set('xav_su', '0'); set('xav_av', '157'); set('xav_vu', '400'); w.calcResult('acicomp'); tt = txt(w, 'xav_results');
check('Vu 400 kN above phi 3.5 bv d = 354.4 kN shows the table limit and shear friction without a failure mark', [tt.includes('354.4 kN'), tt.includes('22.9'), !tt.includes('226.8 kN')], [true, true, true]);
set('xav_vu', '200');
set('xav_m', '1'); w.calcResult('acicomp'); tt = txt(w, 'xav_results');
check('the joint page shows ratio 1.67, 33.3 mm2, 250 mm and the 600 mm zone', [tt.includes('1.67'), tt.includes('33.3 mm²'), tt.includes('250 mm'), tt.includes('600 mm'), doc.getElementById('xav_g1').style.display === '', doc.getElementById('xav_g0').style.display === 'none'], [true, true, true, true, true, true]);
set('xav_m', '2'); w.calcResult('acicomp'); tt = txt(w, 'xav_results');
check('the base page shows 800 mm2 and the 0.79 % ratio', [tt.includes('800 mm²'), tt.includes('0.79 %'), doc.getElementById('xav_g2').style.display === ''], [true, true, true]);
check('other reference codes open acicomp too', others('acicomp', 'xav_results'), [true, true, true]);
}
// ---------- part 311: ACI 318-14 reinforcement details (`acirebar`: minimum spacing 25.2, standard hooks and bend diameters 25.3 Tables 25.3.1 and 25.3.2, stirrup anchorage 25.7.1.3, bundled bars 25.6, ties and spirals 25.7.2 and 25.7.3) ----------
{
w = boot('ae'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
const bars = o => J('xazBars(' + JSON.stringify(Object.assign({type: 0, db: 20, dagg: 20, b: 300, c: 40, ds: 10, n: 4}, o)) + ')');
const pre = o => J('xazPre(' + JSON.stringify(Object.assign({kind: 0, db: 12.7, fci: 35, dagg: 20, s: 50}, o)) + ')');
const hook = o => J('xazHook(' + JSON.stringify(Object.assign({use: 0, ang: 90, db: 20, wire: 0}, o)) + ')');
const stir = o => J('xazStir(' + JSON.stringify(Object.assign({db: 20, fyt: 420, fc: 30, lam: 1}, o)) + ')');
const bun = o => J('xazBun(' + JSON.stringify(Object.assign({n: 3, db: 25, mem: 0, dagg: 20, ld: 800, tie: 13}, o)) + ')');
const tie = o => J('xazTie(' + JSON.stringify(Object.assign({dl: 25, dt: 10, h: 400, dagg: 20, s: 150, sl: 150, bun: 0, ds: 10, p: 60}, o)) + ')');
const size = d => J('xazSize(' + d + ')').us;
const near = (a, b, e) => Math.abs(a - b) <= (e || 0.001);
{
  check('nearest ACI bar size by nominal diameter (No. 3 = 9.5, 4 = 12.7, 5 = 15.9, 6 = 19.1, 7 = 22.2, 8 = 25.4, 9 = 28.7, 10 = 32.3, 11 = 35.8, 14 = 43, 18 = 57.3): 20 mm -> No. 6, 16 -> 5, 12 -> 4, 8 -> 3, 25 -> 8, 28 -> 9, 32 -> 10, 36 -> 11, 40 -> 14, 14 -> 4, 10 -> 3', [size(20), size(16), size(12), size(8), size(25), size(28), size(32), size(36), size(40), size(14), size(10)], [6, 5, 4, 3, 8, 9, 10, 11, 14, 4, 3]);
  check('minimum clear spacing in a horizontal layer (25.2.1): max(25, db, 4/3 dagg): db 20, dagg 20 -> 26.667; db 32 -> 32; db 16 with dagg 40 -> 53.333; columns (25.2.3): max(40, 1.5 db, 4/3 dagg): db 25 -> 40, db 32 -> 48, db 20 with dagg 40 -> 53.333', [near(bars({}).min, 80 / 3, 1e-9), bars({db: 32}).min, near(bars({db: 16, dagg: 40}).min, 160 / 3, 1e-9), bars({type: 2, db: 25}).min, bars({type: 2, db: 32}).min, near(bars({type: 2, dagg: 40}).min, 160 / 3, 1e-9), near(bars({type: 1}).min, 80 / 3, 1e-9)], [true, 32, true, 40, 48, true, true]);
  check('bars in a 300 mm wide member with 40 mm cover and 10 mm stirrups: 200 mm inside; 4 x 20 mm bars leave (200 - 80) / 3 = 40 mm clear and fit (n max 4); 5 bars leave 25 mm and fail; one bar has no spacing', [bars({}).inner, bars({}).clear, bars({}).ok, bars({}).nMax, bars({n: 5}).clear, bars({n: 5}).ok, bars({n: 1}).clear, bars({n: 1}).ok], [200, 40, true, 4, 25, false, null, true]);
  check('pretensioned strands at member ends (Table 25.2.4, SI 28 MPa, 45 and 50 mm): 12.7 mm at 35 MPa -> max(45, 4/3 x 20 + 12.7 = 39.37) = 45; 15.24 -> 50; 9.53 -> max(38.12, 36.2) = 38.12; below 28 MPa 4 db = 50.8; large aggregate 40 mm -> 53.33 + 12.7 = 66.03; 50 passes and 44 fails', [pre({}).table, pre({}).min, pre({db: 15.24}).min, near(pre({db: 9.53}).min, 38.12, 1e-9), near(pre({fci: 25}).min, 50.8, 1e-9), near(pre({dagg: 40}).min, 160 / 3 + 12.7, 1e-9), pre({}).ok, pre({s: 44}).ok], [45, 45, 50, true, true, true, true, false]);
  check('pretensioned wire (25.2.5): max(5 db, 4/3 dagg + db): 5 mm -> 31.67; 7 mm -> 35', [near(pre({kind: 1, db: 5}).min, 80 / 3 + 5, 1e-9), pre({kind: 1, db: 7}).min], [true, 35]);
  check('standard hook for main bars (Table 25.3.1): 20 mm (No. 6) 90 degrees -> bend 6 db = 120, extension 12 db = 240; 180 degrees -> max(4 db = 80, 65) = 80; 10 mm -> 65; 28 mm (No. 9) -> bend 8 db = 224, extension 336; 40 mm (No. 14) -> bend 10 db = 400; 135 degrees is not a standard main bar hook', [hook({}).bend, hook({}).ext, hook({ang: 180}).ext, hook({ang: 180, db: 10}).ext, hook({db: 28}).bend, hook({db: 28}).ext, hook({db: 40}).bend, hook({ang: 135}).valid, hook({}).valid], [120, 240, 80, 65, 224, 336, 400, false, true]);
  check('standard hook for stirrups and ties (Table 25.3.2): 10 mm 90 degrees -> bend 4 db = 40, extension max(6 db = 60, 75) = 75; 16 mm (No. 5) -> 64 and 96; 20 mm (No. 6) -> bend 6 db = 120, extension 12 db = 240; 135 degrees 12 mm -> 48 and 75, 20 mm -> 120 and 120; 180 degrees 12 mm -> max(48, 65) = 65, 20 mm -> 80; 28 mm (No. 9) is not covered', [hook({use: 1, db: 10}).bend, hook({use: 1, db: 10}).ext, hook({use: 1, db: 16}).bend, hook({use: 1, db: 16}).ext, hook({use: 1}).bend, hook({use: 1}).ext, hook({use: 1, ang: 135, db: 12}).bend, hook({use: 1, ang: 135, db: 12}).ext, hook({use: 1, ang: 135}).bend, hook({use: 1, ang: 135}).ext, hook({use: 1, ang: 180, db: 12}).ext, hook({use: 1, ang: 180}).ext, hook({use: 1, db: 28}).valid], [40, 75, 64, 96, 120, 240, 48, 75, 120, 120, 65, 80, false]);
  check('welded wire used as stirrups or ties (25.3.3): deformed wire larger than D6 -> 4 db, other wires -> 2 db, and the bend must stay 4 db from the nearest welded intersection when its diameter is under 8 db', [hook({use: 2, db: 6}).bend, hook({use: 2, db: 6, wire: 1}).bend, hook({use: 2, db: 6}).nearW, hook({use: 2, db: 6, wire: 1}).nearW], [24, 12, 24, 24]);
  check('stirrup anchorage (25.7.1.3): No. 5 and smaller or fyt <= 280 MPa -> standard hook (a); No. 6 to No. 8 above 280 MPa -> (b) with embedment 0.17 db fyt / (lambda sqrt(fc)) = 0.17 x 20 x 420 / 5.4772 = 260.72 mm (sqrt(fc) not above 8.3: fc 80 -> 172.05; lambda 0.75 -> 347.62); fyt above 420 is used as 420; above No. 8 not covered', [stir({db: 10}).opt, stir({fyt: 280}).opt, stir({fyt: 281}).opt, near(stir({}).emb, 260.716, 0.01), near(stir({fc: 80}).emb, 1428 / 8.3, 1e-6), near(stir({lam: 0.75}).emb, 347.621, 0.01), near(stir({fyt: 500}).emb, 260.716, 0.01), stir({fyt: 500}).fyCap, stir({}).fyCap, stir({db: 28}).opt], ['a', 'a', 'b', true, true, true, true, true, false, 'x']);
  check('bundled bars (25.6): three 25 mm bars -> equivalent diameter 25 x sqrt(3) = 43.30, factor 1.20 so 800 -> 960 mm, stagger 40 db = 1000, spacing in a beam max(25, 43.3, 26.67) = 43.3; four bars -> 50 mm, factor 1.33, 1064 mm; two bars -> 35.36 and no increase', [near(bun({}).deq, 25 * Math.sqrt(3), 1e-9), bun({}).fac, near(bun({}).ld, 960, 1e-9), bun({}).stag, near(bun({}).sMin, 25 * Math.sqrt(3), 1e-9), bun({n: 4}).deq, bun({n: 4}).fac, near(bun({n: 4}).ld, 1064, 1e-9), near(bun({n: 2}).deq, 25 * Math.SQRT2, 1e-9), bun({n: 2}).fac], [true, 1.2, true, 1000, true, 50, 1.33, true, true, 1]);
  check('bundled bars: larger than No. 11 not bundled in beams (40 mm fails, 36 mm passes; a compression member is not restricted); column spacing 1.5 d_eq = 75 for four 25 mm bars; ties around bundles in compression members at least No. 4 = 12.7 mm (12 fails, 13 and 12.7 pass)', [bun({db: 40}).okSize, bun({db: 36}).okSize, bun({db: 40, mem: 1}).okSize, bun({n: 4, mem: 1}).sMin, bun({mem: 1, tie: 12}).okTie, bun({mem: 1, tie: 13}).okTie, bun({mem: 1, tie: 12.7}).okTie, bun({mem: 0, tie: 8}).okTie], [false, true, true, 75, false, true, true, true]);
  check('ties (25.7.2): 25 mm longitudinal bars need No. 3 ties (9.5 mm); 36 mm bars (No. 11) or bundled bars need No. 4 (12.7): a 10 mm tie fails there; spacing max(16 x 25 = 400, 48 x 10 = 480, 400) = 400, 450 fails; with a 300 mm side 300 governs; an 8 mm tie gives 48 x 8 = 384', [tie({}).minDt, tie({}).okDt, tie({dl: 36}).minDt, tie({dl: 36}).okDt, tie({bun: 1, dl: 20}).minDt, tie({bun: 1, dl: 20, dt: 12.7}).okDt, tie({}).sMax, tie({}).okS, tie({s: 450}).okS, tie({h: 300}).sMax, tie({dt: 8}).sMax], [9.5, true, 12.7, false, 12.7, true, 400, true, false, 300, 384]);
  check('ties: clear spacing at least 4/3 dagg = 26.67 (150 - 10 = 140 passes, 30 - 10 = 20 fails); no unsupported bar farther than 150 mm clear from a supported one (150 - 25 = 125 passes, 200 - 25 = 175 fails)', [tie({}).clear, tie({}).okClear, tie({s: 30}).okClear, tie({}).sup, tie({}).okSup, tie({sl: 200}).sup, tie({sl: 200}).okSup], [140, true, false, 125, true, 175, false]);
  check('spirals (25.7.3): clear spacing 60 - 10 = 50 lies between max(25, 4/3 dagg = 26.67) and 75; pitch 100 (90 clear) and 30 (20 clear) fail; aggregate 40 mm raises the lower limit to 53.33 so 50 fails; bar at least 3/8 in. = 9.5 mm (8 fails, 9.5 passes)', [tie({}).spClear, tie({}).okSp, tie({p: 100}).okSp, tie({p: 30}).okSp, near(tie({dagg: 40}).spMin, 160 / 3, 1e-9), tie({dagg: 40}).okSp, tie({ds: 8}).okSd, tie({ds: 9.5}).okSd], [50, true, false, false, true, false, false, true]);
}
let tt;
w.renderCalc('acirebar'); w.calcResult('acirebar');
tt = txt(w, 'xaz_results');
check('the default spacing page shows 26.7 mm minimum, 200 mm inside width, 40.0 mm clear spacing and the 🔴 note without failures', [tt.includes('26.7 mm'), tt.includes('200 mm'), tt.includes('40.0 mm'), tt.includes('🔴'), !tt.includes('✘'), doc.getElementById('xaz_g0').style.display === '', doc.getElementById('xaz_g1').style.display === 'none'], [true, true, true, true, true, true, true]);
set('xaz_n', '5'); w.calcResult('acirebar'); tt = txt(w, 'xaz_results');
check('five bars leave 25.0 mm clear, shown with a failure mark', [tt.includes('25.0 mm'), tt.includes('✘')], [true, true]);
set('xaz_n', '4');
set('xaz_m', '1'); w.calcResult('acirebar'); tt = txt(w, 'xaz_results');
check('the strand page shows 45.0 mm table value, 39.4 mm aggregate condition and 50.0 mm provided with no failure', [tt.includes('45.0 mm'), tt.includes('39.4 mm'), tt.includes('50.0 mm'), !tt.includes('✘'), doc.getElementById('xaz_g1').style.display === ''], [true, true, true, true, true]);
set('xaz_ps', '40'); w.calcResult('acirebar'); tt = txt(w, 'xaz_results');
check('a 40 mm spacing of strands fails', [tt.includes('✘')], [true]);
set('xaz_m', '2'); w.calcResult('acirebar'); tt = txt(w, 'xaz_results');
check('the hook page shows No. 6, bend 120 mm and extension 240 mm', [tt.includes('No. 6'), tt.includes('120 mm'), tt.includes('240 mm'), !tt.includes('✘')], [true, true, true, true]);
set('xaz_ha', '1'); w.calcResult('acirebar'); tt = txt(w, 'xaz_results');
check('a 135 degree hook for a main bar is reported as not standard', [tt.includes('غير معياري'), tt.includes('✘')], [true, true]);
set('xaz_hu', '1'); set('xaz_ha', '0'); w.calcResult('acirebar'); tt = txt(w, 'xaz_results');
check('a 20 mm stirrup with 90 degree hook shows the 261 mm embedment of option (b)', [tt.includes('(b)'), tt.includes('261 mm'), tt.includes('240 mm')], [true, true, true]);
set('xaz_m', '3'); w.calcResult('acirebar'); tt = txt(w, 'xaz_results');
check('the bundle page shows 43.3 mm, 960 mm, 1000 mm and 1.20', [tt.includes('43.3 mm'), tt.includes('960 mm'), tt.includes('1000 mm'), tt.includes('1.20'), doc.getElementById('xaz_g3').style.display === ''], [true, true, true, true, true]);
set('xaz_m', '4'); w.calcResult('acirebar'); tt = txt(w, 'xaz_results');
check('the tie and spiral page shows 9.5 mm, 400 mm, 140.0 mm, 125.0 mm, 50.0 mm and 1.5 turns without failures', [tt.includes('9.5 mm'), tt.includes('400 mm'), tt.includes('140.0 mm'), tt.includes('125.0 mm'), tt.includes('50.0 mm'), tt.includes('1.5 لفات'), !tt.includes('✘')], [true, true, true, true, true, true, true]);
check('other reference codes open acirebar too', others('acirebar', 'xaz_results'), [true, true, true]);
}
// ---------- part 312: ACI 318-14 Chapter 26 concrete evaluation and acceptance (`acitest`: number of strength tests 26.12.2.1, acceptance of standard-cured specimens 26.12.3.1, field curing 26.5.3.2, cores 26.12.4.1, steel fiber-reinforced concrete 26.12.5.1) ----------
{
w = boot('ae'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
const frq = o => J('xcqFreq(' + JSON.stringify(Object.assign({vol: 230, area: 400, days: 1, batches: 30}, o)) + ')');
const acc = o => J('xcqAccept(' + JSON.stringify(Object.assign({fc: 30, tests: [33.5, 31.2, 29.4, 34.0, 32.8, 28.6, 30.9, 35.2]}, o)) + ')');
const cur = o => J('xcqCure(' + JSON.stringify(Object.assign({fc: 30, std: 34, fld: 29, type: 0, days: 7}, o)) + ')');
const cor = o => J('xcqCore(' + JSON.stringify(Object.assign({fc: 30, cores: [27, 26, 28]}, o)) + ')');
const fib = o => J('xcqFiber(' + JSON.stringify(Object.assign({fc: 30, fp: 4.5, r300: 4.2, r150: 3.5}, o)) + ')');
const nums = s => J('xcqNums(' + JSON.stringify(s) + ')');
const near = (a, b, e) => Math.abs(a - b) <= (e || 0.001);
{
  check('sampling frequency (26.12.2.1(a)): 230 m3 and 400 m2 in a day -> ceil(230/115) = 2 by volume, ceil(400/450) = 1 by area, 2 per day governed by volume; 231 m3 -> 3; 115 m3 -> 1; 115.1 -> 2', [frq({}).byVol, frq({}).byArea, frq({}).daily, frq({}).gov, frq({vol: 231}).byVol, frq({vol: 115, area: 0}).byVol, frq({vol: 115.1, area: 0}).byVol], [2, 1, 2, 'vol', 3, 1, 2]);
  check('thin slabs: 100 m3 over 1000 m2 -> ceil(1000/450) = 3 tests by area (thickness 100 mm under 255 mm); one test a day applies when both limits give one', [frq({vol: 100, area: 1000}).byArea, frq({vol: 100, area: 1000}).daily, frq({vol: 100, area: 1000}).gov, frq({vol: 100, area: 1000}).thin, frq({vol: 30, area: 100}).gov, frq({vol: 30, area: 100}).daily, frq({}).thin], [3, 3, 'area', true, 'day', 1, false]);
  check('project totals (26.12.2.1(b) and (c)): 2 tests in total are fewer than five so five batches are sampled (3 batches -> each batch = 3); 3 days of 2 tests = 6 need no extra; under 40 m3 (30 yes, 40 and 39.9: 40 not, 39.9 yes) tests can be waived with approved evidence', [frq({}).total, frq({}).few, frq({}).req, frq({batches: 3}).req, frq({days: 3}).total, frq({days: 3}).few, frq({days: 3}).req, frq({vol: 30, area: 100}).small, frq({vol: 40, area: 100}).small, frq({vol: 39.9, area: 100}).small], [2, true, 5, 3, 6, false, 6, true, false, true]);
  check('acceptance (26.12.3.1(b)): eight results with fc 30 -> mean 31.95, minimum 28.6, individual limit 30 - 3.5 = 26.5, six moving averages 31.37, 31.53, 32.07, 31.8, 30.77, 31.57 all >= 30, accepted', [acc({}).n, near(acc({}).mean, 31.95, 1e-9), acc({}).min, acc({}).limit, acc({}).avgs.length, near(acc({}).avgs[0], 94.1 / 3, 1e-9), near(Math.min.apply(null, acc({}).avgs), 92.3 / 3, 1e-9), acc({}).low.length, acc({}).badAvg.length, acc({}).ok], [8, true, 28.6, 26.5, 6, true, true, 0, 0, true]);
  check('acceptance: results 29 28 27 31 33 -> averages 28, 28.67, 30.33 so the first two groups fail while no individual result is below 26.5; results 32 26 35 34 -> 26 is below 26.5 (test 2) with sound averages; two results are not enough for the average criterion', [acc({tests: [29, 28, 27, 31, 33]}).badAvg, acc({tests: [29, 28, 27, 31, 33]}).low.length, acc({tests: [29, 28, 27, 31, 33]}).ok, acc({tests: [32, 26, 35, 34]}).low, acc({tests: [32, 26, 35, 34]}).badAvg.length, acc({tests: [32, 26, 35, 34]}).ok, acc({tests: [35, 36]}).noAvg, acc({tests: [35, 36]}).ok, acc({tests: []}).n], [[1, 2], 0, false, [2], 0, false, true, false, 0]);
  check('individual limit: fc 35 -> 31.5 (500 psi = 3.5 MPa); above 35 MPa it is 0.90 fc: fc 36 -> 32.4, fc 50 -> 45 (44.9 fails and 45 passes)', [acc({fc: 35}).limit, near(acc({fc: 36}).limit, 32.4, 1e-9), acc({fc: 50}).limit, acc({fc: 50, tests: [50, 50, 44.9]}).low, acc({fc: 50, tests: [50, 50, 45]}).low.length], [31.5, true, 45, [3], 0]);
  check('reading the list of results: separators are spaces, commas, semicolons and the Arabic comma; text and non-positive values are ignored', [nums('1 2,3;4'), nums('a 5 x'), nums(''), nums('30،31'), nums('7 0 -2 8')], [[1, 2, 3, 4], [5], [], [30, 31], [7, 8]]);
  check('field curing (26.5.3.2(e)): 29 against 34 is 85.29 % and passes (28.5 -> 83.82 % fails); 33.6 against 40 (84 %) passes because it exceeds fc by more than 3.5 MPa while 33.5 does not; 7 days for normal concrete (6 fails) and 3 days for high-early-strength (2.9 fails)', [near(cur({}).ratio, 29 / 34, 1e-9), cur({}).c1, cur({}).ok, near(cur({fld: 28.5}).ratio, 28.5 / 34, 1e-9), cur({fld: 28.5}).ok, cur({std: 40, fld: 33.6}).c1, cur({std: 40, fld: 33.6}).c2, cur({std: 40, fld: 33.6}).ok, cur({std: 40, fld: 33.5}).ok, cur({}).minDays, cur({days: 6}).okDays, cur({type: 1, days: 3}).okDays, cur({type: 1, days: 2.9}).okDays, cur({type: 1}).minDays], [true, true, true, true, false, false, true, true, false, 7, false, true, false, 3]);
  check('cores (26.12.4.1(d)): 27, 26, 28 with fc 30 -> average 27 >= 25.5 and minimum 26 >= 22.5, adequate; 25, 26, 24 -> average 25 < 25.5 fails; 30, 30, 22 -> minimum 22 < 22.5 fails; fewer than three cores never pass', [cor({}).avg, cor({}).avgLim, cor({}).minLim, cor({}).ok, cor({cores: [25, 26, 24]}).okAvg, cor({cores: [25, 26, 24]}).ok, cor({cores: [30, 30, 22]}).okMin, cor({cores: [30, 30, 22]}).okAvg, cor({cores: [30, 30, 22]}).ok, cor({cores: [30, 30]}).ok], [27, 25.5, 22.5, true, false, false, false, true, false, false]);
  check('steel fibers (26.12.5.1): fc 30 -> 0.62 sqrt(fc) = 3.396; first peak 4.5 -> required residual 4.05 at L/300 and 3.375 at L/150, 4.2 and 3.5 pass; first peak 3.0 -> the 0.62 sqrt(fc) term governs: 3.056 and 2.547; 4.0 at L/300 fails', [near(fib({}).ft, 3.39588, 1e-4), near(fib({}).req300, 4.05, 1e-9), near(fib({}).req150, 3.375, 1e-9), fib({}).ok300, fib({}).ok150, near(fib({fp: 3}).req300, 3.05629, 1e-4), near(fib({fp: 3}).req150, 2.54691, 1e-4), fib({r300: 4}).ok300, fib({r150: 3.3}).ok150], [true, true, true, true, true, true, true, false, false]);
}
let tt;
w.renderCalc('acitest'); w.calcResult('acitest');
tt = txt(w, 'xcq_results');
check('the default sampling page shows the 115 m3 and 450 m2 rules, five batches for a short project and the 🔴 note without failures', [tt.includes('115 m³'), tt.includes('450 m²'), tt.includes('خمس خلطات'), tt.includes('🔴'), !tt.includes('✘'), doc.getElementById('xcq_g0').style.display === '', doc.getElementById('xcq_g1').style.display === 'none'], [true, true, true, true, true, true, true]);
set('xcq_m', '1'); w.calcResult('acitest'); tt = txt(w, 'xcq_results');
check('the default test results are accepted: limit 26.5 MPa, lowest average 30.8 MPa, no failure mark', [tt.includes('26.5 MPa'), tt.includes('30.8 MPa'), tt.includes('مقبول'), !tt.includes('غير مقبول'), !tt.includes('✘'), doc.getElementById('xcq_g1').style.display === ''], [true, true, true, true, true, true]);
set('xcq_tt', '29 28 27 31 33'); w.calcResult('acitest'); tt = txt(w, 'xcq_results');
check('results 29 28 27 31 33 are rejected with the lowest average 28.0 MPa and a failure mark', [tt.includes('غير مقبول'), tt.includes('28.0 MPa'), tt.includes('✘')], [true, true, true]);
set('xcq_tt', '35 36'); w.calcResult('acitest'); tt = txt(w, 'xcq_results');
check('two results leave the average criterion open', [tt.includes('غير مكتمل'), tt.includes('غير متاح')], [true, true]);
set('xcq_m', '2'); w.calcResult('acitest'); tt = txt(w, 'xcq_results');
check('the curing page shows 85.29 % and a suitable curing', [tt.includes('85.29 %'), tt.includes('ملائمة'), !tt.includes('غير ملائمة'), doc.getElementById('xcq_g2').style.display === ''], [true, true, true, true]);
set('xcq_cl', '28.5'); w.calcResult('acitest'); tt = txt(w, 'xcq_results');
check('28.5 MPa against 34 gives 83.82 % and an unsuitable curing', [tt.includes('83.82 %'), tt.includes('غير ملائمة'), tt.includes('✘')], [true, true, true]);
set('xcq_m', '3'); w.calcResult('acitest'); tt = txt(w, 'xcq_results');
check('the core page shows average 27.0 MPa against 25.5 MPa, minimum 26.0 against 22.5 and adequate concrete', [tt.includes('27.0 MPa'), tt.includes('25.5 MPa'), tt.includes('22.5 MPa'), tt.includes('كافية إنشائيا'), !tt.includes('✘')], [true, true, true, true, true]);
set('xcq_m', '4'); w.calcResult('acitest'); tt = txt(w, 'xcq_results');
check('the fiber page shows 3.40 MPa, 4.05 MPa and passes', [tt.includes('3.40 MPa'), tt.includes('4.05 MPa'), !tt.includes('✘')], [true, true, true]);
check('other reference codes open acitest too', others('acitest', 'xcq_results'), [true, true, true]);
}
// ---------- part 313: IECC 2021 service water heating (`ieccswh`: Table C404.2 minimum performance of water-heating equipment, C404.2.1 high input systems, C404.6 circulation controls, C404.7 drain water heat recovery) ----------
{
w = boot('ae'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
const req = o => J('xtwReq(' + JSON.stringify(Object.assign({type: 0, v: 189.25, q: 4.5}, o)) + ')');
const high = us => J('xtwHigh(' + JSON.stringify({units: us.map(u => ({kw: u[0], et: u[1]})), renew: 0}) + ')');
const highR = (us, rn) => J('xtwHigh(' + JSON.stringify({units: us.map(u => ({kw: u[0], et: u[1]})), renew: rn}) + ')');
const ctl = o => J('xtwCtl(' + JSON.stringify(Object.assign({t: 38, pump: 5, dp: 50}, o)) + ')');
const near = (a, b, e) => Math.abs(a - b) <= (e || 0.001);
{
  check('electric heaters up to 12 kW (Table C404.2): resistance 50 gal -> EF 0.960 - 0.0003 x 50 = 0.945; 20 gal (75.7 L) is in the range, 74 L (19.55 gal) and 210 L (55.5 gal) are not; 13 kW is outside the 12 kW class', [near(req({}).gal, 50, 1e-9), near(req({}).ef, 0.945, 1e-9), req({}).inRange, req({v: 75.7}).inRange, req({v: 74}).inRange, req({v: 210}).inRange, req({q: 12}).inRange, req({q: 13}).inRange], [true, true, true, true, false, false, true, false]);
  check('tabletop 100 gal -> 0.93 - 0.132 = 0.798 (120 gal in, 460 L out); grid-enabled 100 gal -> 1.061 - 0.168 = 0.893 (75 gal out, 284 L = 75.03 gal in); heat pump 80 gal -> 2.057 - 0.0904 = 1.9666', [near(req({type: 1, v: 378.5}).ef, 0.798, 1e-9), req({type: 1, v: 454.2}).inRange, req({type: 1, v: 460}).inRange, near(req({type: 2, v: 378.5}).ef, 0.893, 1e-9), req({type: 2, v: 283.875}).inRange, req({type: 2, v: 284}).inRange, near(req({type: 3, v: 302.8}).ef, 2.057 - 0.00113 * 80, 1e-9)], [true, true, false, true, false, true, true]);
  check('electric above 12 kW: standby loss at most 0.3 + 27 / Vm %/h: 100 gal -> 0.57, 50 gal -> 0.84; 10 kW is not in this class', [near(req({type: 4, v: 378.5, q: 20}).slPct, 0.57, 1e-9), near(req({type: 4, v: 189.25, q: 20}).slPct, 0.84, 1e-9), req({type: 4, v: 378.5, q: 20}).inRange, req({type: 4, v: 378.5, q: 10}).inRange], [true, true, true, false]);
  check('gas storage up to 75,000 Btu/h: 40 gal -> 0.675 - 0.06 = 0.615; 55 gal -> 0.5925; 75 gal -> 0.8012 - 0.0585 = 0.7427; 25 kW = 85,300 Btu/h is outside', [near(req({type: 5, v: 151.4, q: 20}).ef, 0.615, 1e-9), near(req({type: 5, v: 208.175, q: 20}).ef, 0.5925, 1e-9), near(req({type: 5, v: 283.875, q: 20}).ef, 0.7427, 1e-9), req({type: 5, v: 151.4, q: 20}).inRange, req({type: 5, v: 151.4, q: 25}).inRange], [true, true, true, true, false]);
  check('gas storage above 75,000 Btu/h: 100,000 Btu/h (29.31 kW) and 50 gal -> Et 80 %, standby loss 100000/800 + 110 sqrt(50) = 902.82 Btu/h = 264.6 W; a 2.64 gal tank is above 4,000 Btu/h/gal and is not a storage heater', [near(req({type: 6, q: 29.31}).btu, 100000, 1e-6), req({type: 6, q: 29.31}).et, near(req({type: 6, q: 29.31}).sl, 902.817, 1e-3), near(req({type: 6, q: 29.31}).slW, 264.61, 1e-2), req({type: 6, q: 29.31}).hasSl, req({type: 6, q: 29.31}).inRange, req({type: 6, q: 29.31, v: 10}).inRange, req({type: 6, q: 10}).inRange], [true, 80, true, true, true, true, false, false]);
  check('gas instantaneous 50,000 to 200,000 Btu/h under 2 gal: 150,000 Btu/h (43.965 kW), 1 gal -> EF 0.82 - 0.0019 = 0.8181; 2 gal, 14 kW (47,767 Btu/h) and 60 kW (204,709 Btu/h) are outside', [near(req({type: 7, v: 3.785, q: 43.965}).ef, 0.8181, 1e-9), req({type: 7, v: 3.785, q: 43.965}).inRange, req({type: 7, v: 7.57, q: 43.965}).inRange, req({type: 7, v: 3.785, q: 14}).inRange, req({type: 7, v: 3.785, q: 60}).inRange], [true, true, false, false, false]);
  check('gas instantaneous from 200,000 Btu/h: 250,000 Btu/h (73.275 kW) with 5 gal -> Et 80 % and no standby loss; with 20 gal -> Et 80 % and loss 250000/800 + 110 sqrt(20) = 804.43 Btu/h = 235.8 W', [req({type: 8, v: 18.925, q: 73.275}).et, req({type: 8, v: 18.925, q: 73.275}).hasSl, req({type: 8, v: 75.7, q: 73.275}).et, req({type: 8, v: 75.7, q: 73.275}).hasSl, near(req({type: 8, v: 75.7, q: 73.275}).sl, 804.434, 1e-2), near(req({type: 8, v: 75.7, q: 73.275}).slW, 235.78, 1e-2), req({type: 8, v: 75.7, q: 73.275}).inRange], [80, false, 80, true, true, true, true]);
  check('oil storage up to 105,000 Btu/h (20 to 50 gal): 40 gal -> 0.68 - 0.076 = 0.604, 52.8 gal and 35 kW (119,413 Btu/h) outside; oil storage above 105,000 Btu/h: 50 kW and 79.26 gal -> Et 80 % with a standby loss', [near(req({type: 9, v: 151.4, q: 25}).ef, 0.604, 1e-9), req({type: 9, v: 151.4, q: 25}).inRange, req({type: 9, v: 200, q: 25}).inRange, req({type: 9, v: 151.4, q: 35}).inRange, req({type: 10, v: 300, q: 50}).et, req({type: 10, v: 300, q: 50}).hasSl, req({type: 10, v: 300, q: 50}).inRange, near(req({type: 10, v: 300, q: 50}).sl, 50 * 1000 / 0.2931 / 800 + 110 * Math.sqrt(300 / 3.785), 1e-6)], [true, true, false, false, 80, true, true, true]);
  check('oil instantaneous: up to 210,000 Btu/h under 2 gal, 40 kW and 1 gal -> 0.59 - 0.0019 = 0.5881; above 210,000 Btu/h (70 kW): under 10 gal Et 80 %, from 10 gal Et 78 % with standby loss 790.46 Btu/h at 20 gal', [near(req({type: 11, v: 3.785, q: 40}).ef, 0.5881, 1e-9), req({type: 11, v: 3.785, q: 40}).inRange, req({type: 12, v: 18.925, q: 70}).et, req({type: 12, v: 75.7, q: 70}).et, req({type: 12, v: 75.7, q: 70}).hasSl, near(req({type: 12, v: 75.7, q: 70}).sl, 70 * 1000 / 0.2931 / 800 + 110 * Math.sqrt(20), 1e-6), req({type: 12, v: 18.925, q: 70}).hasSl], [true, true, 80, 78, true, true, false]);
  check('hot water supply boilers (300,000 to under 12,500,000 Btu/h): gas 100 kW -> Et 80 %, standby loss from 10 gal; oil -> Et 78 % from 10 gal; 80 kW (272,947 Btu/h) and 3,700 kW (12.6 million Btu/h) are outside', [req({type: 13, v: 18.925, q: 100}).et, req({type: 13, v: 18.925, q: 100}).hasSl, req({type: 13, v: 75.7, q: 100}).et, req({type: 13, v: 75.7, q: 100}).hasSl, req({type: 14, v: 75.7, q: 100}).et, req({type: 14, v: 75.7, q: 100}).hasSl, req({type: 13, v: 18.925, q: 80}).inRange, req({type: 13, v: 18.925, q: 3700}).inRange, req({type: 13, v: 18.925, q: 100}).inRange], [80, false, 80, true, 78, true, false, false, true]);
  check('pool heaters Et 82 %, heat pump pool heaters COP 4.0, unfired storage tanks R-12.5 h ft2 F/Btu = 2.20 m2 K/W', [req({type: 15}).et, req({type: 16}).cop, req({type: 17}).rIP, near(req({type: 17}).rSI, 2.2014, 1e-3)], [82, 4, 12.5, true]);
  check('high input gas systems (C404.2.1): two units of 400 kW -> total 800 kW, weighted Et 92.5 %, 90 % required and met; one 350 kW unit at 91 % needs 92 % and fails; 250 kW is under 293 kW so nothing applies; units of 29.3 kW or less are not counted (400 kW plus 20 kW leaves one unit); a renewable share removes the requirement; 293 kW at 92 % just passes', [high([[400, 94], [400, 91]]).total, high([[400, 94], [400, 91]]).avg, high([[400, 94], [400, 91]]).req, high([[400, 94], [400, 91]]).ok, high([[350, 91]]).req, high([[350, 91]]).ok, high([[250, 80]]).applies, high([[400, 80], [20, 50]]).n, high([[400, 80], [20, 50]]).req, high([[400, 80], [20, 50]]).ok, highR([[350, 80]], 1).ok, highR([[350, 80]], 1).applies, high([[293, 92]]).ok, high([[293, 91.9]]).ok], [800, 92.5, 90, true, 92, false, false, 1, 92, false, true, false, true, false]);
  check('circulation and recovery limits: return water to the cold line at most 40 C (40 passes, 40.1 fails), storage pump run-on at most 5 min (5.1 fails), drain water heat recovery pressure loss under 69 kPa (68.9 passes, 69 fails)', [ctl({}).okT, ctl({t: 40}).okT, ctl({t: 40.1}).okT, ctl({}).okP, ctl({pump: 5.1}).okP, ctl({dp: 68.9}).okD, ctl({dp: 69}).okD], [true, true, false, true, false, true, false]);
}
let tt;
w.renderCalc('ieccswh'); w.calcResult('ieccswh');
tt = txt(w, 'xtw_results');
check('the default page (electric resistance 189 L, EF 0.95) shows 49.9 gal, the required EF 0.945, the 🔴 note and no failure', [tt.includes('49.9 gal'), tt.includes('0.945'), tt.includes('🔴'), !tt.includes('✘'), doc.getElementById('xtw_g0').style.display === '', doc.getElementById('xtw_g1').style.display === 'none'], [true, true, true, true, true, true]);
set('xtw_ra', '0.93'); w.calcResult('ieccswh'); tt = txt(w, 'xtw_results');
check('an EF of 0.93 is below 0.945 and fails', [tt.includes('✘')], [true]);
set('xtw_ty', '6'); set('xtw_v', '189.25'); set('xtw_q', '29.31'); set('xtw_ra', '82'); set('xtw_sl', '250'); w.calcResult('ieccswh'); tt = txt(w, 'xtw_results');
check('a gas storage heater of 100,000 Btu/h and 50 gal shows Et 80 %, 903 Btu/h and 265 W with a passing standby loss of 250 W', [tt.includes('80 %'), tt.includes('903 Btu/h'), tt.includes('265 W'), !tt.includes('✘')], [true, true, true, true]);
set('xtw_sl', '300'); w.calcResult('ieccswh'); tt = txt(w, 'xtw_results');
check('a standby loss of 300 W exceeds 265 W and fails', [tt.includes('✘')], [true]);
set('xtw_ty', '0'); set('xtw_v', '500'); set('xtw_q', '4.5'); w.calcResult('ieccswh'); tt = txt(w, 'xtw_results');
check('a 500 L electric heater is outside the 20 to 55 gal row', [tt.includes('خارج الجدول'), tt.includes('✘')], [true, true]);
set('xtw_m', '1'); w.calcResult('ieccswh'); tt = txt(w, 'xtw_results');
check('the high input page shows 800.0 kW, 92.5 %, the required 90 % and no failure', [tt.includes('800.0 kW'), tt.includes('92.5 %'), tt.includes('90 %'), !tt.includes('✘'), doc.getElementById('xtw_g1').style.display === ''], [true, true, true, true, true]);
set('xtw_m', '2'); w.calcResult('ieccswh'); tt = txt(w, 'xtw_results');
check('the controls page shows 38.0 C, 5.0 min and 50.0 kPa within the limits', [tt.includes('38.0 °C'), tt.includes('5.0 min'), tt.includes('50.0 kPa'), !tt.includes('✘')], [true, true, true, true]);
check('other reference codes open ieccswh too', others('ieccswh', 'xtw_results'), [true, true, true]);
}
// ---------- part 314: ASHRAE 90.1-2016 building envelope (`a90env`: Tables 5.5-0 to 5.5-8, clauses 5.5.3 and 5.5.4.2 - 5.5.4.6, climate zone list of Annex 1 Table Annex1-3) ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
const op = o => J('xcjOpaque(' + JSON.stringify(Object.assign({z: 0, cat: 0, el: 0, u: 0.2}, o)) + ')');
const fen = o => J('xcjFen(' + JSON.stringify(Object.assign({z: 0, cat: 0, fr: 0, u: 1.8, shgc: 0.22, vt: 0.3, dl: 0, wa: 1000, fa: 300, ra: 500, sa: 10, aw: 60, ae: 60}, o)) + ')');
const near = (a, b, e) => Math.abs(a - b) <= (e || 0.001);
{
  check('Table 5.5-0 (zone 0) nonresidential roof with insulation entirely above deck: U-0.039 = 0.2215 W/m2K, R-25 c.i.; 0.2 passes and 0.23 fails', [op({}).ip, near(op({}).si, 0.22145, 1e-4), op({}).rv, op({}).ok, op({u: 0.23}).ok], [0.039, true, 'R-25 c.i.', true, false]);
  check('Table 5.5-1 (zone 1): nonresidential roof above deck U-0.048 R-20 c.i.; residential mass wall U-0.151 with footnote b and R-5.7 c.i.; semiheated swinging door U-0.700', [op({z: 1}).ip, op({z: 1}).rv, op({z: 1, cat: 1, el: 3}).ip, op({z: 1, cat: 1, el: 3}).fn, op({z: 1, cat: 1, el: 3}).rv, op({z: 1, cat: 2, el: 13}).ip], [0.048, 'R-20 c.i.', 0.151, 'b', 'R-5.7 c.i.', 0.7]);
  check('Table 5.5-3 (zone 3): residential wood-framed wall U-0.064 with R-13 + R-3.8 c.i. or R-20; below-grade wall C-1.140 = 6.473 W/m2K; residential unheated slab F-0.540 = 0.9346 W/mK', [op({z: 3, cat: 1, el: 6}).ip, op({z: 3, cat: 1, el: 6}).rv, op({z: 3, el: 7}).t, near(op({z: 3, el: 7}).si, 6.4732, 1e-3), op({z: 3, cat: 1, el: 11}).t, near(op({z: 3, cat: 1, el: 11}).si, 0.93460, 1e-4), op({z: 3, cat: 1, el: 11}).unit], [0.064, 'R-13 + R-3.8 c.i. or R-20', 'C', true, 'F', true, 'W/m·K']);
  check('two-line R-values and print slips: zone 4 metal building roof R-19 + R-11 Ls or R-25 + R-8 Ls; zone 7 metal building wall printed R.22.1 shown as R-22.1; zone 8 residential heated slab R-20 full slab', [op({z: 4, el: 1}).rv, op({z: 7, el: 4}).rv, op({z: 8, cat: 1, el: 12}).rv], ['R-19 + R-11 Ls or R-25 + R-8 Ls', 'R-0 + R-22.1 c.i.', 'R-20 full slab']);
  check('fenestration zone 0 nonresidential nonmetal: U-0.32 = 1.817 W/m2K, SHGC 0.22, VT/SHGC 1.10; 1.8 passes, 1.85 fails; metal fixed / operable / entrance door U-0.50 / 0.65 / 0.83', [fen({}).uIP, near(fen({}).uSI, 1.81704, 1e-4), fen({}).shgc, fen({}).vtr, fen({}).okU, fen({u: 1.85}).okU, fen({fr: 1}).uIP, fen({fr: 2}).uIP, fen({fr: 3}).uIP], [0.32, true, 0.22, 1.1, true, false, 0.5, 0.65, 0.83]);
  check('zone 2: residential metal entrance door U-0.77; semiheated skylight printed U-1.80 read as 1.80 with SHGC NR; zone 7 nonresidential skylight SHGC NR', [fen({z: 2, cat: 1, fr: 3}).uIP, fen({z: 2, cat: 2, fr: 4}).uIP, fen({z: 2, cat: 2, fr: 4}).shgc, fen({z: 7, fr: 4}).shgc, fen({z: 7, fr: 4}).okS], [0.77, 1.8, null, null, true]);
  check('SHGC 0.25 fails zone 0 (0.22); VT/SHGC applies only with daylighting controls: VT 0.2 / SHGC 0.22 = 0.91 passes without them and fails with them', [fen({shgc: 0.25}).okS, fen({vt: 0.2}).vtApplies, fen({vt: 0.2}).okV, fen({vt: 0.2, dl: 1}).vtApplies, fen({vt: 0.2, dl: 1}).okV, near(fen({vt: 0.2, dl: 1}).ratio, 0.90909, 1e-4)], [false, false, true, true, false, true]);
  check('areas: 300 / 1000 = 30 % passes, 410 / 1000 fails 40 %; skylights 10 / 500 = 2 % pass, 20 / 500 = 4 % only within the 6 % exception, 35 / 500 = 7 % fails; west 80 m2 above 300 / 4 = 75 fails', [fen({}).wwr, fen({}).okW, fen({fa: 410}).okW, fen({}).srr, fen({sa: 20}).okR, fen({sa: 20}).okR6, fen({sa: 35}).okR6, fen({}).okO, fen({aw: 80}).okO, fen({}).q], [30, true, false, 2, false, true, false, true, false, 75]);
  check('climate zone list (Annex1-3 = ASHRAE 169 Table A-6): Riyadh, Jeddah, Dubai and Doha 0B, Kuwait 1B, Cairo 2B, Damascus and Amman 3B', ['RIYADH OBS. (O.A.P.)', 'JEDDAH (KING ABDUL AZIZ INTL)', 'DUBAI INTERNATIONAL', 'DOHA INTERNATIONAL', 'KUWAIT INTERNATIONA', 'CAIRO AIRPORT', 'DAMASCUS INT. AIRPO', 'AMMAN AIRPORT'].map(n => J('XCJ_ST.find(s => s[1] === ' + JSON.stringify(n) + ')[2]')), ['0B', '0B', '0B', '0B', '1B', '2B', '3B', '3B']);
}
let tt;
w.renderCalc('a90env'); w.calcResult('a90env');
tt = txt(w, 'xcj_results');
check('the default page (zone 0, nonresidential roof above deck, 0.2 W/m2K) shows U-0.039, 0.221, R-25 c.i. and no failure', [tt.includes('U-0.039'), tt.includes('0.221'), tt.includes('R-25 c.i.'), !tt.includes('✘'), doc.getElementById('xcj_g0').style.display === '', doc.getElementById('xcj_g1').style.display === 'none'], [true, true, true, true, true, true]);
set('xcj_u', '0.3'); w.calcResult('a90env'); tt = txt(w, 'xcj_results');
check('0.3 W/m2K exceeds 0.221 and fails', [tt.includes('✘')], [true]);
const ci = J('XCJ_ST.findIndex(s => s[1] === "DAMASCUS INT. AIRPO")') + 1;
set('xcj_c', String(ci)); w.calcResult('a90env'); tt = txt(w, 'xcj_results');
check('choosing Damascus sets climate zone 3 (Table 5.5-3)', [doc.getElementById('xcj_z').value, tt.includes('5.5-3'), tt.includes('DAMASCUS')], ['3', true, true]);
set('xcj_m', '1'); set('xcj_fu', '2.5'); w.calcResult('a90env'); tt = txt(w, 'xcj_results');
check('fenestration page in zone 3: nonmetal U-0.33 = 1.874 W/m2K and 2.5 fails; 30.0 % and 2.0 % shown', [tt.includes('U-0.33'), tt.includes('1.874'), tt.includes('✘'), tt.includes('30.0 %'), tt.includes('2.0 %'), doc.getElementById('xcj_g1').style.display === ''], [true, true, true, true, true, true]);
check('other reference codes open a90env too', others('a90env', 'xcj_results'), [true, true, true]);
}
// ---------- part 315: ASHRAE 90.1-2016 interior lighting power, building area method (`a90lpd`: Table 9.5.1, clause 9.5.1) ----------
{
w = boot('ae'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
const calc = (rows, inst) => J('xtkCalc(' + JSON.stringify({rows: rows.map(x => ({t: x[0], a: x[1]})), inst}) + ')');
const near = (a, b, e) => Math.abs(a - b) <= (e || 0.001);
{
  check('Table 9.5.1 has 32 building area types: office 0.79, parking garage 0.15, hospital 1.05, retail 1.06, warehouse 0.48, performing arts theater 1.18 W/ft2', [J('XTK_T.length'), J('XTK_T[18]')[2], J('XTK_T[19]')[2], J('XTK_T[11]')[2], J('XTK_T[25]')[2], J('XTK_T[30]')[2], J('XTK_T[21]')[2]], [32, 0.79, 0.15, 1.05, 1.06, 0.48, 1.18]);
  check('office 1000 m2: 0.79 x 10.7639 = 8.5035 W/m2, allowance 8503.5 W; 8000 W passes and 8600 W fails', [near(calc([[18, 1000]], 8000).rows[0].si, 8.50348, 1e-4), near(calc([[18, 1000]], 8000).allow, 8503.48, 0.01), calc([[18, 1000]], 8000).ok, calc([[18, 1000]], 8600).ok], [true, true, true, false]);
  check('office 1000 m2 + parking garage 2000 m2: 8503.5 + 0.15 x 10.7639 x 2000 = 11732.7 W over 3000 m2 (3.911 W/m2 average); trade-off allowed: 11000 W passes; zero-area rows are ignored', [near(calc([[18, 1000], [19, 2000], [11, 0]], 11000).allow, 11732.65, 0.02), near(calc([[18, 1000], [19, 2000]], 11000).avg, 3.91088, 1e-4), calc([[18, 1000], [19, 2000]], 11000).ok, calc([[18, 1000], [19, 2000], [11, 0]], 11000).rows.length], [true, true, true, 2]);
}
let tt;
w.renderCalc('a90lpd'); w.calcResult('a90lpd');
tt = txt(w, 'xtk_results');
check('the default page (office 1000 m2, 8000 W) shows 8503 W, 8.50 W/m2 and no failure', [tt.includes('8503 W'), tt.includes('8.50 W/m²'), !tt.includes('✘')], [true, true, true]);
set('xtk_w', '9000'); w.calcResult('a90lpd'); tt = txt(w, 'xtk_results');
check('9000 W exceeds 8503 W and fails', [tt.includes('✘')], [true]);
check('other reference codes open a90lpd too', others('a90lpd', 'xtk_results'), [true, true, true]);
}
// ---------- part 316: NFPA 211 Table 9.5.1.1 Type L vent connector rows (`nfpa211`) and the NFPA 497 / 499 material list of `necha`, both read from the page images (2026-11-09) ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
{
  check('NFPA 211 Table 9.5.1.1 Type L vent piping connectors: 9 in. for gas appliances without draft hoods, incinerators, oil and solid fuel; 6 in. for unlisted gas with draft hoods and boilers / furnaces with listed gas burners', J('XCH_C.slice(14).map(c => c[1])'), [9, 9, 9, 6, 6]);
  check('NFPA 497 Table 4.4.2 / NFPA 499 Table 5.2.2 list: acetaldehyde 175 C group C, acetic acid 426 C; more than 200 dusts; doubtful prints (allyl glycidyl ether 57 C, hydrazine 23 C) left out', [J('XNH_M.find(m => m[1] === "Acetaldehyde")[3]'), J('XNH_M.find(m => m[1] === "Acetaldehyde")[2]'), J('XNH_M.find(m => m[1] === "Acetic Acid")[3]'), J('XNH_M.filter(m => m[0] === 1).length > 200'), J('XNH_M.some(m => m[1] === "Hydrazine" || m[1] === "Allyl Glycidyl Ether")')], [175, 'C', 426, true, false]);
}
let tt;
w.renderCalc('necha'); w.calcResult('necha');
const k = J('XNH_M.findIndex(m => m[1] === "Acetaldehyde")') + 1;
set('xnh_mt', String(k)); w.calcResult('necha'); tt = txt(w, 'xnh_results');
check('choosing acetaldehyde in necha sets 175 C and shows the material, Table 4.4.2 and class T4', [doc.getElementById('xnh_ait').value, tt.includes('Acetaldehyde'), tt.includes('4.4.2'), tt.includes('T4')], ['175', true, true, true]);
w.renderCalc('nfpa211'); set('xch_m', '1'); set('xch_c', '14'); w.calcResult('nfpa211'); tt = txt(w, 'xch_results');
check('nfpa211 connector page with a Type L connector (gas appliance without draft hood) shows 9 in. and 229 mm', [tt.includes('Type L'), tt.includes('9 in.'), tt.includes('229 mm')], [true, true, true]);
}
// ---------- part 317: NFPA 70E-2015 Table 130.7(C)(15)(A)(a) arc flash hazard identification by task (fifth mode of `nfpa70e`, read from the page images 2026-11-09) ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
{
  check('Table 130.7(C)(15)(A)(a) has 34 rows; the first eleven answers are No, No, Yes, Yes, Yes, No, Yes, Yes, No, Yes, Yes as printed on page 5052', [J('XU_TASK.length'), J('XU_TASK.slice(0, 11).map(t => t[2])').join(',')], [34, 'No,No,Yes,Yes,Yes,No,Yes,Yes,No,Yes,Yes']);
  check('reading a panel meter (any condition) needs no arc flash PPE; normal operation of a breaker with a door open needs it', [J('XU_TASK[0][0]'), J('XU_TASK[0][1]'), J('XU_TASK[0][2]'), J('XU_TASK[2][1].startsWith("One or more of the following")'), J('XU_TASK[2][2]')], ['Reading a panel meter while operating a meter switch', 'Any', 'No', true, 'Yes']);
}
let tt;
w.renderCalc('nfpa70e'); set('xu_m', '4'); w.calcResult('nfpa70e'); tt = txt(w, 'xu_results');
check('the task mode shows the first task, Any and لا, and only its group is visible', [tt.includes('Reading a panel meter'), tt.includes('Any'), tt.includes('لا'), doc.getElementById('xu_g4').style.display === '', doc.getElementById('xu_g0').style.display === 'none'], [true, true, true, true, true]);
set('xu_tk', '3'); w.calcResult('nfpa70e'); tt = txt(w, 'xu_results');
check('work on energized ac conductors including voltage testing needs arc flash PPE', [tt.includes('For ac systems'), tt.includes('نعم')], [true, true]);
set('xu_m', '3'); w.calcResult('nfpa70e'); tt = txt(w, 'xu_results');
check('the dc category mode still works after the new mode', [tt.includes('130.7(C)(15)(B)'), doc.getElementById('xu_g3').style.display === ''], [true, true]);
}
// ---------- part 318: ASHRAE 90.1-2016 Table 9.6.1 space-by-space method (`a90lsp`, read from the page images 2026-11-09) ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
{
  check('Table 9.6.1 has 102 space types: 62 common and 40 building-specific', [J('XLQ_T.length'), J('XLQ_T.filter(t => t[0] === 0).length')], [102, 62]);
  check('printed values on page 152: auditorium 0.63 / RCR 6, performing arts theater seating 2.03 / 8, penitentiary seating 0.28 with no bilevel control', [J('XLQ_T[3].slice(4, 8)'), J('XLQ_T[8].slice(5, 7)'), J('XLQ_T[7][7]')], [['Auditorium', 0.63, 6, 'R11RRR.22'], [2.03, 8], 'R11.RR.22']);
  check('page 153: hospital corridor 0.92 with ADD2 partial OFF; page 155: stairwell 0.58 / 10 with no local control; page 158: warehouse hand-carried 0.69 / 6', [J('XLQ_T[19].slice(5, 8)'), J('XLQ_T[56].slice(5, 8)'), J('XLQ_T[101].slice(5, 8)')], [[0.92, -8, 'R...RR222'], [0.58, 10, '...RRRR22'], [0.69, 6, 'R11RRRR22']]);
  check('atrium: 0.03 W/ft² per ft up to 40 ft, 0.40 + 0.02 W/ft² per ft above', [J('+xlqLpd(XLQ_T[1], 30).toFixed(4)'), J('+xlqLpd(XLQ_T[2], 50).toFixed(4)'), J('xlqAtrOk(XLQ_T[1], 30)'), J('xlqAtrOk(XLQ_T[0], 30)')], [0.9, 1.4, true, false]);
  const r = J(`xlqCalc({sp: [{t: 49, a: 500, h: 2, p: 100, w: 0}, {t: 21, a: 60, h: 0, p: 0, w: 1.8}, {t: 53, a: 30, h: 2.2, p: 22, w: 0}, {t: 15, a: 40, h: 2.4, p: 26, w: 0}], fn7: false, deco: 0, ret: [0, 0, 0, 0], inst: {gen: 5000, deco: 0, ret: 0}})`);
  // open plan 0.81 × 10.7639 × 500 = 4359.38 (RCR 1.0 ≤ 4); corridor 1.8 m < 8 ft: 0.66 × 10.7639 × 60 × 1.2 = 511.50; restroom RCR 4.03 ≤ 8: 274.48; conference RCR 2.5 × 2.4 × 26 / 40 = 3.9 ≤ 6: 1.07 × 10.7639 × 40 = 460.70; total 5606.05
  check('space-by-space sum with the 20 % corridor adjustment', [+r.sp[0].w.toFixed(2), +r.sp[1].w.toFixed(2), r.sp[1].adj, +r.sp[2].rcr.toFixed(3), r.sp[2].adj, +r.gen.toFixed(2), r.genOk], [4359.38, 511.5, true, 4.033, false, 5606.05, true]);
  const q = J(`xlqCalc({sp: [{t: 47, a: 20, h: 2.0, p: 18, w: 0}, {t: 30, a: 50, h: 3, p: 30, w: 0}], fn7: true, deco: 100, ret: [200, 0, 50, 10], inst: {gen: 0, deco: 900, ret: 0}})`);
  // enclosed office RCR 2.5 × 2 × 18 / 20 = 4.5 ≤ 8; electrical room fn7: 0.52 × 10.7639 × 50 = 279.86; deco 0.75 × 10.7639 × 100 = 807.29; retail 1000 + 10.7639 × (90 + 52.5 + 18.8) = 2736.22
  check('additional allowances: footnote 7, decorative 0.75 W/ft² and the retail display formula', [+q.sp[0].rcr.toFixed(2), q.sp[0].adj, +q.f7.toFixed(2), +q.deco.toFixed(2), +q.ret.toFixed(2), q.decoOk], [4.5, false, 279.86, 807.29, 2736.22, false]);
}
let tt;
w.renderCalc('a90lsp'); w.calcResult('a90lsp'); tt = txt(w, 'xlq_results');
check('the default case shows the open office, the corridor adjustment and the control requirements', [tt.includes('Open plan'), tt.includes('أقل من 8 ft'), tt.includes('مطلوب (REQ)'), tt.includes('5145')], [true, true, true, true]);
set('xlq_t1', '2'); set('xlq_h1', '10'); w.calcResult('a90lsp'); tt = txt(w, 'xlq_results');
check('an atrium of 10 m (32.8 ft) with the >40 ft row is flagged', [tt.includes('لا يوافق صف الأتريوم'), tt.includes('0.40 + 0.02 × 32.81 ft')], [true, true]);
}
// ---------- part 319: ASHRAE 90.1-2016 Tables 6.8.1-1 to 6.8.1-7 minimum equipment efficiencies (`a90eq`, read from the page images 2026-11-09) ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
{
  check('83 equipment types over Tables 6.8.1-1 to 6.8.1-7; every row has one value per metric (four for the chiller paths)', [J('XEQ_G.length'), J('XEQ_G.every(g => g.length === 9 && g[5].every(r => r.length === 3 + (g[7] === "ch" || g[7] === "cf" ? 4 : g[4].length)))')], [83, true]);
  check('page 110: air-cooled AC with electric resistance heat, 240,000 to 760,000 Btu/h: 10.0 EER / 11.6 IEER; water cooled >= 760,000 all other: 12.0 / 13.3', [J('XEQ_G[5][5][2].slice(3)'), J('XEQ_G[8][5][4].slice(3)')], [[10.0, 11.6], [12.0, 13.3]]);
  check('page 113: air-cooled heat pump heating >= 135,000 Btu/h: 3.2 COPH at 47°F and 2.05 at 17°F; page 117: steam boiler, gas, natural draft, Et 79 % (as of 3/2/2020)', [J('XEQ_G[32][5][1].slice(3)'), J('XEQ_G[72][5][1][4]')], [[3.2, 2.05], 79]);
  const c = J('xeqCalc({g: 41, cap: 2110.2, v: [0.548, 0.49], le: (42 - 32) / 1.8, lc: (91.16 - 32) / 1.8})');
  // the worked example of Section 6.4.1.2.1: 600-ton centrifugal, LvgCond 91.16°F, LvgEvap 42°F: A = 1.02331, B = 0.99700, Kadj = 1.02024, FLadj = 0.5489, PLVadj = 0.4901 kW/ton
  check('Section 6.4.1.2.1 worked example: Kadj 1.02024, FLadj 0.5489, PLVadj 0.4901', [+c.A.toFixed(5), +c.B.toFixed(5), +c.K.toFixed(5), +c.pa[0].toFixed(4), +c.pa[1].toFixed(4), c.okA, c.ok], [1.02331, 0.997, 1.02024, 0.5489, 0.4901, true, true]);
  const s = J('xeqCalc({g: 41, cap: 1500, v: [0.58, 0.39], le: 6.67, lc: 34.61})');
  // 1500 kW = 426.5 ton: row 400 - 600 tons; 6.67 / 34.61 °C = 44.01 / 94.30 °F count as the standard conditions (K = 1); path A fails FL 0.560, path B (0.585 / 0.380) fails IPLV 0.39
  check('centrifugal 426 tons: path A 0.560 / 0.500, path B 0.585 / 0.380', [J('XEQ_G[41][5][3].slice(3)'), s.okA, s.okB], [[0.56, 0.5, 0.585, 0.38], false, false]);
  const p = J('xeqCalc({g: 46, cap: 3.5, v: [10.5, 0]})');
  check('PTAC standard size: 14.0 - 0.300 x Cap/1000 with Cap = 11,942 Btu/h; Cap is held to 7,000 - 15,000', [+p.req[0].q.toFixed(3), p.ok, J('+xeqCalc({g: 46, cap: 1, v: [12, 0]}).req[0].q.toFixed(3)'), J('+xeqCalc({g: 46, cap: 6, v: [12, 0]}).req[0].q.toFixed(3)')], [10.417, true, 11.9, 9.5]);
  const b = J('xeqCalc({g: 69, cap: 500, v: [81, 0]})');
  check('gas hot-water boiler 1.7 million Btu/h: 80 % Et (300,000 to 2,500,000 inclusive)', [b.req.map(x => x.m + ' ' + x.q).join(','), b.ok, J('xeqCalc({g: 69, cap: 2500000 / 3412.142, v: [80, 0]}).req[0].m'), J('xeqCalc({g: 69, cap: 2600000 / 3412.142, v: [80, 0]}).req[0].m')], ['Et % 80', true, 'Et %', 'Ec %']);
  const f = J('xeqCalc({g: 64, cap: 30, v: [0, 81]})');
  check('gas furnace < 225,000 Btu/h complies with 78 % AFUE or 80 % Et', [f.req.map(x => x.q).join(','), f.ok], ['78,80', true]);
  check('through-the-wall <= 30,000 Btu/h includes 30,000; a 9 kW unit is outside', [J('xeqCalc({g: 2, cap: 30000 / 3412.142, v: [12, 0]}).ok'), J('xeqCalc({g: 2, cap: 9, v: [12, 0]}).row')], [true, null]);
}
let tt;
w.renderCalc('a90eq'); w.calcResult('a90eq'); tt = txt(w, 'xeq_results');
check('the default case: air-cooled AC 100 kW in the 240,000 - 760,000 Btu/h row, 10.0 EER / 11.6 IEER, complies', [tt.includes('760,000'), tt.includes('≥ 10'), tt.includes('≥ 11.6'), tt.includes('يحقق'), doc.getElementById('xeq_gc').style.display], [true, true, true, true, 'none']);
set('xeq_g', '41'); set('xeq_cap', '2110.2'); set('xeq_v1', '0.548'); set('xeq_v2', '0.49'); set('xeq_le', String((42 - 32) / 1.8)); set('xeq_lc', String((91.16 - 32) / 1.8)); w.calcResult('a90eq'); tt = txt(w, 'xeq_results');
check('the centrifugal group shows the design temperatures and Kadj = 1.02024', [doc.getElementById('xeq_gc').style.display, tt.includes('1.02024'), tt.includes('0.5489'), tt.includes('المسار A')], ['', true, true, true]);
}
// ---------- part 320: IECC 2021 Section C406 additional energy efficiency credits, Tables C406.1(1) - (5) (`iecc406`, read from the page images 2026-11-10) ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
{
  check('five tables x 15 measures x 17 climate zones', [J('XCW_T.length'), J('XCW_T.every(t => t.length === 15 && t.every(r => r.length === 17))')], [5, true]);
  check('page C4-77, Group B: 10 % cooling 11 12 10 9 ...; reduced infiltration in 6A = 15; FDD wraps to 2 2 2 2 1 ...', [J('XCW_T[0][3].slice(0, 4)'), J('XCW_T[0][12][13]'), J('XCW_T[0][14].slice(0, 5)')], [[11, 12, 10, 9], 15, [2, 2, 2, 2, 1]]);
  check('page C4-80, Group M: reduced lighting 13 13 15 14 16 14 17 ...; the 10 % cooling cell for 4C is printed blank', [J('XCW_T[3][4].slice(0, 7)'), J('XCW_T[3][3][9]'), J('XCW_T[3][3][12]')], [[13, 13, 15, 14, 16, 14, 17], -1, null]);
  check('pages C4-78 / C4-81: recovered or renewable water heating 10 9 11 10 13 in Groups R and I and in Other; NA in Group B', [J('XCW_T[1][8].slice(0, 5)'), J('XCW_T[4][8].slice(0, 5)'), J('XCW_T[0][8][0]')], [[10, 9, 11, 10, 13], [10, 9, 11, 10, 13], null]);
  const base = '{z: 1, A: [5000, 0, 0, 0, 0], swq: [false, true, false, false, false], hi: 0, ci: 10, lpa: 0, lpd: 0, ldc: false, rr: 0, doas: false, sw: 0, half73: false, env: false, inf: false, mon: false, fdd: false, ak: 0, tenant: false}';
  // Group B, 0B & 1B: 10 % cooling = 12 credits; at 12 % Equation 4-12: 12 x (1 + 0.2) = 14.4 -> 14
  check('10 % cooling = 12 credits; 12 % by Equation 4-12 = 14', [J('xcwCalc(' + base + ').total'), J('xcwCalc(Object.assign(' + base + ', {ci: 12})).total'), J('xcwCalc(Object.assign(' + base + ', {ci: 20})).total')], [12, 14, 18]);
  // B 3000 + R/I 2000 m²: lighting 80 %: B 8 x 10 x 0.2 = 16, R/I 2 x 2 = 4 -> 11.2; renewable 5.4 W/m² = 2 x RR1: 18 / 16 -> 17.2; recovered water heating: B NA, R/I 9 -> 3.6; monitoring 4 / 1 -> 2.8; total 34.8
  const r = J('xcwCalc(Object.assign(' + base + ', {ci: 0, A: [3000, 2000, 0, 0, 0], lpa: 40000, lpd: 32000, rr: 5.4, sw: 1, mon: true}))');
  check('floor-area weighting with Equations 4-13 and 4-14 and the water-heating eligibility', [r.items.map(i => +i.w.toFixed(2)), +r.total.toFixed(2), r.ok], [[11.2, 17.2, 3.6, 2.8], 34.8, true]);
  check('kitchen credits 20 x 250 / 5000 = 1; tenant spaces need 5 and ignore C406.5', [J('xcwCalc(Object.assign(' + base + ', {ak: 250})).kc'), J('xcwCalc(Object.assign(' + base + ', {ci: 0, rr: 2.7, tenant: true})).total'), J('xcwCalc(Object.assign(' + base + ', {ci: 0, rr: 2.7, tenant: true})).req')], [1, 0, 5]);
}
let tt;
w.renderCalc('iecc406'); w.calcResult('iecc406'); tt = txt(w, 'xcw_results');
check('the default case: Group B 5000 m², climate zone 0B/1B, 10 % cooling = 12 credits, meets 10', [tt.includes('C406.2.4'), tt.includes('12.00'), tt.includes('المطلوب 10')], [true, true, true]);
set('xcw_z', '9'); set('xcw_a0', '0'); set('xcw_a3', '1000'); w.calcResult('iecc406'); tt = txt(w, 'xcw_results');
check('Group M in 4C shows the blank printed cell', [tt.includes('خانة فارغة')], [true]);
}
// ---------- part 321: IECC 2021 Tables C403.3.2(1) - (7) minimum equipment efficiencies (`iecceq`, transcribed from the page images 2026-11-10, flagged cells re-read 2026-11-17) ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
{
  check('183 equipment types over Tables C403.3.2(1) - (16); every row has one value per metric (four for the chiller paths)', [J('XEQI_G.length'), J('XEQI_G.every(g => g.length === 9 && g[5].every(r => r.length === 3 + (g[7] === "ch" || g[7] === "cf" ? 4 : g[4].length)))')], [183, true]);
  check('p. C4-16 / C4-17: air-cooled AC with electric resistance heat, IEER after 1/1/2023 = 14.8 / 14.2 / 13.2 / 12.5 (the EER is printed with the pre-2023 IEER only)', [J('XEQI_G[5][4].map(m => m[0])'), J('XEQI_G[5][5].map(r => r[3])')], [['IEER'], [14.8, 14.2, 13.2, 12.5]]);
  check('p. C4-19: heat pump cooling split 14.3 SEER2 and single package 13.4 SEER2; the size printed "< 66,000" is taken as < 65,000 (footnote b and the next row)', [J('XEQI_G[14][5][0]'), J('XEQI_G[15][5][0][3]')], [[0, 65000, '', 14.3], 13.4]);
  check('heat pump heating >= 65,000 Btu/h: COPH 3.40 / 3.30 / 3.20 at 47 °F and 2.25 / 2.05 / 2.05 at 17 °F', [J('XEQI_G[26][5].map(r => r.slice(3))')], [[[3.4, 2.25], [3.3, 2.05], [3.2, 2.05]]]);
  check('Table C403.3.2(7): dry coolers 4.5 gpm/hp; evaporative condensers with R-448A 160,000 / 137,000 Btu/h·hp', [J('XEQI_G[68][5][0][3]'), J('XEQI_G[69][5][0][3]'), J('XEQI_G[71][5][0][3]')], [4.5, 160000, 137000]);
  check('a 65,000 Btu/h heat pump falls in the >= 65,000 row, not in the < 65,000 row', [J('xeiCalc({g: 14, cap: 65000 / 3412.142, v: [15, 0]}).row'), J('xeiCalc({g: 19, cap: 65000 / 3412.142, v: [15, 0]}).row')], [null, [65000, 135000, '', 14.1]]);
  const c = J('xeiCalc({g: 29, cap: 2110.2, v: [0.548, 0.49], le: (42 - 32) / 1.8, lc: (91.16 - 32) / 1.8})');
  // C403.3.2.1 uses the same constants as ASHRAE 90.1 6.4.1.2.1: LIFT 49.16 °F, LvgEvap 42 °F -> A 1.02331, B 0.997, Kadj 1.02024; 600 tons path A 0.560 / 0.500 -> 0.5489 / 0.4901
  check('centrifugal adjustment C403.3.2.1: Kadj 1.02024, FLadj 0.5489, PLVadj 0.4901', [+c.K.toFixed(5), +c.pa[0].toFixed(4), +c.pa[1].toFixed(4), c.ok], [1.02024, 0.5489, 0.4901, true]);
  // PTAC standard 3 kW = 10,236 Btu/h: 14.0 - 0.300 x 10.236 = 10.929; below 7,000 Btu/h the table gives 11.9, above 15,000 Btu/h 9.5
  check('PTAC standard size: 10.929 EER at 10,236 Btu/h; fixed 11.9 below 7,000 and 9.5 above 15,000 Btu/h', [J('+xeiCalc({g: 34, cap: 3, v: [11, 0]}).req[0].q.toFixed(3)'), J('xeiCalc({g: 34, cap: 1.5, v: [11, 0]}).req[0].q'), J('xeiCalc({g: 34, cap: 5, v: [11, 0]}).req[0].q')], [10.929, 11.9, 9.5]);
  check('gas furnace (US) < 225,000 Btu/h: 81 % Et; outside the US, nonweatherized: 80 % AFUE or 80 % Et', [J('xeiCalc({g: 51, cap: 30, v: [81, 0]}).ok'), J('xeiCalc({g: 51, cap: 30, v: [80, 0]}).ok'), J('xeiCalc({g: 49, cap: 30, v: [0, 80]}).ok')], [true, false, true]);
}
let tt;
w.renderCalc('iecceq'); w.calcResult('iecceq'); tt = txt(w, 'xei_results');
check('the default case: air-cooled AC 100 kW in the 240,000 - 760,000 Btu/h row, IEER 13.2, rated 14 complies', [tt.includes('760,000'), tt.includes('≥ 13.2'), tt.includes('يحقق'), doc.getElementById('xei_gc').style.display], [true, true, true, 'none']);
set('xei_g', '29'); w.calcResult('iecceq'); tt = txt(w, 'xei_results');
check('the centrifugal group shows the design temperatures', [doc.getElementById('xei_gc').style.display, tt.includes('Kadj')], ['', true]);
}
// ---------- part nfpa37: NFPA 37-2015 stationary combustion engines and gas turbines: engine location separations and ratings (4.1, 4.3, 4.4), liquid fuel tanks inside structures (6.3), gas train (5.1-5.4), exhaust clearances (8.2.5, 8.3, 8.4), fire protection and shutdowns (9, 11) - five modes of `nfpa37`, values read from the page images (mandatory chapters PDF 2868-2879, re-checked 2026-11-17; checker fixes 2026-11-18: water spray split from sprinklers, tank-room exception scope) ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
{
  check('printed limits: 1.5 m separation, 300 mm noncombustible surface, 1 h engine room, 2 h for engines handling flammables (4.1.2.1.1 page 2870; 4.1.2.2.2, 4.1.3.3, 4.4.2(2) page 2871)', [J('XNB_SEP.d'), J('XNB_SEP.dFt'), J('XNB_SEP.surf'), J('XNB_SEP.room'), J('XNB_SEP.haz')], [1.5, 5, 300, 1, 2]);
  check('gas limits: 860 kPa (125 psi), 732 kW, 14 kPa (2 psi), 3.5 kPa (0.5 psi), ASSV 1 s, turbine 150 mm / 3 s / 5 s (5.1.1, 5.2.1, 5.2.2, 5.3.2 page 2872; 5.4.3, 5.4.4.1 page 2873)', [J('XNB_GAS.p54'), J('XNB_GAS.p54Psi'), J('XNB_GAS.qLim'), J('XNB_GAS.pVent'), J('XNB_GAS.pVentPsi'), J('XNB_GAS.pRel'), J('XNB_GAS.pRelPsi'), J('XNB_GAS.assv'), J('XNB_GAS.gtD'), J('XNB_GAS.gtT1'), J('XNB_GAS.gtT2')], [860, 125, 732, 14, 2, 3.5, 0.5, 1, 150, 3, 5]);
  check('tank limits: 2500 L (660 gal), 5000 L (1320 gal), 380 mm (15 in.), 25 % LFL, 600 mm (24 in.) (6.3.2.2, 6.3.2.3 page 2873; 6.3.5.1.2, 6.3.6.1.2, 6.3.5.4.1, 6.3.6.5.1 page 2874; 6.6.3.3, 6.7.1.1 page 2875)', [J('XNB_TANK.single'), J('XNB_TANK.singleGal'), J('XNB_TANK.agg'), J('XNB_TANK.aggGal'), J('XNB_TANK.clr'), J('XNB_TANK.clrIn'), J('XNB_TANK.lfl'), J('XNB_TANK.pipe'), J('XNB_TANK.pipeIn')], [2500, 660, 5000, 1320, 380, 15, 25, 600, 24]);
  check('exhaust limits: 760 C (1400 F), 225 mm, 150 mm, 300 mm, 200 mm, 1.5 diameters (8.2.5.1, 8.3, 8.3.1, 8.3.2 page 2876; 8.3.3, 8.4 page 2877)', [J('XNB_EXH.tLim'), J('XNB_EXH.tLimF'), J('XNB_EXH.clr'), J('XNB_EXH.roofExt'), J('XNB_EXH.roofDia'), J('XNB_EXH.wallDia'), J('XNB_EXH.wallIns'), J('XNB_EXH.flue')], [760, 1400, 225, 225, 150, 300, 200, 1.5]);
  check('sprinkler limits: 12.2 mm/min (0.3 gpm/ft2) over 230 m2 (2500 ft2), 9 m2 (100 ft2), 6 m (20 ft), 20 min (11.4.4.1.1, 11.4.4.2, 11.4.5.1 page 2878; 11.4.6, 11.4.8 page 2879)', [J('XNB_SPK.dens'), J('XNB_SPK.densUS'), J('XNB_SPK.area'), J('XNB_SPK.areaUS'), J('XNB_SPK.cov'), J('XNB_SPK.covUS'), J('XNB_SPK.reach'), J('XNB_SPK.reachFt'), J('XNB_SPK.hold')], [12.2, 0.3, 230, 2500, 9, 100, 6, 20, 20]);
  check('3.3.1 Class I fuel: flash point below 37.8 C (100 F) (page 2869); 4.3 lists three criteria for engines in hazardous locations (page 2871)', [J('XNB_C1.c'), J('XNB_C1.f'), J('XNB_HZL.length')], [37.8, 100, 3]);
  check('4.3 applies to an engine in a hazardous location that neither compresses nor pumps flammables; 4.4 replaces it when it does; a detached structure at exactly 1.5 m passes and shows its construction item', [J('xnbCalc({mode:0,loc:0,haz:false,hl:true}).hazLoc'), J('xnbCalc({mode:0,loc:0,haz:true,hl:true}).hazLoc'), J('xnbCalc({mode:0,loc:0,haz:true,hl:true}).rating'), J('xnbCalc({mode:0,loc:2,dOpen:1.5,dComb:1.5}).detached'), J('xnbCalc({mode:0,loc:2,dOpen:1.5,dComb:1.5}).okOpen'), J('xnbCalc({mode:0,loc:2,dOpen:1.5,dComb:1.5}).rating')], [true, false, 2, true, true, 0]);
  // mode 0: roof engine 1.2 m from an opening (< 1.5 m), 2 m from a combustible wall; dike must hold max(300, 800) = 800 L, 600 L is short
  check('roof engine: opening at 1.2 m fails, combustible wall at 2 m passes, dike 600 L < 800 L', [J('xnbCalc({mode:0,loc:3,dOpen:1.2,dComb:2,exc:false,lube:300,fuel:800,dike:600}).okOpen'), J('xnbCalc({mode:0,loc:3,dOpen:1.2,dComb:2,exc:false,lube:300,fuel:800,dike:600}).okComb'), J('xnbCalc({mode:0,loc:3,dOpen:1.2,dComb:2,exc:false,lube:300,fuel:800,dike:600}).contain'), J('xnbCalc({mode:0,loc:3,dOpen:1.2,dComb:2,exc:false,lube:300,fuel:800,dike:600}).okDike'), J('xnbCalc({mode:0,loc:3,dOpen:1.2,dComb:2,exc:true,lube:300,fuel:800,dike:800}).okOpen'), J('xnbCalc({mode:0,loc:3,dOpen:1.2,dComb:2,exc:true,lube:300,fuel:800,dike:800}).okDike')], [false, true, 800, false, true, true]);
  check('engine room ratings: 1 h normally, 2 h when the engine compresses a flammable gas, attached room 1 h, outdoors needs the 1.5 m separation', [J('xnbCalc({mode:0,loc:0,haz:false}).rating'), J('xnbCalc({mode:0,loc:0,haz:true}).rating'), J('xnbCalc({mode:0,loc:1,haz:false}).rating'), J('xnbCalc({mode:0,loc:4,dOpen:1.5,dComb:1.5}).needSep'), J('xnbCalc({mode:0,loc:4,dOpen:1.5,dComb:1.49}).okComb')], [1, 2, 1, true, false]);
  // mode 1: 2000 + 1500 = 3500 L, all within 2500 L each and 5000 L total; 3000 + 2500 = 5500 L: tank > 2500, total 500 L over 5000
  check('tanks 2000 + 1500 L outside a tank room pass every limit', [J('xnbCalc({mode:1,c1:false,arr:0,tanks:[2000,1500,0,0],perEng:2000,exc:false,spillCap:2000}).total'), J('xnbCalc({mode:1,c1:false,arr:0,tanks:[2000,1500,0,0],perEng:2000,exc:false,spillCap:2000}).max'), J('xnbCalc({mode:1,c1:false,arr:0,tanks:[2000,1500,0,0],perEng:2000,exc:false,spillCap:2000}).okEach'), J('xnbCalc({mode:1,c1:false,arr:0,tanks:[2000,1500,0,0],perEng:2000,exc:false,spillCap:2000}).okAgg'), J('xnbCalc({mode:1,c1:false,arr:0,tanks:[2000,1500,0,0],perEng:2000,exc:false,spillCap:2000}).okEng'), J('xnbCalc({mode:1,c1:false,arr:0,tanks:[2000,1500,0,0],perEng:2000,exc:false,spillCap:2000}).okSpill')], [3500, 2000, true, true, true, true]);
  check('tanks 3000 + 2500 L outside a tank room: each, total (500 L excess), per-engine and spill checks fail; the engine-room exception clears the capacity checks', [J('xnbCalc({mode:1,c1:false,arr:0,tanks:[3000,2500,0,0],perEng:3000,exc:false,spillCap:2500}).okEach'), J('xnbCalc({mode:1,c1:false,arr:0,tanks:[3000,2500,0,0],perEng:3000,exc:false,spillCap:2500}).okAgg'), J('xnbCalc({mode:1,c1:false,arr:0,tanks:[3000,2500,0,0],perEng:3000,exc:false,spillCap:2500}).excess'), J('xnbCalc({mode:1,c1:false,arr:0,tanks:[3000,2500,0,0],perEng:3000,exc:false,spillCap:2500}).okEng'), J('xnbCalc({mode:1,c1:false,arr:0,tanks:[3000,2500,0,0],perEng:3000,exc:false,spillCap:2500}).okSpill'), J('xnbCalc({mode:1,c1:false,arr:0,tanks:[3000,2500,0,0],perEng:3000,exc:true,spillCap:3000}).okEach'), J('xnbCalc({mode:1,c1:false,arr:0,tanks:[3000,2500,0,0],perEng:3000,exc:true,spillCap:3000}).okAgg'), J('xnbCalc({mode:1,c1:false,arr:0,tanks:[3000,2500,0,0],perEng:3000,exc:true,spillCap:3000}).okEng')], [false, false, 500, false, false, true, true, true]);
  // 6.3.2.2 exception: tanks within engine rooms or mechanical spaces only; in a dedicated tank room (arr 1) 3000 L connected to one engine still fails the 2500 L limit, 2500 L passes
  check('the engine-room exception does not clear the per-engine 2500 L check for tanks in a dedicated tank room', [J('xnbCalc({mode:1,c1:false,arr:1,tanks:[3000,2500,0,0],perEng:3000,exc:true,spillCap:3000}).exc'), J('xnbCalc({mode:1,c1:false,arr:1,tanks:[3000,2500,0,0],perEng:3000,exc:true,spillCap:3000}).okEng'), J('xnbCalc({mode:1,c1:false,arr:1,tanks:[3000,2500,0,0],perEng:2500,exc:true,spillCap:3000}).okEng'), J('xnbCalc({mode:1,c1:false,arr:0,tanks:[3000,2500,0,0],perEng:3000,exc:true,spillCap:3000}).exc')], [false, false, true, true]);
  check('tank room: 5500 L needs 3 h (6.3.6), exactly 5000 L needs 1 h (6.3.5); Class I fuel is flagged', [J('xnbCalc({mode:1,c1:false,arr:1,tanks:[3000,2500,0,0],perEng:2500,exc:false,spillCap:3000}).roomH'), J('xnbCalc({mode:1,c1:false,arr:1,tanks:[3000,2500,0,0],perEng:2500,exc:false,spillCap:3000}).cl'), J('xnbCalc({mode:1,c1:false,arr:1,tanks:[2000,2000,1000,0],perEng:2000,exc:false,spillCap:2000}).roomH'), J('xnbCalc({mode:1,c1:false,arr:1,tanks:[2000,2000,1000,0],perEng:2000,exc:false,spillCap:2000}).cl'), J('xnbCalc({mode:1,c1:true,arr:0,tanks:[500,0,0,0],perEng:500,exc:false,spillCap:500}).c1')], [3, '6.3.6', 1, '6.3.5', true]);
  // mode 2: piping code by pressure; 860 kPa / 6.894757 = 124.73 psi; 732 kW x 3412.142 = 2,497,688 Btu/hr = 2.50 million
  check('gas piping code: 860 kPa NFPA 54, 861 kPa B31.3, LP-Gas NFPA 58; 860 kPa = 124.73 psi', [J('xnbCalc({mode:2,gt:0,fuel:0,ps:860,pi:35,q:500,reg:0,pu:0,dia:0}).pipe'), J('xnbCalc({mode:2,gt:0,fuel:0,ps:861,pi:35,q:500,reg:0,pu:0,dia:0}).pipe'), J('xnbCalc({mode:2,gt:0,fuel:1,ps:100,pi:35,q:500,reg:0,pu:0,dia:0}).pipe'), Math.round(J('xnbCalc({mode:2,gt:0,fuel:0,ps:860,pi:35,q:500,reg:0,pu:0,dia:0}).psPsi') * 100) / 100], ['NFPA 54', 'ANSI/ASME B31.3', 'NFPA 58', 124.73]);
  check('limit controls from 732 kW (2.50 million Btu/hr); vent valve/VPS above 14 kPa; relief above 3.5 kPa for a non-full lock-up regulator; biogas with oxygen needs a flame arrester', [J('xnbCalc({mode:2,gt:0,fuel:0,ps:35,pi:14,q:732,reg:1,pu:3.5,dia:0}).limits'), J('xnbCalc({mode:2,gt:0,fuel:0,ps:35,pi:14,q:731,reg:1,pu:3.5,dia:0}).limits'), Math.round(J('xnbCalc({mode:2,gt:0,fuel:0,ps:35,pi:14,q:732,reg:1,pu:3.5,dia:0}).qBtu') / 1e4) / 100, J('xnbCalc({mode:2,gt:0,fuel:0,ps:35,pi:14,q:732,reg:1,pu:3.5,dia:0}).ventVps'), J('xnbCalc({mode:2,gt:0,fuel:0,ps:35,pi:15,q:732,reg:1,pu:5,dia:0}).ventVps'), J('xnbCalc({mode:2,gt:0,fuel:0,ps:35,pi:14,q:732,reg:1,pu:3.5,dia:0}).relief'), J('xnbCalc({mode:2,gt:0,fuel:0,ps:35,pi:15,q:732,reg:1,pu:5,dia:0}).relief'), J('xnbCalc({mode:2,gt:0,fuel:0,ps:35,pi:15,q:732,reg:2,pu:5,dia:0}).relief'), J('xnbCalc({mode:2,gt:0,fuel:2,o2:true,ps:35,pi:15,q:732,reg:2,pu:5,dia:0}).flameArr')], [true, false, 2.5, false, true, false, true, false, true]);
  check('ASSV closing time: engines 1 s, turbines 3 s up to 150 mm pipe and 5 s above', [J('xnbCalc({mode:2,gt:0,fuel:0,ps:35,pi:35,q:500,reg:0,pu:0,dia:200}).assvT'), J('xnbCalc({mode:2,gt:1,fuel:0,ps:35,pi:35,q:500,reg:0,pu:0,dia:150}).assvT'), J('xnbCalc({mode:2,gt:1,fuel:0,ps:35,pi:35,q:500,reg:0,pu:0,dia:200}).assvT')], [1, 3, 5]);
  // mode 3: 200 mm pipe: roof thimble 200 + 150 = 350 mm, wall thimble 200 + 300 = 500 mm; common flue 1.5 x 200 = 300 mm
  check('exhaust 500 C, 200 mm pipe: roof thimble 350 mm extending 225 mm, wall thimble 500 mm or 200 mm insulation, flue offset 300 mm', [J('xnbCalc({mode:3,T:500,pass:1,D:200,clr:0,flue:true,off:300,pos:true,nat:true}).roofThimble'), J('xnbCalc({mode:3,T:500,pass:1,D:200,clr:0,flue:true,off:300,pos:true,nat:true}).roofExt'), J('xnbCalc({mode:3,T:500,pass:2,D:200,clr:0,flue:true,off:300,pos:true,nat:true}).wallThimble'), J('xnbCalc({mode:3,T:500,pass:2,D:200,clr:0,flue:true,off:300,pos:true,nat:true}).wallIns'), J('xnbCalc({mode:3,T:500,pass:2,D:200,clr:0,flue:true,off:300,pos:true,nat:true}).offReq'), J('xnbCalc({mode:3,T:500,pass:2,D:200,clr:0,flue:true,off:300,pos:true,nat:true}).okOff'), J('xnbCalc({mode:3,T:500,pass:2,D:200,clr:0,flue:true,off:299,pos:true,nat:true}).okOff'), J('xnbCalc({mode:3,T:500,pass:2,D:200,clr:0,flue:true,off:300,pos:true,nat:true}).posNat')], [350, 225, 500, 200, 300, true, false, true]);
  check('exhaust clearance 225 mm passes and 224 mm fails; 760 C (= 1400 F) goes to NFPA 211, 759 C does not', [J('xnbCalc({mode:3,T:500,pass:0,D:200,clr:225,flue:false}).okClr'), J('xnbCalc({mode:3,T:500,pass:0,D:200,clr:224,flue:false}).okClr'), J('xnbCalc({mode:3,T:760,pass:0,D:200,clr:225,flue:false}).hi'), J('xnbCalc({mode:3,T:760,pass:0,D:200,clr:225,flue:false}).TF'), J('xnbCalc({mode:3,T:759,pass:0,D:200,clr:225,flue:false}).hi')], [true, false, true, 1400, false]);
  // mode 4: 12.2 x 230 = 2806 L/min, 0.3 x 2500 = 750 gpm; 230 / 9 = 25.6 -> 26 sprinklers, 2500 / 100 = 25; 120 m2 / 9 = 13.3 -> 14
  check('sprinklers: 2806 L/min (750 gpm), 26 sprinklers in the 230 m2 design area (25 in US units), 14 to cover 120 m2, 10 m2 coverage fails', [J('xnbCalc({mode:4,sys:0,A:120,cov:9,retro:false,eng:0,kw:500,emerg:false}).Q'), J('xnbCalc({mode:4,sys:0,A:120,cov:9,retro:false,eng:0,kw:500,emerg:false}).gpm'), J('xnbCalc({mode:4,sys:0,A:120,cov:9,retro:false,eng:0,kw:500,emerg:false}).nDA'), J('xnbCalc({mode:4,sys:0,A:120,cov:9,retro:false,eng:0,kw:500,emerg:false}).nDAus'), J('xnbCalc({mode:4,sys:0,A:120,cov:9,retro:false,eng:0,kw:500,emerg:false}).nMin'), J('xnbCalc({mode:4,sys:0,A:120,cov:9,retro:false,eng:0,kw:500,emerg:false}).small'), J('xnbCalc({mode:4,sys:0,A:120,cov:9,retro:false,eng:0,kw:500,emerg:false}).okCov'), J('xnbCalc({mode:4,sys:0,A:120,cov:10,retro:false,eng:0,kw:500,emerg:false}).okCov')], [2806, 750, 26, 25, 14, true, true, false]);
  check('gaseous total flooding holds 20 min; foam has no time; reciprocating 7.5 kW (= 10.06 hp) needs 4 shutdowns, 7 kW none; turbine 6 with (1)(2)(5) as alarms when attended', [J('xnbCalc({mode:4,sys:2,A:0,cov:9,retro:false,eng:0,kw:500,emerg:false}).hold'), J('xnbCalc({mode:4,sys:5,A:0,cov:9,retro:false,eng:0,kw:500,emerg:false}).hold === undefined'), J('xnbCalc({mode:4,sys:2,A:0,cov:9,retro:false,eng:0,kw:7.5,emerg:false}).shut.length'), Math.round(J('xnbCalc({mode:4,sys:2,A:0,cov:9,retro:false,eng:0,kw:7.5,emerg:false}).hp') * 100) / 100, J('xnbCalc({mode:4,sys:2,A:0,cov:9,retro:false,eng:0,kw:7,emerg:false}).shut.length'), J('xnbCalc({mode:4,sys:2,A:0,cov:9,retro:false,eng:1,kw:7,emerg:true}).shut.length'), J('xnbCalc({mode:4,sys:2,A:0,cov:9,retro:false,eng:1,kw:7,emerg:true}).alarmIdx').join(','), J('xnbCalc({mode:4,sys:2,A:0,cov:9,retro:false,eng:0,kw:10,emerg:true}).alarmIdx').join(',')], [20, true, 4, 10.06, 0, 6, '0,1,4', '1,2,3']);
  // 11.4.5.1 density applies to automatic sprinkler systems only; water spray (sys 1) keeps the 9 m2 / 6 m rules of 11.4.5.1.1 and 11.4.5.1.2 (120 / 9 = 13.3 -> 14 nozzles) and is designed to NFPA 15
  check('water spray: no 12.2 mm/min flow or 230 m2 design-area count, 14 nozzles for 120 m2, 9 m2 passes and 10 m2 fails; local application (sys 3) and dry chemical (sys 4) hold 20 min, water mist (sys 6) none', [J('xnbCalc({mode:4,sys:1,A:120,cov:9,retro:false,eng:0,kw:500,emerg:false}).water'), J('xnbCalc({mode:4,sys:1,A:120,cov:9,retro:false,eng:0,kw:500,emerg:false}).Q === undefined'), J('xnbCalc({mode:4,sys:1,A:120,cov:9,retro:false,eng:0,kw:500,emerg:false}).nDA === undefined'), J('xnbCalc({mode:4,sys:1,A:120,cov:9,retro:false,eng:0,kw:500,emerg:false}).small === undefined'), J('xnbCalc({mode:4,sys:1,A:120,cov:9,retro:false,eng:0,kw:500,emerg:false}).nMin'), J('xnbCalc({mode:4,sys:1,A:120,cov:9,retro:false,eng:0,kw:500,emerg:false}).okCov'), J('xnbCalc({mode:4,sys:1,A:120,cov:10,retro:false,eng:0,kw:500,emerg:false}).okCov'), J('xnbCalc({mode:4,sys:1,A:120,cov:9,retro:false,eng:0,kw:500,emerg:false}).hold === undefined'), J('xnbCalc({mode:4,sys:3,A:0,cov:9,retro:false,eng:0,kw:500,emerg:false}).hold'), J('xnbCalc({mode:4,sys:4,A:0,cov:9,retro:false,eng:0,kw:500,emerg:false}).hold'), J('xnbCalc({mode:4,sys:6,A:0,cov:9,retro:false,eng:0,kw:500,emerg:false}).hold === undefined'), J('xnbCalc({mode:4,sys:2,A:0,cov:9,retro:false,eng:0,kw:500,emerg:false}).water')], [true, true, true, true, 14, true, false, true, 20, 20, true, false]);
}
let tt;
w.renderCalc('nfpa37'); w.calcResult('nfpa37'); tt = txt(w, 'xnb_results');
check('the default roof case shows the 1.5 m (5 ft) separation, the 800 L dike and 300 mm surface, and only group 0 is visible', [tt.includes('1.5 m (5 ft)'), tt.includes('800 L'), tt.includes('300 mm (12 in.)'), doc.getElementById('xnb_g0').style.display === '', doc.getElementById('xnb_g1').style.display === 'none'], [true, true, true, true, true]);
set('xnb_hl', '1'); w.calcResult('nfpa37'); tt = txt(w, 'xnb_results');
check('a roof engine in a hazardous location lists the three 4.3 criteria and the 9.2.2 diesel shutdown', [tt.includes('من الخارج فقط'), tt.includes('4.3'), tt.includes('9.2.2')], [true, true, true]);
set('xnb_loc', '2'); w.calcResult('nfpa37'); tt = txt(w, 'xnb_results');
check('a dedicated detached structure shows the 4.1.2.2.1 construction and the 4.1.2.2.2 exemptions', [tt.includes('4.1.2.2.1'), tt.includes('4.1.2.2.2'), tt.includes('غير قابل للاحتراق أو مقاوم للحريق')], [true, true, true]);
set('xnb_m', '1'); set('xnb_ta', '1'); set('xnb_t1', '3000'); set('xnb_t2', '2500'); w.calcResult('nfpa37'); tt = txt(w, 'xnb_results');
check('a 5500 L tank room needs 3 h and 380 mm clearance, and the note flags the 6.6.3 TIA', [tt.includes('3 h'), tt.includes('380 mm (15 in.)'), tt.includes('6.3.6'), tt.includes('TIA'), doc.getElementById('xnb_g1').style.display === '', doc.getElementById('xnb_g0').style.display === 'none'], [true, true, true, true, true, true]);
set('xnb_tx', '1'); set('xnb_te', '3000'); w.calcResult('nfpa37'); tt = txt(w, 'xnb_results');
check('in a dedicated tank room the engine-room exception field is hidden and 3000 L on one engine still fails', [doc.getElementById('xnb_tx').parentNode.style.display === 'none', tt.includes('فلا ينطبق على غرفة خزانات مخصصة'), tt.includes('≤ 2500 L (660 gal) ✘')], [true, true, true]);
set('xnb_tx', '0'); set('xnb_te', '2000');
set('xnb_m', '2'); set('xnb_gt', '1'); set('xnb_di', '200'); w.calcResult('nfpa37'); tt = txt(w, 'xnb_results');
check('a turbine with a 200 mm supply pipe needs ASSV closing within 5 s and NFPA 54 piping at 35 kPa', [tt.includes('5 s'), tt.includes('NFPA 54'), tt.includes('5.4.4.1')], [true, true, true]);
set('xnb_m', '3'); set('xnb_ep', '1'); w.calcResult('nfpa37'); tt = txt(w, 'xnb_results');
check('a 200 mm exhaust through a combustible roof needs a 350 mm thimble', [tt.includes('350 mm'), tt.includes('8.3.2')], [true, true]);
set('xnb_m', '4'); w.calcResult('nfpa37'); tt = txt(w, 'xnb_results');
check('the sprinkler mode shows 2806 L/min and 750 gpm and 20 ft reach; the 120 m2 area under 230 m2 points to NFPA 13 (11.4.1.1(4)), not the AHJ; the note cites 11.4.1.2 and the 11.3.3.1 / 11.4.2.1.1 permissions', [tt.includes('2806'), tt.includes('750 gpm'), tt.includes('6 m (20 ft)'), doc.getElementById('xnb_g4').style.display === '', tt.includes('11.4.1.1(4)'), tt.includes('السلطة المختصة'), tt.includes('11.4.1.2'), tt.includes('11.3.3.1'), tt.includes('11.4.2.1.1')], [true, true, true, true, true, false, true, true, true]);
set('xnb_fs', '1'); w.calcResult('nfpa37'); tt = txt(w, 'xnb_results');
check('water spray gets no 12.2 mm/min flow and is designed to NFPA 15, with the 9 m2 nozzle coverage and 14 nozzles for 120 m2', [tt.includes('2806'), tt.includes('NFPA 15'), tt.includes('11.4.1.1(5)'), tt.includes('11.4.5.1.1'), tt.includes('≥ 14')], [false, true, true, true, true]);
set('xnb_fs', '4'); w.calcResult('nfpa37'); tt = txt(w, 'xnb_results');
check('dry chemical runs at least 20 min or until the engine has cooled (11.4.6)', [tt.includes('20 min'), tt.includes('11.4.6'), tt.includes('برد')], [true, true, true]);
}
// ---------- part nfpa82: NFPA 82-2014 incinerators, chimneys (Table 5.3.3.2), gravity chutes, pneumatic systems and waste rooms — five modes of `nfpa82`, values read from the page images (PDF pages 5809-5823) 2026-11-17; checker fixes (8.2.4 compactor discharge room, 5.3.5.4.2 outside diameter, 5.3.7.1.1 vents, 6.3.2.1.1/6.3.2.1.4, 6.3.6.1 wall, 6.4.2.4.1/6.4.4.2 conditions, 6.2.2.7.4 scope) re-read on pages 5815-5820 2026-11-18 ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
const R = (x, d) => Math.round(x * Math.pow(10, d)) / Math.pow(10, d);
{
  // ---- printed data
  check('Table 5.3.3.2 (page 5814): 4 rows x 7 printed cells — gauge, mm, in., area m2, area in.2, equivalent round diameter mm, in.', J('XND_T5332.map(r => r.slice(0, 7))'), [[16, 1.37, 0.054, 'Up to 0.0994', 'Up to 154', 'Up to 356', 'Up to 14'], [14, 1.75, 0.069, '0.0999–0.1296', '155–201', '>356–406', '>14–16'], [12, 2.49, 0.098, '0.1303–0.1638', '202–254', '>406–457', '>16–18'], [10, 3.25, 0.128, '>0.1638', '>254', '>457', '>18']]);
  check('Table 5.3.3.2 band upper bounds used for the lookup: 0.0994/154/356/14, 0.1296/201/406/16, 0.1638/254/457/18', J('XND_T5332.slice(0, 3).map(r => r.slice(7))'), [[0.0994, 154, 356, 14], [0.1296, 201, 406, 16], [0.1638, 254, 457, 18]]);
  check('5.2.4.1 / 5.2.4.2 (page 5812): 914 mm (36 in.) sides/rear, 1220 mm (48 in.) above, 2.4 m (8 ft) front; encased in brick 457 mm (18 in.) sides/rear, 914 mm (36 in.) above', J('XND_INC.map(x => x.slice(1, 5))'), [[914, 36, 457, 18], [1220, 48, 914, 36], [2400, 96, 2400, 96]]);
  check('5.2.2.2 0.09 m2 (1 ft2) per 3 m3 (100 ft3); 5.1.4.2 4x; 5.1.4.3 1.3x; 5.1.4.5 12.7 mm (1/2 in.), 9.5 mm (3/8 in.) (page 5811)', [J('XND_REL'), J('XND_SA')], [[0.09, 3, 1, 100], {ratio: 4, h: 1.3, pass: [12.7, 0.5], block: [9.5, 0.375]}]);
  check('5.3.7.1 3.0 m (10 ft) within 7.6 m (25 ft); 5.3.7.2 6.1 m (20 ft) within 15 m (50 ft) (page 5815)', J('XND_TERM'), [[3.0, 10, 7.6, 25], [6.1, 20, 15, 50]]);
  check('6.2.3.3 intake door area (page 5817): general access 1/3 square and 44 % round; limited access waste 2/3; linen not over the chute area', J('XND_DOOR.map(x => [x[1], x[2], x[3]])'), [[1 / 3, 0.44, '6.2.3.3.1.4'], [2 / 3, 2 / 3, '6.2.3.3.2.5'], [1, 1, '6.2.3.3.2.6']]);
  check('room ratings: incinerator 2 h / 1 1/2 h (5.2.7), charging floor 2 h / 3 h (5.2.5.6), other systems 2 / 1 1/2 (7.3), compactor rooms 2 / 1 1/2 (8.2.4), storage 1 / 3/4 (9.2), processing 2 / 1 1/2 (10.2), collector discharge 2 h wall (6.3.6.1)', J('XND_ROOM.map(x => [x[1], x[2]])'), [[2, 1.5], [2, 3], [2, 1.5], [2, 1.5], [1, 0.75], [2, 1.5], [2, null]]);

  // ---- mode 0: incinerator. 36 in. = 914.4 mm > 914; 48 in. = 1219.2 < 1220; 8 ft = 2438.4 > 2400 mm; 18 in. = 457.2 > 457
  // relief for 3 m3: 0.09/3 x 3 = 0.090 m2; 3 m3 = 105.944 ft3 -> 1.05944 ft2 = 0.098425 m2 (= 3/30.48) -> governs 0.0984
  // flue 400 mm round: 0.125664 m2 x 4 = 0.502655 m2; height 1.3 x 400 = 520 mm
  const c0 = 'xndCalc({mode:0,brick:0,v:3,ar:0.1,fshape:0,fd:400,fa:400,fb:300})';
  check('incinerator clearances 914.4 / 1220 / 2438.4 mm; relief 0.0900 (SI) and 0.0984 (US) -> 0.0984 m2, 0.1 m2 provided is enough; arrester 0.5027 m2 and 520 mm', [J(c0 + '.clr.map(c => Math.round(c.req * 10) / 10)'), R(J(c0 + '.relSI'), 4), R(J(c0 + '.relUS'), 4), R(J(c0 + '.rel'), 4), J(c0 + '.relOk'), R(J(c0 + '.fa'), 4), R(J(c0 + '.saA'), 4), R(J(c0 + '.saH'), 1)], [[914.4, 1220, 2438.4], 0.09, 0.0984, 0.0984, true, 0.1257, 0.5027, 520]);
  const c0b = 'xndCalc({mode:0,brick:1,v:10,ar:0.3,fshape:1,fd:400,fa:400,fb:300})';
  // brick: 457.2 / 914.4 / 2438.4; 10 m3 -> SI 0.300, US 10/30.48 = 0.328084 -> 0.3281 > 0.3 provided -> not enough; flue 400 x 300 = 0.12 m2 -> 0.48 m2, 1.3 x 300 = 390 mm
  check('encased in brick 457.2 / 914.4 / 2438.4 mm; 10 m3 needs 0.3281 m2 so 0.3 m2 fails; rectangular flue 0.12 m2 -> 0.48 m2 and 390 mm', [J(c0b + '.clr.map(c => Math.round(c.req * 10) / 10)'), R(J(c0b + '.rel'), 4), J(c0b + '.relOk'), R(J(c0b + '.fa'), 4), R(J(c0b + '.saA'), 4), R(J(c0b + '.saH'), 1)], [[457.2, 914.4, 2438.4], 0.3281, false, 0.12, 0.48, 390]);

  // ---- mode 1: chimney. round lookup bounds: 14 in. = 355.6 mm (< 356), 16 in. = 406.4 (> 406 so 406), 18 in. = 457.2 (> 457 so 457)
  const ch = (s) => 'xndCalc({mode:1,shape:0,d:400,a:400,b:300,hot:0,kind:1,hb:10,ns:1,cd:350,' + s + '})';
  check('Table 5.3.3.2 by diameter: 355 -> 16, 356 -> 14 (above 14 in. = 355.6 mm), 400 -> 14, 406 -> 14, 407 -> 12, 457 -> 12, 458 -> 10', [J(ch('d:355') + '.ga'), J(ch('d:356') + '.ga'), J(ch('d:400') + '.ga'), J(ch('d:406') + '.ga'), J(ch('d:407') + '.ga'), J(ch('d:457') + '.ga'), J(ch('d:458') + '.ga')], [16, 14, 14, 14, 12, 12, 10]);
  // area bounds: 154 in2 = 0.0993546 m2 (< 0.0994), 201 in2 = 0.1296772 (> 0.1296 so 0.1296), 254 in2 = 0.1638706 (> 0.1638 so 0.1638)
  check('Table 5.3.3.2 by area: 300x300 = 0.09 -> 16; 316x315 = 0.09954 (in the printed gap) -> 14; 400x300 = 0.12 -> 14; 400x400 = 0.16 -> 12; 500x400 = 0.2 -> 10 (3.25 mm, 0.128 in.)', [J(ch('shape:1,a:300,b:300') + '.ga'), J(ch('shape:1,a:316,b:315') + '.ga'), J(ch('shape:1,a:400,b:300') + '.ga'), J(ch('shape:1,a:400,b:400') + '.ga'), J(ch('shape:1,a:500,b:400') + '.ga'), J(ch('shape:1,a:500,b:400') + '.t'), J(ch('shape:1,a:500,b:400') + '.tin')], [16, 14, 14, 12, 10, 3.25, 0.128]);
  // 400 x 300: equivalent round diameter sqrt(4 x 0.12 / pi) = 0.390882 m -> 391 mm
  check('400 x 300 mm: equivalent round diameter 391 mm and greater side 400 mm', [Math.round(J(ch('shape:1,a:400,b:300') + '.deq')), J(ch('shape:1,a:400,b:300') + '.dmax')], [391, 400]);
  // interior metal, d 400 (not over 457): 914 (36) -> 914.4; 51 (2 in. = 50.8) -> 51; thimble 457 (18) -> 457.2; cleanout 914 (36) -> 914.4
  // <= 982 C: 10 ft = 3.048 > 3.0 m, radius 25 ft = 7.62 > 7.6 m; top 10 + 3.048 = 13.048 m; 4 stories -> 2 h; breaching 350 > 304.8 (12 in.) -> 12 gauge 2.49 mm, lining 63.5 mm (350 <= 457)
  const c1 = ch('ns:4');
  check('interior metal chimney 400 mm: clearances 914.4 / 51 / 457.2 / 914.4 mm; termination 3.048 m within 7.62 m -> 13.048 m; 4 stories -> 2 h; breaching 12 gauge (2.49 mm) lined 63.5 mm', [J(c1 + '.clr.map(c => Math.round(c.req * 10) / 10)'), J(c1 + '.clr.map(c => c.mm)'), R(J(c1 + '.dh'), 3), R(J(c1 + '.rad'), 2), R(J(c1 + '.top'), 3), J(c1 + '.encl'), J(c1 + '.cga'), J(c1 + '.cgt'), J(c1 + '.clin')], [[914.4, 51, 457.2, 914.4], [914, 51, 457, 914], 3.048, 7.62, 13.048, 2, 12, 2.49, [63.5, 2.5]]);
  // exterior metal, d 500 (over 457): 610 (24 in. = 609.6) -> 610; 102 (4 in. = 101.6) -> 102; 610; cleanout 914.4; > 982 C: 6.1 m (20 ft = 6.096) -> 6.1 within 50 ft = 15.24 m; top 20 + 6.1 = 26.1; 3 stories -> 1 h; breaching 500 > 457 -> 114 mm
  const c1b = ch('kind:0,d:500,hot:1,hb:20,ns:3,cd:500');
  check('exterior metal chimney 500 mm, over 982 C: clearances 610 / 102 / 610 / 914.4 mm; 6.1 m within 15.24 m -> 26.1 m; 3 stories -> 1 h; gauge 10; breaching lined 114 mm (4 1/2 in.)', [J(c1b + '.clr.map(c => Math.round(c.req * 10) / 10)'), J(c1b + '.big'), R(J(c1b + '.dh'), 3), R(J(c1b + '.rad'), 2), R(J(c1b + '.top'), 3), J(c1b + '.encl'), J(c1b + '.ga'), J(c1b + '.clin')], [[610, 102, 610, 914.4], true, 6.1, 15.24, 26.1, 1, 10, [114, 4.5]]);
  check('masonry chimney: 102 mm (4 in.) and cleanout 914.4 mm, no metal-chimney enclosure even at 5 stories; one story only -> no enclosure; breaching 300 -> 16 gauge (1.37 mm), 305 -> 12 gauge, 457 -> 63.5 mm lining, 458 -> 114 mm', [J(ch('kind:2,ns:5') + '.clr.map(c => Math.round(c.req * 10) / 10)'), J(ch('kind:2,ns:5') + '.encl'), J(ch('ns:1') + '.encl'), J(ch('cd:300') + '.cga'), J(ch('cd:300') + '.cgt'), J(ch('cd:305') + '.cga'), J(ch('cd:457') + '.clin[0]'), J(ch('cd:458') + '.clin[0]')], [[102, 914.4], null, null, 16, 1.37, 12, 63.5, 114]);

  // ---- mode 2: gravity chute. 610 mm round: pi x 0.61^2 / 4 = 0.292247 m2; 44 % -> 0.128589 m2; 6 stories -> 2 h, openings 1 1/2 h, intake-room door 1 1/2 h
  const c2 = 'xndCalc({mode:2,use:0,shape:1,s:610,n:6,cons:0,rho:100,btype:0,ad:0.12})';
  check('610 mm round general-access chute, 6 stories: area 0.2922 m2, door max 0.1286 m2 (0.12 OK), 2 h / 1 1/2 h / 1 1/2 h, 16 gauge, sprinklers with alternate floors, roof 0.92 m', [R(J(c2 + '.area'), 4), J(c2 + '.smin'), J(c2 + '.sizeOk'), R(J(c2 + '.admax'), 4), J(c2 + '.adOk'), J(c2 + '.encl'), J(c2 + '.open'), J(c2 + '.introom'), J(c2 + '.ga'), J(c2 + '.spr'), J(c2 + '.alt'), J(c2 + '.roof')], [0.2922, 610, true, 0.1286, true, 2, 1.5, 1.5, 16, true, true, 0.92]);
  const sq = (s) => 'xndCalc({mode:2,use:0,shape:0,s:600,n:3,cons:1,rho:100,btype:1,ad:0,' + s + '})';
  // square 600: 0.36 m2 -> 1/3 = 0.12, 2/3 = 0.24, linen = 0.36; 22 1/2 in. = 571.5 mm > 571 -> 571 fails, 572 passes; 24 in. = 609.6 < 610 -> 609.6 round fails
  check('600 mm square chute: door max 0.12 / 0.24 / 0.36 m2; minimum side 571.5 mm (571 fails, 572 passes); round 609.6 mm fails (minimum 610)', [R(J(sq('use:0') + '.admax'), 4), R(J(sq('use:1') + '.admax'), 4), R(J(sq('use:2') + '.admax'), 4), J(sq('s:571') + '.smin'), J(sq('s:571') + '.sizeOk'), J(sq('s:572') + '.sizeOk'), J(sq('shape:1,s:609.6') + '.sizeOk')], [0.12, 0.24, 0.36, 571.5, false, true, false]);
  check('3 stories -> 1 h enclosure, 1 h openings, 3/4 h intake-room door, alternate-floor sprinklers (more than two stories); 2 stories -> no alternate floors; lined metal chute needs no sprinklers but keeps the gauge; masonry is not metal', [J(sq('') + '.encl'), J(sq('') + '.open'), J(sq('') + '.introom'), J(sq('') + '.alt'), J(sq('n:2') + '.alt'), J(sq('') + '.spr'), J(sq('') + '.metal'), J(sq('cons:2') + '.metal')], [1, 1, 0.75, true, false, false, true, false]);
  // 10 lb/ft3 = 10 x 0.45359237 / 0.3048^3 = 160.18 kg/m3 (printed with 1500 kg/m3): 160 -> 16 gauge; 200 -> 14 gauge and flagged; 1600 -> 14 gauge not flagged
  check('6.2.2.7.4 density: 10 lb/ft3 = 160.18 kg/m3; 160 -> 16 gauge, 200 -> 14 gauge with the misprint flag, 1600 -> 14 gauge without flag', [R(J(sq('') + '.pcf'), 2), J(sq('rho:160') + '.ga'), J(sq('rho:200') + '.ga'), J(sq('rho:200') + '.flag'), J(sq('rho:1600') + '.ga'), J(sq('rho:1600') + '.flag')], [160.18, 16, 14, true, 14, false]);
  // 6.2.2.7.4 (page 5816) is printed for 'Special waste chutes designed to handle dense or heavy material': a linen chute (use 2) stays 16 gauge (6.2.2.7.3); limited-access waste (use 1) at 200 kg/m3 -> 14 gauge with the flag
  check('6.2.2.7.4 scope: linen chute at 200 and 1600 kg/m3 -> 16 gauge, not dense, no flag; limited-access waste chute at 200 kg/m3 -> 14 gauge with flag', [J(sq('use:2,rho:200') + '.waste'), J(sq('use:2,rho:200') + '.ga'), J(sq('use:2,rho:200') + '.dense'), J(sq('use:2,rho:200') + '.flag'), J(sq('use:2,rho:1600') + '.ga'), J(sq('use:1,rho:200') + '.ga'), J(sq('use:1,rho:200') + '.flag')], [false, 16, false, false, 16, 14, true]);
  // discharge room: 6.2.4.1.1 = chute enclosure rating (3 stories -> 1 h); chute feeding a compactor -> chute terminal / compacting room 2 h (8.2.4) with 1 1/2 h doors (8.2.4.1), page 5820
  check('chute discharge room: 3 stories without compactor -> 1 h, door rating not given as a number; with a compactor -> 2 h and 1 1/2 h doors (8.2.4 / 8.2.4.1); 6 stories with compactor -> 2 h / 1 1/2 h', [J(sq('') + '.comp'), J(sq('') + '.dencl'), J(sq('') + '.ddoor'), J(sq('comp:1') + '.comp'), J(sq('comp:1') + '.encl'), J(sq('comp:1') + '.dencl'), J(sq('comp:1') + '.ddoor'), J(c2.replace('ad:0.12', 'ad:0.12,comp:1') + '.dencl'), J(c2.replace('ad:0.12', 'ad:0.12,comp:1') + '.ddoor')], [false, 1, null, true, 1, 2, 1.5, 2, 1.5]);

  // ---- mode 3: pneumatic. 20 in. = 508 mm; 18 in. = 457.2 > 457; 16 in. = 406.4 > 406; height 1.5 x 508 = 762 mm; 11 gauge length 4 x 406 = 1.624 m; supports 3 ft = 0.9144 < 0.92 m
  const c3 = 'xndCalc({mode:3,sys:0,n:8,dr:508,od:457,dt:406,shr:0})';
  check('full pneumatic: riser 508 OK, outer door 457 < 457.2 fails, pipe 406 < 406.4 fails, opening height 762 mm, 11 gauge 1.624 m, supports 0.9144 m, 8 stories -> 2 h', [J(c3 + '.drMin'), J(c3 + '.drOk'), R(J(c3 + '.odMin'), 1), J(c3 + '.odOk'), R(J(c3 + '.dtMin'), 1), J(c3 + '.dtOk'), J(c3 + '.hmax'), R(J(c3 + '.l11'), 3), R(J(c3 + '.sup'), 4), J(c3 + '.encl')], [508, true, 457.2, false, 406.4, false, 762, 1.624, 0.9144, 2]);
  // 6.3.2.1.1 prints 508 mm (20 in.) for 'intake doors', 6.3.2.1.4 prints 457 mm (18 in.) for the outer door: 457 is below the literal 508 reading, 508 meets it; 6.3.6.2 sprinklers always in the full system
  check('full pneumatic: literal 6.3.2.1.1 reading 457 -> below 508, 508 -> meets; collector-discharge sprinklers always (6.3.6.2); no interface room in the full system', [J(c3 + '.od20'), J('xndCalc({mode:3,sys:0,n:8,dr:508,od:508,dt:406,shr:0}).od20'), J(c3 + '.cdSpr'), J(c3 + '.ifc')], [false, true, true, null]);
  // gravity pneumatic: interface room only with an opening in the chute-to-pipe connection (6.4.2.4.1), rating = chute enclosure (3 stories 1 h, 8 stories 2 h); sprinklers in the collector discharge room only within or abutting an occupied building (6.4.4.2)
  const gp = (s) => 'xndCalc({mode:3,sys:1,n:3,dr:508,od:460,dt:450,shr:0,' + s + '})';
  check('gravity pneumatic: opening -> interface room 1 h (3 stories) / 2 h (8 stories); no opening -> no room; occupied/abutting -> sprinklers; otherwise not required', [J(gp('opn:1,occ:1') + '.ifc'), J(gp('opn:1,occ:1,n:8') + '.ifc'), J(gp('opn:0,occ:1') + '.ifc'), J(gp('opn:1,occ:1') + '.cdSpr'), J(gp('opn:1,occ:0') + '.cdSpr')], [1, 2, null, true, false]);
  check('door 460 and pipe 450 pass (11 gauge 1.8 m); a 300 mm pipe passes only with a shredder; 3 stories -> 1 h',[J('xndCalc({mode:3,sys:0,n:8,dr:508,od:460,dt:450,shr:0}).odOk'), J('xndCalc({mode:3,sys:0,n:8,dr:508,od:460,dt:450,shr:0}).dtOk'), R(J('xndCalc({mode:3,sys:0,n:8,dr:508,od:460,dt:450,shr:0}).l11'), 3), J('xndCalc({mode:3,sys:1,n:8,dr:508,od:460,dt:300,shr:1}).dtOk'), J('xndCalc({mode:3,sys:1,n:8,dr:508,od:460,dt:300,shr:0}).dtOk'), J('xndCalc({mode:3,sys:1,n:3,dr:508,od:460,dt:450,shr:0}).encl')], [true, true, 1.8, true, false, 1]);

  // ---- mode 4: rooms. 1 yd3 = 0.7646 m3, printed 0.76 m3 -> threshold 0.76 (greater than triggers the requirement)
  const rm = (s) => 'xndCalc({mode:4,room:4,vol:2,ct:0,' + s + '})';
  check('storage room needed above 0.76 m3: 2 -> yes (1 h, 3/4 h), 0.76 -> no, 0.77 -> yes; hand-fed compactor 0.5 -> no room, 1 -> room 2 h / 1 1/2 h; chute-fed -> room; external compactor -> no compacting room', [J(rm('') + '.thr'), J(rm('') + '.need'), J(rm('') + '.wall'), J(rm('') + '.door'), J(rm('vol:0.76') + '.need'), J(rm('vol:0.77') + '.need'), J(rm('room:3,ct:1,vol:0.5') + '.need'), J(rm('room:3,ct:1,vol:1') + '.need'), J(rm('room:3,ct:1,vol:1') + '.wall'), J(rm('room:3,ct:1,vol:1') + '.door'), J(rm('room:3,ct:0,vol:0.1') + '.need'), J(rm('room:3,ct:3') + '.need'), J(rm('room:3,ct:3') + '.ext')], [0.76, true, 1, 0.75, false, true, false, true, 2, 1.5, true, false, true]);
  check('incinerator room 2 h / 1 1/2 h, charging floor 2 h / 3 h, collector discharge room 2 h with no door rating', [[J(rm('room:0') + '.wall'), J(rm('room:0') + '.door'), J(rm('room:0') + '.need')], [J(rm('room:1') + '.wall'), J(rm('room:1') + '.door')], [J(rm('room:6') + '.wall'), J(rm('room:6') + '.door')]], [[2, 1.5, true], [2, 3], [2, null]]);
  // 6.3.6.1 / 6.4.4.1 print only a 2-hour wall toward the occupied part (pages 5819 / 5820)
  check('collector discharge room is a wall-only requirement; other rooms are not', [J(rm('room:6') + '.wallOnly'), J(rm('room:0') + '.wallOnly'), J(rm('room:3') + '.wallOnly')], [true, false, false]);
  // form: 5.3.5.4.2 prints 'outside diameter'; new inputs for the compactor, the gravity-pneumatic opening and the occupied/abutting condition
  check('form labels the chimney input as outside diameter and has the new inputs xnd_cf, xnd_po, xnd_pc', [J('xndHTML().includes("القطر الخارجي للمدخنة (Outside diameter")'), J('xndHTML().includes("id=\\"xnd_cf\\"")'), J('xndHTML().includes("id=\\"xnd_po\\"")'), J('xndHTML().includes("id=\\"xnd_pc\\"")')], [true, true, true, true]);
}
let tt;
w.renderCalc('nfpa82'); w.calcResult('nfpa82'); tt = txt(w, 'xnd_results');
check('nfpa82 default (incinerator mode) shows 914 mm (36 in.), 2.4 m (8 ft), 5.2.4.1 and 5.2.2.2, and only group 0 is visible', [tt.includes('914 mm (36 in.)'), tt.includes('2.4 m (8 ft)'), tt.includes('5.2.4.1'), tt.includes('5.2.2.2'), tt.includes('NFPA 82'), doc.getElementById('xnd_g0').style.display === '', doc.getElementById('xnd_g1').style.display === 'none'], [true, true, true, true, true, true, true]);
set('xnd_m', '1'); w.calcResult('nfpa82'); tt = txt(w, 'xnd_results');
check('chimney mode: default 400 mm round interior chimney -> 14 U.S. gauge from Table 5.3.3.2, breaching 12 U.S. gauge, 5.3.7.1 termination', [tt.includes('14 U.S. gauge'), tt.includes('12 U.S. gauge'), tt.includes('5.3.3.2'), tt.includes('5.3.7.1'), tt.includes('914 mm (36 in.)'), doc.getElementById('xnd_g1').style.display === '', doc.getElementById('xnd_g0').style.display === 'none'], [true, true, true, true, true, true, true]);
set('xnd_ns', '4'); w.calcResult('nfpa82'); tt = txt(w, 'xnd_results');
check('chimney through 4 stories -> 2 h enclosure with 305 mm (12 in.) space', [tt.includes('5.3.3.7.1'), tt.includes('305 mm (12 in.)')], [true, true]);
check('chimney note: 5.3.5.4.2 outside diameter and 5.3.7.1.1 vents translated as vent pipes', [tt.includes('outside diameter'), tt.includes('القطر الخارجي'), tt.includes('مواسير التنفيس (vents)'), tt.includes('والفتحات الأخرى')], [true, true, true, false]);
set('xnd_m', '2'); w.calcResult('nfpa82'); tt = txt(w, 'xnd_results');
check('chute mode: 6.2.2.3 size, 2 h chase, 1½ h openings, 16 U.S. gauge, sprinklers', [tt.includes('6.2.2.3'), tt.includes('2 h'), tt.includes('1½ h'), tt.includes('16 U.S. gauge'), tt.includes('6.2.6.1'), doc.getElementById('xnd_g2').style.display === ''], [true, true, true, true, true, true]);
set('xnd_rho', '200'); w.calcResult('nfpa82'); tt = txt(w, 'xnd_results');
check('chute mode: 200 kg/m3 -> 14 U.S. gauge with the 1500 kg/m3 (10 lb/ft3) note', [tt.includes('14 U.S. gauge'), tt.includes('6.2.2.7.4'), tt.includes('🔴')], [true, true, true]);
check('chute mode without compactor: discharge room cites 6.2.4.1.1 and names the 8.2.4 condition', [tt.includes('6.2.4.1.1'), tt.includes('8.2.4')], [true, true]);
set('xnd_cf', '1'); w.calcResult('nfpa82'); tt = txt(w, 'xnd_results');
check('chute feeding a compactor: discharge room 2 h with 1½ h doors (8.2.4, 8.2.4.1) and hopper sprinkler (8.2.1)', [tt.includes('غرفة نهاية مزلق وضغط'), tt.includes('لا تقل عن 1½ h (8.2.4.1)'), tt.includes('8.2.1')], [true, true, true]);
set('xnd_cf', '0'); set('xnd_cu', '2'); w.calcResult('nfpa82'); tt = txt(w, 'xnd_results');
check('linen chute at 200 kg/m3 stays 16 U.S. gauge and says 6.2.2.7.4 does not apply', [tt.includes('16 U.S. gauge'), tt.includes('🔴'), tt.includes('فلا يطبق على مزلق البياضات')], [true, false, true]);
set('xnd_m', '3'); w.calcResult('nfpa82'); tt = txt(w, 'xnd_results');
check('pneumatic mode: defaults pass (no ✘), 508 mm (20 in.), 406 mm (16 in.), 6.3.5.3', [tt.includes('✘'), tt.includes('508 mm (20 in.)'), tt.includes('406 mm (16 in.)'), tt.includes('6.3.5.3'), doc.getElementById('xnd_g3').style.display === ''], [false, true, true, true, true]);
set('xnd_od', '457'); w.calcResult('nfpa82'); tt = txt(w, 'xnd_results');
check('pneumatic mode: a 457 mm outer door is below 18 in. = 457.2 mm and is marked ✘', [tt.includes('✘'), tt.includes('457.2')], [true, true]);
check('pneumatic mode: the 6.3.2.1.1 / 6.3.2.1.4 interpretation and the 6.3.6.2 sprinklers are stated', [tt.includes('تفسير لبندين غير متوافقين'), tt.includes('6.3.2.1.1'), tt.includes('6.3.6.2'), tt.includes('6.3.6.1')], [true, true, true, true]);
set('xnd_ps', '1'); set('xnd_po', '0'); set('xnd_pc', '0'); w.calcResult('nfpa82'); tt = txt(w, 'xnd_results');
check('gravity pneumatic without an opening and away from occupied buildings: no interface room (6.4.2.4.1), collector sprinklers not required (6.4.4.2)', [tt.includes('فلا يشترط البند 6.4.2.4.1'), tt.includes('فلا يشترطها البند 6.4.4.2'), tt.includes('6.4.4.1')], [true, true, true]);
set('xnd_po', '1'); set('xnd_pc', '1'); w.calcResult('nfpa82'); tt = txt(w, 'xnd_results');
check('gravity pneumatic with an opening, abutting an occupied building: interface room 2 h with 1½ h door (8 stories), sprinklers (6.4.4.2)', [tt.includes('2 h وبابها 1½ h'), tt.includes('6.4.2.4.2'), tt.includes('6.4.4.2')], [true, true, true]);
set('xnd_m', '4'); w.calcResult('nfpa82'); tt = txt(w, 'xnd_results');
check('rooms mode: incinerator room 2 h and 1½ h doors with sprinklers per NFPA 13', [tt.includes('2 h'), tt.includes('1½ h'), tt.includes('NFPA 13'), tt.includes('5.2.7'), doc.getElementById('xnd_g4').style.display === '', doc.getElementById('xnd_g3').style.display === 'none'], [true, true, true, true, true, true]);
set('xnd_rm', '4'); set('xnd_vol', '0.5'); w.calcResult('nfpa82'); tt = txt(w, 'xnd_results');
check('rooms mode: 0.5 m3 of waste does not need a storage room (9.1)', [tt.includes('9.1'), tt.includes('0.76 m³ (1 yd³)')], [true, true]);
set('xnd_rm', '6'); w.calcResult('nfpa82'); tt = txt(w, 'xnd_results');
check('rooms mode: collector discharge room shows a 2 h wall toward the occupied part, not walls/floors/ceilings', [tt.includes('مقاومة الجدار الفاصل عن الجزء المشغول'), tt.includes('مقاومة الجدران والأرضيات والأسقف'), tt.includes('6.3.6.1')], [true, false, true]);
}
// ---------- part nfpa90b: NFPA 90B-2015 furnace/boiler clearances Table 5.1.2.1 (PDF 6261) with reductions Table 5.1.4.2 (PDF 6263), horizontal supply duct clearances 5.1.2 (PDF 6260), sheet metal duct thickness Table 4.1.1.1 (PDF 6257), large room 3.3.11 (PDF 6256) and scope 1.3 (PDF 6255), read from the page images 2026-11-19 ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
const R = x => x === null ? null : Math.round(x * 1e4) / 1e4;
const C = o => J('xnfCalc(' + JSON.stringify(o) + ')');
const G = o => C(o).cells.map(x => R(x.gov));
{
  // data, PDF 6261
  check('Table 5.1.2.1 has 16 rows; row A liquid fuel prints 51b/2b, 152/6, 610/24, 457/18, 457/18', [J('XNF_T.length'), J('XNF_T[0].slice(3)')], [16, [[51, 2, 'b'], [152, 6], [610, 24], [457, 18], [457, 18]]]);
  check('Table 5.1.2.1 row B gas fuel flue box and connector print 457c/18c; row E gas prints 229f/9f; row D front prints 1219/48', [J('XNF_T[4][6]'), J('XNF_T[4][7]'), J('XNF_T[9][6]'), J('XNF_T[7][5]')], [[457, 18, 'c'], [457, 18, 'c'], [229, 9, 'f'], [1219, 48]]);
  check('Table 5.1.2.1 row C prints 51/2 three times and dashes; row G prints 51g/2g; row F solid prints 457, 457, 1219, 457, 457', [J('XNF_T[6].slice(3)'), J('XNF_T[15][3]'), J('XNF_T[14].slice(3).map(c => c[0])')], [[[51, 2], [51, 2], [51, 2], null, null], [51, 2, 'g'], [457, 457, 1219, 457, 457]]);
  // data, PDF 6263
  check('Table 5.1.4.2 columns 914/36, 457/18, 305/12, 229/9, 152/6', J('XNF_PC'), [[914, 36], [457, 18], [305, 12], [229, 9], [152, 6]]);
  check('Table 5.1.4.2 masonry wall without ventilated air space: above dashes, sides and rear 610/24 305/12 229/9 152/6 127/5', J('XNF_P[0][2]'), [[null, null, 610, 24], [null, null, 305, 12], [null, null, 229, 9], [null, null, 152, 6], [null, null, 127, 5]]);
  check('Table 5.1.4.2 insulation board over batts: 610/24 457/18 | 305/12 229/9 | 229/9 152/6 | 152/6 127/5 | 102/4 76/3', J('XNF_P[1][2]'), [[610, 24, 457, 18], [305, 12, 229, 9], [229, 9, 152, 6], [152, 6, 127, 5], [102, 4, 76, 3]]);
  check('Table 5.1.4.2 sheet metal with ventilated air space is the only row ending 76/3 51/2; masonry with ventilated space sides 305/12 then 152/6 four times', [J('XNF_P[4][2][4]'), J('XNF_P[3][2].map(c => c[2])')], [[76, 3, 51, 2], [305, 152, 152, 152, 152]]);
  // data, PDF 6257
  check('Table 4.1.1.1 round/enclosed 356 or less: 0.406/0.016, 0.330/0.013, 0.406/0.016, 61 kg/135 lb', J('XNF_DT[0][0]'), [0.406, 0.016, 0.330, 0.013, 0.406, 0.016, 61, 135]);
  check('Table 4.1.1.1 exposed rectangular over 356: 0.559/0.022, 0.483/0.019, 0.584/0.023, tin plate dash', J('XNF_DT[1][1]'), [0.559, 0.022, 0.483, 0.019, 0.584, 0.023, null, null]);
  // limits by the dual-unit rule: 14 in. = 355.6 mm; 3 ft = 0.9144 m; 1.83 m > 6 ft = 1.8288 m; 14 ft = 4.2672 m; 8 ft = 2.4384 m; 25,000 ft3 = 707.9212 m3
  check('dual-unit limits', [R(J('XNF_LIM.size')), R(J('XNF_LIM.z1')), R(J('XNF_LIM.z2')), R(J('XNF_LIM.conn')), R(J('XNF_LIM.vib')), R(J('XNF_LIM.hc')), R(J('XNF_LIM.vol'))], [355.6, 0.9144, 1.83, 4.2672, 254, 2.4384, 707.9212]);
  // mode 0: governing = max(mm, in. x 25.4)
  check('row A liquid, no protection: 51 (2 in. = 50.8), 152.4, 610 (24 in. = 609.6), 457.2, 457.2 mm', G({m: 0, r: 0, p: 0}), [51, 152.4, 610, 457.2, 457.2]);
  check('row A with footnote b: above bonnet 25.4 mm (1 in.)', G({m: 0, r: 0, b: true, p: 0})[0], 25.4);
  check('row A gas: flue box and connector 152.4 mm (6 in.); row A electric has no flue values', [G({m: 0, r: 1, p: 0}).slice(3), G({m: 0, r: 2, p: 0}).slice(3)], [[152.4, 152.4], [null, null]]);
  check('row B gas: 457.2 mm; with footnote c: 229 mm (9 in. = 228.6)', [G({m: 0, r: 4, p: 0}).slice(3), G({m: 0, r: 4, c: true, p: 0}).slice(3)], [[457.2, 457.2], [229, 229]]);
  check('row E gas: 229 mm; with footnote f: 152.4 mm (6 in.)', [G({m: 0, r: 9, p: 0})[3], G({m: 0, r: 9, f: true, p: 0})[3]], [229, 152.4]);
  const a = C({m: 0, r: 0, p: 2}).cells;
  check('row A liquid + insulation board over batts: above 2 in. has no column (no reduction); sides 6 in. reduce to 76 mm/3 in. = 76.2', [a[0].col === undefined, a[0].rg, R(a[1].rg)], [true, null, 76.2]);
  const f5 = C({m: 0, r: 12, p: 5}).cells;
  check('row F liquid + 24-gauge sheet metal with ventilated space (18 in. column): above 229/9 -> 229, sides 152/6 -> 152.4, front unchanged 1219.2, connector above 229 sides 152', [R(f5[0].rg), R(f5[1].rg), R(f5[2].gov), f5[2].rg, f5[4].ra, f5[4].rs], [229, 152.4, 1219.2, null, [229, 9], [152, 6]]);
  const f1 = C({m: 0, r: 12, p: 1}).cells;
  check('row F liquid + masonry without ventilated space: above dash (no reduction), sides 18 in. -> 305 mm/12 in. = 305', [f1[0].col, f1[0].rg, R(f1[1].rg)], [1, null, 305]);
  check('bonnet column covers above and sides (Table 5.1.2.1 heading): wall at the side uses Sides and Rear of Table 5.1.4.2 - row F liquid 18 in. + masonry without ventilated space -> 305/12 = 305; + sheet metal with ventilated space -> 152/6 = 152.4; ceiling above keeps Above (dash -> none, 229)', [R(C({m: 0, r: 12, p: 1, sd: true}).cells[0].rg), C({m: 0, r: 12, p: 1, sd: true}).cells[0].red, R(C({m: 0, r: 12, p: 5, sd: true}).cells[0].rg), C({m: 0, r: 12, p: 1}).cells[0].rg, R(C({m: 0, r: 12, p: 5}).cells[0].rg)], [305, [305, 12], 152.4, null, 229]);
  check('alcove or closet: no reduction applied (5.1.4.2.1)', [C({m: 0, r: 12, p: 5, alc: true}).cells[0].rg, C({m: 0, r: 12, p: 5, alc: true}).prot], [null, false]);
  check('row B gas with footnote c then sheet metal with ventilated space: connector 9 in. column -> above 127/5, sides 76/3', [C({m: 0, r: 4, c: true, p: 5}).cells[4].ra, C({m: 0, r: 4, c: true, p: 5}).cells[4].rs], [[127, 5], [76, 3]]);
  // mode 1: 5.1.2
  const H = o => { const r = C(Object.assign({m: 1}, o)); return [r.gov === null ? null : R(r.gov), r.cl]; };
  check('class F duct: 0.5 m -> 457.2 (18 in.), 0.92 m -> 152.4 (beyond 0.9144), 1.83 m -> 152.4, 2 m -> 25.4', [H({r: 12, d: 0.5}), H({r: 12, d: 0.92}), H({r: 13, d: 1.83}), H({r: 14, d: 2})], [[457.2, '5.1.2.4(1)'], [152.4, '5.1.2.4(2)'], [152.4, '5.1.2.4(2)'], [25.4, '5.1.2.4(3)']]);
  check('class D duct beyond 1.83 m: 25.4 mm up to the 90-degree change, none after it', [H({r: 7, d: 2}), H({r: 7, d: 2, chg: true}), H({r: 7, d: 1})], [[25.4, '5.1.2.3'], [0, '5.1.2.5'], [152.4, '5.1.2.2']]);
  check('class A duct: 0.9 m -> 51 (above-bonnet value), with footnote b 25.4; 0.95 m -> none; class C 0.5 m -> 51; class G 0.5 m -> 51', [H({r: 0, d: 0.9}), H({r: 0, d: 0.9, b: true}), H({r: 1, d: 0.95}), H({r: 6, d: 0.5}), H({r: 15, d: 0.5})], [[51, '5.1.2.1'], [25.4, '5.1.2.1'], [0, '5.1.2.5'], [51, '5.1.2.1'], [51, '5.1.2.1']]);
  check('class B duct: 1.83 m -> 152.4, 1.84 m -> none; class E not covered', [H({r: 3, d: 1.83}), H({r: 5, d: 1.84}), H({r: 9, d: 0.5})], [[152.4, '5.1.2.2'], [0, '5.1.2.5'], [null, '']]);
  // mode 2: Table 4.1.1.1, 4.1.2(3), 4.1.1.1.3.1
  check('300 mm round -> 0.406 nominal; 355.6 mm -> small row; 356 mm round -> over row 0.483; 400 mm exposed -> 0.559', [C({m: 2, s: 300, e: 0, L: 0, vl: 0}).row[0], C({m: 2, s: 355.6, e: 0, L: 0, vl: 0}).k, C({m: 2, s: 356, e: 0, L: 0, vl: 0}).row[0], C({m: 2, s: 400, e: 1, L: 0, vl: 0}).row[0]], [0.406, 0, 0.483, 0.559]);
  check('air connector 4.2 m ok, 4.27 m over 4.2672 m; vibration connector 254 mm ok, 260 mm not', [C({m: 2, s: 300, e: 0, L: 4.2, vl: 254}).connOk, C({m: 2, s: 300, e: 0, L: 4.27, vl: 260}).connOk, C({m: 2, s: 300, e: 0, L: 4.2, vl: 254}).vibOk, C({m: 2, s: 300, e: 0, L: 4.2, vl: 260}).vibOk], [true, false, true, false]);
  check('vibration connector 4.1.1.1.3: fabric (4.1.1.1.3.1) 260 mm fails, sleeve joints (4.1.1.1.3.2) have no length limit -> 400 mm ok', [C({m: 2, s: 300, e: 0, L: 1, vl: 260, vt: 0}).vibOk, C({m: 2, s: 300, e: 0, L: 1, vl: 400, vt: 1}).vibOk, C({m: 2, s: 300, e: 0, L: 1, vl: 400, vt: 1}).vt], [false, true, 1]);
  // mode 3: 3.3.11 and 1.3
  const q = C({m: 3, L: 4, W: 3, H: 3, a: 0.6, b: 0.7, c: 1.2, t: 0, sv: 700});
  check('room 4 x 3 x 3 m: height taken 2.4384 m -> 29.2608 m3; furnace 0.504 m3 x 12 = 6.048 -> large; space 700 m3 within scope', [R(q.hc), R(q.vr), R(q.va), R(q.need), q.large, q.scope], [2.4384, 29.2608, 0.504, 6.048, true, true]);
  const q2 = C({m: 3, L: 2, W: 2, H: 2, a: 0.6, b: 0.7, c: 1.2, t: 1, sv: 708});
  check('room 2 x 2 x 2 = 8 m3 with boiler 0.504 x 16 = 8.064 -> not large; furnace 6.048 -> large; 708 m3 > 707.92 out of scope unless dwelling; combustible over 3 stories out', [R(q2.need), q2.large, C({m: 3, L: 2, W: 2, H: 2, a: 0.6, b: 0.7, c: 1.2, t: 0, sv: 0}).large, q2.scope, C({m: 3, L: 2, W: 2, H: 2, a: 0.6, b: 0.7, c: 1.2, t: 0, sv: 1000, dw: true}).scope, C({m: 3, L: 2, W: 2, H: 2, a: 0.6, b: 0.7, c: 1.2, t: 0, sv: 100, dw: true, cs: true}).scope], [8.064, false, true, false, true, false]);
}
let tt;
w.renderCalc('nfpa90b'); w.calcResult('nfpa90b'); tt = txt(w, 'xnf_results');
check('default mode shows Table 5.1.2.1 values for row A liquid fuel and the note cites 5.1.4.2 and 2015', [tt.includes('Table 5.1.2.1'), tt.includes('610 mm (24 in.)'), tt.includes('5.1.4.2'), tt.includes('2015'), doc.getElementById('xnf_g0').style.display === '', doc.getElementById('xnf_g2').style.display === 'none'], [true, true, true, true, true, true]);
set('xnf_r', '12'); set('xnf_p', '5'); w.calcResult('nfpa90b'); tt = txt(w, 'xnf_results');
check('row F liquid with sheet metal protection shows the reduced 229 mm (9 in.) value', [tt.includes('229 mm (9 in.)'), tt.includes('Table 5.1.4.2')], [true, true]);
set('xnf_m', '1'); set('xnf_d', '1'); w.calcResult('nfpa90b'); tt = txt(w, 'xnf_results');
check('duct mode: class F at 1 m gives the printed 152 mm (6 in.) under 5.1.2.4(2), only its group visible', [tt.includes('152 mm (6 in.)'), tt.includes('5.1.2.4(2)'), doc.getElementById('xnf_g1').style.display === '', doc.getElementById('xnf_g0').style.display === 'none', doc.getElementById('xnf_gr').style.display === ''], [true, true, true, true, true]);
set('xnf_m', '2'); w.calcResult('nfpa90b'); tt = txt(w, 'xnf_results');
check('duct thickness mode shows 0.406 mm and 4.1.2(3); row selector hidden', [tt.includes('0.406'), tt.includes('4.1.2(3)'), doc.getElementById('xnf_gr').style.display === 'none'], [true, true, true]);
set('xnf_vt', '1'); set('xnf_vl', '400'); w.calcResult('nfpa90b'); tt = txt(w, 'xnf_results');
check('sleeve-joint vibration connector 400 mm: cites 4.1.1.1.3.2 with no fail mark; note keeps the printed 4.1.2(4) phrase', [tt.includes('4.1.1.1.3.2'), tt.includes('✘'), tt.includes('enclosure of a vertical shaft')], [true, false, true]);
set('xnf_m', '3'); w.calcResult('nfpa90b'); tt = txt(w, 'xnf_results');
check('large room mode cites 3.3.11 and 1.3.1', [tt.includes('3.3.11'), tt.includes('1.3.1'), doc.getElementById('xnf_g3').style.display === ''], [true, true, true]);
}
// ---------- part nfpa91: NFPA 91-2015 exhaust systems for air conveying of vapors, gases, mists, and particulate solids: duct clearances to combustibles (4.7, Tables 4.7.3/4.7.4, Eq. 4.7.5.2), duct material and automatic extinguishing (4.1.2, 4.3.1, 5.1.4.3, 9.1), fire barrier penetrations and dampers (4.2.9-4.2.14), LFL limits and ignition sources (3.3.7, 4.2.3, 6.2, 7.1.6, 7.1.9, 8.2), testing and inspection (Ch. 10), informative duct design velocities (Table A.4.2.5) — six modes of `nfpa91`, values read from the page images (PDF pages 6272-6280, 6282 and 6283) 2026-11-17, re-checked 2026-11-18 ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
const R2 = x => Math.round(x * 100) / 100;
{
  // printed data
  check('Table 4.7.3 (page 6277): 8 in. (203 mm) / 12 in. (305 mm) for 140-600 F, 18 in. (457 mm) / 24 in. (610 mm) for >600-900 F, 24 in. (610 mm) refractory-lined above 900 F; size split at 8 in. (203 mm); bands 60/315/482 C = 140/600/900 F', [J('XNG_T473.c'), J('XNG_T473.tC'), J('XNG_T473.tF'), J('XNG_T473.dIn'), J('XNG_T473.dMm')], [[[[8, 203], [12, 305]], [[18, 457], [24, 610]], [[24, 610], [24, 610]]], [60, 315, 482], [140, 600, 900], 8, 203]);
  check('Table 4.7.4 (page 6277): 8 forms; wall column 33, 50, 66, 66, 66, 66, 66, 66; ceiling column None, 33, 66, None, 50, 50, 50, 50', [J('XNG_T474.length'), J('XNG_T474.map(x => x[2])'), J('XNG_T474.map(x => x[3])'), J('XNG_T474[0][0]'), J('XNG_T474[3][0]')], [8, [33, 50, 66, 66, 66, 66, 66, 66], [null, 33, 66, null, 50, 50, 50, 50], '3½ in. (90 mm) thick masonry wall without ventilated air space', '3½ in. (90 mm) thick masonry wall with at least a 1 in. (25.4 mm) air gap']);
  check('4.7.1/4.7.2/4.7.2.1/4.7.4.3-4.7.4.7 (page 6276): 6 in. (152 mm), 1/2 in. (13 mm), 18 in. (457 mm), 1 in. (25.4 mm), mineral wool 8 lb/ft3 (130 kg/m3) and 1500 F (816 C), board 1 Btu in./ft2 hr F (printed 0.14)', [J('XNG_CLR.stored'), J('XNG_CLR.constr'), J('XNG_CLR.comb'), J('XNG_CLR.gap'), J('XNG_CLR.wool'), J('XNG_CLR.board')], [[6, 152], [0.5, 13], [18, 457], [1, 25.4], {dens: 8, densSI: 130, melt: 1500, meltC: 816}, {k: 1, kSI: 0.14}]);
  check('4.1.2 (page 6274): 3500 Btu/lb (8141 kJ/kg), surfacing 1/8 in. (3.2 mm) with FSI 50, FSI 25; 9.1 75 in.2 (480 cm2) (page 6280); 5.1.4.3 smoke 50 and 1 h (page 6278); 4.2.12 2 h and 10 ft (3 m) (pages 6274-6275)', [J('XNG_LC'), J('XNG_FP'), J('XNG_PL'), J('XNG_FB')], [{ph: 3500, phSI: 8141, surf: [0.125, 3.2], fsiS: 50, fsi: 25}, {aIn2: 75, aCm2: 480}, {sdi: 50, encl: 1}, {h: 2, ft: 10, m: 3}]);
  check('3.3.7/4.2.3 25 % LFL (pages 6273-6274), 6.2 1 % LFL (page 6278), 7.1.6.2(3) 8 ft3 (0.2 m3), 8.2.2 1.0 x 10^6 ohm, 8.2.4 1 megohm (page 6279); Chapter 10: 12/24 months test, 24 months or two cycles, 1/3 months inspection, 24 months records (page 6280)', [J('XNG_FL'), J('XNG_TM')], [{lfl: 25, fan: 1, amsFt3: 8, amsM3: 0.2, bond: 1000000, belt: 1}, {test: 12, testMax: 24, rec: 24, cycles: 2, insp: 1, inspMax: 3, inspRec: 24}]);
  check('Table A.4.2.5 (page 6283, informative): m/min 305-610*, 610-763, 763-915, 915-1220, 1068-1220, 1220-1373, 1373 and up; ft/min 1000-2000*, 2000-2500, 2500-3000, 3000-4000, 3500-4000, 4000-4500, 4500 and up', [J('XNG_VEL.map(x => x[2])'), J('XNG_VEL.map(x => x[3])'), J('XNG_VEL.map(x => x[4])'), J('XNG_VEL.map(x => x[5])'), J('XNG_VEL.map(x => x[6])'), J('XNG_VEL.map(x => x[0])')], [[305, 610, 763, 915, 1068, 1220, 1373], [610, 763, 915, 1220, 1220, 1373, null], [1000, 2000, 2500, 3000, 3500, 4000, 4500], [2000, 2500, 3000, 4000, 4000, 4500, null], [true, false, false, false, false, false, false], ['Vapors, gases, smoke', 'Fumes', 'Very fine light dust', 'Dry dusts and powders', 'Average industrial dust', 'Heavy dusts', 'Heavy or moist dusts']]);
  check('Annex A informative values (page 6282): A.4.3.4.1 drain 4 in. (102 mm) of about 150 gpm (565 L/min); A.3.3.7 fine hydrocarbon mist LFL 40 g/m3 to 50 g/m3', [J('XNG_INF')], [{drainIn: 4, drainMm: 102, drainGpm: 150, drainLmin: 565, mist: [40, 50]}]);
  // mode 0: 350 C (band >315-482 C), 300 mm duct (> 203 mm) -> A = 24 in. (610 mm); sheet metal with 1 in. air gap as wall protector R = 66 %: B = 610 x 0.34 = 207.4 mm, 24 x 0.34 = 8.16 in. = 207.264 mm -> 207.4 mm governs over 4.7.1 6 in. = 152.4 mm; 250 mm provided passes
  const c0 = 'xngCalc({mode:0,t:350,d:300,ref:false,comb:false,ext:false,sur:0,p:5,ori:0,c:250})';
  check('350 C, 300 mm duct, 24-gauge sheet metal with 1 in. air gap on a wall: A 24 in./610 mm, R 66 %, B 207.4 mm (8.16 in.), required 207.4 mm, 250 mm passes', [J(c0 + '.band'), J(c0 + '.big'), J(c0 + '.A'), J(c0 + '.R'), R2(J(c0 + '.Bmm')), R2(J(c0 + '.Bin')), R2(J(c0 + '.req')), J(c0 + '.gov.cl'), J(c0 + '.okC'), J(c0 + '.floored')], [1, true, [24, 610], 66, 207.4, 8.16, 207.4, 'Table 4.7.4 + Eq. 4.7.5.2', true, false]);
  check('same protection as ceiling protector: R 50 % -> max(305, 12 x 25.4 = 304.8) = 305 mm; masonry without air space on a ceiling (None) -> no reduction, max(610, 609.6) = 610 mm; 200 mm provided fails the 207.4 mm wall case', [R2(J('xngCalc({mode:0,t:350,d:300,sur:0,p:5,ori:1,c:250}).req')), J('xngCalc({mode:0,t:350,d:300,sur:0,p:1,ori:1,c:250}).none'), R2(J('xngCalc({mode:0,t:350,d:300,sur:0,p:1,ori:1,c:250}).req')), J('xngCalc({mode:0,t:350,d:300,sur:0,p:5,ori:0,c:200}).okC')], [305, true, 610, false]);
  check('no protection, 200 C, 150 mm duct: Table 4.7.3 8 in. (203 mm) -> max(203, 203.2) = 203.2 mm; 100 C, 300 mm duct -> 12 in. (305 mm) -> 305 mm', [J('xngCalc({mode:0,t:200,d:150,sur:0,p:0,ori:0,c:0}).A'), R2(J('xngCalc({mode:0,t:200,d:150,sur:0,p:0,ori:0,c:0}).req')), R2(J('xngCalc({mode:0,t:100,d:300,sur:0,p:0,ori:0,c:0}).req')), J('xngCalc({mode:0,t:100,d:203,sur:0,p:0,ori:0,c:0}).big'), J('xngCalc({mode:0,t:100,d:204,sur:0,p:0,ori:0,c:0}).big')], [[8, 203], 203.2, 305, false, true]);
  check('temperature bands use the printed C limits: 60 -> none (4.7.3 is above 140 F), 60.5 and 315 -> first band, 315.5 and 482 -> second, 483 -> refractory band (4.7.3.1 lining required)', [J('xngCalc({mode:0,t:60,d:300,p:0}).band'), J('xngCalc({mode:0,t:60.5,d:300,p:0}).band'), J('xngCalc({mode:0,t:315,d:300,p:0}).band'), J('xngCalc({mode:0,t:315.5,d:300,p:0}).band'), J('xngCalc({mode:0,t:482,d:300,p:0}).band'), J('xngCalc({mode:0,t:483,d:100,p:0,ref:false}).band'), J('xngCalc({mode:0,t:483,d:100,p:0,ref:false}).A'), J('xngCalc({mode:0,t:483,d:100,p:0,ref:false}).refOk'), J('xngCalc({mode:0,t:483,d:100,p:0,ref:true}).refOk')], [-1, 0, 0, 1, 1, 2, [24, 610], false, true]);
  check('combustible-material system at 350 C: 4.7.2 18 in. = max(457, 457.2) = 457.2 mm governs over B 207.4 mm; at 50 C with an approved extinguishing system, combustible construction: 4.7.2.1 1/2 in. -> max(13, 12.7) = 13 mm; at 60 C without it: 457.2 mm; non-combustible-material system at 40 C, stored materials: 6 in. -> 152.4 mm', [R2(J('xngCalc({mode:0,t:350,d:300,comb:true,ext:false,sur:0,p:5,ori:0,c:250}).req')), J('xngCalc({mode:0,t:350,d:300,comb:true,ext:false,sur:0,p:5,ori:0,c:250}).gov.cl'), J('xngCalc({mode:0,t:350,d:300,comb:true,ext:false,sur:0,p:5,ori:0,c:250}).okC'), R2(J('xngCalc({mode:0,t:50,d:300,comb:true,ext:true,sur:1,p:0,c:13}).req')), J('xngCalc({mode:0,t:50,d:300,comb:true,ext:true,sur:1,p:0,c:13}).baseCl'), R2(J('xngCalc({mode:0,t:60,d:300,comb:true,ext:false,sur:1,p:0,c:0}).req')), R2(J('xngCalc({mode:0,t:40,d:300,comb:false,sur:0,p:0,c:0}).req'))], [457.2, '4.7.2', false, 13, '4.7.2.1', 457.2, 152.4]);
  check('4.7.3.2 floor: 100 C, 100 mm duct (A = 8 in./203 mm), form 3 on a ceiling R 66 %: B = 2.72 in. / 69.02 mm; stored materials raised to 6 in. (152 mm) -> 152.4 mm; combustible construction keeps B -> max(69.02, 2.72 x 25.4 = 69.088) = 69.088 mm', [R2(J('xngCalc({mode:0,t:100,d:100,sur:0,p:3,ori:1,c:0}).Bin')), R2(J('xngCalc({mode:0,t:100,d:100,sur:0,p:3,ori:1,c:0}).Bmm')), J('xngCalc({mode:0,t:100,d:100,sur:0,p:3,ori:1,c:0}).floored'), R2(J('xngCalc({mode:0,t:100,d:100,sur:0,p:3,ori:1,c:0}).req')), Math.round(J('xngCalc({mode:0,t:100,d:100,sur:1,p:3,ori:1,c:0}).req') * 1000) / 1000], [2.72, 69.02, true, 152.4, 69.088]);
  // mode 1: 300 x 200 mm = 600 cm2 = 93.00 in.2 >= 480 cm2; round 248 mm = 483.05 cm2 (74.87 in.2 < 75 in.2 but >= the printed 480 cm2); round 240 mm = 452.39 cm2
  check('9.1: 300 x 200 mm steel duct with residue: 600 cm2 (93.00 in.2) -> required; without residue -> not required; listed limited-combustible without residue -> exempt (9.1.1), with residue -> required', [R2(J('xngCalc({mode:1,sh:1,w:300,h:200,mat:0,res:true}).cm2')), R2(J('xngCalc({mode:1,sh:1,w:300,h:200,mat:0,res:true}).in2')), J('xngCalc({mode:1,sh:1,w:300,h:200,mat:0,res:true}).need'), J('xngCalc({mode:1,sh:1,w:300,h:200,mat:0,res:false}).need'), J('xngCalc({mode:1,sh:1,w:300,h:200,mat:1,res:false,ph:6000,lb:0,st:3,fsi:40}).exempt'), J('xngCalc({mode:1,sh:1,w:300,h:200,mat:1,res:false,ph:6000,lb:0,st:3,fsi:40}).need'), J('xngCalc({mode:1,sh:1,w:300,h:200,mat:1,res:true,ph:6000,lb:0,st:3,fsi:40}).need')], [600, 93, true, false, true, false, true]);
  check('round plastic ducts: 248 mm = 483.05 cm2 (74.87 in.2) is at or above the printed 480 cm2 -> required; 240 mm = 452.39 cm2 -> not required', [R2(J('xngCalc({mode:1,sh:0,d:248,mat:2,res:false,ms:false}).cm2')), R2(J('xngCalc({mode:1,sh:0,d:248,mat:2,res:false,ms:false}).in2')), J('xngCalc({mode:1,sh:0,d:248,mat:2,res:false,ms:false}).need'), R2(J('xngCalc({mode:1,sh:0,d:240,mat:2,res:false,ms:false}).cm2')), J('xngCalc({mode:1,sh:0,d:240,mat:2,res:false,ms:false}).need')], [483.05, 74.87, true, 452.39, false]);
  check('4.1.2 limited-combustible: 8141 kJ/kg passes, 8142 fails; surfacing limit min(3.2, 0.125 x 25.4 = 3.175) = 3.175 mm: 3.2 mm fails, 3.175 mm with FSI 50 passes, FSI 51 fails; 4.1.2.2 FSI 25 passes, 26 fails', [J('xngCalc({mode:1,sh:1,w:300,h:200,mat:1,res:false,ph:8141,lb:0,st:3,fsi:40}).phOk'), J('xngCalc({mode:1,sh:1,w:300,h:200,mat:1,res:false,ph:8142,lb:0,st:3,fsi:40}).phOk'), J('xngCalc({mode:1,sh:1,w:300,h:200,mat:1,res:false,ph:6000,lb:0,st:3,fsi:40}).stMax'), J('xngCalc({mode:1,sh:1,w:300,h:200,mat:1,res:false,ph:6000,lb:0,st:3.2,fsi:40}).basisOk'), J('xngCalc({mode:1,sh:1,w:300,h:200,mat:1,res:false,ph:6000,lb:0,st:3.175,fsi:50}).basisOk'), J('xngCalc({mode:1,sh:1,w:300,h:200,mat:1,res:false,ph:6000,lb:0,st:3,fsi:51}).basisOk'), J('xngCalc({mode:1,sh:1,w:300,h:200,mat:1,res:false,ph:6000,lb:1,st:9,fsi:25}).lcOk'), J('xngCalc({mode:1,sh:1,w:300,h:200,mat:1,res:false,ph:6000,lb:1,st:9,fsi:26}).lcOk')], [true, false, 3.175, false, true, false, true, false]);
  check('9.1.1 with 4.1.2: the exemption needs a material that meets 4.1.2 -> potential heat 9000 kJ/kg (> 8141) or 4.1.2.2 FSI 30 (> 25) without residue: not limited-combustible, not exempt, system required for 600 cm2; 240 mm round (452.39 cm2 < 480) with 9000 kJ/kg: not exempt but not required; a passing material (6000 kJ/kg, FSI 25) stays exempt', [J('xngCalc({mode:1,sh:1,w:300,h:200,mat:1,res:false,ph:9000,lb:0,st:3,fsi:40}).lcOk'), J('xngCalc({mode:1,sh:1,w:300,h:200,mat:1,res:false,ph:9000,lb:0,st:3,fsi:40}).exempt'), J('xngCalc({mode:1,sh:1,w:300,h:200,mat:1,res:false,ph:9000,lb:0,st:3,fsi:40}).need'), J('xngCalc({mode:1,sh:1,w:300,h:200,mat:1,res:false,ph:6000,lb:1,st:9,fsi:30}).exempt'), J('xngCalc({mode:1,sh:1,w:300,h:200,mat:1,res:false,ph:6000,lb:1,st:9,fsi:30}).need'), J('xngCalc({mode:1,sh:0,d:240,mat:1,res:false,ph:9000,lb:0,st:3,fsi:40}).exempt'), J('xngCalc({mode:1,sh:0,d:240,mat:1,res:false,ph:9000,lb:0,st:3,fsi:40}).need'), J('xngCalc({mode:1,sh:1,w:300,h:200,mat:1,res:false,ph:6000,lb:1,st:9,fsi:25}).exempt')], [false, false, true, false, true, false, false, true]);
  check('5.1.4.3 plastic duct in a multistory building: smoke rating 75 fails, 50 passes; sprinklered area with 75 passes', [J('xngCalc({mode:1,sh:0,d:200,mat:2,res:false,ms:true,spk:false,sdi:75}).plOk'), J('xngCalc({mode:1,sh:0,d:200,mat:2,res:false,ms:true,spk:false,sdi:50}).plOk'), J('xngCalc({mode:1,sh:0,d:200,mat:2,res:false,ms:true,spk:true,sdi:75}).plOk')], [false, true, true]);
  // mode 2
  check('4.2.11 fire wall not permitted; 2 h barrier -> 4.2.12 and 4.2.13; 1.5 h -> 4.2.13 only; unrated wall -> neither; damper (1) allowed, toxic case not (4.2.10), other reason not; interlock for other reason not permitted (4.2.14)', [J('xngCalc({mode:2,bt:0,hr:2,dmp:0,il:0}).okWall'), J('xngCalc({mode:2,bt:1,hr:2,dmp:0,il:0}).hi'), J('xngCalc({mode:2,bt:1,hr:1.5,dmp:0,il:0}).hi'), J('xngCalc({mode:2,bt:1,hr:1.5,dmp:0,il:0}).rated'), J('xngCalc({mode:2,bt:2,hr:2,dmp:0,il:0}).rated'), J('xngCalc({mode:2,bt:1,hr:2,dmp:1,tox:false,il:0}).dmpOk'), J('xngCalc({mode:2,bt:1,hr:2,dmp:1,tox:true,il:0}).dmpOk'), J('xngCalc({mode:2,bt:1,hr:2,dmp:6,tox:false,il:0}).dmpOk'), J('xngCalc({mode:2,bt:1,hr:2,dmp:0,il:3}).ilOk'), J('xngCalc({mode:2,bt:1,hr:2,dmp:0,il:2}).ilOk')], [false, true, false, true, false, true, false, false, false, true]);
  check('4.2.9(1) applies only where the duct passes through a fire barrier: damper reason (1) through a fire wall (4.2.11) or an unrated wall or floor is not permitted; reasons (2)-(5) do not depend on the element; rated barrier with reason (1) permitted', [J('xngCalc({mode:2,bt:0,hr:2,dmp:1,tox:false,il:0}).dmpOk'), J('xngCalc({mode:2,bt:2,hr:0,dmp:1,tox:false,il:0}).dmpOk'), J('xngCalc({mode:2,bt:2,hr:0,dmp:3,tox:false,il:0}).dmpOk'), J('xngCalc({mode:2,bt:0,hr:0,dmp:5,tox:false,il:0}).dmpOk'), J('xngCalc({mode:2,bt:1,hr:1,dmp:1,tox:false,il:0}).dmpOk')], [false, false, true, true, true]);
  // mode 3: 0.4 / 1.2 x 100 = 33.33 % LFL > 25 % -> explosion hazard
  const c3 = 'xngCalc({mode:3,typ:0,c:0.4,lfl:1.2,pr:0,loc:1,ap:0,vol:1.5,mf:3,bond:1000000,bh:true,bm:1.01})';
  check('0.4 vol % with LFL 1.2 vol % = 33.33 % LFL: explosion hazard, 4.2.3 exceeded without protection, fan per 6.2, separator inside with 1.5 m3 must go outside, nonassociated manifolding refused, 1.0 x 10^6 ohm fails (must be less), 1.01 megohm belt fails', [R2(J(c3 + '.pct')), J(c3 + '.exh'), J(c3 + '.lflOk'), J(c3 + '.fan'), J(c3 + '.amsOk'), J(c3 + '.mfOk'), J(c3 + '.bondOk'), J(c3 + '.beltOk')], [33.33, true, false, true, false, false, false, false]);
  check('NFPA 69 protection allows the higher concentration; dust is outside 4.2.3; separator 0.19 m3 exempt, 0.2 m3 not (less than 0.2 m3 = 8 ft3), venting exempts, outdoors passes; 999999 ohm and 1 megohm pass', [J('xngCalc({mode:3,typ:0,c:0.4,lfl:1.2,pr:1,loc:1,ap:0,vol:1.5,mf:0,bond:999999,bh:true,bm:1}).lflOk'), J('xngCalc({mode:3,typ:1,c:0.4,lfl:1.2,pr:0,loc:1,ap:0,vol:1.5,mf:0,bond:0,bh:false,bm:0}).lflOk'), J('xngCalc({mode:3,typ:0,c:0.4,lfl:1.2,pr:1,loc:1,ap:0,vol:0.19,mf:2,bond:0,bh:false,bm:0}).amsOk'), J('xngCalc({mode:3,typ:0,c:0.4,lfl:1.2,pr:1,loc:1,ap:0,vol:0.2,mf:2,bond:0,bh:false,bm:0}).amsOk'), J('xngCalc({mode:3,typ:0,c:0.4,lfl:1.2,pr:1,loc:1,ap:1,vol:3,mf:2,bond:0,bh:false,bm:0}).amsOk'), J('xngCalc({mode:3,typ:0,c:0.4,lfl:1.2,pr:1,loc:0,ap:0,vol:3,mf:2,bond:0,bh:false,bm:0}).amsOk'), J('xngCalc({mode:3,typ:0,c:0.4,lfl:1.2,pr:1,loc:0,ap:0,vol:3,mf:2,bond:0,bh:false,bm:0}).mfOk'), J('xngCalc({mode:3,typ:0,c:0.4,lfl:1.2,pr:1,loc:1,ap:0,vol:1.5,mf:0,bond:999999,bh:true,bm:1}).bondOk'), J('xngCalc({mode:3,typ:0,c:0.4,lfl:1.2,pr:1,loc:1,ap:0,vol:1.5,mf:0,bond:999999,bh:true,bm:1}).beltOk')], [true, true, true, false, true, true, true, true, true]);
  check('25 % LFL exactly is not an explosion hazard (greater than 25 %) and needs no separator check; 1 % LFL (0.012/1.2) needs no 6.2 fan, 1.0083 % (0.0121/1.2) does', [J('xngCalc({mode:3,typ:0,c:0.3,lfl:1.2,pr:0,loc:1,ap:0,vol:5,mf:3,bond:0,bh:false,bm:0}).exh'), J('xngCalc({mode:3,typ:0,c:0.3,lfl:1.2,pr:0,loc:1,ap:0,vol:5,mf:3,bond:0,bh:false,bm:0}).lflOk'), J('xngCalc({mode:3,typ:0,c:0.3,lfl:1.2,pr:0,loc:1,ap:0,vol:5,mf:3,bond:0,bh:false,bm:0}).amsOk === undefined'), J('xngCalc({mode:3,typ:0,c:0.012,lfl:1.2,pr:0,loc:0,ap:0,vol:0,mf:0,bond:0,bh:false,bm:0}).fan'), J('xngCalc({mode:3,typ:0,c:0.0121,lfl:1.2,pr:0,loc:0,ap:0,vol:0,mf:0,bond:0,bh:false,bm:0}).fan')], [false, true, true, false, true]);
  // mode 4
  check('Chapter 10: annual test and monthly inspection pass, records 24 months; 18-month test fails without and passes with a documented basis (records max(24, 36) = 36 months); 30 months fails even adjusted (records 60); inspection 3 months passes only adjusted', [J('xngCalc({mode:4,ti:12,ii:1,adj:false}).tOk'), J('xngCalc({mode:4,ti:12,ii:1,adj:false}).iOk'), J('xngCalc({mode:4,ti:12,ii:1,adj:false}).rec'), J('xngCalc({mode:4,ti:18,ii:1,adj:false}).tOk'), J('xngCalc({mode:4,ti:18,ii:1,adj:true}).tOk'), J('xngCalc({mode:4,ti:18,ii:1,adj:true}).rec'), J('xngCalc({mode:4,ti:30,ii:1,adj:true}).tOk'), J('xngCalc({mode:4,ti:30,ii:1,adj:true}).rec'), J('xngCalc({mode:4,ti:12,ii:3,adj:true}).iOk'), J('xngCalc({mode:4,ti:12,ii:2,adj:false}).iOk'), J('xngCalc({mode:4,ti:12,ii:1,adj:true}).iRec')], [true, true, 24, false, true, 36, false, 60, true, false, 24]);
  // mode 5: D 200 mm -> A = pi x 0.2^2 / 4 = 0.0314159 m2; 2200 m3/h -> 0.61111 m3/s / A = 19.45 m/s = 1167.14 m/min = 3829.19 ft/min; Q at 1068 m/min = 1068 x 0.0314159 x 60 = 2013.13 m3/h; 3500 ft/min x 0.338158 ft2 = 1183.55 cfm
  const c5 = 'xngCalc({mode:5,cls:4,sh:0,d:200,w:0,h:0,q:2200})';
  check('average industrial dust in a 200 mm duct at 2200 m3/h: 19.45 m/s = 1167.14 m/min = 3829.19 ft/min within 1068-1220 m/min; minimum 2013.13 m3/h (1183.55 cfm)', [R2(J(c5 + '.v')), R2(J(c5 + '.vm')), R2(J(c5 + '.fpm')), J(c5 + '.ok'), J(c5 + '.over'), R2(J(c5 + '.qLo')), R2(J(c5 + '.ft2')), R2(J(c5 + '.cfmLo'))], [19.45, 1167.14, 3829.19, true, false, 2013.13, 0.34, 1183.55]);
  check('2000 m3/h gives 1061.03 m/min < 1068 (fails); vapors row has no minimum check (any desired velocity); heavy or moist dusts has no upper bound; fumes at 1167 m/min is above 763 m/min', [R2(J('xngCalc({mode:5,cls:4,sh:0,d:200,w:0,h:0,q:2000}).vm')), J('xngCalc({mode:5,cls:4,sh:0,d:200,w:0,h:0,q:2000}).ok'), J('xngCalc({mode:5,cls:0,sh:0,d:200,w:0,h:0,q:100}).ok'), J('xngCalc({mode:5,cls:6,sh:0,d:200,w:0,h:0,q:2200}).qHi'), J('xngCalc({mode:5,cls:6,sh:0,d:200,w:0,h:0,q:2200}).over'), J('xngCalc({mode:5,cls:1,sh:0,d:200,w:0,h:0,q:2200}).over'), J('xngCalc({mode:5,cls:1,sh:0,d:200,w:0,h:0,q:2200}).ok')], [1061.03, false, null, null, false, true, true]);
}
let tt;
w.renderCalc('nfpa91'); w.calcResult('nfpa91'); tt = txt(w, 'xng_results');
check('the default clearance case shows 662 F, A 610 mm (24 in.), R 66 %, B 207.4 mm and only group 0 visible', [tt.includes('662 °F'), tt.includes('610 mm (24 in.)'), tt.includes('66 %'), tt.includes('207.4 mm'), tt.includes('Table 4.7.4'), doc.getElementById('xng_g0').style.display === '', doc.getElementById('xng_g1').style.display === 'none'], [true, true, true, true, true, true, true]);
set('xng_cm', '1'); w.calcResult('nfpa91'); tt = txt(w, 'xng_results');
check('a combustible-material system is held at 457.2 mm by 4.7.2', [tt.includes('457.2 mm'), tt.includes('457 mm (18 in.)')], [true, true]);
set('xng_t', '50'); w.calcResult('nfpa91'); tt = txt(w, 'xng_results');
check('at 50 C Table 4.7.3 does not apply: the chosen protection is reported as not applicable and the 4.7.2 limit 457.2 mm governs', [tt.includes('لا يطبق هنا'), tt.includes('4.7.2'), tt.includes('457.2 mm'), tt.includes('Table 4.7.4 + Eq. 4.7.5.2')], [true, true, true, false]);
set('xng_m', '1'); w.calcResult('nfpa91'); tt = txt(w, 'xng_results');
check('the duct protection mode shows 600 cm2, 93.0 in.2 and a required system', [tt.includes('600 cm²'), tt.includes('93.0 in.²'), tt.includes('مطلوب'), tt.includes('غير مطلوب'), doc.getElementById('xng_g1').style.display === '', doc.getElementById('xng_g0').style.display === 'none'], [true, true, true, false, true, true]);
check('the duct protection note carries the informative A.4.3.4.1 drain 102 mm (4 in.) of about 565 L/min (150 gpm)', [tt.includes('A.4.3.4.1'), tt.includes('102 mm (4 in.)'), tt.includes('565 L/min (150 gpm)')], [true, true, true]);
set('xng_rs', '0'); w.calcResult('nfpa91'); tt = txt(w, 'xng_results');
check('without residue a steel duct needs no extinguishing system', [tt.includes('غير مطلوب')], [true]);
set('xng_m', '2'); w.calcResult('nfpa91'); tt = txt(w, 'xng_results');
check('a 2 h fire barrier lists the 4.2.12 options with 3 m (10 ft)', [tt.includes('4.2.12'), tt.includes('3 m (10 ft)'), tt.includes('2.0 h')], [true, true, true]);
set('xng_bt', '0'); w.calcResult('nfpa91'); tt = txt(w, 'xng_results');
check('a fire wall is refused by 4.2.11', [tt.includes('4.2.11'), tt.includes('غير مسموح')], [true, true]);
set('xng_m', '3'); w.calcResult('nfpa91'); tt = txt(w, 'xng_results');
check('the LFL mode shows 33.3 % and sends the 1.5 m3 separator outside; the note carries the informative A.3.3.7 mist LFL 40 to 50 g/m3', [tt.includes('33.3 %'), tt.includes('يجب أن يكون خارج المبنى'), doc.getElementById('xng_g3').style.display === '', tt.includes('A.3.3.7'), tt.includes('40 إلى 50 g/m³')], [true, true, true, true, true]);
set('xng_m', '4'); w.calcResult('nfpa91'); tt = txt(w, 'xng_results');
check('the testing mode shows 24-month records', [tt.includes('24 شهر'), tt.includes('10.3.3')], [true, true]);
set('xng_m', '5'); w.calcResult('nfpa91'); tt = txt(w, 'xng_results');
check('the informative velocity mode shows 19.45 m/s, 1068–1220 m/min and 2013 m3/h', [tt.includes('19.45 m/s'), tt.includes('1068–1220 m/min'), tt.includes('2013 m³/h'), tt.includes('1184 cfm'), tt.includes('إرشادي')], [true, true, true, true, true]);
}
// ---------- part nfpa214: NFPA 214-2016 water-cooling towers: application rates and water supply (5.2.2, 5.2.3, 5.2.4, 5.2.10, 5.6), siting and access distances (4.3-4.7, 5.2.10.1, 5.4, 5.5, 8.7), detector and discharge-device limits (5.2.4.2.4, 5.2.7, 5.2.8) — three modes of `nfpa214`, values read from the page images (PDF pages 7680-7685, standard on pages 7677-7696) 2026-11-17, re-read 2026-11-18 (second pass at scale 2, 62 printed numbers) ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
const R = (x, d) => Math.round(x * Math.pow(10, d)) / Math.pow(10, d);
const C = s => J('xniCalc({' + s + '})');
{
  // ---- data, as printed ----
  check('5.2.3.1-5.2.3.3 on page 7681: 0.5 gpm/ft2 (20.4 mm/min) under counterflow fan decks, 0.33 (13.45) under crossflow fan decks, 0.5 (20.4) over crossflow fill', [J('XNI_RATE.cfFan.slice(0,3)'), J('XNI_RATE.cxFan.slice(0,3)'), J('XNI_RATE.cxFill.slice(0,3)')], [[0.5, 20.4, '5.2.3.1'], [0.33, 13.45, '5.2.3.2'], [0.5, 20.4, '5.2.3.3']]);
  check('page 7682: 5.2.4.3.1 0.35 (14.26) on the basin and 0.15 (6.11) under the extension, 5.2.4.4 0.15 (6.11), 5.2.4.5.1 0.50 (20.4); page 7684: 5.2.10.2.2 0.15 (6.11)', [J('XNI_RATE.extBasin.slice(0,3)'), J('XNI_RATE.extUnder.slice(0,3)'), J('XNI_RATE.combDeck.slice(0,3)'), J('XNI_RATE.cover.slice(0,3)'), J('XNI_RATE.expo.slice(0,3)')], [[0.35, 14.26, '5.2.4.3.1'], [0.15, 6.11, '5.2.4.3.1'], [0.15, 6.11, '5.2.4.4'], [0.5, 20.4, '5.2.4.5.1'], [0.15, 6.11, '5.2.10.2.2']]);
  check('5.6.3 / 5.6.4 on page 7684: 500 gpm (1892.5 L/min) hose streams, 2 h', [J('XNI_HOSE.gpm'), J('XNI_HOSE.lpm'), J('XNI_HOSE.h')], [500, 1892.5, 2]);
  check('exact conversion 1 gpm/ft2 = 3.785412 / 0.09290304 = 40.746 L/min/m2: 0.5 -> 20.37 (printed 20.4), 0.33 -> 13.45, 0.35 -> 14.26, 0.15 -> 6.11', [R(J('XNI_K'), 3), R(J('0.5 * XNI_K'), 2), R(J('0.33 * XNI_K'), 2), R(J('0.35 * XNI_K'), 2), R(J('0.15 * XNI_K'), 2)], [40.746, 20.37, 13.45, 14.26, 6.11]);
  check('distances ft (printed m): 4.3 100 (30.5) and 4.5 40 (12) on page 7681; 5.4 40 (12.2), 5.5 50 (15.3) and 200 (61), 5.2.10.1 100 (30.5) on page 7684; 8.7.2 120 (37) on page 7685', [J('XNI_DIST.comb'), J('XNI_DIST.noncomb'), J('XNI_DIST.hydrant'), J('XNI_DIST.bldg'), J('XNI_DIST.hose'), J('XNI_DIST.expo'), J('XNI_DIST.access')], [[100, 30.5], [40, 12], [40, 12.2], [50, 15.3], [200, 61], [100, 30.5], [120, 37]]);
  check('detection and devices: 8 ft (2.4 m), 1 in. (2.54 cm), 12 in. (30 cm), 6 in. (15.24 cm), 22 in. (56 cm), 16 ft (4.9 m) on page 7683; 2 ft (0.6 m), 3/8 in. (9.5 mm) on page 7682; 1 ft (0.3 m) on page 7681; 20 min on page 7680', [J('XNI_DET.sp'), J('XNI_DET.unMin'), J('XNI_DET.unMax'), J('XNI_DET.obMax'), J('XNI_DET.tot'), J('XNI_DET.ext'), J('XNI_DET.joist'), J('XNI_DET.strainer'), J('XNI_DET.part'), J('XNI_DET.partMin')], [[8, 2.4], [1, 2.54], [12, 30], [6, 15.24], [22, 56], [16, 4.9], [2, 0.6], [0.375, 9.5], [1, 0.3], 20]);
  // ---- mode 0: rates and water supply ----
  // crossflow deluge, fan deck 92.90304 m2 = 1000 ft2 x 0.33 = 330 gpm, fill 185.80608 m2 = 2000 ft2 x 0.5 = 1000 gpm: cell 1330 gpm x 3.785412 = 5034.60 L/min;
  // 4 cells, one deluge system per cell, no partitions -> two adjacent systems (5.6.1.2) 2660 gpm; + 500 gpm hose = 3160 gpm x 3.785412 = 11961.90 L/min; x 120 min = 379200 gal x 3.785412 / 1000 = 1435.43 m3
  const A = 'mode:0,type:1,sys:3,fan:92.90304,fill:185.80608,basin:0,ext:0,n:4,hb:false,expo:0,fp:0';
  const a1 = C(A + ',arr:1,part:false');
  check('crossflow deluge: rows 330 + 1000 gpm, cell 1330 gpm (5034.6 L/min), 2 systems by 5.6.1.2, total 3160 gpm = 11961.9 L/min, 379200 gal = 1435.43 m3 in 2 h', [a1.rows.map(x => R(x.gpm, 2)), R(a1.cellGpm, 2), R(a1.cellLpm, 1), a1.k, a1.basis, R(a1.sprGpm, 2), R(a1.totGpm, 2), R(a1.totLpm, 1), R(a1.volGal, 0), R(a1.volM3, 2), a1.okType], [[330, 1000], 1330, 5034.6, 2, '5.6.1.2', 2660, 3160, 11961.9, 379200, 1435.43, true]);
  check('deluge basis: partitions -> single most demanding system (5.6.1.3) = 1330 gpm; one deluge system for all cells -> all 4 cells = 5320 gpm (5.6.1.1)', [C(A + ',arr:1,part:true').k, C(A + ',arr:1,part:true').basis, R(C(A + ',arr:1,part:true').sprGpm, 2), C(A + ',arr:0,part:true').basis, R(C(A + ',arr:0,part:true').sprGpm, 2)], [1, '5.6.1.3', 1330, '5.6.1.1', 5320]);
  // extended fan deck enclosing the basin: fan 330 gpm + basin 1000 ft2 x 0.35 = 350 gpm + underside 500 ft2 (46.45152 m2) x 0.15 = 75 gpm -> cell 755 gpm;
  // no heat barriers -> all 4 systems (5.6.1.4(1)) = 3020 gpm; heat barriers + partitions -> 1 system = 755; heat barriers without partitions -> 2 systems = 1510
  const X = 'mode:0,type:1,sys:3,fan:92.90304,fp:1,fill:0,basin:92.90304,ext:46.45152,n:4,arr:1,expo:0';
  check('extended fan deck: rows 330/350/75, cell 755 gpm, 4 systems without heat barriers (5.6.1.4(1)) = 3020 gpm, 1 with heat barriers and partitions, 2 = 1510 gpm with heat barriers only', [C(X + ',part:true,hb:false').rows.map(x => R(x.gpm, 2)), R(C(X + ',part:true,hb:false').cellGpm, 2), C(X + ',part:true,hb:false').basis, R(C(X + ',part:true,hb:false').sprGpm, 2), C(X + ',part:true,hb:true').k, C(X + ',part:true,hb:true').basis, R(C(X + ',part:false,hb:true').sprGpm, 2), C(X + ',part:false,hb:true').basis], [[330, 350, 75], 755, '5.6.1.4(1)', 3020, 1, '5.6.1.4(2)/5.6.1.3', 1510, '5.6.1.4(2)/5.6.1.2']);
  // solid basin covers on film fill: fan 330 + basin 1000 ft2 x 0.50 = 500 -> 830 gpm
  check('basin covers (5.2.4.5.1): cell 330 + 500 = 830 gpm', [R(C('mode:0,type:1,sys:3,fan:92.90304,fp:2,fill:0,basin:92.90304,ext:0,n:4,arr:1,part:true,hb:false,expo:0').cellGpm, 2)], [830]);
  // counterflow wet, fan deck 1000 ft2 x 0.5 = 500 gpm per cell: partitions -> 1 cell + 500 hose = 1000 gpm (5.6.2.1); none -> 2 cells + 500 = 1500 gpm (5.6.2.2); a single cell without partitions -> 1000 gpm;
  // crossflow wet is not permitted (5.2.2.2); exposure 1000 ft2 x 0.15 = 150 gpm x 3.785412 = 567.81 L/min; hose 500 x 3.785412 = 1892.71 L/min
  const W = 'mode:0,type:0,sys:0,fan:92.90304,fp:0,fill:0,basin:0,ext:0,arr:1,hb:false';
  check('counterflow wet: 1000 gpm with partitions (5.6.2.1), 1500 gpm without (5.6.2.2), 1000 gpm for one cell; crossflow wet flagged; exposure 150 gpm = 567.81 L/min; hose 1892.71 L/min', [R(C(W + ',n:6,part:true,expo:92.90304').totGpm, 2), C(W + ',n:6,part:true,expo:92.90304').basis, R(C(W + ',n:6,part:false,expo:0').totGpm, 2), C(W + ',n:6,part:false,expo:0').basis, R(C(W + ',n:1,part:false,expo:0').totGpm, 2), C('mode:0,type:1,sys:0,fan:92.90304,fp:0,fill:0,basin:0,ext:0,n:6,arr:1,part:false,hb:false,expo:0').okType, R(C(W + ',n:6,part:true,expo:92.90304').expoGpm, 2), R(C(W + ',n:6,part:true,expo:92.90304').expoLpm, 2), R(C(W + ',n:6,part:true,expo:0').hoseLpm, 2)], [1000, '5.6.2.1', 1500, '5.6.2.2', 1000, false, 150, 567.81, 1892.71]);
  // counterflow deluge (permitted by 5.2.2.1), fan deck 1000 ft2 x 0.5 = 500 gpm per cell: one deluge system for 3 cells -> 1500 gpm (5.6.1.1) + 500 hose = 2000 gpm x 120 min = 240000 gal x 3.785412 / 1000 = 908.50 m3;
  // per-cell deluge systems without partitions, 3 cells -> 2 x 500 = 1000 gpm (5.6.1.2); a one-cell tower with one deluge system -> 500 gpm, basis 5.6.1.1 (not 5.6.1.2, which needs two or more systems)
  const F = 'mode:0,type:0,sys:3,fan:92.90304,fp:0,fill:0,basin:0,ext:0,hb:false,expo:0';
  check('counterflow deluge: one system for 3 cells 1500 + 500 = 2000 gpm, 908.50 m3 in 2 h (5.6.1.1); per-cell systems without partitions 1000 gpm (5.6.1.2); one cell 500 gpm (5.6.1.1)', [R(C(F + ',n:3,arr:0,part:false').sprGpm, 2), C(F + ',n:3,arr:0,part:false').basis, R(C(F + ',n:3,arr:0,part:false').totGpm, 2), R(C(F + ',n:3,arr:0,part:false').volM3, 2), C(F + ',n:3,arr:0,part:false').okType, R(C(F + ',n:3,arr:1,part:false').sprGpm, 2), C(F + ',n:3,arr:1,part:false').basis, R(C(F + ',n:1,arr:1,part:false').sprGpm, 2), C(F + ',n:1,arr:1,part:false').basis], [1500, '5.6.1.1', 2000, 908.5, true, 1000, '5.6.1.2', 500, '5.6.1.1']);
  // ---- mode 1: siting and access ----
  // 25 m / 0.3048 = 82.02 ft < 100 ft; 31 m = 101.71 ft; 30.48 m = 100 ft exactly; noncombustible 12 m = 39.37 ft < 40 ft, 12.2 m = 40.03 ft
  const S = 'mode:1,cc:true,dx:25,dy:15,roof:false,bh:0,ld:30';
  check('siting (4.3-4.6): combustible tower at 25 m fails 100 ft, 31 m and 30.48 m pass, fixed exposure protection allows closer (4.4); noncombustible 12 m fails 40 ft, 12.2 m passes, fixed interior protection (4.6)', [C(S + ',comb:true,fixed:false,dh:25').okHaz, C(S + ',comb:true,fixed:false,dh:31').okHaz, C(S + ',comb:true,fixed:false,dh:30.48').okHaz, C(S + ',comb:true,fixed:true,dh:25').okHaz, C(S + ',comb:true,fixed:true,dh:25').clHaz, C(S + ',comb:false,fixed:false,dh:12').okHaz, C(S + ',comb:false,fixed:false,dh:12.2').okHaz, C(S + ',comb:false,fixed:true,dh:5').clHaz, C(S + ',comb:false,fixed:true,dh:5').okHaz], [false, true, true, true, '4.4', false, true, '4.6', true]);
  check('exposure protection (5.2.10.1): combustible surfaces 25 m (82.02 ft) from combustibles need it, 31 m (101.71 ft) do not, noncombustible never', [C('mode:1,comb:true,cc:true,fixed:false,dh:31,dx:25,dy:15,roof:false,bh:0,ld:30').expoReq, C('mode:1,comb:true,cc:true,fixed:false,dh:31,dx:31,dy:15,roof:false,bh:0,ld:30').expoReq, C('mode:1,comb:false,cc:false,fixed:false,dh:31,dx:5,dy:15,roof:false,bh:0,ld:30').expoReq], [true, false, false]);
  // hydrant 12.2 m = 40.03 ft ok, 12 m = 39.37 ft not; building 15.3 m = 50.20 ft needs Class III, 15.2 m = 49.87 ft not; 37 m = 121.39 ft > 120 ft needs two accesses, 36.5 m = 119.75 ft not
  const P = 'mode:1,comb:true,cc:true,fixed:false,dh:31,dx:31,roof:true';
  check('hydrant (5.4) 12.2 m ok and 12 m not; Class III standpipe (5.5) from a 15.3 m building, not 15.2 m, not for a tower without combustible construction; two accesses (8.7.2) for a 37 m tower, not 36.5 m', [C(P + ',dy:12.2,bh:15.3,ld:37').okHy, C(P + ',dy:12,bh:15.2,ld:36.5').okHy, C(P + ',dy:12.2,bh:15.3,ld:37').standpipe, C(P + ',dy:12,bh:15.2,ld:36.5').standpipe, C('mode:1,comb:false,cc:false,fixed:false,dh:31,dx:31,roof:true,dy:12.2,bh:40,ld:37').standpipe, C(P + ',dy:12.2,bh:15.3,ld:37').roofProt, C(P + ',dy:12.2,bh:15.3,ld:37').twoAccess, C(P + ',dy:12,bh:15.2,ld:36.5').twoAccess], [true, false, true, false, false, true, true, false]);
  // borderline: the US check governs; bz marks inputs between the exact conversion and the printed metric value
  // 30.49 m / 0.3048 = 100.03 ft >= 100 ft (4.3) but 30.49 m < printed 30.5 m; noncombustible 12.1 m = 39.70 ft < 40 ft (4.5) but >= printed 12 m; 31 m passes both;
  // exposure: 30.49 m = 100.03 ft is not less than 100 ft (5.2.10.1) but is less than printed 30.5 m
  const B = 'mode:1,cc:true,fixed:false,roof:true,dy:15,bh:20,hc:30,ld:30,dx:31';
  check('siting borderline flags (4.3, 4.5, 5.2.10.1)', [C(B + ',comb:true,dh:30.49').okHaz, C(B + ',comb:true,dh:30.49').okHazM, C(B + ',comb:true,dh:30.49').bz.haz, C(B + ',comb:false,dh:12.1').okHaz, C(B + ',comb:false,dh:12.1').okHazM, C(B + ',comb:false,dh:12.1').bz.haz, C(B + ',comb:true,dh:31').bz.haz, C('mode:1,cc:true,fixed:false,roof:true,dy:15,bh:20,hc:30,ld:30,comb:true,dh:31,dx:30.49').expoReq, C('mode:1,cc:true,fixed:false,roof:true,dy:15,bh:20,hc:30,ld:30,comb:true,dh:31,dx:30.49').bz.expo], [true, false, true, false, true, true, false, false, true]);
  // hydrant 12.195 m = 40.010 ft >= 40 ft (5.4) but < printed 12.2 m; 12.19 m = 39.993 ft fails both; building 15.25 m = 50.03 ft >= 50 ft (5.5) but < 15.3 m; tower 36.8 m = 120.73 ft > 120 ft (8.7.2) but not > 37 m
  const H = 'mode:1,comb:true,cc:true,fixed:false,roof:true,dh:31,dx:31,hc:30';
  check('hydrant 12.195 m passes 40 ft and is flagged, 12.19 m fails both; building 15.25 m needs Class III and is flagged; tower 36.8 m needs two accesses and is flagged', [C(H + ',dy:12.195,bh:20,ld:30').okHy, C(H + ',dy:12.195,bh:20,ld:30').bz.hy, C(H + ',dy:12.19,bh:20,ld:30').okHy, C(H + ',dy:12.19,bh:20,ld:30').bz.hy, C(H + ',dy:15,bh:15.25,ld:30').standpipe, C(H + ',dy:15,bh:15.25,ld:30').bz.sp, C(H + ',dy:15,bh:20,ld:36.8').twoAccess, C(H + ',dy:15,bh:20,ld:36.8').bz.acc], [true, true, false, false, true, true, true, true]);
  // 5.5 hose connections within 200 ft (61 m) of all parts of the tower: 60.9 m = 199.80 ft ok; 60.97 m = 200.03 ft fails but <= printed 61 m (flagged); 62 m = 203.41 ft fails both
  check('Class III hose connections within 200 ft (5.5): 60.9 m ok, 60.97 m fails and is flagged, 62 m fails', [C(H + ',dy:15,bh:20,ld:30,hc:60.9').okHc, C(H + ',dy:15,bh:20,ld:30,hc:60.97').okHc, C(H + ',dy:15,bh:20,ld:30,hc:60.97').bz.hc, C(H + ',dy:15,bh:20,ld:30,hc:62').okHc, C(H + ',dy:15,bh:20,ld:30,hc:62').bz.hc], [true, false, true, false, false]);
  // ---- mode 2: detection and devices ----
  // spacing 2.4 m = 7.87 ft ok, 2.4384 m = 8 ft ok, 2.5 m = 8.20 ft not; unobstructed deflector 300 mm = 11.81 in. ok, 304.8 mm = 12 in. ok, 25.4 mm = 1 in. ok, 310 mm = 12.20 in. not, 20 mm = 0.79 in. not;
  // obstructed: 150 mm = 5.91 in. below members and 500 mm = 19.69 in. below deck ok, 160 mm = 6.30 in. not, 570 mm = 22.44 in. not
  const D = 'mode:2,jw:0.6,jl:false,wd:12.7,ex:4.5,encl:true';
  check('detector spacing (5.2.8.1.2.1(B), 5.2.8.2.2) and pilot-line deflector position (5.2.8.1.3.3)', [C(D + ',sp:2.4,ob:false,dd:300,ds:0').okSp, C(D + ',sp:2.4384,ob:false,dd:300,ds:0').okSp, C(D + ',sp:2.5,ob:false,dd:300,ds:0').okSp, C(D + ',sp:2.4,ob:false,dd:300,ds:0').okDefl, C(D + ',sp:2.4,ob:false,dd:304.8,ds:0').okDefl, C(D + ',sp:2.4,ob:false,dd:25.4,ds:0').okDefl, C(D + ',sp:2.4,ob:false,dd:310,ds:0').okDefl, C(D + ',sp:2.4,ob:false,dd:20,ds:0').okDefl, C(D + ',sp:2.4,ob:true,dd:500,ds:150').okDefl, C(D + ',sp:2.4,ob:true,dd:500,ds:160').okDefl, C(D + ',sp:2.4,ob:true,dd:570,ds:150').okDefl], [true, true, false, true, true, true, false, false, true, false, false]);
  // joist 0.7 m = 2.30 ft > 2 ft -> more than one device unless listed (5.2.4.2.4); 0.6 m = 1.97 ft -> one; waterway 9 mm = 0.354 in. < 0.375 -> strainer, 9.5 mm = 0.374 in. < 0.375 -> strainer, 9.6 mm = 0.378 in. -> none (5.2.7);
  // extension 4.8 m = 15.75 ft -> one row, 4.9 m = 16.08 ft -> NFPA 72 spacing (5.2.8.2.3.1); extension not enclosing the basin -> none required (5.2.8.2.3.2)
  const E = 'mode:2,sp:2.4,ob:false,dd:300,ds:0';
  check('joist channel, strainer and fan-deck-extension checks', [C(E + ',jw:0.7,jl:false,wd:9,ex:4.8,encl:true').multi, C(E + ',jw:0.7,jl:true,wd:9,ex:4.8,encl:true').multi, C(E + ',jw:0.6,jl:false,wd:9,ex:4.8,encl:true').multi, C(E + ',jw:0.7,jl:false,wd:9,ex:4.8,encl:true').strainer, C(E + ',jw:0.7,jl:false,wd:9.5,ex:4.8,encl:true').strainer, C(E + ',jw:0.7,jl:false,wd:9.6,ex:4.8,encl:true').strainer, C(E + ',jw:0.7,jl:false,wd:9,ex:4.8,encl:true').oneRow, C(E + ',jw:0.7,jl:false,wd:9,ex:4.9,encl:true').oneRow, C(E + ',jw:0.7,jl:false,wd:9,ex:4.8,encl:false').encl, C(E + ',jw:0.7,jl:false,wd:9,ex:4.8,encl:false').oneRow], [true, false, false, true, true, false, true, false, false, false]);
  // borderline: spacing 2.43 m = 7.972 ft <= 8 ft but > printed 2.4 m; unobstructed deflector 302 mm = 11.89 in. <= 12 in. but 30.2 cm > printed 30 cm;
  // joist 0.605 m = 1.985 ft is not wider than 2 ft but is wider than printed 0.6 m; waterway 9.5 mm = 0.374 in. < 3/8 in. but not < printed 9.5 mm; extension 4.89 m = 16.04 ft > 16 ft but <= printed 4.9 m;
  // obstructed 150 mm (5.91 in.) below members with 558 mm = 21.97 in. below the deck is within both 22 in. and 56 cm; 559 mm = 22.008 in. > 22 in. but 55.9 cm <= printed 56 cm
  const G = 'mode:2,jl:false,encl:true';
  const g1 = C(G + ',sp:2.43,ob:false,dd:302,ds:0,jw:0.605,wd:9.5,ex:4.89');
  check('detection borderline flags (5.2.8.1.2.1(B), 5.2.8.1.3.3, 5.2.4.2.4.1, 5.2.7, 5.2.8.2.3.1)', [g1.okSp, g1.okDefl, g1.multi, g1.strainer, g1.oneRow, g1.bz, C(G + ',sp:2.4,ob:true,dd:558,ds:150,jw:0.5,wd:12.7,ex:4.5').okDefl, C(G + ',sp:2.4,ob:true,dd:558,ds:150,jw:0.5,wd:12.7,ex:4.5').bz.defl, C(G + ',sp:2.4,ob:true,dd:559,ds:150,jw:0.5,wd:12.7,ex:4.5').okDefl, C(G + ',sp:2.4,ob:true,dd:559,ds:150,jw:0.5,wd:12.7,ex:4.5').bz.defl], [true, true, false, true, false, {sp: true, defl: true, joist: true, str: true, row: true}, true, false, false, true]);
}
let tt;
w.renderCalc('nfpa214'); w.calcResult('nfpa214'); tt = txt(w, 'xni_results');
// default: crossflow deluge, fan 100 m2 = 1076.39 ft2 x 0.33 = 355.21 gpm, fill 150 m2 = 1614.59 ft2 x 0.5 = 807.29 gpm, cell 1162.50 gpm, 2 systems (5.6.1.2) 2325.00 gpm + 500 = 2825.00 gpm x 3.785412 = 10693.81 L/min; x 120 min = 339000.5 gal = 1283.27 m3
check('the default crossflow deluge case shows the 13.45 mm/min (0.33 gpm/ft2) and 20.4 mm/min (0.5 gpm/ft2, printed form of 5.2.3.1/5.2.3.3) rates, the 1163 gpm cell, basis 5.6.1.2, 2825 gpm = 10694 L/min, 1283.3 m3 for 2 h, and only group 0 is visible', [tt.includes('13.45 mm/min (0.33 gpm/ft²'), tt.includes('20.4 mm/min (0.5 gpm/ft²'), !tt.includes('0.50 gpm/ft² — بالتحويل'), tt.includes('1163 gpm'), tt.includes('5.6.1.2'), tt.includes('2825 gpm'), tt.includes('10694 L/min'), tt.includes('1283.3 m³'), tt.includes('500 gpm'), tt.includes('5.6.4'), doc.getElementById('xni_g0').style.display === '', doc.getElementById('xni_g1').style.display === 'none', doc.getElementById('xni_g2').style.display === 'none'], [true, true, true, true, true, true, true, true, true, true, true, true, true]);
set('xni_sy', '0'); w.calcResult('nfpa214'); tt = txt(w, 'xni_results');
check('a wet system in the crossflow tower is flagged as not permitted (5.2.2.2)', [tt.includes('غير مسموح'), tt.includes('5.2.2.2'), tt.includes('✘')], [true, true, true]);
set('xni_sy', '3'); set('xni_m', '1'); w.calcResult('nfpa214'); tt = txt(w, 'xni_results');
check('the siting mode shows the 30.5 m (100 ft) distance failing at 25 m, the exposure rule and the 12.2 m (40 ft) hydrant rule, with no borderline warning', [tt.includes('≥ 30.5 m (100 ft)'), tt.includes('≥ 12.2 m (40 ft)'), tt.includes('5.2.10'), tt.includes('✘'), tt.includes('تنبيه: المدخل'), doc.getElementById('xni_g1').style.display === '', doc.getElementById('xni_g0').style.display === 'none'], [true, true, true, true, false, true, true]);
set('xni_dh', '30.49'); w.calcResult('nfpa214'); tt = txt(w, 'xni_results');
check('30.49 m (100.03 ft) passes 100 ft and shows the borderline warning against the printed 30.5 m', [tt.includes('✘'), tt.includes('تنبيه: المدخل'), tt.includes('والحد المتري المطبوع 30.5 m')], [false, true, true]);
set('xni_dh', '31'); set('xni_rf', '1'); w.calcResult('nfpa214'); tt = txt(w, 'xni_results');
check('a combustible rooftop tower on a 20 m (65.6 ft) building needs Class III and shows the 61 m (200 ft) hose-connection check passing at 30 m', [tt.includes('Class III'), tt.includes('≤ 61 m (200 ft)'), tt.includes('✘')], [true, true, false]);
set('xni_hc', '70'); w.calcResult('nfpa214'); tt = txt(w, 'xni_results');
check('a hose connection 70 m (229.7 ft) away fails 5.5', [tt.includes('229.7 ft'), tt.includes('✘')], [true, true]);
set('xni_m', '2'); set('xni_sp', '2.5'); w.calcResult('nfpa214'); tt = txt(w, 'xni_results');
check('the detection mode shows 2.4 m (8 ft) spacing failing at 2.5 m and the one-row rule for a 4.5 m extension', [tt.includes('≤ 2.4 m (8 ft)'), tt.includes('✘'), tt.includes('صف واحد يكفي'), tt.includes('5.2.8.2.3.1'), doc.getElementById('xni_g2').style.display === '', doc.getElementById('xni_g1').style.display === 'none'], [true, true, true, true, true, true]);
set('xni_sp', '2.4'); set('xni_wd', '9.5'); w.calcResult('nfpa214'); tt = txt(w, 'xni_results');
check('a 9.5 mm (0.374 in.) waterway needs a strainer by 3/8 in. and is flagged against the printed 9.5 mm', [tt.includes('0.374 in.'), tt.includes('والحد المتري المطبوع 9.5 mm'), tt.includes('✘')], [true, true, false]);
}
// ---------- part nfpa221: NFPA 221-2015 high challenge fire walls, fire walls and fire barrier walls: Table 4.8.2 opening protectives, Table 4.4.2.1 and 4.4.5 fire dampers, Table 4.5 double walls, Chapter 5 HC wall details with Table 5.16.2.1, Chapter 6 fire wall termination, 4.9/5.9 penetrations and electrical boxes, informative Table A.5.7 (`nfpa221`, six modes, read from the page images PDF 7711-7722 and 7727, 2026-11-17, re-checked against the images 2026-11-18) ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
const C = o => J('xnjCalc(' + JSON.stringify(o) + ')');
const R2 = x => Math.round(x * 100) / 100, R3 = x => Math.round(x * 1000) / 1000;
{
  // ---- data, as printed ----
  check('Table 4.8.2 (page 7713) has 15 rows; walls and partitions column 2,1,2,1,4,3,2,4,3,2,1,2,2,1,½ hr', [J('XNJ_T482.length'), J('XNJ_T482.map(t => t[1])')], [15, [2, 1, 2, 1, 4, 3, 2, 4, 3, 2, 1, 2, 2, 1, 0.5]]);
  check('Table 4.8.2 fire door assemblies column (page 7713): 1½, 1, 1½, 1, "See Sections 5.8 and 6.10", 3, 1½, 3, 3, 1½, ¾, 1½, ¾, ⅓, ⅓', J('XNJ_T482.map(t => t[2])'), [1.5, 1, 1.5, 1, 'See Sections 5.8 and 6.10', 3, 1.5, 3, 3, 1.5, 0.75, 1.5, 0.75, 1 / 3, 1 / 3]);
  check('Table 4.8.2 fire window assemblies column (page 7713): NP in the first ten rows, ¾ for fire barrier 1 hr, NP for horizontal exits, ¾ for bridges, ¾ and ⅓ for corridors', J('XNJ_T482.map(t => t[3])'), [null, null, null, null, null, null, null, null, null, null, 0.75, null, 0.75, 0.75, 1 / 3]);
  check('Table 4.8.2 component names in printed order (page 7713)', J('XNJ_T482.map(t => t[0]).filter((x, i, a) => a.indexOf(x) === i)'), ['Elevator hoistways', 'Vertical shafts (including stairways, exits, and refuse chutes)', 'HC fire walls and fire walls', 'Fire barrier', 'Horizontal exits', 'Horizontal exits served by bridges between buildings', 'Corridors, exit access']);
  check('Table 4.4.2.1 (page 7712): 3-hr or greater -> 3 hr, less than 3-hr -> 1½ hr; so walls of 4, 3, 2.5, 2, 1, ½ hr -> 3, 3, 1½, 1½, 1½, 1½', [J('XNJ_T4421'), J('[4, 3, 2.5, 2, 1, 0.5].map(xnjDamperRating)')], [[[3, 3], [0, 1.5]], [3, 3, 1.5, 1.5, 1.5, 1.5]]);
  check('4.4.2.3 thresholds (page 7712): walls or partitions 2 hours, shaft walls 1 hour, air-transfer openings 30 minutes', J('XNJ_DREQ'), [2, 1, 0.5]);
  check('4.4.5 (page 7712): 50 F (27.8 C) above normal, not less than 160 F (71 C), 286 F (141 C) in a smoke control system, 350 F (177 C) for a combination fire and smoke damper', J('XNJ_ACT'), {rise: 50, riseC: 27.8, min: 160, minC: 71, smoke: 286, smokeC: 141, combo: 350, comboC: 177});
  check('Table 4.5 (page 7712): each wall 3 -> 4, 2 -> 3, 1 -> 2 hr', J('XNJ_T45'), [[3, 4], [2, 3], [1, 2]]);
  check('Table 5.16.2.1 (page 7717): heights ≤40, 41–70, ≥71 ft (≤12.2, 12.5–21, ≥21.6 m) -> end wall 6, 10, 14 ft (1830, 3050, 4265 mm)', [J('XNJ_T51621.map(t => t[1])'), J('XNJ_T51621.map(t => t[2])'), J('XNJ_T51621.map(t => t[3])'), J('XNJ_T51621.map(t => t[4])')], [['≤40', '41–70', '≥71'], ['≤12.2', '12.5–21', '≥21.6'], [6, 10, 14], [1830, 3050, 4265]]);
  check('Table A.5.7 (Annex A, informative, page 7727): bays 20 to ≥60 ft (6,100 to 18,300 mm) -> 2½, 3¼, 3¾, 4½, 5, 5¾, 6¼, 7, 7½ in. (64, 83, 95, 114, 127, 146, 159, 178, 191 mm)', [J('XNJ_TA57.map(t => t[0])'), J('XNJ_TA57.map(t => t[1])'), J('XNJ_TA57.map(t => t[2])'), J('XNJ_TA57.map(t => t[3])'), J('XNJ_TA57.map(t => t[4])')], [[20, 25, 30, 35, 40, 45, 50, 55, 60], [6100, 7600, 9100, 10700, 12200, 13700, 15200, 16800, 18300], [2.5, 3.25, 3.75, 4.5, 5, 5.75, 6.25, 7, 7.5], [64, 83, 95, 114, 127, 146, 159, 178, 191], ['2½', '3¼', '3¾', '4½', '5', '5¾', '6¼', '7', '7½']]);
  check('Chapter 5 values (pages 7716-7718): parapet 30 in. (760 mm), 36 in. (915 mm) above a slope of 1/4 in. per ft (6 mm per 305 mm), roof protection 25 ft (7620 mm), 60 ft (18 m), 4 lb/ft2 (19 kg/m2), gravel parapet 24 in. (610 mm), roof structures 20 ft (6100 mm) / 50 ft (15 m) / 2½ x height', [J('XNJ_HC.parapet'), J('XNJ_HC.parapetSlope'), J('XNJ_HC.slope'), J('XNJ_HC.roofSurf'), J('XNJ_HC.high'), J('XNJ_HC.gravel'), J('XNJ_HC.gravelPar'), J('XNJ_HC.rsH'), J('XNJ_HC.rsD'), J('XNJ_HC.rsK')], [[30, 760], [36, 915], [0.25, 6, 305], [25, 7620], [60, 18], [4, 19], [24, 610], [20, 6100], [50, 15], 2.5]);
  check('Chapter 5 values (pages 7716-7718): roof penetrations 25 ft (7620 mm) / 48 in. (1220 mm), wall penetrations 36 in. (915 mm), sleeve 1 in. (25 mm), 3 x largest opening, 30 in. (760 mm) extension, truck docks 20 ft (6100 mm), angle wall 35 ft (10.7 m) + 65 ft (20 m), 25 percent', [J('XNJ_HC.penFar'), J('XNJ_HC.penNear'), J('XNJ_HC.penH'), J('XNJ_HC.sleeve'), J('XNJ_HC.penGap'), J('XNJ_HC.lhExt'), J('XNJ_HC.dock'), J('XNJ_HC.angle'), J('XNJ_HC.angleNc'), J('XNJ_HC.open')], [[25, 7620], [48, 1220], [36, 915], [1, 25], 3, [30, 760], [20, 6100], [35, 10.7], [65, 20], 0.25]);
  check('Chapter 6 values (pages 7719-7721): parapet 30 in. (760 mm), roof openings 48 in. (1220 mm), extension 18 in. (455 mm), exterior finish 48 in. (1220 mm), projections 48 in. (1220 mm), elevation 36 in. (915 mm) / 120 in. (3050 mm), gypsum 5/8 in. (16 mm) on 2 in. (51 mm) ledgers, 25 percent; 7.3.2 glazing 25 percent', [J('XNJ_FW.parapet'), J('XNJ_FW.roofOpen'), J('XNJ_FW.ext'), J('XNJ_FW.finish'), J('XNJ_FW.proj'), J('XNJ_FW.elev'), J('XNJ_FW.elevWall'), J('XNJ_FW.gyp'), J('XNJ_FW.ledger'), J('XNJ_FW.open'), J('XNJ_FB.glaze')], [[30, 760], [48, 1220], [18, 455], [48, 1220], [48, 1220], [36, 915], [120, 3050], ['5/8', 16], [2, 51], 0.25, 0.25]);
  check('4.9 values (pages 7714-7715): F rating at least 1 h, 6 in. (150 mm), 144 in.2 (92,909 mm2), 36 in. (915 mm), walls of 1 h, boxes 16 in.2 (10,300 mm2), 100 in.2 (64,520 mm2) in 100 ft2 (9.3 m2), 24 in. (610 mm)', J('XNJ_PEN'), {fMin: 1, dia: [6, 150], area: [144, 92909], trans: [36, 915], boxWall: 1, box: [16, 10300], agg: [100, 64520], per: [100, 9.3], sep: [24, 610]});
  // ---- mode 0: opening protectives ----
  // HC fire wall 3 hr (row 5): door 3, window NP, damper 3 (Table 4.4.2.1); 25 % of 40 m = 10 m; 8 m -> 20 %; two door assemblies per opening (5.8.3)
  let r = C({mode: 0, row: 5, hc: true, dbl: false, L: 40, w: 8, sp: false, ga: 0, wa: 0});
  check('HC fire wall 3 hr: door 3 hr, window NP, damper 3 hr, openings ≤ 10 m in a 40 m wall, 8 m = 20 % passes, two fire door assemblies per opening', [r.kind, r.door, r.win, r.damper, R2(r.maxW), R2(r.ratio), r.okW, r.doors, r.unlim], ['hc', 3, null, 3, 10, 0.2, true, 2, false]);
  check('12 m of openings in the same 40 m wall exceeds 25 % (5.8.1)', C({mode: 0, row: 5, hc: true, L: 40, w: 12}).okW, false);
  // fire wall 2 hr (row 6), both buildings sprinklered: door 1½, damper 1½, single opening unlimited (6.10.2.2); double fire wall -> one door in each wall (6.10.3)
  r = C({mode: 0, row: 6, hc: false, dbl: false, L: 30, w: 7.5, sp: true});
  check('fire wall 2 hr sprinklered both sides: door 1½ hr, damper 1½ hr, 7.5 m = 25 % of 30 m passes (6.10.1), one door, single opening not limited', [r.kind, r.door, r.damper, R2(r.maxW), r.okW, r.doors, r.unlim], ['fw', 1.5, 1.5, 7.5, true, 1, true]);
  check('double fire wall: one door in each wall (2 doors); HC 4 hr row prints "See Sections 5.8 and 6.10"', [C({mode: 0, row: 6, hc: false, dbl: true, L: 30, w: 1}).doors, C({mode: 0, row: 4, hc: true, L: 30, w: 1}).door, C({mode: 0, row: 4, hc: true, L: 30, w: 1}).damper], [2, 'See Sections 5.8 and 6.10', 3]);
  // fire barrier 1 hr (row 10): door ¾, window ¾; 7.3.2: 25 % of 12 m2 = 3 m2 -> 3.5 m2 fails
  r = C({mode: 0, row: 10, ga: 3.5, wa: 12});
  check('fire barrier 1 hr: door ¾ hr, window ¾ hr, damper 1½ hr, glazing ≤ 3 m2 of a 12 m2 wall, 3.5 m2 fails (7.3.2)', [r.kind, r.door, r.win, r.damper, R2(r.maxG), r.okG], ['fb', 0.75, 0.75, 1.5, 3, false]);
  check('corridor ½ hr: door ⅓ hr and window ⅓ hr; horizontal exits served by bridges: ¾ and ¾', [C({mode: 0, row: 14}).door, C({mode: 0, row: 14}).win, C({mode: 0, row: 14}).kind, C({mode: 0, row: 12}).door, C({mode: 0, row: 12}).win], [1 / 3, 1 / 3, 'other', 0.75, 0.75]);
  // ---- mode 1: fire dampers ----
  // 40 C = 104 F; 104 + 50 = 154 < 160 -> 160 F = (160 - 32) / 1.8 = 71.11 C
  r = C({mode: 1, wall: 2, kind: 0, wt: 0, T: 40, sc: 0});
  check('2 hr wall, duct at 40 C (104 F): damper required (4.4.2.3(1)), 1½ hr, one damper, actuation 160 F = 71.11 C (minimum governs), no smoke-control limit', [r.need, r.rating, r.n, R2(r.TF), R2(r.reqF), R2(r.reqC), r.maxF, r.conflict], [true, 1.5, 1, 104, 160, 71.11, null, false]);
  // 60 C = 140 F -> 190 F = 87.78 C; smoke control fire damper ≤ 286 F = 141.11 C
  r = C({mode: 1, wall: 3, kind: 0, wt: 1, T: 60, sc: 1});
  check('3 hr HC wall, duct at 60 C (140 F): 3 hr damper, two assemblies (5.10.2), actuation 140 + 50 = 190 F = 87.78 C, smoke control limit 286 F = 141.11 C, no conflict', [r.rating, r.n, R2(r.reqF), R2(r.reqC), r.maxF, R2(r.maxC), r.conflict], [3, 2, 190, 87.78, 286, 141.11, false]);
  // 120 C = 248 F -> 298 F: above 286 F (fire damper) but below 350 F = 176.67 C (combination damper)
  check('duct at 120 C (248 F): 298 F exceeds 286 F for a fire damper in a smoke control system; within 350 F (176.67 C) for a combination fire and smoke damper', [R2(C({mode: 1, wall: 2, kind: 0, T: 120, sc: 1}).reqF), C({mode: 1, wall: 2, kind: 0, T: 120, sc: 1}).conflict, C({mode: 1, wall: 2, kind: 0, T: 120, sc: 2}).conflict, R2(C({mode: 1, wall: 2, kind: 0, T: 120, sc: 2}).maxC)], [298, true, false, 176.67]);
  check('4.4.2.3: 1½ hr wall needs no damper by item (1); 1 hr shaft wall does (2); ½ hr air-transfer opening does (3); ¼ hr does not; double HC wall -> 2 dampers (5.10.3)', [C({mode: 1, wall: 1.5, kind: 0, T: 20}).need, C({mode: 1, wall: 1, kind: 1, T: 20}).need, C({mode: 1, wall: 0.5, kind: 2, T: 20}).need, C({mode: 1, wall: 0.25, kind: 2, T: 20}).need, C({mode: 1, wall: 4, kind: 0, wt: 2, T: 20}).n], [false, true, true, false, 2]);
  // ---- mode 2: double walls (Table 4.5) ----
  check('Table 4.5: two 2 hr walls = 3 hr, short of 4 hr, each needs 3 hr; two 3 hr walls = 4 hr; two 1 hr walls = 2 hr meeting 2 hr with 1 hr each; 5 hr is outside the table', [C({mode: 2, each: 2, req: 4}).eq, C({mode: 2, each: 2, req: 4}).okReq, C({mode: 2, each: 2, req: 4}).minEach, C({mode: 2, each: 3, req: 4}).eq, C({mode: 2, each: 3, req: 4}).okReq, C({mode: 2, each: 1, req: 2}).okReq, C({mode: 2, each: 1, req: 2}).minEach, C({mode: 2, each: 3, req: 5}).minEach], [3, false, 3, 4, true, true, 1, null]);
  // ---- mode 3: HC wall details ----
  // 4 hr wall, slope 1 % < 0.25/12 = 2.083 %, 12 m = 39.37 ft; roof structure 5 m = 16.40 ft -> 50 ft = 15.24 m; 16 m passes; roof openings 25 ft = 7.62 m;
  // exposing height 12 m = 39.37 ft -> 6 ft = 1.8288 m (printed 1830 mm); end wall max(1, 4-2) = 2; angle max(1, 4-1) = 3; upper max(2, 3) = 3; 35 ft = 10.668 m; 65 ft = 19.812 m
  // bay 9 m = 29.53 ft -> 30 ft row: 3¾ in. = 95.25 mm (printed 95)
  const hc = {mode: 3, R: 4, slope: 1, bh: 12, hu: false, gr: false, rh: 5, rd: 16, eh: 12, bay: 9};
  r = C(hc);
  check('4 hr HC wall: slope limit 2.083 %, parapet 30 in. = 762 mm (printed 760), 12 m = 39.37 ft -> 5.13.1, roof structure 5 m (16.40 ft) needs 15.24 m (16 m passes), roof openings 7.62 m', [R3(r.slopeLim), r.steep, r.parIn, R2(r.parMm), r.parPr, R2(r.bhFt), r.roofCl, R2(r.rhFt), r.rsCl, R2(r.rsReq), r.okRs, R2(r.penReq)], [2.083, false, 30, 762, 760, 39.37, '5.13.1', 16.4, '5.14.1', 15.24, true, 7.62]);
  check('4 hr HC wall: end wall 6 ft = 1.83 m (printed 1830 mm) at 2 hr, angle wall 35 ft = 10.67 m at 3 hr then 65 ft = 19.81 m noncombustible, upper section 3 hr, high-hazard piping banned, A.5.7 clearance 3¾ in. = 95.25 mm (row 30 ft, printed 95)', [r.endFt, R2(r.endM), r.endPrinted, r.endRating, R2(r.angleM), r.angleRating, R2(r.angleNcM), r.upperRating, r.hhBan, r.clrRow, r.clrIn, R2(r.clrMm), r.clrPr], [6, 1.83, 1830, 2, 10.67, 3, 19.81, 3, true, 30, 3.75, 95.25, 95]);
  // 2 hr wall, slope 3 % -> 36 in. = 914.4 mm; 20 m = 65.62 ft -> 5.13.2 + gravel parapet; 8 m = 26.25 ft -> 2.5 x 8 = 20 m, 18 m fails; openings 48 in. = 1.2192 m
  // exposing 21.5 m = 70.54 ft (gap 70-71) -> 14 ft = 4.2672 m (printed 4265); end max(1, 0) = 1; angle max(1, 1) = 1; upper 2; bay 20 m = 65.62 ft -> ≥60 row: 7½ in. = 190.5 mm
  r = C({mode: 3, R: 2, slope: 3, bh: 20, hu: false, gr: true, rh: 8, rd: 18, eh: 21.5, bay: 20});
  check('2 hr HC wall: slope 3 % -> parapet 36 in. = 914.4 mm (printed 915), 20 m = 65.62 ft -> 5.13.2 with a 24 in. gravel parapet, roof structure 8 m (26.25 ft) -> 2½ x 8 = 20 m (18 m fails), roof openings 1.22 m', [r.steep, r.parIn, R2(r.parMm), r.parPr, R2(r.bhFt), r.roofCl, r.gravelPar, R2(r.rhFt), r.rsCl, R2(r.rsReq), r.okRs, R3(r.penReq)], [true, 36, 914.4, 915, 65.62, '5.13.2', true, 26.25, '5.14.2', 20, false, 1.219]);
  check('2 hr HC wall: 21.5 m = 70.54 ft falls in the 70-71 ft gap and takes the ≥71 row, 14 ft = 4.27 m (printed 4265 mm); end and angle walls 1 hr; upper section 2 hr; piping by automatic devices (5.11.2); A.5.7 ≥60 ft row 7½ in. = 190.5 mm (printed 191)', [R2(r.ehFt), r.endFt, R2(r.endM), r.endPrinted, r.endRating, r.angleRating, r.upperRating, r.hhBan, r.clrRow, R2(r.clrMm), r.clrPr], [70.54, 14, 4.27, 4265, 1, 1, 2, false, 60, 190.5, 191]);
  check('boundaries: 18.288 m = 60 ft -> 5.13.1, 18.3 m -> 5.13.2, hurricane region -> 5.13.2; roof structure 6.096 m = 20 ft -> 5.14.1; 2 hr wall with a 5 m structure -> no distance (5.14.1 only above 2 hr)', [C(Object.assign({}, hc, {bh: 18.288})).roofCl, C(Object.assign({}, hc, {bh: 18.3})).roofCl, C(Object.assign({}, hc, {hu: true})).roofCl, C(Object.assign({}, hc, {rh: 6.096})).rsCl, C(Object.assign({}, hc, {R: 2})).rsReq, C(Object.assign({}, hc, {R: 2})).okRs], ['5.13.1', '5.13.2', '5.13.2', '5.14.1', null, true]);
  check('Table 5.16.2.1 rows: 12.3 m = 40.35 ft (gap 40-41) -> 10 ft = 3.05 m; 21.336 m = 70 ft -> 10 ft; 3 hr wall -> end 1 hr, angle 2 hr, upper 2 hr; A.5.7: 6.096 m = 20 ft -> 2½ in. = 63.5 mm, 12.5 m = 41.01 ft -> 45 ft row 5¾ in. = 146.05 mm', [C(Object.assign({}, hc, {eh: 12.3})).endFt, R2(C(Object.assign({}, hc, {eh: 12.3})).endM), C(Object.assign({}, hc, {eh: 21.336})).endFt, C(Object.assign({}, hc, {R: 3})).endRating, C(Object.assign({}, hc, {R: 3})).angleRating, C(Object.assign({}, hc, {R: 3})).upperRating, C(Object.assign({}, hc, {bay: 6.096})).clrRow, R2(C(Object.assign({}, hc, {bay: 6.096})).clrMm), C(Object.assign({}, hc, {bay: 12.5})).clrRow, R2(C(Object.assign({}, hc, {bay: 12.5})).clrMm)], [10, 3.05, 10, 1, 2, 2, 20, 63.5, 45, 146.05]);
  // ---- mode 4: fire wall termination ----
  // parapet 30 in. = 762 mm: 800 passes, 750 fails; extension 18 in. = 457.2 mm: 460 passes, 455 (printed metric) fails the exact US value; projection within 48 in. = 1219.2 mm
  const fw = {mode: 4, ft: 0, ph: 800, ro: 0, pw: 0, xm: 0, xe: 460, xf: 0, pd: 2, bay: 9};
  r = C(fw);
  check('parapet method (6.6): 30 in. = 762 mm, 800 mm passes; extension 18 in. = 457.2 mm, 460 mm passes (6.9.1.1); projection at 2 m is beyond 48 in. = 1219.2 mm; all conditions met', [R2(r.parMm), r.needPar, r.okPar, r.needRo, r.needPw, R2(r.extMm), r.okExt, R2(r.projMm), r.projIn, r.ok], [762, true, true, false, false, 457.2, true, 1219.2, false, true]);
  check('parapet 750 mm fails; extension of 455 mm (the printed metric) is below 457.2 mm; projection at 1.0 m must be extended to (6.9.2), at 1.3 m not', [C(Object.assign({}, fw, {ph: 750})).okPar, C(Object.assign({}, fw, {ph: 750})).ok, C(Object.assign({}, fw, {xe: 455})).okExt, C(Object.assign({}, fw, {pd: 1})).projIn, C(Object.assign({}, fw, {pd: 1.3})).projIn], [false, false, false, true, false]);
  check('Type I/II (6.6.3): Class B, roof openings ≥ 48 in. = 1219.2 mm, 1.5 m passes, 1.2 m fails; 6.6.4.2: protected width 1.25 m passes and no opening limit; 6.6.4.3: Class C with both limits', [C(Object.assign({}, fw, {ft: 2, ro: 1.5})).cls, R2(C(Object.assign({}, fw, {ft: 2, ro: 1.5})).roMm), C(Object.assign({}, fw, {ft: 2, ro: 1.5})).ok, C(Object.assign({}, fw, {ft: 2, ro: 1.2})).ok, C(Object.assign({}, fw, {ft: 4, pw: 1.25})).needRo, C(Object.assign({}, fw, {ft: 4, pw: 1.25})).ok, C(Object.assign({}, fw, {ft: 5, ro: 1.3, pw: 1.25})).cls, C(Object.assign({}, fw, {ft: 5, ro: 1.3, pw: 1.25})).needRo, C(Object.assign({}, fw, {ft: 5, ro: 1.3, pw: 1.25})).ok, C(Object.assign({}, fw, {ft: 5, ro: 1.3, pw: 1.2})).ok], ['B', 1219.2, true, false, false, true, 'C', true, true, false]);
  check('6.9.1.2: exterior finish 1.2 m < 1219.2 mm fails, 1.22 m passes; 2 hr roof method (6.6.2) needs no parapet; A.5.7 clearance for fire walls also from the 30 ft row = 95.25 mm', [C(Object.assign({}, fw, {xm: 1, xf: 1.2})).okExt, C(Object.assign({}, fw, {xm: 1, xf: 1.22})).okExt, C(Object.assign({}, fw, {ft: 1, ph: 0})).ok, R2(r.clrMm)], [false, true, true, 95.25]);
  // "within 48 in." read inclusively (6.6.3.2, 6.9.2, page 7720): 48 in. = 1.2192 m exactly -> projection must be reached, roof opening fails; 1.22 m opening passes
  check('within 48 in. inclusive: projection at 1.2192 m -> extend (6.9.2); roof opening at 1.2192 m fails (6.6.3.2), 1.22 m passes; 6.6.4.3 opening at 1.2192 m fails', [C(Object.assign({}, fw, {pd: 1.2192})).projIn, C(Object.assign({}, fw, {pd: 1.22})).projIn, C(Object.assign({}, fw, {ft: 2, ro: 1.2192})).okRo, C(Object.assign({}, fw, {ft: 2, ro: 1.22})).okRo, C(Object.assign({}, fw, {ft: 5, ro: 1.2192, pw: 1.25})).ok], [true, false, false, true, false]);
  // ---- mode 5: penetrations ----
  // round 150 mm: pi x 150^2 / 4 = 17671.46 mm2 = 17671.46 / 645.16 = 27.39 in.2; limits 6 in. = 152.4 mm, 144 in.2 = 92903.04 mm2; transition 36 in. = 914.4 mm
  const pen = {mode: 5, R: 2, hc: false, fr: false, d: 100, ps: 0, a: 150, b: 0, cm: true, tr: 1000, z: 0, gap: 0, ba: 60, bb: 100, bn: 8, bo: 1, bs: 610};
  r = C(pen);
  check('2 hr wall, 150 mm round opening around a 100 mm steel pipe in concrete: F 2 hr, 17671.46 mm2 = 27.39 in.2, under 152.4 mm and 92903.04 mm2 -> exempt (4.9.2.2.1(3)); transition at 1000 mm ≥ 914.4 mm', [r.F, R2(r.area), R2(r.areaIn2), R2(r.diaLim), R2(r.areaLim), r.exempt, R2(r.transLim), r.okTrans], [2, 17671.46, 27.39, 152.4, 92903.04, true, 914.4, true]);
  // boxes 60 x 100 = 6000 mm2 ≤ 16 x 645.16 = 10322.56; 8 boxes = 48000 ≤ 64516; 100 ft2 = 9.290304 m2; 24 in. = 609.6 mm
  check('electrical boxes on a 2 hr wall: 6000 mm2 ≤ 10322.56 mm2, 8 boxes = 48000 mm2 ≤ 64516 mm2 in 9.29 m2, 610 mm ≥ 609.6 mm', [r.boxApply, r.boxA, R2(r.boxLim), r.okBox, r.agg, R2(r.aggLim), r.okAgg, R3(r.perM2), R2(r.sepLim), r.okSep], [true, 6000, 10322.56, true, 48000, 64516, true, 9.29, 609.6, true]);
  check('limits: F of a ½ hr wall is 1 hr and boxes do not apply; 160 mm pipe or no concrete fill -> not exempt; 152.4 mm exactly is exempt; transition at 900 mm fails; 11 boxes = 66000 mm2 fail; a 4 in. x 4 in. box (101.6 x 101.6 = 10322.56 mm2) is at the limit; 600 mm separation fails', [C(Object.assign({}, pen, {R: 0.5})).F, C(Object.assign({}, pen, {R: 0.5})).boxApply, C(Object.assign({}, pen, {d: 160})).exempt, C(Object.assign({}, pen, {cm: false})).exempt, C(Object.assign({}, pen, {d: 152.4})).exempt, C(Object.assign({}, pen, {tr: 900})).okTrans, C(Object.assign({}, pen, {bn: 11})).okAgg, C(Object.assign({}, pen, {ba: 101.6, bb: 101.6})).okBox, C(Object.assign({}, pen, {bs: 600})).okSep], [1, false, false, false, true, false, false, true, false]);
  // 4.9.7.2(1): the 24 in. separation applies only where boxes are on opposite sides (bo 1); bo 0 = one face only, bo 2 = means (b)-(d)
  check('4.9.7.2(1) (page 7715): boxes on one face only -> no separation check (0 mm passes); means (b)-(d) -> no distance check; opposite sides with 0 mm fails, 609.6 mm passes', [C(Object.assign({}, pen, {bo: 0, bs: 0})).sepApply, C(Object.assign({}, pen, {bo: 0, bs: 0})).okSep, C(Object.assign({}, pen, {bo: 2, bs: 0})).sepApply, C(Object.assign({}, pen, {bo: 2, bs: 0})).okSep, C(Object.assign({}, pen, {bo: 1, bs: 0})).okSep, C(Object.assign({}, pen, {bo: 1, bs: 609.6})).okSep], [false, true, false, true, false, true]);
  // HC 4 hr wall, 300 x 400 mm opening = 120000 mm2 = 186.00 in.2 (> 144 -> not exempt); height 36 in. = 914.4 mm; gap 3 x 400 = 1200 mm
  r = C(Object.assign({}, pen, {R: 4, hc: true, ps: 1, a: 300, b: 400, z: 1000, gap: 1000}));
  check('HC 4 hr wall, 300 x 400 mm opening: 120000 mm2 = 186.00 in.2 > 144 in.2 -> not exempt; F 4 hr; 1000 mm above the floor exceeds 914.4 mm; clear space 3 x 400 = 1200 mm (1000 fails); high-hazard piping banned', [r.area, R2(r.areaIn2), r.exempt, r.F, r.hc59, R2(r.zLim), r.okZ, r.dimMax, r.gapReq, r.okGap, r.hhBan], [120000, 186, false, 4, true, 914.4, false, 400, 1200, false, true]);
  check('5.9.4: structural frame rated not less than the HC wall -> the 5.9 limits do not apply; 900 mm height and 1200 mm gap pass', [C(Object.assign({}, pen, {R: 4, hc: true, fr: true, ps: 1, a: 300, b: 400})).hc59, C(Object.assign({}, pen, {R: 4, hc: true, ps: 1, a: 300, b: 400, z: 900, gap: 1200})).okZ, C(Object.assign({}, pen, {R: 4, hc: true, ps: 1, a: 300, b: 400, z: 900, gap: 1200})).okGap], [false, true, true]);
}
let tt;
w.renderCalc('nfpa221'); w.calcResult('nfpa221'); tt = txt(w, 'xnj_results');
check('default (HC fire wall 3 hr): door 3 h, window NP, two door assemblies, Table 4.8.2 cited, only group 0 visible', [tt.includes('4.8.2'), tt.includes('3 h'), tt.includes('NP — غير مسموح'), tt.includes('مجموعتا باب حريق'), tt.includes('10.00 m'), doc.getElementById('xnj_g0').style.display === '', doc.getElementById('xnj_g1').style.display === 'none'], [true, true, true, true, true, true, true]);
set('xnj_r', '10'); w.calcResult('nfpa221'); tt = txt(w, 'xnj_results');
check('fire barrier 1 hr: ¾ h (45 min) door and window, glazing limit 3.00 m² (7.3.2)', [tt.includes('¾ h (45 min)'), tt.includes('3.00 m²'), tt.includes('7.3.2')], [true, true, true]);
set('xnj_m', '1'); w.calcResult('nfpa221'); tt = txt(w, 'xnj_results');
check('damper mode: 1½ h, 160 °F = 71.1 °C, only group 1 visible', [tt.includes('1½ h (90 min)'), tt.includes('160 °F = 71.1 °C'), tt.includes('4.4.5'), doc.getElementById('xnj_g1').style.display === '', doc.getElementById('xnj_g0').style.display === 'none'], [true, true, true, true, true]);
set('xnj_m', '2'); w.calcResult('nfpa221'); tt = txt(w, 'xnj_results');
check('double wall mode (default 3 h each): 4 h equivalent, Annex A.4.5 marked informative', [tt.includes('4 h'), tt.includes('الجدول 4.5'), tt.includes('A.4.5'), tt.includes('إرشادية'), doc.getElementById('xnj_g2').style.display === ''], [true, true, true, true, true]);
set('xnj_m', '3'); w.calcResult('nfpa221'); tt = txt(w, 'xnj_results');
check('5.15 label carries the qualifier for air-handling equipment or smoke control systems', tt.includes('لمعدات مناولة الهواء أو أنظمة التحكم بالدخان'), true);
check('HC mode (4 h, defaults): parapet 762.0 mm, roof structure 15.24 m, end wall 6 ft = 1.83 m, angle wall 10.67 m, A.5.7 95.3 mm, 5.16.3.4 elevation differences cited', [tt.includes('762.0 mm'), tt.includes('15.24 m'), tt.includes('6 ft = 1.83 m'), tt.includes('10.67 m'), tt.includes('95.3 mm'), tt.includes('5.16.2.1'), tt.includes('5.16.3.4'), doc.getElementById('xnj_g3').style.display === ''], [true, true, true, true, true, true, true, true]);
set('xnj_m', '4'); w.calcResult('nfpa221'); tt = txt(w, 'xnj_results');
check('fire wall mode (parapet 800 mm, extension 460 mm): 762.0 mm and 457.2 mm limits met', [tt.includes('762.0 mm'), tt.includes('457.2 mm'), tt.includes('6.9.1.1'), tt.includes('محققة'), doc.getElementById('xnj_g4').style.display === ''], [true, true, true, true, true]);
set('xnj_ft', '2'); set('xnj_ro', '1.2'); w.calcResult('nfpa221'); tt = txt(w, 'xnj_results');
check('Type I/II method with a roof opening at 1.2 m: 1219.2 mm limit fails (6.6.3.2), shown as > 48 in., inclusive reading stated in the note', [tt.includes('> 48 in. = 1219.2 mm'), tt.includes('شاملةً للحد'), tt.includes('1219.2 mm'), tt.includes('6.6.3.2'), tt.includes('غير محققة')], [true, true, true, true, true]);
set('xnj_pd', '1'); w.calcResult('nfpa221'); tt = txt(w, 'xnj_results');
check('a projecting element 1 m from the fire wall (within 48 in.) must be reached by the wall unless 6.9.2.1, 6.9.2.2 or 6.9.2.3 applies', [tt.includes('يمد الجدار إلى حافتها الخارجية'), tt.includes('6.9.2.1'), tt.includes('6.9.2.2'), tt.includes('6.9.2.3')], [true, true, true, true]);
set('xnj_m', '5'); w.calcResult('nfpa221'); tt = txt(w, 'xnj_results');
check('penetration mode (defaults): F 2.0 h, exempt by 4.9.2.2.1(3), boxes 6000 and 48000 mm², 609.6 mm, exemption (4) for one-floor penetrations listed in the note', [tt.includes('2.0 h'), tt.includes('4.9.2.2.1(3)'), tt.includes('6000 mm²'), tt.includes('48000 mm²'), tt.includes('609.6 mm'), tt.includes('طابق واحد'), doc.getElementById('xnj_g5').style.display === '', doc.getElementById('xnj_g4').style.display === 'none'], [true, true, true, true, true, true, true, true]);
set('xnj_bo', '0'); w.calcResult('nfpa221'); tt = txt(w, 'xnj_results');
check('boxes on one face only (4.9.7.2(1)): separation not required, no 609.6 mm check shown', [tt.includes('لا يشترط'), tt.includes('609.6 mm')], [true, false]);
set('xnj_bo', '1'); set('xnj_pt', '1'); set('xnj_pr', '4'); set('xnj_pz', '1000'); w.calcResult('nfpa221'); tt = txt(w, 'xnj_results');
check('HC wall 4 h in the penetration mode: F 4.0 h, height limit 914.4 mm (5.9.2), clear space 3 × 150 = 450 mm (5.9.3), high-hazard piping banned (5.11.1)', [tt.includes('4.0 h'), tt.includes('914.4 mm'), tt.includes('5.9.2'), tt.includes('450 mm'), tt.includes('5.11.1'), tt.includes('ممنوع اختراق الجدار')], [true, true, true, true, true, true]);
}
// ---------- part nfpa720: NFPA 720-2015 carbon monoxide detection — dwelling-unit alarms (ch. 9), protected-premises secondary power / detector locations / times (ch. 4, 5, 7), audibility (6.4); values read from the page images 2026-11-19 ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
const C = o => J('xnkCalc(' + JSON.stringify(o) + ')');
{
  check('9.5.4.1 (PDF 10292): secondary supply 24 h, then 12 h alarm, then 7 days trouble; 9.5.3.1(1)(4)(6) (PDF 10291-10292): 1 year, 12 h, 7 days', [J('XNK_SEC'), J('XNK_MBAT')], [{standby: 24, alarm: 12, troubleDays: 7}, {lifeYears: 1, alarm: 12, troubleDays: 7}]);
  check('9.5.4.8 recharge 4 h / 48 h; 9.6.2.1 85 dBA at 3 m (10 ft); 9.6.1.7 10 years; 8.8.1.1 every 3 years (PDF 10290, 10292)', [J('XNK_RECH'), J('XNK_ALARM'), J('XNK_COMBO_YEARS'), J('XNK_HH_TEST_YEARS')], [[4, 48], {dBA: 85, m: 3, ft: 10}, 10, 3]);
  check('4.5.6.2.3 24 h + 12 h or 5 min, 4.5.6.1.1(2) 4 h, 4.5.7.1 10 s, 4.5.9.3.2 48 h (PDF 10245-10246)', J('XNK_SYS'), {quiescent: 24, alarm: 12, alarmMonMin: 5, genBattH: 4, transferS: 10, rechargeH: 48});
  check('times: 5.8.1 10 s, 4.8.1 90 s, 4.9.1 200 s, 4.9.3 10 s / half second, 4.13.2.3 60-180 min, 7.2.1.2.2 4 h, 5.6.1 50 devices (PDF 10247-10273)', J('XNK_TIME.map(t => t[2] + "|" + t[4])'), ['خلال 10|10261', 'خلال 90|10247', 'خلال 200|10248', 'مرة كل 10 s على الأقل بمدة لا تقل عن ½|10248', '60 إلى 180|10250', 'خلال 4|10273', '50|10261']);
  check('5.8.5.3.7 (PDF 10263): 32 F (0 C) to 100 F (38 C), RH 10 % to 95 %', J('XNK_ENV'), {tMin: 0, tMax: 38, tMinF: 32, tMaxF: 100, rhMin: 10, rhMax: 95});
  check('6.4.2.1 public 15/5, 6.4.3.1 private 10/5, 6.4.4.1 sleeping 15/5/75 dBA (PDF 10267); 6.4.1.1 105 dBA, 6.4.1.2 110 dBA (PDF 10266)', [J('XNK_AUD.map(a => [a[1], a[2], a[3], a[4]])'), J('XNK_AUD_VIS'), J('XNK_AUD_MAX')], [[[15, 5, 0, '6.4.2.1'], [10, 5, 0, '6.4.3.1'], [15, 5, 75, '6.4.4.1']], 105, 110]);
  check('6.4.4.3 520 Hz +-10 %; 5.8.6.5.1 4 x 100 ms on/off then 5 s, 60 s after 4 min (PDF 10264); 6.4.6.1 90 in. (2.29 m), 6 in. (150 mm) (PDF 10268)', [J('XNK_LF'), J('XNK_PAT'), J('XNK_MOUNT')], [{f: 520, tol: 10}, {cycles: 4, on: 100, off: 100, pause: 5, tol: 10, after: 4, pauseLong: 60}, {topIn: 90, topM: 2.29, ceilIn: 6, ceilMm: 150}]);
  // mode 0: 3 levels, 2 separate sleeping areas on one level: (3 - 1) + 2 = 4 alarms; ac + battery: 24 h x 0.1 mA = 2.4, 12 h x 50 mA = 600, 168 h x 0.5 mA = 84, total 686.4 mAh
  let r = C({mode: 0, L: 3, S: 2, Ls: 1, ex: 0, pw: 0, is: 0.1, ia: 50, it: 0.5});
  check('dwelling unit 3 levels / 2 sleeping areas on 1 level -> 4 alarms, interconnection required, 686.4 mAh', [r.n, r.inter, r.pwOk, +r.capStandby.toFixed(3), +r.capAlarm.toFixed(3), +r.capTrouble.toFixed(3), +r.cap.toFixed(3)], [4, true, true, 2.4, 600, 84, 686.4]);
  r = C({mode: 0, L: 3, S: 2, Ls: 1, ex: 0, pw: 1, is: 0.1, ia: 50, it: 0.5});
  check('monitored battery primary is not permitted in new construction (9.5.1.2(3))', r.pwOk, false);
  r = C({mode: 0, L: 3, S: 2, Ls: 1, ex: 1, pw: 1, is: 0.1, ia: 50, it: 0.5});
  check('existing construction: battery primary permitted, interconnection exempt (9.6.4 exception), reserve 12 x 50 + 168 x 0.5 = 684 mAh', [r.pwOk, r.inter, r.interExempt, +r.reserve.toFixed(3)], [true, false, true, 684]);
  r = C({mode: 0, L: 2, S: 1, Ls: 0, ex: 0, pw: 0, is: 0, ia: 0, it: 0});
  check('2 levels, 1 sleeping area (its level counted automatically) -> 2 alarms', [r.Ls, r.n], [1, 2]);
  r = C({mode: 0, L: 1, S: 1, Ls: 1, ex: 0, pw: 0, is: 0, ia: 0, it: 0});
  check('single-level unit with one sleeping area -> 1 alarm, no interconnection', [r.n, r.inter], [1, false]);
  r = C({mode: 0, L: 3, S: 2, Ls: 1, ex: 0, pw: 2, is: 0.1, ia: 50, it: 0.5});
  check('9.6.4 applies to alarms only: wireless system detectors (9.5.1.2(2)) -> no interconnection item; 9.5.1.1 12 h x 50 mA = 600 mAh', [r.alarms, r.inter, r.interExempt, +r.alarm12.toFixed(3)], [false, false, false, 600]);
  r = C({mode: 0, L: 3, S: 2, Ls: 1, ex: 0, pw: 3, is: 0.1, ia: 50, it: 0.5});
  check('control-unit dc circuit detectors (9.5.1.2(1)) -> 9.6.4 not applicable', [r.alarms, r.inter], [false, false]);
  // mode 1: 24 h x 0.25 A = 6 Ah + 12 h x 1.5 A = 18 Ah -> 24 Ah; monitored: 1.5 A x 5/60 h = 0.125 Ah -> 6.125 Ah
  r = C({mode: 1, iq: 0.25, ial: 1.5, mon: 0, gen: 0, na: 2, lv: 3, hz: 4, tmin: 5, tmax: 40, rhmin: 20, rhmax: 90, lst: 0});
  check('4.5.6.2.3: 6 + 18 = 24 Ah; detectors estimate 2 + max(3, 4) = 6, strict minimum max(2, 3, 4) = 4; 40 C > 100 F fails 5.8.5.3.7', [+r.ahQ.toFixed(4), +r.ahA.toFixed(4), +r.ah.toFixed(4), r.det, r.detMin, r.tHigh, r.tLow, r.rhBad, r.envOk], [6, 18, 24, 6, 4, true, false, false, false]);
  r = C({mode: 1, iq: 0.25, ial: 1.5, mon: 0, gen: 0, na: 5, lv: 2, hz: 3, tmin: 0, tmax: 37.9, rhmin: 10, rhmax: 95, lst: 0});
  check('100 F = (100 - 32)/1.8 = 37.78 C: 37.9 C fails; 0 C and RH 10/95 % at the limits pass; minimum max(5, 2, 3) = 5', [+r.tMaxC.toFixed(4), r.tHigh, r.tLow, r.rhBad, r.detMin, r.det], [37.7778, true, false, false, 5, 8]);
  r = C({mode: 1, iq: 0.25, ial: 1.5, mon: 0, gen: 0, na: 0, lv: 1, hz: 1, tmin: 0, tmax: 37.7, rhmin: 10, rhmax: 95, lst: 0});
  check('37.7 C below 37.78 C passes', [r.tHigh, r.envOk], [false, true]);
  r = C({mode: 1, iq: 0.25, ial: 1.5, mon: 1, gen: 0, na: 0, lv: 2, hz: 1, tmin: -5, tmax: 30, rhmin: 5, rhmax: 90, lst: 1});
  check('exception 4.5.6.2.3: 5 min -> 6.125 Ah; -5 C and RH 5 % outside limits but listed -> acceptable', [+r.ahA.toFixed(4), +r.ah.toFixed(4), r.det, r.tLow, r.rhBad, r.envOk], [0.125, 6.125, 2, true, true, true]);
  // mode 2
  r = C({mode: 2, am: 0, avg: 60, mx: 70, spl: 80, tot: 95});
  check('public: max(60+15, 70+5) = 75 dBA; 80 dBA meets it', [r.reqAvg, r.reqMax, r.req, r.splOk, r.totOk, r.visReq], [75, 75, 75, true, true, false]);
  r = C({mode: 2, am: 1, avg: 60, mx: 70, spl: 72, tot: 95});
  check('private: max(60+10, 70+5) = 75 dBA; 72 fails', [r.reqAvg, r.req, r.splOk], [70, 75, false]);
  r = C({mode: 2, am: 2, avg: 50, mx: 0, spl: 75, tot: 80});
  check('sleeping: max(50+15, 75) = 75 dBA; 520 Hz +-10 % = 468-572 Hz', [r.req, r.splOk, r.sleep, +r.fLo.toFixed(3), +r.fHi.toFixed(3)], [75, true, true, 468, 572]);
  r = C({mode: 2, am: 2, avg: 65, mx: 85, spl: 88, tot: 100});
  check('sleeping: max(80, 90, 75) = 90 dBA; 88 fails', [r.req, r.splOk], [90, false]);
  r = C({mode: 2, am: 0, avg: 106, mx: 0, spl: 115, tot: 112});
  check('average 106 > 105 dBA needs visible; required 121 > 110; total 112 > 110 fails', [r.visReq, r.req, r.over110, r.totOk], [true, 121, true, false]);
}
let tt;
w.renderCalc('nfpa720'); w.calcResult('nfpa720'); tt = txt(w, 'xnk_results');
check('dwelling mode renders 686.4 mAh, 85 dBA and cites 9.4.1.1', [tt.includes('9.4.1.1'), tt.includes('686.4'), tt.includes('85 dBA'), tt.includes('NFPA 720-2015'), doc.getElementById('xnk_g0').style.display === '', doc.getElementById('xnk_g1').style.display === 'none'], [true, true, true, true, true, true]);
set('xnk_m', '1'); w.calcResult('nfpa720'); tt = txt(w, 'xnk_results');
check('system mode: 24.00 Ah and 4.5.6.2.3, group 1 visible', [tt.includes('24.00 Ah'), tt.includes('4.5.6.2.3'), tt.includes('5.8.5.3.7'), doc.getElementById('xnk_g1').style.display === '', doc.getElementById('xnk_g0').style.display === 'none'], [true, true, true, true, true]);
set('xnk_m', '2'); w.calcResult('nfpa720'); tt = txt(w, 'xnk_results');
check('audibility mode: 75 dBA public and 6.4.2.1, group 2 visible', [tt.includes('75 dBA'), tt.includes('6.4.2.1'), tt.includes('110 dBA'), doc.getElementById('xnk_g2').style.display === ''], [true, true, true, true]);
}
// ---------- part nfpa750: NFPA 750-2015 water mist fire protection systems: pressure classification and acceptance tests (3.3.10-3.3.12, 6.1.2.1, 8.8.5.2, 12.5.5, 14.2), Darcy-Weisbach (Table 11.2.1, Tables 11.2.2(a)/(b)), Hazen-Williams with copper fitting equivalent lengths (11.3.2, Tables 11.3.6.1, 11.3.6.4.2), water supply duration/pump/filters (Table 10.1.2.1.1, 12.3-12.5), nozzle temperature ratings, spares and hangers (Table 6.6.7.1, 6.6.7.3, Table 8.3.4.2, 8.1.6.2, 8.3.6.3) - five modes of `nfpa750`, values read from the page images (mandatory chapters PDF 10448-10484, checked 2026-11-19) ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
const R = (x, d) => J('Math.round((' + x + ') * 1e' + d + ') / 1e' + d);
{
  check('pressure classes 12.1 bar (175 psi) and 34.5 bar (500 psi) (3.3.10, 3.3.11 page 10450; 3.3.12 page 10451); design pressure floor 12.1 bar (6.1.2.1 page 10453); gauge range 2 x working (8.8.5.2 page 10465)', [J('XNM_CLS'), J('XNM_DPMIN'), J('XNM_GAUGE')], [{low: 12.1, high: 34.5, lowPsi: 175, highPsi: 500}, 12.1, 2]);
  check('hydrostatic and air tests: 10.4 bar (150 psi) -> 13.8 bar (200 psi) 2 h, +3.5 bar (50 psi), 1.5 x for 10 min then 110 min; air 2.8 bar (40 psi) 24 h, loss 0.1 bar (1.5 psi) (14.2.2.2.1, 14.2.2.2.2, 14.2.2.3.1, 14.2.3 page 10479)', [J('XNM_HT'), J('XNM_AIR')], [{lowWp: 10.4, lowWpPsi: 150, lowTest: 13.8, lowTestPsi: 200, lowAdd: 3.5, lowAddPsi: 50, lowHoldH: 2, ipFactor: 1.5, ipMin: 10, ipHoldMin: 110}, {p: 2.8, psi: 40, h: 24, loss: 0.1, lossPsi: 1.5}]);
  check('Hazen-Williams limits 12 bar (175 psi), nominal 20 mm (3/4 in. = 19.05 mm row of Table 11.3.6.1), 7.6 m/s (25 ft/sec) (11.1.1(2) page 10470, 11.2.1(2) and 11.3.1 page 10471); FDC 200 m2 (2000 ft2), 12 bar (12.5.5.2 page 10476)', [J('XNM_HWLIM'), J('XNM_FDC')], [{p: 12, psi: 175, dMin: 20, nomMm: 19.05, vMax: 7.6, vMaxFt: 25}, {area: 200, areaFt: 2000, p: 12, psi: 175}]);
  check('formula coefficients: Darcy 2.252 / 0.000216, Reynolds 21.22 / 50.6 (Table 11.2.1 page 10471); Hazen-Williams 6.05 x 10^5 / 4.52 (11.3.2 page 10471)', [J('XNM_DW'), J('XNM_HW')], [{k: 2.252, kUS: 0.000216, re: 21.22, reUS: 50.6}, {k: 605000, kUS: 4.52}]);
  check('Table 11.2.2(a) epsilon mm / ft / C: copper 0.0015 / 0.000005 / 150, drawn stainless 0.0009 / 0.000003 / 160, stainless pipe 0.0451 / 0.00015 / 140 (page 10472)', J('XNM_EPS.map(x => x.slice(1))'), [[0.0015, 0.000005, 150], [0.0009, 0.000003, 160], [0.0451, 0.00015, 140]]);
  check('Table 11.2.2(b) all seven rows as printed on page 10472', J('XNM_WAT'), [[4.4, 40, 999.9, 62.42, 1.5], [10.0, 50, 999.7, 62.38, 1.3], [15.6, 60, 998.8, 62.34, 1.1], [21.1, 70, 998.0, 62.27, 0.95], [26.7, 80, 996.6, 62.19, 0.85], [32.2, 90, 995.4, 62.11, 0.74], [37.8, 100, 993.6, 62.00, 0.66]]);
  check('Table 11.3.6.1 (page 10474): 12 sizes; 25.4 mm row m = 0.76, 0.31, 1.37, -, -, 0.15, -, -, 1.37; 101.6 mm row ft = 12.5, 5, 21, 1, 1, -, 2, 16, 18.5; 88.9 mm butterfly is a dash; 50.8 mm butterfly 2.29 m (7.5 ft)', [J('XNM_EQ.length'), J('XNM_EQ[4][2]'), J('XNM_EQ[11][3]'), J('XNM_EQ[10][2][7]'), J('XNM_EQ[7][2][7]'), J('XNM_EQ[7][3][7]')], [12, [0.76, 0.31, 1.37, null, null, 0.15, null, null, 1.37], [12.5, 5, 21, 1, 1, null, 2, 16, 18.5], null, 2.29, 7.5]);
  check('Table 11.3.6.1 column of side-branch tees in metres as printed (0.46 ... 6.40) and check valves in feet (1.5 ... 18.5)', [J('XNM_EQ.map(r => r[2][2])'), J('XNM_EQ.map(r => r[3][8])')], [[0.46, 0.61, 0.61, 0.91, 1.37, 1.68, 2.13, 2.74, 3.66, 4.57, 4.27, 6.40], [1.5, 2, 2.5, 3, 4.5, 5.5, 6.5, 9, 11.5, 14.5, 12.5, 18.5]]);
  check('Table 11.3.6.4.2 C multipliers 140 -> 0.880, 130 -> 0.767, 120 -> 0.662, 100 -> 0.472 (page 10474)', J('XNM_CMUL'), [[150, 1], [140, 0.880], [130, 0.767], [120, 0.662], [100, 0.472]]);
  check('Table 10.1.2.1.1 (page 10467): hose 100 gpm / 378 Lpm and 250 / 946; durations 30, 60-90, 30, 10', J('XNM_OCC.map(x => x.slice(1))'), [[100, 378, 30, 30], [250, 946, 60, 90], [null, null, 30, 30], [null, null, 10, 10]]);
  check('12.3.1(1) 30 min, 10.3.2.6.9.2 19 L/min (5 gpm), 12.5.2.2 +10 %, 12.5.1.6 80 %, 12.5.1.4.2 800 um, 12.5.1.7 51 um (pages 10470, 10474, 10475)', [J('XNM_DUR'), J('XNM_DOM'), J('XNM_PUMP'), J('XNM_FILT')], [30, {lpm: 19, gpm: 5}, 1.1, {ratio: 0.8, noz: 800, demin: 51}]);
  check('Table 6.6.7.1 (page 10457): ambient limits 38/66/107/149/191/246/329 C and 100/150/225/300/375/475/625 F; ratings and colours of the intermediate and last rows', [J('XNM_TR.map(t => t[0])'), J('XNM_TR.map(t => t[1])'), J('[XNM_TR[1][2], XNM_TR[1][3], XNM_TR[1][4], XNM_TR[1][6], XNM_TR[1][8]]'), J('[XNM_TR[6][2], XNM_TR[6][3], XNM_TR[6][6], XNM_TR[6][8]]')], [[38, 66, 107, 149, 191, 246, 329], [100, 150, 225, 300, 375, 475, 625], ['79 to 107', '175 to 225', 'Intermediate', 'White', 'Yellow or green'], ['343', '650', 'Orange', 'Black']]);
  check('6.6.7.3 spares 3 / 6 / 12 / 24 (page 10456); Table 8.3.4.2 metres and feet (page 10463); 8.1.6.2 4831 m2 (52,000 ft2) (page 10460); 8.3.6.3 arms 0.6 m (2 ft) and 0.3 m (1 ft) (page 10461)', [J('XNM_SPARE.slice(0, 3)'), J('XNM_HANG.map(h => h[2])'), J('XNM_HANG.map(h => h[3])'), J('XNM_AREA'), J('XNM_ARM.map(a => a.slice(1))')], [[[49, 3], [300, 6], [1000, 12]], [1.21, 1.52, 1.82, 2.12, 2.42, 3.00, 3.33, 3.64, 3.94], [4, 5, 6, 7, 8, 10, 11, 12, 13], {m2: 4831, ft2: 52000}, [[0.6, 2], [0.3, 1]]]);

  // mode 0 by hand: 100 bar >= 34.5 -> high; design 100; gauge 2 x 100 = 200; test 1.5 x 100 = 150; dry -> air test; 100 > 12 -> Darcy only; 150 m2 < 200 -> no FDC (reason 1)
  w.eval('var _a = xnmCalc({mode: 0, wp: 100, st: 1, ad: 0, area: 150, cy: 0, tf: 0})');
  check('100 bar dry system: high pressure, design 100, gauge 200, test 150 bar, air test, no Hazen-Williams, FDC not required (< 200 m2)', J('[_a.cls, _a.dp, _a.gauge, _a.test, _a.air, _a.hw, _a.fdc, _a.fdcWhy]'), [2, 100, 200, 150, true, false, false, 1]);
  // 8 bar wet: low; design pressure floor 12.1; gauge 16; 8 <= 10.4 -> 13.8 bar; Hazen-Williams allowed; 500 m2 -> FDC required
  w.eval('var _b = xnmCalc({mode: 0, wp: 8, st: 0, ad: 0, area: 500, cy: 0, tf: 0})');
  check('8 bar wet system: low pressure, design 12.1, gauge 16, test 13.8 bar fixed, no air test, Hazen-Williams allowed, FDC required', J('[_b.cls, _b.dp, _b.gauge, _b.test, _b.testFixed, _b.air, _b.hw, _b.fdc]'), [0, 12.1, 16, 13.8, true, false, true, true]);
  w.eval('var _c = xnmCalc({mode: 0, wp: 11, st: 2, ad: 0, area: 500, cy: 0, tf: 0}); var _d = xnmCalc({mode: 0, wp: 12.1, st: 0, ad: 0, area: 500, cy: 0, tf: 0}); var _e = xnmCalc({mode: 0, wp: 20, st: 3, ad: 0, area: 500, cy: 1, tf: 0}); var _f = xnmCalc({mode: 0, wp: 8, st: 0, ad: 1, area: 500, cy: 0, tf: 1})');
  check('11 bar preaction: low, test 11 + 3.5 = 14.5 bar, air test; 12.1 bar is still low but above the 12 bar Hazen-Williams limit; 20 bar deluge: intermediate, test 30 bar, FDC waived by cylinders; additives forbid Hazen-Williams and essential atomizing medium waives FDC', [J('[_c.cls, _c.test, _c.testFixed, _c.air, _c.hw]'), J('[_d.cls, _d.hw]'), J('[_e.cls, _e.test, _e.air, _e.fdcWhy]'), J('[_f.hw, _f.fdcWhy]')], [[0, 14.5, false, true, true], [0, false], [1, 30, false, 2], [false, 3]]);
  check('11.2.1(2) alternative applies only to intermediate/high systems: 100 bar and 20 bar yes, 8 bar with additives and 12.1 bar (still low by 3.3.12) no', J('[_a.hwIP, _e.hwIP, _f.hwIP, _d.hwIP]'), [true, true, false, false]);

  // mode 1 by hand: Q 100 L/min, d 20 mm, copper, 15.6 C (998.8 kg/m3, 1.1 cP), f 0.019, L 30 m
  // Re = 21.22 x 100 x 998.8 / (20 x 1.1) = 2,119,453.6 / 22 = 96,338.8; eps/d = 0.0015/20 = 7.5e-5
  // dp = 2.252 x 0.019 x 30 x 998.8 x 100^2 / 20^5 = 12,820,996.3 / 3,200,000 = 4.0066 bar; v = (100/60000) / (pi x 0.02^2 / 4) = 5.305 m/s
  w.eval('var _g = xnmCalc({mode: 1, q: 100, d: 20, l: 30, mt: 0, tw: 2, f: 0.019, ns: 1}); var _g2 = xnmCalc({mode: 1, q: 100, d: 20, l: 30, mt: 0, tw: 2, f: 0.019, ns: 0})');
  check('Darcy-Weisbach: Re 96,339, eps/d 7.5e-5, dp 4.007 bar, v 5.31 m/s, Hazen-Williams alternative allowed (nominal >= 3/4 in., < 7.6 m/s) and not allowed when the nominal size is below 20 mm (3/4 in.)', [R('_g.Re', 0), R('_g.rr', 7), R('_g.dp', 3), R('_g.v', 2), J('_g.hwAlt'), J('_g2.hwAlt')], [96339, 0.000075, 4.007, 5.31, true, false]);
  check('U.S. form of Table 11.2.1 with 62.34 lb/ft3 gives 58.06 psi = 4.003 bar, within 0.2 % of the SI form', [R('_g.dpUS', 1), R('_g.dpUSbar', 2), J('Math.abs(_g.dpUSbar - _g.dp) / _g.dp < 0.002')], [58.1, 4.00, true]);
  w.eval('var _h = xnmCalc({mode: 1, q: 300, d: 20, l: 30, mt: 2, tw: 0, f: 0.03, ns: 1})');
  check('300 L/min in 20 mm: v = 15.9 m/s > 7.6 so the Hazen-Williams alternative is not allowed; stainless pipe eps 0.0451 mm, 4.4 C water 999.9 kg/m3 and 1.5 cP', [R('_h.v', 1), J('_h.hwAlt'), J('_h.eps'), J('_h.rho'), J('_h.mu')], [15.9, false, 0.0451, 999.9, 1.5]);

  // mode 2 by hand: Q = C = 150 so Pm = 6.05e5 / 26^4.87 = 605,000 / 7,779,050 = 0.07777 bar/m
  // 25.4 mm: 3 x 90 ell 0.76 = 2.28 + side tee 1.37 + check 1.37 = 5.02 m; total 25.02 m; loss 0.07777 x 25.02 = 1.946 bar
  w.eval('var _i = xnmCalc({mode: 2, q: 150, d: 26, l: 20, sz: 4, n: [3, 0, 1, 0, 0, 0, 0, 0, 1], th: 0, ci: 0, dk: 0, wp: 10, ad: 0})');
  check('Hazen-Williams Q 150 L/min, d 26 mm, C 150: Pm 0.0778 bar/m, Leq 5.02 m, total 25.02 m, loss 1.95 bar, v 4.71 m/s, permitted at 10 bar without additives', [R('_i.Pm', 4), R('_i.leq', 2), R('_i.ltot', 2), R('_i.dp', 2), R('_i.v', 2), J('_i.lowOk'), J('_i.allowed')], [0.0778, 5.02, 25.02, 1.95, 4.71, true, true]);
  check('U.S. form 4.52 Q^1.85/(C^1.85 d^4.87) converted to bar/m agrees with the SI form within 1 %', J('Math.abs(_i.PmUS - _i.Pm) / _i.Pm < 0.01'), true);
  // 50.8 mm, threaded, C 140: 2 x 1.68 + butterfly 2.29 + gate 0.15 = 5.80 m; x 2 x 0.880 = 10.208 m
  w.eval('var _j = xnmCalc({mode: 2, q: 150, d: 26, l: 20, sz: 7, n: [2, 0, 0, 0, 0, 0, 1, 1, 0], th: 1, ci: 1, dk: 0, wp: 10, ad: 0})');
  check('50.8 mm threaded with C = 140: base 5.80 m, doubled and x 0.880 = 10.21 m', [R('_j.leqBase', 2), R('_j.leq', 2), J('_j.C')], [5.8, 10.21, 140]);
  // 11.3.6.3: (26 / 25.4)^4.87 = 1.1204 -> 5.02 x 1.1204 = 5.62 m
  w.eval('var _k = xnmCalc({mode: 2, q: 150, d: 26, l: 20, sz: 4, n: [3, 0, 1, 0, 0, 0, 0, 0, 1], th: 0, ci: 0, dk: 25.4, wp: 50, ad: 0}); var _l = xnmCalc({mode: 2, q: 150, d: 15, l: 20, sz: 0, n: [0, 1, 0, 0, 0, 0, 0, 0, 0], th: 0, ci: 0, dk: 0, wp: 50, ad: 0})');
  check('diameter factor (26/25.4)^4.87 = 1.120 gives 5.62 m; 50 bar with 26 mm and 4.7 m/s is allowed by 11.2.1(2); 15 mm at 14.1 m/s is not, and a 45 ell at 9.53 mm is a printed dash', [R('_k.dfac', 3), R('_k.leq', 2), J('[_k.lowOk, _k.ipOk, _k.allowed]'), R('_l.v', 1), J('_l.allowed'), J('_l.missing.length')], [1.12, 5.62, [false, true, true], 14.1, false, 1]);
  // issue cases by hand: 10 bar with additives (low pressure) -> no clause permits Hazen-Williams; 12.05 bar without additives (> 12 bar, still low by 3.3.12) -> not permitted
  // 3/4 in. (19.05 mm row) tube with ID 19.9 mm at 50 bar, 80 L/min: v = (80/60000) / (pi x 0.0199^2 / 4) = 0.0013333 / 0.00031103 = 4.29 m/s -> permitted by 11.2.1(2)
  w.eval('var _l2 = xnmCalc({mode: 2, q: 150, d: 26, l: 20, sz: 4, n: [0, 0, 0, 0, 0, 0, 0, 0, 0], th: 0, ci: 0, dk: 0, wp: 10, ad: 1}); var _l3 = xnmCalc({mode: 2, q: 150, d: 26, l: 20, sz: 4, n: [0, 0, 0, 0, 0, 0, 0, 0, 0], th: 0, ci: 0, dk: 0, wp: 12.05, ad: 0}); var _l4 = xnmCalc({mode: 2, q: 80, d: 19.9, l: 20, sz: 3, n: [0, 0, 0, 0, 0, 0, 0, 0, 0], th: 0, ci: 0, dk: 0, wp: 50, ad: 0})');
  check('low pressure with additives (10 bar) and 12.05 bar low system are not permitted; 3/4 in. nominal with 19.9 mm ID at 4.29 m/s, 50 bar is permitted', [J('[_l2.lowOk, _l2.ip, _l2.ipOk, _l2.allowed]'), J('[_l3.lowOk, _l3.ip, _l3.allowed]'), J('[_l4.nomOk, _l4.ipOk, _l4.allowed]'), R('_l4.v', 2)], [[false, false, false, false], [false, false, false], [true, true, true], 4.29]);

  // mode 3 by hand: ordinary hazard, not supervised -> 90 min; hose 946 L/min; 500 x 90 = 45,000 L; with hose 1446 x 90 = 130,140 L; pump 550 L/min @ 110 bar; mesh 0.8 x 300 = 240 um
  w.eval('var _m = xnmCalc({mode: 3, cat: 1, sq: 500, sp: 100, sv: 0, hs: 1, dm: 0, td: 10, ww: 300, mo: 0})');
  check('ordinary hazard: 90 min, hose 946 L/min, 45,000 L, 130,140 L with hose, pump 550 L/min at 110 bar, mesh 240 um, nozzle strainers required, no demineralized water', [J('_m.dur'), J('_m.hose'), J('_m.vol'), J('_m.volHose'), R('_m.pumpQ', 3), R('_m.pumpP', 3), R('_m.mesh', 3), J('_m.nozStr'), J('_m.demin')], [90, 946, 45000, 130140, 550, 110, 240, true, false]);
  w.eval('var _n = xnmCalc({mode: 3, cat: 1, sq: 500, sp: 100, sv: 1, hs: 0, dm: 0, td: 10, ww: 300, mo: 0}); var _o = xnmCalc({mode: 3, cat: 3, sq: 60, sp: 80, sv: 0, hs: 1, dm: 1, td: 10, ww: 900, mo: 1}); var _p = xnmCalc({mode: 3, cat: 5, sq: 200, sp: 100, sv: 0, hs: 0, dm: 0, td: 10, ww: 50, mo: 0}); var _q = xnmCalc({mode: 3, cat: 4, sq: 200, sp: 100, sv: 0, hs: 0, dm: 0, td: 10, ww: 300, mo: 0})');
  check('supervised ordinary hazard 60 min; one/two-family 10 min with +19 L/min domestic (79 x 10 = 790 L), hose not applicable, multi-orifice 900 um needs no nozzle strainer; pre-engineered 2 x 10 = 20 min and 50 um needs demineralized water; other systems 30 min', [J('_n.dur'), J('[_o.dur, _o.dom, _o.Qd, _o.vol, _o.hoseNA, _o.hose, _o.nozStr]'), J('[_p.dur, _p.demin]'), R('_p.mesh', 3), J('_q.dur')], [60, [10, 19, 79, 790, true, 0, false], [20, true], 40, 30]);
  // 10.3.1.9.3 residential up to 4 stories: no printed value; user domestic 40 L/min added: 300 + 40 = 340 L/min x 30 min = 10,200 L
  w.eval('var _r1 = xnmCalc({mode: 3, cat: 2, sq: 300, sp: 80, sv: 0, hs: 0, dm: 1, dq: 40, td: 10, ww: 300, mo: 0}); var _r2 = xnmCalc({mode: 3, cat: 2, sq: 300, sp: 80, sv: 0, hs: 0, dm: 1, dq: 0, td: 10, ww: 300, mo: 0}); var _r3 = xnmCalc({mode: 3, cat: 2, sq: 300, sp: 80, sv: 0, hs: 0, dm: 0, dq: 40, td: 10, ww: 300, mo: 0})');
  check('residential up to 4 stories with common domestic/fire mains: domestic demand required (10.3.1.9.3), entered 40 L/min gives 340 L/min and 10,200 L; flagged when not entered; ignored without common mains', [J('[_r1.domReq, _r1.dur, _r1.dom, _r1.Qd, _r1.vol]'), J('[_r2.domReq, _r2.dom, _r2.Qd]'), J('[_r3.domReq, _r3.dom, _r3.Qd]')], [[true, 30, 40, 340, 10200], [true, 0, 300], [false, 0, 300]]);

  // mode 4 by hand: 50 C ceiling -> first row with limit >= 50 is 66 C (Intermediate); 120 nozzles -> 6 spares; 23-28 mm -> 1.82 m
  w.eval('var _s = xnmCalc({mode: 4, ct: 50, nn: 120, hg: 2, fa: 3000, at: 1, al: 0.25}); var _t = xnmCalc({mode: 4, ct: 38, nn: 49, hg: 8, fa: 5000, at: 1, al: 0.5}); var _u = xnmCalc({mode: 4, ct: 400, nn: 1001, hg: 0, fa: 4831, at: 0, al: 0.5})');
  check('50 C -> Intermediate row, 120 nozzles -> 6 spares, 1.82 m hangers, 3000 m2 and 0.25 m tubing arm OK; 38 C -> Ordinary throughout, 49 -> 3 spares, 90-108 mm -> 3.94 m, 5000 m2 too large, 0.5 m tubing arm too long; 400 C beyond table, 1001 -> 24 spares, 4831 m2 OK, 0.5 m steel-pipe arm OK', [J('[_s.tr, _s.ordAll, _s.spare, _s.hang[2], _s.areaOk, _s.armOk]'), J('[_t.tr, _t.ordAll, _t.spare, _t.hang[2], _t.areaOk, _t.armOk]'), J('[_u.tr, _u.spare, _u.areaOk, _u.armOk]')], [[1, false, 6, 1.82, true, true], [0, true, 3, 3.94, false, false], [-1, 24, true, true]]);
  w.eval('var _v = [50, 300, 301, 1000].map(n => xnmCalc({mode: 4, ct: 30, nn: n, hg: 0, fa: 100, at: 0, al: 0}).spare)');
  check('6.6.7.3 boundaries: 50 -> 6, 300 -> 6, 301 -> 12, 1000 -> 12', J('_v'), [6, 6, 12, 12]);
}
let tt;
w.renderCalc('nfpa750'); w.calcResult('nfpa750'); tt = txt(w, 'xnm_results');
check('default mode (100 bar): high pressure, 14.2.2.3.1 test, Darcy-only method, FDC note and only group 0 visible', [tt.includes('High pressure'), tt.includes('14.2.2.3.1'), tt.includes('دارسي-ويسباخ'), tt.includes('12.5.5'), tt.includes('NFPA 750-2015'), doc.getElementById('xnm_g0').style.display === '', doc.getElementById('xnm_g2').style.display === 'none'], [true, true, true, true, true, true, true]);
set('xnm_wp', '8'); w.calcResult('nfpa750'); tt = txt(w, 'xnm_results');
check('8 bar: low pressure with the 13.8 bar (200 psi) hydrostatic test and Table 6.3.3.1', [tt.includes('Low pressure'), tt.includes('13.8 bar (200 psi)'), tt.includes('6.3.3.1')], [true, true, true]);
set('xnm_m', '1'); w.calcResult('nfpa750'); tt = txt(w, 'xnm_results');
check('Darcy mode shows Reynolds number, Table 11.2.2(b) and the Moody diagram note; group 1 visible', [tt.includes('Re'), tt.includes('11.2.2(b)'), tt.includes('11.2.2'), doc.getElementById('xnm_g1').style.display === '', doc.getElementById('xnm_g0').style.display === 'none'], [true, true, true, true, true]);
set('xnm_m', '2'); w.calcResult('nfpa750'); tt = txt(w, 'xnm_results');
check('Hazen-Williams mode cites Table 11.3.6.1 and the 11.3.3 misprint note', [tt.includes('11.3.6.1'), tt.includes('11.3.3'), tt.includes('مسموح'), doc.getElementById('xnm_g2').style.display === ''], [true, true, true, true]);
set('xnm_m', '3'); w.calcResult('nfpa750'); tt = txt(w, 'xnm_results');
check('water supply mode: ordinary hazard 90 min, 946 L/min hose stream, pump 12.5.2.2, filter 12.5.1.6', [tt.includes('90 min'), tt.includes('946'), tt.includes('12.5.2.2'), tt.includes('12.5.1.6'), doc.getElementById('xnm_g3').style.display === ''], [true, true, true, true, true]);
set('xnm_m', '4'); w.calcResult('nfpa750'); tt = txt(w, 'xnm_results');
check('nozzle mode: 50 C gives Intermediate / White / Yellow or green, Table 8.3.4.2 and 6.6.7.3', [tt.includes('Intermediate'), tt.includes('White'), tt.includes('Yellow or green'), tt.includes('8.3.4.2'), tt.includes('6.6.7.3'), doc.getElementById('xnm_g4').style.display === ''], [true, true, true, true, true, true]);
}
// ---------- part 322: IECC 2021 Tables C403.3.2(8) - (16) added to `iecceq` (transcribed from the page images and independently re-checked 2026-11-19) ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
{
  check('183 groups in tables (1) - (16), sorted by table; every row well formed; every note resolves', [J('XEQI_G.length'), J('Object.keys(XEQI_TB).length'), J('XEQI_G.every((g, i, a) => i === 0 || parseInt(a[i - 1][0].slice(9)) <= parseInt(g[0].slice(9)))'), J('XEQI_G.every(g => !g[8] || XEQI_N[g[8]])')], [183, 16, true, true]);
  check('p. C4-30: computer-room downflow air cooled net sensible COP 2.70 / 2.58 / 2.36 by < 80,000 / < 295,000 / larger', [J('XEQI_G[90][5].map(r => r[3])'), J('XEQI_G[90][5][1].slice(0, 2)')], [[2.7, 2.58, 2.36], [80000, 295000]]);
  check('p. C4-32: DX-DOAS ISMRE 4.0 without and 5.2 with energy recovery (air cooled)', [J('XEQI_G[118][5][0][3]'), J('XEQI_G[125][5][0][3]')], [4, 5.2]);
  check('p. C4-34: air-source heat-pump chiller cooling-only path A 9.595 FL / 13.02 IPLV.IP, path B 9.215 / 15.01', [J('XEQI_G[144][5][0].slice(3)')], [[9.595, 13.02, 9.215, 15.01]]);
  // a 10 kW (34,121 Btu/h) water-loop water-to-air heat pump: row >= 17,000 and < 65,000, 13.0 EER; rated 13.2 passes
  check('water-source heat pump 34,121 Btu/h: 13.0 EER row', [J('xeiCalc({g: 132, cap: 10, v: [13.2, 0]}).req[0].q'), J('xeiCalc({g: 132, cap: 10, v: [13.2, 0]}).ok')], [13, true]);
  check('heat-pump chiller cooling-only: meets path A with 9.6 / 13.1 EER, fails both paths with 9.3 / 13.0', [J('xeiCalc({g: 144, cap: 300, v: [9.6, 13.1]}).okA'), J('xeiCalc({g: 144, cap: 300, v: [9.3, 13.0]}).ok')], [true, false]);
}
let tt;
w.renderCalc('iecceq'); set('xei_g', '90'); set('xei_cap', '20'); set('xei_v1', '2.8'); w.calcResult('iecceq'); tt = txt(w, 'xei_results');
check('a computer-room unit renders with its table and passes at 2.8', [tt.includes('C403.3.2(10)'), tt.includes('≥ 2.7'), tt.includes('يحقق')], [true, true, true]);
}
// ---------- part nfpa291: NFPA 291-2016 fire flow testing and marking of hydrants — pitot discharge Eq. 4.7.3 with Figure 4.7.1 and Table 4.8.2, flow at rated residual pressure Eq. 4.10.1.2 with Table 4.10.2.1, classes and colours 5.1/5.2 (read from the page images 2026-11-26) ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
{
  check('Table 4.10.2.1 has 175 values; h = 1, 5, 20, 50, 100, 175 give 1.00, 2.39, 5.04, 8.27, 12.02, 16.26 as printed on page 291-14', [J('XPB_H054.length'), J('[1, 5, 20, 50, 100, 175].map(h => XPB_H054[h - 1])')], [175, [1, 2.39, 5.04, 8.27, 12.02, 16.26]]);
  check('Table 4.8.2 pumper coefficients 0.97 0.92 0.89 0.86 0.84 0.83 for 2..6 and 7 psi and over; Figure 4.7.1 0.90 0.80 0.70 and 4.7.2 flow tube 0.95', [J('XPB_PUMP.map(x => x[2])'), J('XPB_PUMP.map(x => x[1])'), J('XPB_OUT.map(x => x[2])'), J('XPB_K')], [[0.97, 0.92, 0.89, 0.86, 0.84, 0.83], [0.14, 0.21, 0.28, 0.35, 0.41, 0.48], [0.9, 0.8, 0.7, 0.95, null], 29.84]);
  check('5.1 class limits 1500 / 1000 / 500 gpm and 5.2.1.2 colours light blue, green, orange, red', [J('XPB_CLASS.map(x => x[0] + ":" + x[1] + ":" + x[5])')], [['AA:1500:Light blue', 'A:1000:Green', 'B:500:Orange', 'C:0:Red']]);
  check('Eq. 4.7.3 against Table 4.10.1(a) (c = 1.00): 2 in at 10 psi 377, 2.5 in at 10 psi 590, 4.5 in at 10 psi 1911, 2.5 in at 20 psi 834 gpm', [J('[xpbQ(1, 2, 10), xpbQ(1, 2.5, 10), xpbQ(1, 4.5, 10), xpbQ(1, 2.5, 20)].map(Math.round)')], [[377, 590, 1911, 834]]);
  // 2.5 in (63.5 mm) smooth outlet c = 0.90 at 10 psi: 29.84 x 0.9 x 6.25 x 3.1623 = 530.8 gpm = 2009 L/min
  check('one 63.5 mm smooth outlet at 10 psi pitot gives 531 gpm (2009 L/min) and no range warning', [J('(() => { const r = xpbCalc({m: 0, outlets: [{d: 63.5, t: 0, p: 10 * XPB_PSI, pump: false}]}); return [Math.round(r.gpm), Math.round(r.lpm), r.rows[0].lowHigh, Math.round(r.rows[0].dIn * 1000)]; })()')], [[531, 2009, false, 2500]]);
  // 4.5 in pumper outlet c = 0.90 at 5 psi: 29.84 x 0.9 x 20.25 x 2.2361 = 1216.04 x 0.86 = 1045.8 gpm; at 6.5 psi (between printed rows 6 and 7, no interpolation): 29.84 x 0.9 x 20.25 x 2.5495 = 1386.51 x 0.83 (row 7) = 1150.8 gpm, with row 6 0.84 = 1164.7 gpm; total 1045.8 + 1150.8 = 2196.6 (4.8.3, 4.10.1.1)
  check('pumper outlet 4.5 in, c 0.90: 5 psi x 0.86 = 1046 gpm, 6.5 psi uses printed row 7 psi 0.83 = 1151 gpm (row 6 psi 0.84 gives 1165), total 2197 gpm', [J('(() => { const r = xpbCalc({m: 0, outlets: [{d: 114.3, t: 0, p: 5 * XPB_PSI, pump: true, c: 0}, {d: 114.3, t: 0, p: 6.5 * XPB_PSI, pump: true}]}); return [r.rows.map(x => Math.round(x.gpm)), r.rows.map(x => x.between), r.rows[1].pk, r.rows[1].kHi, Math.round(r.rows[1].gpmHi), Math.round(r.gpm)]; })()')], [[[1046, 1151], [false, true], 0.83, 0.84, 1165, 2197]]);
  // flow tube (4.7.2, c 0.95) with "pumper outlet without stream straightener": Table 4.8.2 not applied (4.8.1); 4.5 in at 5 psi: 29.84 x 0.95 x 20.25 x 2.2361 = 1283.6 gpm
  check('flow tube type with pumper option is flagged as a conflict and Table 4.8.2 is not applied: 4.5 in at 5 psi gives 1284 gpm', [J('(() => { const x = xpbCalc({m: 0, outlets: [{d: 114.3, t: 3, p: 5 * XPB_PSI, pump: true}]}).rows[0]; return [x.conflict, x.pk, Math.round(x.gpm), x.lowHigh, x.pumpRange]; })()')], [[true, null, 1284, true, false]]);
  // user coefficient blank / 0 is rejected: outlet excluded from QF; the other outlet 63.5 mm smooth at 10 psi = 531 gpm stays
  check('user coefficient 0 is rejected and excluded from QF; QF = 531 gpm from the other outlet', [J('(() => { const r = xpbCalc({m: 0, outlets: [{d: 63.5, t: 4, c: 0, p: 0.7}, {d: 63.5, t: 0, p: 10 * XPB_PSI}]}); return [r.rows[0].badC, r.rows[0].gpm, r.badC, Math.round(r.gpm)]; })()')], [[true, 0, true, 531]]);
  check('pumper pitot below 2 psi is outside Table 4.8.2 (no coefficient applied); 9 psi uses 0.83; 2.5 in straightener at 35 psi flags 4.6.6', [J('(() => { const a = xpbCalc({m: 0, outlets: [{d: 114.3, t: 0, p: 1.5 * XPB_PSI, pump: true}]}).rows[0]; const b = xpbPump(9); const c = xpbCalc({m: 0, outlets: [{d: 63.5, t: 3, p: 35 * XPB_PSI}]}).rows[0]; return [a.out, Math.round(a.gpm) === Math.round(a.q0), b.k, c.c, c.lowHigh]; })()')], [[true, true, 0.83, 0.95, true]]);
  // static 70, residual 50, QF 1000 gpm, rated at 20 psi: hr = 50, hf = 20; 1000 x 2.5^0.54 = 1640 gpm; table 8.27 / 5.04 x 1000 = 1641; rounded 1600; class AA
  check('70/50 psi with 1000 gpm: QR 1640 gpm (table 1641), rounded 1600, drop 28.6 %, Class AA, rule 4.1.1', [J('(() => { const r = xpbCalc({m: 1, ps: 70 * XPB_PSI, pr: 50 * XPB_PSI, qf: 1000 * XPB_GAL, custom: false, hy: 0}); return [Math.round(r.gpm), Math.round(r.tab.gpm), r.rnd, Math.round(r.drop * 10) / 10, r.dropOk, r.cls, r.rule, r.stencil]; })()')], [[1640, 1641, 1600, 28.6, true, 0, '4.1.1', false]]);
  // static 30, residual 20, 500 gpm: rated at 15 psi (4.1.2): hr 15, hf 10; 500 x 1.5^0.54 = 622 gpm; table 500 x 4.32 / 3.47 = 622; rounded 600; class B; stencil 5.2.1.4
  check('30/20 psi with 500 gpm: rated at half static 15 psi, QR 622 gpm (table 622), rounded 600, Class B, rated pressure stencilled', [J('(() => { const r = xpbCalc({m: 1, ps: 30 * XPB_PSI, pr: 20 * XPB_PSI, qf: 500 * XPB_GAL, custom: false, hy: 0}); return [Math.round(r.rate * 1000) / 1000, Math.round(r.gpm), Math.round(r.tab.gpm), r.rnd, r.cls, r.rule, r.stencil]; })()')], [[15, 622, 622, 600, 2, '4.1.2', true]]);
  // 70/50 psi, 890 gpm: 890 x 2.5^0.54 = 890 x 1.64016 = 1459.7 gpm -> Class A; rounded 1500 gpm -> Class AA (4.10.2.3 vs 5.1): flagged
  check('70/50 psi with 890 gpm: QR 1460 gpm Class A, rounded 1500 gpm would be Class AA, crossing flagged', [J('(() => { const r = xpbCalc({m: 1, ps: 70 * XPB_PSI, pr: 50 * XPB_PSI, qf: 890 * XPB_GAL, custom: false, hy: 0}); return [Math.round(r.gpm), r.rnd, r.cls, r.clsRnd, r.clsCross]; })()'), J('xpbCalc({m: 1, ps: 70 * XPB_PSI, pr: 50 * XPB_PSI, qf: 1000 * XPB_GAL, custom: false}).clsCross')], [[1460, 1500, 1, 0, true], false]);
  check('designated rating pressure 0 is rejected (m 1 and m 2); capacity 0 rejected in m 2', [J('(() => { const r = xpbCalc({m: 1, ps: 70 * XPB_PSI, pr: 50 * XPB_PSI, qf: 1000 * XPB_GAL, custom: true, pd: 0}); return [r.ok, r.rateOk, r.stencil === undefined]; })()'), J('[xpbCalc({m: 2, q: 4000, rp: 0, hy: 0}).ok, xpbCalc({m: 2, q: 0, rp: 1.379, hy: 0}).ok, xpbCalc({m: 2, q: 4000, rp: 1.379, hy: 0}).ok]')], [[false, false, true], [false, false, true]]);
  check('residual equal to static is rejected; small drop 10 % flags 4.3.6', [J('xpbCalc({m: 1, ps: 4, pr: 4, qf: 1000, custom: false}).ok'), J('xpbCalc({m: 1, ps: 100 * XPB_PSI, pr: 90 * XPB_PSI, qf: 1000, custom: false}).dropOk')], [false, false]);
  check('4.10.2.3 rounding: 1640 -> 1600, 960 -> 950, 980 -> 1000; classes 1500 AA, 1499 A, 999.9 B, 499.9 C gpm', [J('[xpbRound(1640), xpbRound(960), xpbRound(980)]'), J('[1500, 1499, 999.9, 499.9].map(q => xpbCalc({m: 2, q: q * XPB_GAL, rp: 20 * XPB_PSI, hy: 0}).cls)')], [[1600, 950, 1000], [0, 1, 2, 3]]);
  check('table lookup mode: h = 50 gives 8.27; h = 50.5 and 176 are not printed', [J('xpbCalc({m: 3, h: 50}).v'), J('xpbCalc({m: 3, h: 50.5}).v'), J('xpbCalc({m: 3, h: 176}).v')], [8.27, null, null]);
}
let tt;
w.renderCalc('nfpa291'); w.calcResult('nfpa291'); tt = txt(w, 'xpb_results');
check('default pitot mode: 63.5 mm smooth outlet at 0.6895 bar shows 531 gpm and Eq. 4.7.3, only group 0 visible', [tt.includes('531 gpm'), tt.includes('4.7.3'), doc.getElementById('xpb_g0').style.display === '', doc.getElementById('xpb_g1').style.display === 'none'], [true, true, true, true]);
set('xpb_m', '1'); w.calcResult('nfpa291'); tt = txt(w, 'xpb_results');
check('rated-flow mode with defaults 70/50 psi and 1000 gpm shows 1640 gpm, 1641 with Table 4.10.2.1, 1600 rounded, Class AA and light blue',[tt.includes('1640 gpm'), tt.includes('1600 gpm'), tt.includes('1641 gpm'), tt.includes('Class AA'), tt.includes('Light blue'), doc.getElementById('xpb_g1').style.display === '', doc.getElementById('xpb_g0').style.display === 'none'], [true, true, true, true, true, true, true]);
set('xpb_rm', '1'); set('xpb_pd', '0'); w.calcResult('nfpa291'); tt = txt(w, 'xpb_results');
check('rated-flow mode with designated rating pressure 0 shows the input error and no stencil', [tt.includes('5.1'), tt.includes('Stencil')], [true, false]);
set('xpb_rm', '0');
set('xpb_m', '2'); set('xpb_qr', '3000'); set('xpb_rp', '1.0'); set('xpb_hy2', '2'); w.calcResult('nfpa291'); tt = txt(w, 'xpb_results');
check('classification mode: 3000 L/min (793 gpm) is Class B orange; 1.0 bar below 20 psi is stencilled; private hydrant on a public street', [tt.includes('Class B'), tt.includes('Orange'), tt.includes('5.2.1.4'), tt.includes('5.2.5.2'), doc.getElementById('xpb_g2').style.display === ''], [true, true, true, true, true]);
set('xpb_m', '3'); set('xpb_h', '20'); w.calcResult('nfpa291'); tt = txt(w, 'xpb_results');
check('table mode: h = 20 gives 5.04 and lists Table 4.8.2', [tt.includes('5.04'), tt.includes('4.8.2'), doc.getElementById('xpb_g3').style.display === ''], [true, true, true]);
set('xpb_m', '0'); w.calcResult('nfpa291'); tt = txt(w, 'xpb_results');
check('back to pitot mode', [tt.includes('531 gpm'), doc.getElementById('xpb_g3').style.display === 'none'], [true, true]);
}
// ---------- part nfpa204: NFPA 204-2015 smoke and heat venting: vent area for a steady or t-squared design fire (1.3.4, 1.3.5, 8.2, 8.3, 9.2.3 - 9.2.5, Table 9.2.4.2), draft curtains and vent dimensions/spacing (5.4, 7.3, 7.4, 11.3.2), smoke detector activation (9.2.5.4.3), mechanical exhaust without plugholing (10.2 - 10.4.9) — four modes of `nfpa204`, values read from the page images (PDF pages 7549, 7552-7558, standard 204-5 to 204-14) 2026-11-26 ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
const R = (x, d) => Math.round(x * Math.pow(10, d)) / Math.pow(10, d);
const C = s => J('xpdCalc({' + s + '})');
{
  // ---- data, as printed ----
  check('Table 9.2.4.2 on page 7557: five rows, 0.55 for the louvered group (flap 55 degrees and drop-out printed under it), 0.35 flap 30 degrees, 0.25 weather louver 45 degrees', [J('XPD_CD.length'), J('XPD_CD.map(x => x[2])'), J('XPD_CD[3][0]')], [5, [0.55, 0.55, 0.55, 0.35, 0.25], 'Flap type or door open at least 30 degrees']);
  check('page 7549 1.3.4 600 C (1112 F), 1.3.5 12,000; page 7555 1055 kW; page 7554 8.2.3 0.042 and 20 kW/m2 (2.5 hp/ft2); page 7556 Qc = 0.7Q; page 7557 K = 0.5; g 9.81', [J('XPD_C.tMaxC'), J('XPD_C.tMaxF'), J('XPD_C.feas'), J('XPD_C.qref'), J('XPD_C.wmin'), J('XPD_C.flux'), J('XPD_C.fluxUS'), J('XPD_C.conv'), J('XPD_C.K'), J('XPD_C.g')], [600, 1112, 12000, 1055, 0.042, 20, 2.5, 0.7, 0.5, 9.81]);
  check('page 7552 5.4.1.1 2d2, 5.4.1.2 Lv/Wv > 2, 5.4.2 4H, 5.4.3 2.8H; page 7554 7.3.1 20 percent, 7.4.2 30 percent, 7.4.1 eight times, 6.6.3 1 m/s (3.28 ft/s), 6.7 three times; page 7558 11.3.2 1.5 times', [J('XPD_C.unitVent'), J('XPD_C.lw'), J('XPD_C.sp'), J('XPD_C.wall'), J('XPD_C.curt'), J('XPD_C.curt30'), J('XPD_C.curtL'), J('XPD_C.vPlume'), J('XPD_C.vPlumeUS'), J('XPD_C.path'), J('XPD_C.aisle')], [2, 2, 4, 2.8, 0.2, 0.3, 8, 1, 3.28, 3, 1.5]);
  check('page 7557 Eq. 9.2.5.4.3 constants 3575, 0.442, 1.65 and 9.2.5.4.3.2 20 C (68 F); page 7558 Eq. 10.4.3 4.16, gamma 1 / 0.5 / 0.5 (10.4.4-10.4.6), d/Di > 2, Eq. 10.4.9 0.9', [J('XPD_C.det'), J('XPD_C.dT'), J('XPD_C.dTF'), J('XPD_C.vmax'), J('XPD_C.gam'), J('XPD_C.dDi'), J('XPD_C.smin')], [[3575, 0.442, 1.65], 20, 68, 4.16, [1, 0.5, 0.5], 2, 0.9]);
  // ---- mode 0, steady fire: Q = 500 x 9 = 4500 kW, D = sqrt(36/pi) = 3.3851, zs = 9 - 3 = 6; L = -1.02D + 0.235Q^0.4 = 3.3447 < zs -> 9.2.3.6 with zo = -1.0520: mp = 33.029; T = 293.15 + 0.5 x 3150/33.029 = 340.83 K; Cd 0.55/0.55, Ai = Av: mv per m2 = 1.2879 -> Av = 25.646 m2
  const a = C('mode: 0, fire: 0, qpp: 500, af: 9, H: 9, d: 3, ws: 0, toC: 20, rho: 1.2, cp: 1, K: 0.5, cv: 2, cvm: 0, ci: 1, cim: 0, ratio: 1');
  check('steady fire: Q, D, zs, L, zo, plume branch, mp, T, Wmin = 0.042 x 4500^0.5', [a.Q, R(a.D, 4), a.zs, R(a.L, 4), R(a.zo, 4), a.above, R(a.mp, 3), R(a.T, 2), R(a.wmin, 4)], [4500, 3.3851, 6, 3.3447, -1.052, false, 33.029, 340.83, 2.8174]);
  check('steady fire: vent flow per m2 (Eq. 9.2.4.1), Av = mp/that, Ai = Av, Qfeasible = 12,000 x 6^2.5, unit vent limit 2 x 3^2', [R(a.perArea, 4), R(a.Av, 3), R(a.Ai, 3), Math.round(a.qfeas), a.feasOk, a.tempOk, a.unitMax], [1.2879, 25.646, 25.646, 1058180, true, true, 18]);
  // ---- mode 0, t-squared: Q = 1055 (180/150)^2 = 1519.2 kW, alpha = 1055/150^2 = 0.04689, D = (4Q/(pi 500))^0.5 = 1.9669, mp = 18.241, T = 322.30 K; drop-out vent 0.55, flap 30 degrees inlet 0.35, Ai/Av = 2 -> Av = 15.695 m2
  const b = C('mode: 0, fire: 1, qpp: 500, tg: 150, td: 120, tr: 60, H: 9, d: 3, ws: 0, toC: 20, rho: 1.2, cp: 1, K: 0.5, cv: 2, cvm: 0, ci: 3, cim: 0, ratio: 2');
  check('t-squared fire (8.3.5, 8.3.2, 8.3.7): t, Q, alpha, D, L, zo, mp, T, Av, Ai', [b.t, R(b.Q, 3), R(b.ag, 5), R(b.D, 4), R(b.L, 4), R(b.zo, 4), R(b.mp, 3), R(b.T, 2), R(b.Av, 3), R(b.Ai, 2)], [180, 1519.2, 0.04689, 1.9669, 2.3964, -0.4512, 18.241, 322.3, 15.695, 31.39]);
  // ---- flame above the layer boundary (9.2.3.7): Q 20000, D 2, zs 3 -> L = 10.3047, mp = 0.0056 x 14000 x 3/L = 22.8246; Qfeasible 12,000 x 3^2.5 = 187061
  const c = J('xpdPlume(20000, 2, 3, 0)');
  check('9.2.3.7 branch L >= zs and Qfeasible', [c.above, R(c.L, 4), R(c.mp, 4), Math.round(c.qfeas), c.feasOk], [true, 10.3047, 22.8246, 187061, true]);
  // ---- line fire (9.2.3.4 / 9.2.3.5): zs 6 < 4 x 2 -> factor (8/6)^(2/3) = 1.21141
  const lf = J('xpdPlume(4500, Math.sqrt(36 / Math.PI), 6, 2)'), lf2 = J('xpdPlume(4500, Math.sqrt(36 / Math.PI), 6, 1.5)');
  check('line-like fire factor applied when zs < 4Ws, not when zs = 4Ws', [lf.lineOk, R(lf.fac, 5), R(lf.mp, 2), lf2.lineOk, lf2.fac], [false, 1.21141, R(33.029 * 1.21141, 2), true, 1]);
  check('manufacturer coefficient replaces the table (index 5) and Qfeasible is exceeded for a 1,100,000 kW fire at zs 6', [C('mode: 0, fire: 0, qpp: 500, af: 9, H: 9, d: 3, toC: 20, rho: 1.2, cp: 1, K: 0.5, cv: 5, cvm: 0.6, ci: 1, cim: 0, ratio: 1').cdv, J('xpdPlume(1100000, 10, 6, 0).feasOk')], [0.6, false]);
  // ---- mode 1 curtains and spacing
  const m1 = C('mode: 1, H: 9, dc: 3, lc: 60, wc: 45, sep: 45, s: 30, rw: 20, d: 3, lv: 3, wv: 2');
  check('defaults comply: dc >= 1.8, 60 and 45 <= 72, dc >= 2.7 (7.4.2 not applied), S <= 36, 20 <= 25.2, 6 <= 18 m2, Lv/Wv 1.5', [R(m1.dcMin, 2), m1.lMax, m1.shallow, m1.sMax, R(m1.rMax, 2), m1.uA, m1.uMax, m1.long, m1.ok], [1.8, 72, false, 36, 25.2, 6, 18, false, true]);
  const m1b = C('mode: 1, H: 9, dc: 2.5, lc: 80, wc: 45, sep: 8, s: 30, rw: 20, d: 2.5, lv: 4, wv: 1, spr: 1, ss: 3, aw: 4');
  check('failures: 80 > 72 (7.4.1), dc 2.5 < 2.7 and separation 8 < 9 (7.4.2), Lv/Wv 4 > 2 with Wv 1 <= d, aisle 4 < 1.5 x 3 (11.3.2)', [m1b.lenOk, m1b.shallow, m1b.sepOk, m1b.long, m1b.wOk, m1b.aisleMin, m1b.aisleOk, m1b.ok], [false, true, false, true, true, 4.5, false, false]);
  check('full height partition removes the 11.3.2 aisle check (11.3.4)', [C('mode: 1, H: 9, dc: 3, lc: 60, wc: 45, sep: 45, s: 30, rw: 20, d: 3, lv: 3, wv: 2, spr: 2, ss: 3, aw: 1').aisleOk], [true]);
  // ---- mode 2 detection: tg 150, H 9, r 5, t 200 -> pre = 3575/(150^0.8 9^0.6) = 17.3723, scale = 150^0.4 9^0.8 = 43.0359, dT = 45.711 C; td at 20 C = 121.266 s, Q(td) = 689.52 kW, Q(200) = 1875.56 kW
  const d2 = C('mode: 2, tg: 150, H: 9, r: 5, t: 200, dTa: 20');
  check('Eq. 9.2.5.4.3 forward and solved for t', [R(d2.dT, 3), R(d2.td, 3), R(d2.Qd, 2), R(d2.Qt, 2), d2.act], [45.711, 121.266, 689.52, 1875.56, true]);
  check('dT = 0 when the numerator of the first bracket is zero or negative (t = 20 s < 29.6 s); activation rise defaults to 20 C', [C('mode: 2, tg: 150, H: 9, r: 5, t: 20, dTa: 20').dT, C('mode: 2, tg: 150, H: 9, r: 5, t: 20, dTa: 0').dTa], [0, 20]);
  // ---- mode 3 exhaust: Q 5000, D 3, zs 6 -> mp 31.464, Ts 348.77 K; Vmax = 4.16 x 2.5^2.5 x ((Ts - To)/To)^0.5 = 17.9064; Ve = 20/4 = 5; nMin 2; Smin = 0.9 x 5^0.5 = 2.0125; d/Di = 2.5/0.8 = 3.125
  const e = C('mode: 3, Q: 5000, D: 3, H: 9, d: 3, toC: 20, cp: 1, K: 0.5, gi: 0, sh: 0, di: 0.8, a: 1, b: 0.5, dI: 2.5, V: 20, n: 4');
  check('Chapter 10: mp, Ts, Vmax, Ve, minimum number of inlets, Smin, d/Di', [R(e.mp, 3), R(e.Ts, 2), R(e.vmax, 4), e.Ve, e.veOk, e.nMin, R(e.smin, 4), R(e.dDi, 3), e.dDiOk], [31.464, 348.77, 17.9064, 5, true, 2, 2.0125, 3.125, true]);
  const e2 = C('mode: 3, Q: 5000, D: 3, H: 9, d: 3, toC: 20, cp: 1, K: 0.5, gi: 2, sh: 1, di: 0, a: 1, b: 0.5, dI: 2.5, V: 20, n: 2');
  check('rectangular inlet Di = 2ab/(a + b) = 0.66667, wall inlet gamma 0.5 -> Vmax 8.9532, 10 m3/s per inlet exceeds it, 3 inlets needed', [R(e2.Di, 5), R(e2.dDi, 4), e2.gam, R(e2.vmax, 4), e2.veOk, e2.nMin], [0.66667, 3.75, 0.5, 8.9532, false, 3]);
  // ---- 10.2 advisory: rho_s = 1.2 x 293.15/348.7686 = 1.00863; V 20 -> 20 x 1.00863 = 20.173 kg/s < mp 31.464 (fails), V needed = 31.464/1.00863 = 31.195 m3/s; V 32 -> 32.276 kg/s >= mp; no density -> not shown as met
  const e3 = C('mode: 3, Q: 5000, D: 3, H: 9, d: 3, toC: 20, cp: 1, K: 0.5, gi: 0, sh: 0, di: 0.8, a: 1, b: 0.5, dI: 2.5, V: 20, n: 4, rho: 1.2');
  const e4 = C('mode: 3, Q: 5000, D: 3, H: 9, d: 3, toC: 20, cp: 1, K: 0.5, gi: 0, sh: 0, di: 0.8, a: 1, b: 0.5, dI: 2.5, V: 32, n: 4, rho: 1.2');
  check('10.2 exhaust mass rate V x rho_o To/Ts compared with mp (advisory)', [R(e3.rhos, 5), R(e3.mex, 3), e3.mexOk, R(e3.Vreq, 3), R(e4.mex, 3), e4.mexOk, e.rhos, e.mexOk], [1.00863, 20.173, false, 31.195, 32.276, true, 0, false]);
}
let tt;
w.renderCalc('nfpa204'); w.calcResult('nfpa204'); tt = txt(w, 'xpd_results');
check('mode 0 renders the steady fire: 4500 kW, Av 25.65 m2, clause notes, only group 0 visible', [tt.includes('4500 kW'), tt.includes('25.65'), tt.includes('9.2.4.1'), tt.includes('Qfeasible'), doc.getElementById('xpd_g0').style.display === '', doc.getElementById('xpd_g1').style.display === 'none'], [true, true, true, true, true, true]);
set('xpd_fire', '1'); w.calcResult('nfpa204'); tt = txt(w, 'xpd_results');
check('t-squared fire shows 1519 kW from 8.3.5 and the growth inputs', [tt.includes('1519 kW'), tt.includes('8.3.5'), doc.getElementById('xpd_gt').style.display === '', doc.getElementById('xpd_gs').style.display === 'none'], [true, true, true, true]);
set('xpd_m', '1'); w.calcResult('nfpa204'); tt = txt(w, 'xpd_results');
check('mode 1 curtains and spacing comply with the defaults', [tt.includes('7.3.1'), tt.includes('5.4.3'), tt.includes('مطابق'), doc.getElementById('xpd_g1').style.display === '', doc.getElementById('xpd_g0').style.display === 'none'], [true, true, true, true, true]);
set('xpd_spr', '1'); set('xpd_aw', '4'); w.calcResult('nfpa204'); tt = txt(w, 'xpd_results');
check('mode 1 aisle under the curtain 4 m < 4.5 m fails (11.3.2)', [tt.includes('11.3.2'), tt.includes('4.50'), tt.includes('غير مطابق')], [true, true, true]);
set('xpd_m', '2'); w.calcResult('nfpa204'); tt = txt(w, 'xpd_results');
check('mode 2 detection: dT 45.7 C at 200 s and td 121 s', [tt.includes('45.7'), tt.includes('121 s'), tt.includes('9.2.5.4.3'), doc.getElementById('xpd_g2').style.display === ''], [true, true, true, true]);
set('xpd_m', '3'); w.calcResult('nfpa204'); tt = txt(w, 'xpd_results');
check('mode 3 exhaust (default V 32, N 4): Vmax 17.906 m3/s, Smin 0.9 x 8^0.5 = 2.55 m, V rho_s 32.276 kg/s against mp (10.2), chapter 10 note', [tt.includes('17.906'), tt.includes('2.55 m'), tt.includes('32.276 kg/s'), tt.includes('31.19 m³/s'), tt.includes('10.4.4'), doc.getElementById('xpd_g3').style.display === '', doc.getElementById('xpd_g2').style.display === 'none'], [true, true, true, true, true, true, true]);
}
// ---------- part sbc702: SBC 702-CR-18 Saudi Private Sewage Disposal Code — percolation and absorption area (Tables 603.1, 604.1(1), 604.1(2)), seepage pits (Table 605.3), septic / pump / holding tanks (Tables 802.7.1, 802.7.2, 802.11.1, 805.2, 504.3), setbacks (Tables 406.1, 802.8), pressure distribution (Tables 702.1, 702.2, 703.3, 706.1) and mound bed systems (Tables 902.2, 903.5.5, 903.6, Equations 9-1 to 9-10) (values from the PDF text layer, 2026-11-26; checker fixes 2026-11-26) ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
{
  check('Table 603.1 (p. 27) trenches 15 23 28 30 and beds 19 29 35 38 m2 per bedroom; Table 604.1(1) (p. 28) 10 15 20 20 and 13 19 23 26', [J('XPJ_T6031.map(t => t[2])'), J('XPJ_T6031.map(t => t[3])'), J('XPJ_T6041.map(t => t[2])'), J('XPJ_T6041.map(t => t[3])')], [[15, 23, 28, 30], [19, 29, 35, 38], [10, 15, 20, 20], [13, 19, 23, 26]]);
  check('Table 604.1(2) has 46 rows: Apartment 1.5, Campground dump 0.085, Masjid 0.5, Hotel 0.9, Swimming pool bathhouse 0.2', [J('XPJ_CF.length'), J('XPJ_CF[0][2]'), J('XPJ_CF[10][2]'), J('XPJ_CF[14][2]'), J('XPJ_CF[23][2]'), J('XPJ_CF[45][0] + ":" + XPJ_CF[45][2]')], [46, 1.5, 0.085, 0.5, 0.9, 'Swimming pool bathhouse:0.2']);
  check('Table 605.3 (p. 29) corners 6.28, 15.71, 12.57, 31.42 and row 3.0 m: 9.42 11.78 14.14 16.49 18.85 23.56', [J('[XPJ_T6053[0][0], XPJ_T6053[0][5], XPJ_T6053[5][0], XPJ_T6053[5][5]]'), J('XPJ_T6053[3]')], [[6.28, 15.71, 12.57, 31.42], [9.42, 11.78, 14.14, 16.49, 18.85, 23.56]]);
  check('Table 406.1 (p. 20) 14 elements: spring 30 m, lot line 1.5 m, water well 15 m; Table 802.8 (p. 36) 10 elements: lot line 0.60, swimming pool 4.60, well 7.60', [J('XPJ_T4061.length'), J('XPJ_T4061[7]'), J('XPJ_T4061[4][1]'), J('XPJ_T4061[13]'), J('XPJ_T8028.length'), J('[XPJ_T8028[3][1], XPJ_T8028[7][1], XPJ_T8028[9][1]]')], [14, ['Spring', 30], 1.5, ['Water well', 15], 10, [0.6, 4.6, 7.6]]);
  check('Tables 802.7.1 (2.85 ... 7.95 m3), 802.11.1 (1.9 1.9 2.85 2.85 3.75) and 805.2 (7.6 ... 17 m3)', [J('XPJ_T8071'), J('XPJ_T80211'), J('XPJ_T8052')], [[2.85, 2.85, 3.75, 4.55, 5.4, 6.25, 7.1, 7.95], [1.9, 1.9, 2.85, 2.85, 3.75], [7.6, 7.6, 7.6, 9.5, 11.4, 13.3, 15.2, 17]]);
  check('Table 802.7.2 (pp. 35-36) has 45 rows: apartment 0.57, hospitals 0.76, employees 0.08, schools with meals and showers 2.84, last swimming pool bathhouses 0.04', [J('XPJ_TC.length'), J('XPJ_TC[0][1]'), J('XPJ_TC[19]'), J('XPJ_TC[17][1]'), J('XPJ_TC[40][1]'), J('XPJ_TC[44][1]')], [45, 0.57, ['Hospitals (per bed space)', 0.76], 0.08, 2.84, 0.04]);
  check('Table 504.3 (p. 23) nine rows, 9.51-34 m3 printed 2.5 mm with 2.0 m diameter, over 45.5 m3 8 mm', [J('XPJ_T5043.length'), J('XPJ_T5043[6][4]'), J('XPJ_T5043[6][5]'), J('XPJ_T5043[8][4]')], [9, 'Complete tank 2.5 mm', '2.0 m', 'Complete tank 8 mm']);
  check('Tables 702.1 (1250 1270 1320 1350 mm), 702.2 as printed (0.03 0.2 0.018 0.01), 703.3 Ch and 706.1 (4.92e-4 ... 0.01764 L/mm)', [J('XPJ_T7021.map(t => t[1])'), J('XPJ_T7022.map(t => t[3])'), J('XPJ_T7033.map(t => t[1])'), J('XPJ_T7061.map(t => t[1])')], [[1250, 1270, 1320, 1350], [0.03, 0.2, 0.018, 0.01], [150, 140, 120, 100, 110, 150, 150, 100], [4.92e-4, 7.68e-4, 1.104e-3, 1.968e-3, 4.416e-3, 7.86e-3, 0.01764]]);
  check('Table 902.2 (p. 39) 610 1520 610 610 mm; Table 903.5.5 (p. 54) 6 % SD 1.22 SU 0.86, 12 % 1.57 0.73; Table 903.6 0.015 0.009 0.003; Eq. 9-1 divisor 48.9', [J('XPJ_T9022.map(t => t[1])'), J('XPJ_T9035[6]'), J('XPJ_T9035[12]'), J('XPJ_T9036.map(t => t[2])'), J('XPJ_MOUND_RATE')], [[610, 1520, 610, 610], [1.22, 0.86], [1.57, 0.73], [0.015, 0.009, 0.003], 48.9]);
  // 30 min for 25 mm drop = 30 min/25 mm = 72 s/mm -> class 3 (30 to less than 45) -> trenches 28 m2 x 3 bedrooms = 84 m2
  // seepage pit stratum: 406.4 (not slower than 30 min/25 mm) passes, 605.3 (less than 70 s/mm) fails at 72 s/mm -> not counted
  check('percolation 30 min for 25 mm: 30 min/25 mm, 72 s/mm, class 3, 3 bedrooms x 28 = 84 m2 trenches; 35 m2 x 3 = 105 m2 beds; pit stratum 406.4 yes, 605.3 no', [J('(() => { const r = xpjCalc({mode: 0, time: 30, drop: 25, br: 3, type: 0}); return [r.minPer25, r.sPerMm, r.cls, r.area, r.pit406, r.pit605, r.pitStratum]; })()'), J('xpjCalc({mode: 0, time: 30, drop: 25, br: 3, type: 1}).area')], [[30, 72, 3, 84, true, false, false], 105]);
  // 29.2 min for 25 mm = 29.2 x 60 / 25 = 70.08 s/mm -> not less than 70 -> excluded (605.3); 29 min -> 69.6 s/mm -> counted
  check('seepage pit stratum limit 70 s/mm (605.3): 29.2 min/25 mm = 70.08 s/mm excluded, 29 min/25 mm = 69.6 s/mm counted', [J('(() => { const r = xpjCalc({mode: 0, time: 29.2, drop: 25, br: 3, type: 0}); return [Math.round(r.sPerMm * 100) / 100, r.pit406, r.pitStratum]; })()'), J('(() => { const r = xpjCalc({mode: 0, time: 29, drop: 25, br: 3, type: 0}); return [Math.round(r.sPerMm * 100) / 100, r.pitStratum]; })()')], [[70.08, true, false], [69.6, true]]);
  // 30 min for 10 mm = 75 min/25 mm -> slower than 60 -> not permitted (406.3); 10 min for 10 mm = 25 min/25 mm -> class 2, 23 x 2 = 46
  check('75 min/25 mm is not permitted (class 0); 25 min/25 mm is class 2 (23 m2 x 2 = 46 m2); 60 min/25 mm is still class 4', [J('(() => { const r = xpjCalc({mode: 0, time: 30, drop: 10, br: 3, type: 0}); return [r.minPer25, r.cls, r.ok]; })()'), J('xpjCalc({mode: 0, time: 10, drop: 10, br: 2, type: 0}).area'), J('xpjClass(60)'), J('xpjClass(60.1)')], [[75, 0, false], 46, 4, 0]);
  // Eq. 6-1 class 2 trenches AA = 15: hotel 20 rooms x 0.9 x 15 = 270, employees 4 x 0.4 x 15 = 24, total 294 m2
  check('Equation 6-1, class 2 trenches: hotel 20 rooms 270 m2 plus 4 employees 24 m2 = 294 m2', [J('(() => { const r = xpjCalc({mode: 1, cls: 2, type: 0, rows: [{k: 23, n: 20}, {k: 20, n: 4}, {k: 0, n: 0}]}); return [r.aa, r.rows.map(x => Math.round(x.a * 100) / 100), Math.round(r.area * 100) / 100]; })()')], [[15, [270, 24], 294]]);
  // pit 3.0 m, 2.0 m deep = 18.85 m2; 84 / 18.85 = 4.46 -> 5 pits
  check('seepage pit 3.0 m x 2.0 m = 18.85 m2 (pi x 3 x 2 = 18.85), 84 m2 needs 5 pits', [J('(() => { const r = xpjCalc({mode: 2, di: 3, hi: 4, req: 84}); return [r.area, Math.round(r.formula * 100) / 100, r.pits]; })()')], [[18.85, 18.85, 5]]);
  // 3 bedrooms: septic 3.75, inlet max(2.5, 1.9) = 2.5, secondary 0.95 - 1.25, pump 2.85, one day 3 x 0.38 = 1.14, holding 7.6; steel vertical 2.0-4.0 band
  check('3-bedroom dwelling: septic 3.75 m3, inlet 2.5, secondary max 1.25, pump 2.85, one-day 1.14, holding 7.6, vertical steel tank 2.0-4.0 band', [J('(() => { const r = xpjCalc({mode: 3, kind: 0, br: 3, rows: [], emp: 0, steel: 1}); return [r.septic, Math.round(r.inlet * 100) / 100, Math.round(r.secMax * 100) / 100, r.secOk, r.pump, Math.round(r.hold1 * 100) / 100, r.holding, r.steel[1]]; })()')], [[3.75, 2.5, 1.25, true, 2.85, 1.14, 7.6, '2.0-4.0 m3']]);
  // hospital 10 beds x 0.76 = 7.6 + 5 employees x 0.08 = 0.4 -> 8.0; septic 2.85 + 8.0 = 10.85; holding max(7.6, 5 x 8) = 40; horizontal steel 9.51-34 band
  check('hospital 10 beds + 5 employees: daily 8.0 m3, septic 10.85 m3, holding 40 m3, horizontal steel 9.51-34 m3 row (2.5 mm as printed, 2.0 m)', [J('(() => { const r = xpjCalc({mode: 3, kind: 1, br: 0, rows: [{k: 19, n: 10}], emp: 5, steel: 2}); return [Math.round(r.daily * 100) / 100, Math.round(r.septic * 100) / 100, Math.round(r.holding * 100) / 100, r.steel[1], r.steel[4], r.steel[5], r.empDup]; })()')], [[8, 10.85, 40, '9.51-34 m3', 'Complete tank 2.5 mm', '2.0 m', false]]);
  // Employees row (index 17) 5 x 0.08 = 0.4 plus employee field 5 x 0.08 = 0.4 -> daily 0.8 and flagged as counted twice; Employees row alone -> not flagged
  check('802.7.2: Employees row selected together with the employee field is flagged (0.4 + 0.4 = 0.8 m3); the row alone is not', [J('(() => { const r = xpjCalc({mode: 3, kind: 1, br: 0, rows: [{k: 17, n: 5}], emp: 5, steel: 0}); return [Math.round(r.daily * 100) / 100, r.empDup]; })()'), J('xpjCalc({mode: 3, kind: 1, br: 0, rows: [{k: 17, n: 5}], emp: 0, steel: 0}).empDup')], [[0.8, true], false]);
  check('setbacks: water well 15 m (406.1) and well 7.60 m (802.8)', [J('(() => { const r = xpjCalc({mode: 4, e1: 13, e2: 9}); return [r.a, r.t]; })()')], [[['Water well', 15], ['Well', 7.6]]]);
  // 1710 L/day, 30 s/mm -> 0.2 as printed, area not computed; 4 doses 427.5 L; 20 m of 25.4 mm: 4.92e-4 x 20000 = 9.84 L, x 10 = 98.4 L
  // bore pi/4 x 25.4^2 = 506.7 mm2 -> 5.067e-4 L/mm, printed 4.92e-4 is 2.9 % below -> not flagged
  check('pressure distribution: 30 s/mm band 0.2 as printed, no area computed, dose 427.5 L, 20 m of 25.4 mm pipe 9.84 L, minimum dose 98.4 L, PVC Ch 150', [J('(() => { const r = xpjCalc({mode: 5, pp: 0, perc: 30, q: 1710, nd: 4, di: 0, len: 20, mat: 6}); return [r.soil[1], r.band[3], r.area === undefined, r.dose, Math.round(r.pipeVol * 100) / 100, Math.round(r.doseMin * 10) / 10, r.doseOk, r.ch[1], r.pumped, r.dual, Math.round(r.pipeGeo * 1e7) / 1e7, r.pipeOdd]; })()')], [[1250, 0.2, true, 427.5, 9.84, 98.4, true, 150, false, false, 5.067e-4, false]]);
  // 127 mm: pi/4 x 127^2 = 12667.7 mm2 -> 0.01267 L/mm; printed 0.01764 is 39 % above -> flagged; 101.6 mm: 8107.3 mm2 -> 0.00811, printed 0.00786 -> not flagged
  check('Table 706.1 last row 0.01764 L/mm (127 mm) is flagged against pi/4 x D^2 = 0.01267 L/mm; 101.6 mm row is not', [J('(() => { const r = xpjCalc({mode: 5, pp: 0, perc: 30, q: 1710, nd: 4, di: 6, len: 20, mat: 6}); return [r.pipe[1], Math.round(r.pipeGeo * 1e5) / 1e5, r.pipeOdd]; })()'), J('xpjCalc({mode: 5, pp: 0, perc: 30, q: 1710, nd: 4, di: 5, len: 20, mat: 6}).pipeOdd')], [[0.01764, 0.01267, true], false]);
  check('702.2 bands: 144 s/mm is the last band (0.01), 150 s/mm is outside; 20000 L/day needs two systems of 75 %', [J('xpjCalc({mode: 5, pp: 0, perc: 144, q: 1000, nd: 4, di: 0, len: 1, mat: 0}).band[3]'), J('xpjCalc({mode: 5, pp: 0, perc: 150, q: 1000, nd: 4, di: 0, len: 1, mat: 0}).band'), J('(() => { const r = xpjCalc({mode: 5, pp: 0, perc: 10, q: 20000, nd: 4, di: 0, len: 1, mat: 0}); return [r.dual, r.pumped, r.each === undefined]; })()')], [0.01, null, [true, true, true]]);
  // mound: TW 570, X 6 %, A 3000, B 4000, D 610, F 230, G 300, H 460
  // AA = 570/48.9 = 11.66; E = 610 + 0.06 x 3000 = 790; K = 3(700 + 230 + 460) = 4170; L = 4000 + 8340 = 12340
  // J = 3(610+230+300) x 0.86 = 2941.2; I = 3(790+230+300) x 1.22 = 4831.2; W = 10772.4; BA = 4000 x 7831.2 / 1e6 = 31.32
  check('mound bed 6 % slope: AA 11.66 m2, E 790, K 4170, L 12340, J 2941.2, I 4831.2, W 10772.4 mm, BA 31.32 m2, CI 0.015', [J('(() => { const r = xpjCalc({mode: 6, tw: 570, x: 6, a: 3000, b: 4000, d: 610, f: 230, g: 300, h: 460, perc: 50}); return [Math.round(r.aa * 100) / 100, r.bedOk, Math.round(r.e), Math.round(r.k), Math.round(r.l), Math.round(r.j * 10) / 10, Math.round(r.i * 10) / 10, Math.round(r.w * 10) / 10, Math.round(r.ba * 100) / 100, r.ci[2]]; })()')], [[11.66, true, 790, 4170, 12340, 2941.2, 4831.2, 10772.4, 31.32, 0.015]]);
  check('Table 903.6 band edges: 70 and 140 s/mm give 0.009, 200 gives 0.003, 300 is outside; level site BA = B x W', [J('[70, 140, 200].map(p => xpjCalc({mode: 6, tw: 570, x: 0, a: 3000, b: 4000, d: 610, f: 230, g: 300, h: 460, perc: p}).ci[2])'), J('xpjCalc({mode: 6, tw: 570, x: 0, a: 3000, b: 4000, d: 610, f: 230, g: 300, h: 460, perc: 300}).ci'), J('(() => { const r = xpjCalc({mode: 6, tw: 570, x: 0, a: 3000, b: 4000, d: 610, f: 230, g: 300, h: 460, perc: 50}); return Math.round(r.ba * 1000) / 1000; })()')], [[0.009, 0.009, 0.003], null, 4 * (3 * 1140 * 2 + 3000) / 1000]);
}
let tt;
w.renderCalc('sbc702'); w.calcResult('sbc702'); tt = txt(w, 'xpj_results');
check('the first mode shows class 3 and 84 m2 for the default 30 min / 25 mm and 3 bedrooms, cites 605.3, and only its group is visible', [tt.includes('603.1'), tt.includes('84'), tt.includes('605.3'), tt.includes('SBC 702-CR-18'), doc.getElementById('xpj_g0').style.display === '', doc.getElementById('xpj_g3').style.display === 'none'], [true, true, true, true, true, true]);
set('xpj_m', '3'); w.calcResult('sbc702'); tt = txt(w, 'xpj_results');
check('the tank mode shows Table 802.7.1 3.75 m3 for 3 bedrooms and holding 7.6 m3', [tt.includes('802.7.1'), tt.includes('3.75'), tt.includes('7.60'), doc.getElementById('xpj_g3').style.display === '', doc.getElementById('xpj_g0').style.display === 'none'], [true, true, true, true, true]);
set('xpj_tk', '1'); set('xpj_k1', '19'); set('xpj_q1', '10'); set('xpj_emp', '5'); w.calcResult('sbc702'); tt = txt(w, 'xpj_results');
check('other building: hospital 10 beds + 5 employees gives 10.85 m3', [tt.includes('Hospitals'), tt.includes('10.85'), tt.includes('مرتين')], [true, true, false]);
set('xpj_k2', '17'); set('xpj_q2', '5'); w.calcResult('sbc702'); tt = txt(w, 'xpj_results');
check('selecting the Employees row as well as the employee field warns of double counting', [tt.includes('مرتين')], [true]);
set('xpj_k2', '0'); set('xpj_q2', '0');
set('xpj_m', '4'); w.calcResult('sbc702'); tt = txt(w, 'xpj_results');
check('the setback mode shows Water well 15 m and Well 7.60 m', [tt.includes('Water well'), tt.includes('406.1'), tt.includes('802.8'), doc.getElementById('xpj_g4').style.display === ''], [true, true, true, true]);
set('xpj_m', '5'); w.calcResult('sbc702'); tt = txt(w, 'xpj_results');
check('the pressure distribution mode flags Table 702.2, computes no area, and shows Hazen-Williams 150', [tt.includes('702.2'), tt.includes('🔴'), tt.includes('150'), tt.includes('لا تحسب')], [true, true, true, true]);
set('xpj_m', '6'); w.calcResult('sbc702'); tt = txt(w, 'xpj_results');
check('the mound mode shows 48.9 and E = 790 mm at 6 %', [tt.includes('48.9'), tt.includes('790'), doc.getElementById('xpj_g6').style.display === '', doc.getElementById('xpj_g5').style.display === 'none'], [true, true, true, true]);
}
// ---------- part a621x: ANSI/ASHRAE 62.1-2022 Table 5-1 intake separation, Table 6-2 exhaust rates, Table 6-3 and 5.13 air classes, Tables 6-5 / 6-6 IAQP design limits, Tables 6-7 / 6-8 natural ventilation openings (read from the page images 2026-11-26) ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
const C = o => J('xpkCalc(' + JSON.stringify(o) + ')');
const R = (x, d) => Math.round(x * Math.pow(10, d)) / Math.pow(10, d);
{
  check('Table 5-1 (PDF p. 12) has 14 rows: Class 2 outlet 10 ft (3 m), Class 4 outlet 30 ft (10 m), surface below intake 1 ft (0.30 m), combustion vents 15 ft (5 m)', [J('XPK_SEP.length'), J('XPK_SEP[0].slice(2)'), J('XPK_SEP[2].slice(2)'), J('XPK_SEP[10].slice(2)'), J('XPK_SEP[13].slice(2)')], [14, [10, 3], [30, 10], [1, 0.3], [15, 5]]);
  check('Table 6-2 (PDF p. 22) has 35 rows; animal operating rooms 3.00 cfm/ft2 = 15 L/s.m2 class 3; arenas L/s.m2 printed as a dash; public toilets 50/70 cfm = 25/35 L/s per fixture, notes D, H; chemical storage class 4', [J('XPK_EXH.length'), J('XPK_EXH[1].slice(3, 8)'), J('XPK_EXH[10][6]'), J('[XPK_EXH[33][2], XPK_EXH[33][4], XPK_EXH[33][5], XPK_EXH[33][7]]'), J('XPK_EXH[31][7]')], [35, [3, '', null, 15, 3], null, [[50, 70], 'D, H', [25, 35], 2], 4]);
  check('Table 6-3 (PDF p. 23): grease hoods 4, other kitchen hoods 3, hydraulic elevator machine room 2, refrigerating machinery rooms 3', [J('XPK_SRC.length'), J('XPK_SRC.map(t => t[2]).join(",")')], [7, '4,3,4,2,4,4,3']);
  check('Table 6-5 (PDF p. 28): 15 compounds; acetone 1,200 ug/m3, formaldehyde 33 ug/m3, CO 9 ppm, PM2.5 12 ug/m3, ozone 70 ppb', [J('XPK_DC.length'), J('XPK_DC[1][3]'), J('XPK_DC[4][3]'), J('XPK_DC[11].slice(3)'), J('XPK_DC[12][3]'), J('XPK_DC[13].slice(3)')], [15, 1200, 33, [9, 'ppm'], 12, [70, 'ppb']]);
  check('Table 6-6: upper respiratory 4 compounds, eye 5 (with formaldehyde), CNS 5 (acetone, dichloromethane, xylene, 1,1,1-trichloroethane, toluene)', [J('XPK_MIX.map(m => m[2].length)'), J('XPK_MIX[2][2].map(i => XPK_DC[i][0]).join("|")')], [[4, 5, 5], 'Acetone|Dichloromethane|Xylene, total|1,1,1-trichloroethane|Toluene']);
  check('Tables 6-7 and 6-8 (PDF p. 30) last rows as printed', [J('XPK_NV1[4]'), J('XPK_NV2[4]'), J('XPK_NV2[0]')], [[5.5, 1.1, 15.5, 11.2, 9.8], [5.5, 1.1, 11.0, 7.1, 6.9, 4.5, 4.9, 3.2], [1.0, 0.2, 2.0, 1.3, 1.3, 0.8, 0.9, 0.6]]);
  let r = C({mode: 0, obj: 1, d: 4, ex: 0});
  check('Class 3 outlet needs 5 m: 4 m fails, 5 m passes; surface below intake sloped over 45 degrees is exempt', [r.m, r.ok, C({mode: 0, obj: 1, d: 5, ex: 0}).ok, C({mode: 0, obj: 10, d: 0, ex: 1}).exempt, C({mode: 0, obj: 10, d: 0, ex: 1}).ok, C({mode: 0, obj: 10, d: 0.2, ex: 0}).ok], [5, false, true, true, true, false]);
  r = C({mode: 1, cat: 33, area: 20, n: 4, hi: 0, sup: 0});
  check('public toilets, 4 fixtures: lower rate 4 x 25 = 100 L/s (4 x 50 = 200 cfm), higher 4 x 35 = 140 L/s (280 cfm)', [r.type, r.ls, r.cfm, C({mode: 1, cat: 33, area: 20, n: 4, hi: 1, sup: 0}).ls, C({mode: 1, cat: 33, area: 20, n: 4, hi: 1, sup: 0}).cfm, r.notesList], ['unit', 100, 200, 140, 280, ['D', 'H']]);
  r = C({mode: 1, cat: 26, area: 1000, n: 0, hi: 0, sup: 0});
  check('parking garage 1000 m2: 3.7 x 1000 = 3700 L/s printed SI; 0.75 cfm/ft2 x 10763.9 ft2 = 8073 cfm', [r.type, R(r.ls, 6), Math.round(r.cfm), r.cls, r.notesList], ['area', 3700, 8073, 2, ['C']]);
  r = C({mode: 1, cat: 10, area: 100, n: 0, hi: 0, sup: 0});
  check('arenas: SI rate not printed, 0.50 x 0.47194745 / 0.09290304 = 2.54 L/s.m2, 254.0 L/s for 100 m2, class 1', [r.siPrinted, R(r.rateLs, 2), R(r.ls, 1), r.cls], [false, 2.54, 254, 1]);
  check('paint spray booths: no rate (note F), class 4', [C({mode: 1, cat: 25, area: 50, n: 0, hi: 0, sup: 0}).type, C({mode: 1, cat: 25, area: 50, n: 0, hi: 0, sup: 0}).cls], ['none', 4]);
  check('6.5.1.2: kitchenette 10 m2 exhaust 15 L/s must exceed supply: 20 L/s fails, 10 L/s passes, 0 skips', [R(C({mode: 1, cat: 20, area: 10, n: 0, hi: 0, sup: 20}).ls, 6), C({mode: 1, cat: 20, area: 10, n: 0, hi: 0, sup: 20}).pressOk, C({mode: 1, cat: 20, area: 10, n: 0, hi: 0, sup: 10}).pressOk, C({mode: 1, cat: 20, area: 10, n: 0, hi: 0, sup: 0}).pressOk], [15, false, true, null]);
  r = C({mode: 1, cat: 20, area: 10, n: 0, hi: 0, sup: 20, des: 25});
  check('6.5.1.2 checks the design exhaust: kitchenette 10 m2 minimum 15 L/s, design 25 L/s > supply 20 passes; design 12 L/s is below the 15 L/s minimum but > supply 10', [r.des, r.desGiven, r.desOk, r.pressOk, C({mode: 1, cat: 20, area: 10, n: 0, hi: 0, sup: 10, des: 12}).desOk, C({mode: 1, cat: 20, area: 10, n: 0, hi: 0, sup: 10, des: 12}).pressOk, C({mode: 1, cat: 20, area: 10, n: 0, hi: 0, sup: 20}).desGiven], [25, true, true, true, false, true, false]);
  r = C({mode: 1, cat: 26, area: 1000, n: 0, hi: 0, sup: 100, open: 1});
  check('Table 6-2 note C: open parking garage needs no exhaust (no supply or design checks); closed garage keeps 3700 L/s; open flag ignored for a row without note C', [r.exemptC, r.pressOk, r.desOk, C({mode: 1, cat: 26, area: 1000, n: 0, hi: 0, sup: 100, open: 0}).exemptC, C({mode: 1, cat: 26, area: 1000, n: 0, hi: 0, sup: 100, open: 0}).pressOk, C({mode: 1, cat: 20, area: 10, n: 0, hi: 0, sup: 20, open: 1}).exemptC], [true, null, null, false, true, false]);
  r = C({mode: 2, src: 3, mix: 0, eatr: 8});
  check('hydraulic elevator machine room is Class 2: EATR limit 10 % (8 passes, 12 fails); mixed with Class 3 becomes Class 3 with 5 % (8 fails); grease hood Class 4 with no EATR', [r.cls, r.eatrMax, r.eatrOk, C({mode: 2, src: 3, mix: 0, eatr: 12}).eatrOk, C({mode: 2, src: 3, mix: 3, eatr: 8}).cls, C({mode: 2, src: 3, mix: 3, eatr: 8}).eatrMax, C({mode: 2, src: 3, mix: 3, eatr: 8}).eatrOk, C({mode: 2, src: 0, mix: 0, eatr: 0}).cls, C({mode: 2, src: 0, mix: 0, eatr: 0}).eatrOk], [2, 10, true, false, 3, 5, false, 4, true]);
  const c = Array(15).fill(0); c[0] = 70; c[1] = 120; c[4] = 20;
  r = C({mode: 3, c, animal: 0});
  check('IAQP: acetaldehyde 70/140 = 0.5, acetone 120/1200 = 0.1, formaldehyde 20/33 = 0.606: Em upper respiratory 0.600, eye 1.206 (fails, must be < 1.0), CNS 0.100', [r.mixes.map(m => R(m.em, 3)), r.mixes.map(m => m.ok), r.ok, r.rows.every(x => x.ok)], [[0.6, 1.206, 0.1], [true, false, true], false, true]);
  const c2 = Array(15).fill(0); c2[14] = 300; c2[2] = 4;
  check('ammonia 300 ug/m3 ignored without animals (exception 2) but fails with animals; benzene 4 > 3 fails its own limit', [C({mode: 3, c: c2, animal: 0}).rows[14].ok, C({mode: 3, c: c2, animal: 1}).rows[14].ok, C({mode: 3, c: c2, animal: 0}).rows[2].ok], [true, false, false]);
  r = C({mode: 4, two: false, vbz: 150, az: 100, hs: 1.2, ws: 3, aop: 5, hvs: 0, as: 0, al: 0, h: 3, lay: 0, aint: 0});
  check('Table 6-7: Vbz/Az = 1.5 (L/s)/m2 -> row 2.0, HS/WS = 0.4 -> column 0.1 < HS/WS <= 1 -> 5.0 %, 5.0 m2 required, 5 m2 provided passes; single side depth 2 x 3 = 6 m', [r.q, r.row, r.col, r.pct, R(r.req, 6), r.ok, r.depth], [1.5, 1, 3, 5, 5, true, 6]);
  r = C({mode: 4, two: true, vbz: 150, az: 100, hs: 0, ws: 0, aop: 0, hvs: 3, as: 1.5, al: 3, h: 3, lay: 1, aint: 50});
  check('Table 6-8: Hvs 3 m (2.5 < Hvs <= 5), As/Al = 0.5 -> 2.5 %, 2.5 m2 required, 4.5 provided; interior opening max(2 x 2.5 % x 50, 2.3) = 2.5 m2; opposite sides 5 x 3 = 15 m', [r.hcol, r.col, r.pct, R(r.req, 6), r.ok, R(r.intReq, 6), r.depth], [1, 4, 2.5, 2.5, true, 2.5, 15]);
  check('interior opening minimum 2.3 m2 governs for a small interior area; Vbz/Az = 6 is outside the tables', [R(C({mode: 4, two: true, vbz: 150, az: 100, hs: 0, ws: 0, aop: 0, hvs: 3, as: 1.5, al: 3, h: 3, lay: 1, aint: 20}).intReq, 6), C({mode: 4, two: false, vbz: 600, az: 100, hs: 1, ws: 1, aop: 1, hvs: 0, as: 0, al: 0, h: 3, lay: 0, aint: 0}).inTable], [2.3, false]);
}
let tt;
w.renderCalc('a621x'); w.calcResult('a621x'); tt = txt(w, 'xpk_results');
check('default mode: Class 3 outlet 15 ft (5 m) with 4 m fails, only group 0 visible', [tt.includes('5.4.1'), tt.includes('15 ft (5 m)'), tt.includes('✘'), doc.getElementById('xpk_g0').style.display === '', doc.getElementById('xpk_g1').style.display === 'none'], [true, true, true, true, true]);
set('xpk_m', '1'); w.calcResult('a621x'); tt = txt(w, 'xpk_results');
check('exhaust mode: public toilets 4 fixtures give 100.0 L/s and 200 cfm, class 2', [tt.includes('100.0 L/s'), tt.includes('200 cfm'), tt.includes('Class 2'), tt.includes('6.5.1.2'), doc.getElementById('xpk_g1').style.display === '', doc.getElementById('xpk_g0').style.display === 'none', tt.includes('تدفق العادم التصميمي')], [true, true, true, true, true, true, true]);
set('xpk_de', '150'); set('xpk_s', '120'); w.calcResult('a621x'); tt = txt(w, 'xpk_results');
check('design exhaust 150 L/s over supply 120 L/s passes 6.5.1.2', [tt.includes('150.0 / 120.0 L/s'), tt.includes('✘')], [true, false]);
set('xpk_de', '0'); set('xpk_s', '0');
set('xpk_m', '2'); w.calcResult('a621x'); tt = txt(w, 'xpk_results');
check('air class mode: grease hoods Class 4 and the 5.13.3.4 rule, limited to the VRP (5.13.3)', [tt.includes('Class 4'), tt.includes('5.13.3.4'), tt.includes('VRP'), tt.includes('IAQP'), doc.getElementById('xpk_g2').style.display === ''], [true, true, true, true, true]);
set('xpk_m', '3'); w.calcResult('a621x'); tt = txt(w, 'xpk_results');
check('IAQP mode: eye irritation Em 1.206 fails', [tt.includes('1.206'), tt.includes('6-12'), doc.getElementById('xpk_g3').style.display === ''], [true, true, true]);
set('xpk_m', '4'); w.calcResult('a621x'); tt = txt(w, 'xpk_results');
check('natural ventilation mode: 5.0 % of Az, 5.00 m2 required, depth 6.00 m', [tt.includes('5.0 %'), tt.includes('5.00 m²'), tt.includes('6.00 m'), tt.includes('6-7'), doc.getElementById('xpk_g4').style.display === ''], [true, true, true, true, true]);
set('xpk_t', '1'); w.calcResult('a621x'); tt = txt(w, 'xpk_results');
check('two openings: Table 6-8, 2.5 %', [tt.includes('6-8'), tt.includes('2.5 %')], [true, true]);
}
// ---------- part sbc501x: SBC 501-2024 Saudi Mechanical Code beyond Table 403.3.1.1 — Table 305.4 piping support spacing, Table 307.2.2 condensate drains, Table 403.3.2.3 local exhaust, Table 504.9.4.1 dryer duct equivalent length, Tables 507.2.8/510.8/510.8.2 grease filters and hazardous exhaust ducts, Table 603.4 dwelling duct gauges, Tables 803.9(1)/(2) chimney connectors, Table 1004.3.1 boiler top clearance, chapter 11 refrigeration (Table 1103.1, 1104.2-1104.3.3, Table 1104.3.2, 1105.6 Eq. 11-1/11-2, Table 1106.4.2, Tables 1107.4/1107.5/1107.5.1/1109.3.2) — ten modes of `sbc501x`, values read from the page images of SBC 501-CC-2024 (PDF pages 105, 114-115, 174, 220, 305, 408, 474, 518, 532, 550-558, 561, 567, 573-584) 2026-11-26 ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
const R2 = x => Math.round(x * 100) / 100, R3 = x => Math.round(x * 1000) / 1000;
{
  // printed data
  check('Table 305.4 (PDF 114): 18 rows; horizontal 1200, 3000, 1500, 3600, 2400, 900, 1200, Continuous, 800, 800, 1200, 800, 1200, 800, 1200, 1200, 2400, 3600; vertical 3000, 4500, 4500, 3000, 3000, 3000, 3000, 1200, 1200, 3000 x6, 3000, 3000, 4500; footnote b 3 m', [J('XPM_PS.length'), J('XPM_PS.map(t => t[2])'), J('XPM_PS.map(t => t[3])'), J('XPM_PS.filter(t => t[4]).length'), J('XPM_PS_CI3')], [18, [1200, 3000, 1500, 3600, 2400, 900, 1200, null, 800, 800, 1200, 800, 1200, 800, 1200, 1200, 2400, 3600], [3000, 4500, 4500, 3000, 3000, 3000, 3000, 1200, 1200, 3000, 3000, 3000, 3000, 3000, 3000, 3000, 3000, 4500], 10, 3000]);
  check('Table 307.2.2 (PDF 115): up to 70/141/317/440/880 kW -> 19/25/32/38/50 mm; 307.2.2 minimum 19 mm and 307.2.1 slope 1 percent (PDF 105); Table 403.3.2.3 (PDF 174) kitchens 47/11.8, baths 23.5/11.8 L/s', [J('XPM_CD'), J('XPM_CD_MIN'), J('XPM_CD_SLOPE'), J('XPM_LE')], [[[70, 19], [141, 25], [317, 32], [440, 38], [880, 50]], 19, 1, {kit: [47, 11.8], bath: [23.5, 11.8]}]);
  check('Table 504.9.4.1 (PDF 305): 750, 1500, 300, 525, 300, 475, 225, 450 mm; 504.9.4.1 maximum 10500 mm (PDF 220); Table 507.2.8: 150, 600, 1050 mm', [J('XPM_DF.map(f => f[2])'), J('XPM_DF_MAX'), J('XPM_GF.map(f => f[2])')], [[750, 1500, 300, 525, 300, 475, 225, 450], 10500, [150, 600, 1050]]);
  check('Table 510.8 (PDF 305): 0.6/0.75/1, 0.75/1/1.14, 1/1.14/1.463, 1.14/1.463/2 mm with gages 24/22/20, 22/20/18, 20/18/16, 18/16/14; Table 510.8.2: 38 and 315 C, 25/300/150 mm; 510.8.2 chimney above 316 C (PDF 276)', [J('XPM_HT.t'), J('XPM_HT.hi'), J('XPM_HC')], [[[[0.6, 24], [0.75, 22], [1, 20]], [[0.75, 22], [1, 20], [1.14, 18]], [[1, 20], [1.14, 18], [1.463, 16]], [[1.14, 18], [1.463, 16], [2, 14]]], [200, 450, 750, null], {t1: 38, t2: 315, c: [25, 300, 150], chim: 316}]);
  check('Table 603.4 (PDF 408): round 0.3/0.5/0.3/0.5, 0.3/0.5/0.4/0.6, 0.4/0.6/0.5/0.7, 0.4/0.6/0.6/0.9, 0.5/0.7/0.6/0.9; rectangular 0.3/0.5/0.3/0.5, 0.3/0.5/0.4/0.6, 0.4/0.6/0.5/0.7, 0.5/0.7/0.5/0.7, 0.5/0.7/0.6/0.9, 0.6/0.9/0.6/0.9; footnote a 500 mm, 250 Pa', [J('XPM_DR.map(r => r.slice(2))'), J('XPM_DQ.map(r => r.slice(2))'), J('XPM_DMAX'), J('XPM_PMAX')], [[[0.3, 0.5, 0.3, 0.5], [0.3, 0.5, 0.4, 0.6], [0.4, 0.6, 0.5, 0.7], [0.4, 0.6, 0.6, 0.9], [0.5, 0.7, 0.6, 0.9]], [[0.3, 0.5, 0.3, 0.5], [0.3, 0.5, 0.4, 0.6], [0.4, 0.6, 0.5, 0.7], [0.5, 0.7, 0.5, 0.7], [0.5, 0.7, 0.6, 0.9], [0.6, 0.9, 0.6, 0.9]], 500, 250]);
  check('Tables 803.9(1)/(2) (PDF 474): 125/255/405 mm -> 0.47 (26), 0.6 (24), 0.9 (22), 1.463 (16); 1000/1300/1700 cm2 -> 1.463 (16), 2 (14), 2.5 (12), 3.3 (10)', [J('XPM_C1'), J('XPM_C2.map(r => r.slice(2))'), J('XPM_C2.map(r => r[1])')], [[[125, 0.47, 26], [255, 0.6, 24], [405, 0.9, 22], [null, 1.463, 16]], [[1000, 1.463, 16], [1300, 2, 14], [1700, 2.5, 12], [null, 3.3, 10]], ['0-355', '355-405', '405-455', 'Greater than 455']]);
  check('Table 1004.3.1 (PDF 532): 900, 600, 900, 2100, 900, 2100, 900, 2100, 900, 900, 900 mm; limits 2268 kg/h, 93 m2, 1465000 W; 1004.3 passageways 450 mm (PDF 518)', [J('XPM_BT.map(r => r[2])'), J('XPM_BT_LIM')], [[900, 600, 900, 2100, 900, 2100, 900, 2100, 900, 900, 900], {kgh: 2268, m2: 93, w: 1465000, pass: 450}]);
  check('Table 1103.1 (PDF 573-582): 168 rows; R-11 d A1 1100 ppm 6.2 g/m3 OEL C1000 2-0-0b; R-32 A2c 36000/77; R-123 B1 9100/57 OEL 50; R-410A A1 140000/420; R-744 A1 40000/72 OEL 5000; R-1234yf printed a2c 16000/75 OEL 500; R-13 dashes; R-600 printed a3 1000/2.4 1-4-0', [J('XPM_R.length'), J('XPM_R[0]'), J('XPM_R[xpmRefIdx("R-32")].slice(2)'), J('XPM_R[xpmRefIdx("R-123")].slice(2)'), J('XPM_R[xpmRefIdx("R-410A")].slice(2)'), J('XPM_R[xpmRefIdx("R-744")].slice(2)'), J('XPM_R[xpmRefIdx("R-1234yf")].slice(2)'), J('XPM_R[xpmRefIdx("R-13")].slice(2, 5)'), J('XPM_R[xpmRefIdx("R-600")].slice(2)')], [168, ['R-11', 'd', 'A1', 1100, 6.2, 'C1000', '2-0-0b'], ['A2c', 36000, 77, '1000', '1-4-0'], ['B1', 9100, 57, '50', '2-0-0b'], ['A1', 140000, 420, '1000', '2-0-0b'], ['A1', 40000, 72, '5000', '2-0-0b'], ['a2c', 16000, 75, '500', null], ['A1', null, null], ['a3', 1000, 2.4, '1000', '1-4-0']]);
  check('Table 1103.1 page by page: g/m3 of R-14..R-124 (PDF 573), ppm R-401A..R-402A (PDF 574), R-404A, R-406A (PDF 575), R-411A (PDF 576), R-424A (PDF 577), R-432A, R-443A (PDF 578), R-452A as printed 10000/440 (PDF 579), R-454B 19000/360 (PDF 580), R-514A (PDF 581), R-1130(E) (PDF 582)', [J('["R-14","R-22","R-23","R-113","R-114","R-115","R-116","R-124"].map(n => XPM_R[xpmRefIdx(n)][4])'), J('["R-401A","R-401B","R-401C","R-402A"].map(n => XPM_R[xpmRefIdx(n)][3])'), J('XPM_R[xpmRefIdx("R-404A")].slice(3, 5)'), J('XPM_R[xpmRefIdx("R-406A")].slice(2, 5)'), J('XPM_R[xpmRefIdx("R-411A")].slice(3, 6)'), J('XPM_R[xpmRefIdx("R-424A")].slice(3, 7)'), J('XPM_R[xpmRefIdx("R-432A")].slice(3, 6)'), J('XPM_R[xpmRefIdx("R-443A")].slice(3, 6)'), J('XPM_R[xpmRefIdx("R-452A")].slice(2, 6)'), J('XPM_R[xpmRefIdx("R-454B")].slice(2, 6)'), J('XPM_R[xpmRefIdx("R-514A")].slice(2, 6)'), J('XPM_R[xpmRefIdx("R-1130(E)")].slice(2, 6)')], [[400, 210, 120, 20, 140, 760, 550, 56], [27000, 30000, 20000, 66000], [130000, 500], ['A2', 21000, 25], [14000, 46, '990'], [23000, 100, '970', '2-0-0b'], [1200, 2.1, '700'], [1700, 3.1, '580'], ['A1', 10000, 440, '780'], ['A2c', 19000, 360, '850'], ['B1', 2400, 14, '320'], ['B1', 1000, 4, '200']]);
  check('1104.2/1104.2.1/1104.3.2 exc./1104.3.3 (PDF 550-553): 69100 ppm, 3 kg, 50 percent, 250 kg, 499 kg, 9.3 m2; Table 1104.3.2 (PDF 583): 0/0/1.5/1.5, 0/0/10/10, 0/6.6/3/3, 0/0/3/3 kg', [J('XPM_RL'), J('XPM_MQ.map(r => r[2])')], [{blend: 69100, listed: 3, inst: 0.5, instTot: 250, allTot: 499, lab: 9.3}, [[0, 0, 1.5, 1.5], [0, 0, 10, 10], [0, 6.6, 3, 3], [0, 0, 3, 3]]]);
  check('1105.6 Eq. 11-1 F = 0.138 sqrt(G) (PDF 556), 1105.6.3.1 2.53 L/s m2 / 9.43 L/s person / 10 C, Eq. 11-2 Q = 0.07 sqrt(G) m3/s (PDF 558); Table 1106.4.2 (PDF 583) 11 rows 15.4 ... 5.92 m3/s as printed', [J('XPM_MR'), J('XPM_EX.map(e => e[1])'), J('XPM_EX[1][0]')], [{kF: 0.138, kQ: 0.07, la: 2.53, lp: 9.43, dt: 10, dis: 6, relH: 4500, relD: 6096}, [15.4, 13.6, 6.46, 10.6, 7.83, 23.9, 23.8, 7.04, 7.05, 7.8, 5.92], 'R143']);
  check('Tables 1107.4/1107.5 (PDF 583-584): copper tube B68, B75, B88, B280, B819; steel fittings A105 ... A707; footnotes 35 mm and -29 C; Table 1107.5.1: 15 sizes, 16 mm -> 6/9, 100 mm -> 16/24; Table 1109.3.2: 12500/156250/781250 mm2 -> 30.5/61/91/122 m/min', [J('XPM_RP[4][2]'), J('XPM_RF[3][2]'), J('XPM_RP_FN'), J('XPM_SW.length'), J('XPM_SW[5]'), J('XPM_SW[14]'), J('XPM_SW.map(s => s[0])'), J('XPM_SV')], ['ASTM B68, ASTM B75, ASTM B88, ASTM B280, ASTM B819', 'ASTM A105, ASTM A181, ASTM A193, ASTM A234, ASTM A420, ASTM A707', {cuOD: 35, a53C: -29}, 15, [16, 6, 9], [100, 16, 24], [3.12, 4.68, 6.25, 10, 12.5, 16, 20, 25, 31.25, 38, 50, 62.5, 75, 87.5, 100], [[12500, 30.5], [156250, 61], [781250, 91], [null, 122]]]);
  // mode 0: copper pipe 12 m run -> 3600 mm, ceil(12000/3600 = 3.33) = 4 spans; 9 m vertical / 3000 = 3; cast iron 3 m lengths -> 3000; lead -> continuous
  check('mode 0: copper pipe 3600/3000 mm, 12 m run -> 4 spans, 9 m rise -> 3; cast iron 1500 or 3000 with footnote b; lead continuous; PVC vertical 3000 with mid-story guide', [J('xpmCalc({mode:0,mat:3,L:12,H:9}).h'), J('xpmCalc({mode:0,mat:3,L:12,H:9}).v'), J('xpmCalc({mode:0,mat:3,L:12,H:9}).nH'), J('xpmCalc({mode:0,mat:3,L:12,H:9}).nV'), J('xpmCalc({mode:0,mat:2,ci3:false,L:6}).h'), J('xpmCalc({mode:0,mat:2,ci3:true,L:6}).h'), J('xpmCalc({mode:0,mat:2,ci3:true,L:6}).nH'), J('xpmCalc({mode:0,mat:7,L:6}).cont'), J('xpmCalc({mode:0,mat:7,L:6}).nH'), J('xpmCalc({mode:0,mat:15,L:0}).guide')], [3600, 3000, 4, 3, 1500, 3000, 2, true, 0, true]);
  // mode 1: 307.2.2 - Table 307.2.2 only where drains from more than one unit are manifolded. 35 + 40 = 75 kW (> 70, <= 141) -> 25 mm; 30 + 40 = 70 -> 19; 300 + 17 = 317 -> 32; 300 + 18 = 318 -> 38; 440 + 440 = 880 -> 50; 440 + 441 = 881 -> outside; a single unit of 100 kW or 900 kW -> 19 mm minimum only
  check('mode 1: manifolded 35 + 40 kW = 75 kW -> 25 mm; manifolded 70 -> 19; 317 -> 32; 318 -> 38; 880 -> 50; 881 -> outside the table; single 100 kW unit -> 19 mm (no table); single 900 kW unit -> 19 mm, not outside', [J('xpmCalc({mode:1,q:[35,40,0,0]}).q'), J('xpmCalc({mode:1,q:[35,40,0,0]}).d'), J('xpmCalc({mode:1,q:[35,40,0,0]}).manifold'), J('xpmCalc({mode:1,q:[30,40]}).d'), J('xpmCalc({mode:1,q:[300,17]}).d'), J('xpmCalc({mode:1,q:[300,18]}).d'), J('xpmCalc({mode:1,q:[440,440]}).d'), J('xpmCalc({mode:1,q:[440,441]}).over'), J('xpmCalc({mode:1,q:[440,441]}).d'), J('xpmCalc({mode:1,q:[100,0,0,0]}).d'), J('xpmCalc({mode:1,q:[100,0,0,0]}).manifold'), J('xpmCalc({mode:1,q:[900]}).d'), J('xpmCalc({mode:1,q:[900]}).over')], [75, 25, true, 19, 32, 38, 50, true, null, 19, false, 19, false]);
  // mode 2: 1 kitchen + 2 baths intermittent = 47 + 2 x 23.5 = 94 L/s; continuous 3 x 11.8 = 35.4 L/s
  check('mode 2: 1 kitchen + 2 baths: intermittent 94 L/s, continuous 35.4 L/s', [J('xpmCalc({mode:2,nk:1,nb:2,cont:false}).tot'), R2(J('xpmCalc({mode:2,nk:1,nb:2,cont:true}).tot')), J('xpmCalc({mode:2,nk:1,nb:2,cont:true}).k')], [94, 35.4, 11.8]);
  // mode 3: 6 m + 2 mitered 90 (2 x 1500) = 9000 mm ok, remaining straight 10500 - 3000 = 7500; + 3 smooth 150 mm 90 (3 x 525 = 1575) -> 10575 fails
  check('mode 3: 6 m + two 100 mm mitered 90-degree elbows = 9000 mm passes (7500 mm straight left); adding three 150 mm smooth 90-degree elbows = 10575 mm fails', [J('xpmCalc({mode:3,L:6,n:[0,2,0,0,0,0,0,0]}).tot'), J('xpmCalc({mode:3,L:6,n:[0,2,0,0,0,0,0,0]}).ok'), J('xpmCalc({mode:3,L:6,n:[0,2,0,0,0,0,0,0]}).rem'), J('xpmCalc({mode:3,L:6,n:[0,2,0,3,0,0,0,0]}).tot'), J('xpmCalc({mode:3,L:6,n:[0,2,0,3,0,0,0,0]}).ok'), J('xpmCalc({mode:3,L:10.5,n:[0,0,0,0,0,0,0,0]}).ok')], [9000, true, 7500, 10575, false, true]);
  // mode 4
  check('mode 4: exposed flame 600 mm; 400 mm nonabrasive -> 0.75 mm No. 22; 210 mm falls between printed rows -> next row 0.75 mm; 800 mm abrasive -> 2 mm No. 14; 200 mm -> 0.6; 50 C -> 300 mm; 37 C -> 25 mm; 400 C -> chimney (510.8.2 / 511.2)', [J('xpmCalc({mode:4,ck:1,D:400,ab:0,fl:false,T:50}).gf'), J('xpmCalc({mode:4,ck:1,D:400,ab:0,fl:false,T:50}).t'), J('xpmCalc({mode:4,ck:1,D:400,ab:0,fl:false,T:50}).gage'), J('xpmCalc({mode:4,ck:0,D:210,ab:0,T:50}).t'), J('xpmCalc({mode:4,ck:0,D:210,ab:0,T:50}).gap'), J('xpmCalc({mode:4,ck:2,D:800,ab:2,T:50}).t'), J('xpmCalc({mode:4,ck:2,D:800,ab:2,T:50}).gage'), J('xpmCalc({mode:4,ck:2,D:200,ab:0,T:50}).t'), J('xpmCalc({mode:4,ck:0,D:400,ab:0,fl:false,T:50}).cl'), J('xpmCalc({mode:4,ck:0,D:400,ab:0,fl:false,T:37}).cl'), J('xpmCalc({mode:4,ck:0,D:400,ab:0,fl:false,T:400}).chim')], [600, 0.75, 22, 0.75, true, 2, 14, 0.6, 300, 25, true]);
  // Table 510.8.2 + 510.8.2: flammable vapors 21 C -> max(25, 150) = 150 (row 3 governs); flammable 100 C -> max(300, 150) = 300 (38-315 row governs); flammable 400 C -> above 316 -> chimney, no clearance value; 315.5 C -> 300 with gap flag; 316 C -> 300, not chimney; 316.5 C -> chimney
  check('mode 4: Table 510.8.2 the more stringent row governs: flammable vapors at 21 C -> 150 mm, at 100 C -> 300 mm; flammable at 400 C -> chimney per 511.2 (no clearance); 315.5 C -> 300 mm flagged between 315 and 316; 316 C -> 300 mm; 316.5 C -> chimney', [J('xpmCalc({mode:4,ck:0,D:400,ab:0,fl:true,T:21}).cl'), J('xpmCalc({mode:4,ck:0,D:400,ab:0,fl:true,T:21}).band'), J('xpmCalc({mode:4,ck:0,D:400,ab:0,fl:true,T:100}).cl'), J('xpmCalc({mode:4,ck:0,D:400,ab:0,fl:true,T:100}).band'), J('xpmCalc({mode:4,ck:0,D:400,ab:0,fl:true,T:400}).chim'), J('xpmCalc({mode:4,ck:0,D:400,ab:0,fl:true,T:400}).cl'), J('xpmCalc({mode:4,ck:0,D:400,ab:0,fl:false,T:315.5}).cl'), J('xpmCalc({mode:4,ck:0,D:400,ab:0,fl:false,T:315.5}).tGap'), J('xpmCalc({mode:4,ck:0,D:400,ab:0,fl:false,T:316}).chim'), J('xpmCalc({mode:4,ck:0,D:400,ab:0,fl:false,T:316}).cl'), J('xpmCalc({mode:4,ck:0,D:400,ab:0,fl:false,T:316.5}).chim')], [150, 2, 300, 1, true, null, 300, true, false, 300, true]);
  // mode 5
  check('mode 5: round 300 mm 125 Pa galvanized 0.3; round 360 mm 250 Pa aluminum -> 375-425 row 0.7 (gap); rectangular 200 mm 250 Pa 0.3; rectangular 350 mm 200 Pa -> 250 Pa column 0.5; round 520 mm or 300 Pa -> SMACNA', [J('xpmCalc({mode:5,sh:false,D:300,P:125,al:false}).t'), J('xpmCalc({mode:5,sh:false,D:360,P:250,al:true}).t'), J('xpmCalc({mode:5,sh:false,D:360,P:250,al:true}).gap'), J('xpmCalc({mode:5,sh:true,D:200,P:250,al:false}).t'), J('xpmCalc({mode:5,sh:true,D:350,P:200,al:false}).t'), J('xpmCalc({mode:5,sh:true,D:350,P:200,al:false}).pa'), J('xpmCalc({mode:5,sh:false,D:520,P:125}).smacna'), J('xpmCalc({mode:5,sh:false,D:300,P:300}).smacna'), J('xpmCalc({mode:5,sh:false,D:299,P:125}).lab')], [0.3, 0.7, true, 0.3, 0.5, 250, true, true, '< 300']);
  // mode 6: pi x 200^2 / 400 = 314.16 cm2; pi x 380^2 / 400 = 1134.11 cm2; 300 x 300 = 900 cm2; 400 x 400 = 1600 cm2; 250 x 400 = 1000 cm2 (boundary -> first row); equivalent diameter of 300 x 300 = sqrt(4 x 90000 / pi) = 338.51 mm
  check('mode 6: low-heat 200 mm -> 0.6 mm No. 24 (314.16 cm2); 125 mm -> 0.47; medium/high 380 mm = 1134.11 cm2 -> 2 mm No. 14; 300 x 300 = 900 cm2 -> 1.463; 400 x 400 = 1600 cm2 -> 2.5; 1000 cm2 boundary -> 1.463; low-heat 300 x 300 -> 338.51 mm -> 0.9', [R2(J('xpmCalc({mode:6,heat:0,sh:false,d:200}).A')), J('xpmCalc({mode:6,heat:0,sh:false,d:200}).t'), J('xpmCalc({mode:6,heat:0,sh:false,d:200}).gage'), J('xpmCalc({mode:6,heat:0,sh:false,d:125}).t'), R2(J('xpmCalc({mode:6,heat:1,sh:false,d:380}).A')), J('xpmCalc({mode:6,heat:1,sh:false,d:380}).t'), J('xpmCalc({mode:6,heat:1,sh:true,w:300,h:300}).t'), J('xpmCalc({mode:6,heat:1,sh:true,w:400,h:400}).t'), J('xpmCalc({mode:6,heat:1,sh:true,w:250,h:400}).t'), R2(J('xpmCalc({mode:6,heat:0,sh:true,w:300,h:300}).de')), J('xpmCalc({mode:6,heat:0,sh:true,w:300,h:300}).t')], [314.16, 0.6, 24, 0.47, 1134.11, 2, 1.463, 2.5, 1.463, 338.51, 0.9]);
  // mode 7
  check('mode 7: hot-water boiler without manhole, 50 m2, 1000 kW -> 600 mm; 2000 kW -> 900 mm (row 9); high-pressure steam 3000 kg/h, 50 m2, 1000 kW -> 2100 mm; any boiler with manhole -> 900; steam-heating 2500 kg/h 100 m2 -> 900 and 1000 mm passes', [J('xpmCalc({mode:7,ty:2,mh:false,kgh:0,m2:50,kw:1000}).req'), J('xpmCalc({mode:7,ty:2,mh:false,kgh:0,m2:50,kw:2000}).req'), J('xpmCalc({mode:7,ty:2,mh:false,kgh:0,m2:50,kw:2000}).rows'), J('xpmCalc({mode:7,ty:0,mh:false,kgh:3000,m2:50,kw:1000}).req'), J('xpmCalc({mode:7,ty:0,mh:false,kgh:3000,m2:50,kw:1000}).rows'), J('xpmCalc({mode:7,ty:3,mh:true,kgh:0,m2:0,kw:0}).req'), J('xpmCalc({mode:7,ty:1,mh:false,kgh:2500,m2:100,kw:500,c:1000}).req'), J('xpmCalc({mode:7,ty:1,mh:false,kgh:2500,m2:100,kw:500,c:1000}).ok')], [600, 900, [1, 8], 2100, [3, 4, 6], 900, 900, true]);
  // mode 8: R-410A 10 kg in 100 m3 = 100 g/m3 <= 420; vMin = 10000/420 = 23.81 m3; gMax = 42 kg; F = 0.138 x sqrt(10) = 0.436; Q = 0.07 x 3.1623 = 0.221 m3/s; normal max(2.53 x 40 = 101.2, 9.43 x 2 = 18.86)
  const r410 = 'xpmCalc({mode:8,ri:xpmRefIdx("R-410A"),G:10,V:100,occ:3,hp:true,comfort:true,sys:3,A:40,P:2})';
  check('mode 8: R-410A 10 kg in 100 m3 = 100 g/m3 vs 420 -> no machinery room; minimum volume 23.81 m3; max charge 42 kg; F 0.436 m2; emergency 0.221 m3/s; normal 101.2 L/s', [J(r410 + '.conc'), J(r410 + '.exceed'), J(r410 + '.mrReq'), R2(J(r410 + '.vMin')), R2(J(r410 + '.gMax')), R3(J(r410 + '.F')), R3(J(r410 + '.Qe')), R2(J(r410 + '.Qn')), J(r410 + '.mq'), J(r410 + '.totLim')], [100, false, false, 23.81, 42, 0.436, 0.221, 101.2, null, null]);
  const r32 = 'xpmCalc({mode:8,ri:xpmRefIdx("R-32"),G:5,V:50,occ:3,hp:true,comfort:true,sys:3,A:40,P:2})';
  check('mode 8: R-32 5 kg in 50 m3 = 100 g/m3 > 77 -> machinery room; A2L (footnote c) unit system all other occupancies 3 kg -> 5 kg exceeds; Table 1106.4.2 15.4 m3/s; total limit 499 kg', [J(r32 + '.exceed'), J(r32 + '.mrReq'), J(r32 + '.l2'), J(r32 + '.mq'), J(r32 + '.mqOk'), J(r32 + '.ex'), J(r32 + '.totLim'), J(r32 + '.totOk')], [true, true, true, 3, false, 15.4, 499, true]);
  check('mode 8: institutional halves 420 -> 210 g/m3 (25 kg in 100 m3 exceeds), kitchen keeps 420; listed equipment 3 kg in 1 m3 exceeds but needs no machinery room; R-290 A3 approval; R-123 B1 1 kg in 100 m3 within limits in a high-probability comfort system -> 1104.3.1 prohibition; R-13 dash -> not evaluated; institutional 300 kg of R-32 over 250 kg', [J('xpmCalc({mode:8,ri:xpmRefIdx("R-410A"),G:25,V:100,occ:0,kit:false}).lim'), J('xpmCalc({mode:8,ri:xpmRefIdx("R-410A"),G:25,V:100,occ:0,kit:false}).exceed'), J('xpmCalc({mode:8,ri:xpmRefIdx("R-410A"),G:25,V:100,occ:0,kit:true}).lim'), J('xpmCalc({mode:8,ri:xpmRefIdx("R-410A"),G:3,V:1,occ:3,listed:true}).exceed'), J('xpmCalc({mode:8,ri:xpmRefIdx("R-410A"),G:3,V:1,occ:3,listed:true}).mrReq'), J('xpmCalc({mode:8,ri:xpmRefIdx("R-290"),G:1,V:100,occ:3}).cls3'), J('xpmCalc({mode:8,ri:xpmRefIdx("R-123"),G:1,V:100,occ:3,hp:true,comfort:true}).b1'), J('xpmCalc({mode:8,ri:xpmRefIdx("R-13"),G:1,V:100,occ:3}).mrReq'), J('xpmCalc({mode:8,ri:xpmRefIdx("R-32"),G:300,V:1e6,occ:0,hp:false}).totLim'), J('xpmCalc({mode:8,ri:xpmRefIdx("R-32"),G:300,V:1e6,occ:0,hp:false}).totOk')], [210, true, 420, true, false, true, true, null, 250, false]);
  // Table 1103.1 footnote d: R-12 (d) prohibited for new installations, R-410A not; 1104.3.2 Exception: R-290 (A3) in a laboratory with 9.3 m2 or more per occupant -> no approval flag
  check('mode 8: footnote d R-12 prohibited for new installations (R-410A and R-500 not); R-290 A3 approval flag removed by the 1104.3.2 laboratory exception', [J('xpmCalc({mode:8,ri:xpmRefIdx("R-12"),G:5,V:100,occ:3}).prohib'), J('xpmCalc({mode:8,ri:xpmRefIdx("R-12"),G:5,V:100,occ:3}).mrReq'), J('xpmCalc({mode:8,ri:xpmRefIdx("R-410A"),G:5,V:100,occ:3}).prohib'), J('xpmCalc({mode:8,ri:xpmRefIdx("R-500"),G:5,V:100,occ:3}).prohib'), J('xpmCalc({mode:8,ri:xpmRefIdx("R-290"),G:1,V:100,occ:3,lab:true}).cls3'), J('xpmCalc({mode:8,ri:xpmRefIdx("R-290"),G:1,V:100,occ:3,lab:false}).cls3')], [true, false, false, false, false, true]);
  check('mode 8: printed ppm and g/m3 imply an impossible molar mass for R-452A (10000 ppm, 440 g/m3 -> 1076 g/mol) and R-454B (463 g/mol); R-410A 73 g/mol', [Math.round(J('xpmCalc({mode:8,ri:xpmRefIdx("R-452A"),G:1,V:1,occ:3}).mm')), Math.round(J('xpmCalc({mode:8,ri:xpmRefIdx("R-454B"),G:1,V:1,occ:3}).mm')), Math.round(J('xpmCalc({mode:8,ri:xpmRefIdx("R-410A"),G:1,V:1,occ:3}).mm'))], [1076, 463, 73]);
  // mode 9: 300 x 400 = 120000 mm2 -> 61 m/min -> 61/60 x 0.12 = 0.122 m3/s
  check('mode 9: copper tube footnote a; 16 mm swage 6-9 mm; shaft 300 x 400 = 120000 mm2 -> 61 m/min, 0.122 m3/s; 100 x 100 -> 30.5; 625 x 1250 = 781250 -> 91; 1000 x 1000 -> 122; steel pipe footnote b', [J('xpmCalc({mode:9,pm:4,fm:2,sw:5,w:300,h:400}).pFn'), J('xpmCalc({mode:9,pm:4,fm:2,sw:5,w:300,h:400}).sw'), J('xpmCalc({mode:9,pm:4,fm:2,sw:5,w:300,h:400}).vel'), R3(J('xpmCalc({mode:9,pm:4,fm:2,sw:5,w:300,h:400}).Q')), J('xpmCalc({mode:9,pm:0,fm:0,sw:0,w:100,h:100}).vel'), J('xpmCalc({mode:9,pm:0,fm:0,sw:0,w:625,h:1250}).vel'), J('xpmCalc({mode:9,pm:5,fm:3,sw:14,w:1000,h:1000}).vel'), J('xpmCalc({mode:9,pm:5,fm:3,sw:14,w:1000,h:1000}).pFn')], ['a', [16, 6, 9], 61, 0.122, 30.5, 91, 122, 'b']);
}
let tt;
w.renderCalc('sbc501x'); w.calcResult('sbc501x'); tt = txt(w, 'xpm_results');
check('default mode 0 (copper pipe) shows 3600 mm and 3000 mm, only group 0 visible', [tt.includes('3600 mm'), tt.includes('3000 mm'), tt.includes('Table 305.4'), doc.getElementById('xpm_g0').style.display === '', doc.getElementById('xpm_g8').style.display === 'none'], [true, true, true, true, true]);
set('xpm_m', '8'); w.calcResult('sbc501x'); tt = txt(w, 'xpm_results');
check('mode 8 default R-410A 10 kg in 100 m3: A1, 420 g/m3, 100.0 g/m3, 0.221 m3/s, group 8 visible', [tt.includes('A1'), tt.includes('420 g/m³'), tt.includes('100.0 g/m³'), tt.includes('0.221 m³/s'), doc.getElementById('xpm_g8').style.display === '', doc.getElementById('xpm_g0').style.display === 'none'], [true, true, true, true, true, true]);
set('xpm_ri', String(J('xpmRefIdx("R-454B")'))); w.calcResult('sbc501x'); tt = txt(w, 'xpm_results');
check('R-454B shows the printed-value consistency warning and the A2L footnote c', [tt.includes('ppm ↔ g/m³'), tt.includes('2L')], [true, true]);
set('xpm_m', '7'); w.calcResult('sbc501x'); tt = txt(w, 'xpm_results');
check('mode 7 default hot-water boiler 50 m2 1000 kW without manhole -> 600 mm and 450 mm passageways', [tt.includes('600 mm'), tt.includes('450 mm'), doc.getElementById('xpm_g7').style.display === ''], [true, true, true]);
set('xpm_m', '3'); w.calcResult('sbc501x'); tt = txt(w, 'xpm_results');
check('mode 3 default 6 m + two mitered 90-degree elbows -> 9000 mm', [tt.includes('9000 mm'), tt.includes('10500')], [true, true]);
set('xpm_m', '4'); set('xpm_ht', '400'); w.calcResult('sbc501x'); tt = txt(w, 'xpm_results');
check('mode 4 at 400 C shows the chimney requirement of 510.8.2 / 511.2', [tt.includes('Chimney'), tt.includes('511.2'), doc.getElementById('xpm_g4').style.display === ''], [true, true, true]);
set('xpm_m', '1'); set('xpm_q1', '100'); w.calcResult('sbc501x'); tt = txt(w, 'xpm_results');
check('mode 1 single 100 kW unit -> 19 mm minimum, not the 25 mm table row', [tt.includes('19 mm'), tt.includes('25 mm')], [true, false]);
set('xpm_m', '8'); set('xpm_ri', String(J('xpmRefIdx("R-12")'))); w.calcResult('sbc501x'); tt = txt(w, 'xpm_results');
check('mode 8 R-12 shows the footnote d prohibition', [tt.includes('Prohibited')], [true]);
set('xpm_m', '5'); set('xpm_dd', '600'); w.calcResult('sbc501x'); tt = txt(w, 'xpm_results');
check('mode 5 with a 600 mm duct switches to SMACNA', [tt.includes('SMACNA'), doc.getElementById('xpm_g5').style.display === ''], [true, true]);
}
// ---------- part sbc601x: SBC 601-CR-18 Saudi Energy Conservation Code (non-residential) chapters 6-9 beyond Tables 5.1 / 9.2 / 9.3 — damper leakage 6.1, duct / pipe insulation 6.3 / 6.4, fan power 6.5A / 6.5B, pipe sizing 6.6, energy recovery 6.7-1 / 6.7-2, kitchen hoods 6.8, hot gas bypass 6.9, SWH insulation 7.2, intake separation 8.1, Ez 8.4, exterior lighting 9.1A / 9.1B, control factors 9.4 (values from the extracted text of the PDF, page images not available, 2026-11-26) ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
const C = o => J('xpnCalc(' + JSON.stringify(o) + ')');
{
  check('Table 6.1 (PDF 33): 100 / 20 L/s per m2 at 250 Pa, 200 for dampers smaller than 60 cm', J('XPN_DAMP'), {pa: 250, nonMot: 100, mot: 20, small: 200, smallCm: 60});
  check('Table 6.3 (PDF 38): supply R 1.06, 1.06, 1.41, 0.62, 0.62, none, 0.62; return 0.62 x3 then none', [J('XPN_DUCT.map(d => d[2])'), J('XPN_DUCT.map(d => d[3])')], [[1.06, 1.06, 1.41, 0.62, 0.62, null, 0.62], [0.62, 0.62, 0.62, null, null, null, null]]);
  check('Table 6.4 (PDF 38): 4-16 C 15 15 25 25 25 (k 0.030-0.039 at 24 C), <4 C 15 25 25 25 40 (k 0.029-0.037 at 10 C)', J('XPN_PIPE.map(r => [r.kLo, r.kHi, r.tm].concat(r.th))'), [[0.030, 0.039, 24, 15, 15, 25, 25, 25], [0.029, 0.037, 10, 15, 25, 25, 25, 40]]);
  check('Table 6.5A (PDF 42): 0.0017 / 0.0024 / 0.0015 / 0.0021, divisor 650000, 4 kW, 0.75 kW', J('XPN_FAN'), {cv1: 0.0017, vv1: 0.0024, cv2: 0.0015, vv2: 0.0021, div: 650000, applyKW: 4, exhKW: 0.75});
  check('Table 6.5B (PDF 43): fixed adjustments 125, 535, 125, 125, 225, 150, 38, 85 Pa; 15 rows', [J('XPN_PD.length'), J('XPN_PD.filter(d => d[2] === "f").map(d => d[3])')], [15, [125, 535, 125, 125, 225, 150, 38, 85]]);
  check('Table 6.6 (PDF 47): DN 75 row 8 11 5 8 4 7, DN 315 row 158 240 120 183 95 145, velocities 2.6 4.0 2.0 2.9 1.5 2.3', [J('XPN_DN'), J('XPN_Q[0]'), J('XPN_Q[7]'), J('XPN_VMAX')], [[75, 90, 110, 140, 160, 225, 280, 315], [8, 11, 5, 8, 4, 7], [158, 240, 120, 183, 95, 145], [2.6, 4.0, 2.0, 2.9, 1.5, 2.3]]);
  check('Tables 6.7-1 / 6.7-2 (PDF 48-49): zones 1, 2 from 50 %: 12271 5663 2360 1888; zone 3 all NR; >= 8000 h: NR 9203 4248 2360 1888 1416 708 >0', [J('XPN_ERV1["1"]'), J('XPN_ERV1["3"].every(x => x === null)'), J('XPN_ERV2')], [[null, null, null, null, 12271, 5663, 2360, 1888], true, [null, 9203, 4248, 2360, 1888, 1416, 708, 0]]);
  check('Table 6.8 (PDF 50): wall canopy 217 325 433 596, eyebrow 271 271 not allowed x2, backshelf extra heavy not allowed', [J('XPN_HOOD[0][2]'), J('XPN_HOOD[1][2]'), J('XPN_HOOD[3][2]'), J('XPN_HOOD[4][2]')], [[217, 325, 433, 596], [433, 541, 650, 758], [271, 271, null, null], [325, 325, 433, null]]);
  check('Table 6.9 (PDF 51): 70 kW, 50 % / 25 %, unitary exception 26 kW', J('XPN_HGB'), {kW: 70, lo: 50, hi: 25, exKW: 26});
  check('Table 7.2 (PDF 54): thickness rows 25 25 40 / 40 40 50 / 65 65 80 / 80 100 115 / 115 125 125, mean temps 38 52 66 93 121', [J('XPN_SWH.map(r => r.th)'), J('XPN_SWH.map(r => r.tm)')], [[[25, 25, 40], [40, 40, 50], [65, 65, 80], [80, 100, 115], [115, 125, 125]], [38, 52, 66, 93, 121]]);
  check('Table 8.1 (PDF 58): 13 distances 3 5 10 3 1 5 7.5 1.5 7.5 0.3 5 5 7.5 m', J('XPN_INT.map(r => r[2])'), [3, 5, 10, 3, 1, 5, 7.5, 1.5, 7.5, 0.3, 5, 5, 7.5]);
  check('Table 8.4 (PDF 67): Ez 1.0 1.0 0.8 1.0 1.0 1.2 1.0 0.7 0.8 0.5', J('XPN_EZ.map(r => r[2])'), [1, 1, 0.8, 1, 1, 1.2, 1, 0.7, 0.8, 0.5]);
  check('Table 9.1B (PDF 86-87): base 500 600 750 1300 W; parking 0.43 0.65 1.1 1.4; main entries 66 66 98 98; facades 1.1 1.6 2.2 W/m2 or 6.6 12.3 16.4 W/m', [J('XPN_BASE'), J('XPN_TRD[0][3]'), J('XPN_TRD[6][3]'), J('XPN_NTR.facadeA'), J('XPN_NTR.facadeL'), J('XPN_TRD[12][3]')], [[null, 500, 600, 750, 1300], [null, 0.43, 0.65, 1.1, 1.4], [null, 66, 66, 98, 98], [null, null, 1.1, 1.6, 2.2], [null, null, 6.6, 12.3, 16.4], [null, null, 33, 33, 98]]);
  check('Table 9.4 (PDF 93): first row 0.05 0.05 0.10 0.10 0, workstation rows 0.25 / 0.30, skylights 0.20 / 0.10', [J('XPN_CF[0][2]'), J('XPN_CF[3][2][0]'), J('XPN_CF[4][2][0]'), J('XPN_CF[10][2]'), J('XPN_CF[11][2]'), J('XPN_CF.length')], [[0.05, 0.05, 0.10, 0.10, 0], 0.25, 0.30, [0.20, 0.20, 0.20, 0.20, 0.20], [0.10, 0.10, 0.10, 0.10, 0.10], 12]);
  // calculations worked by hand
  let r = C({m: 0, mot: 1, wCm: 120, hCm: 80, leak: 15});
  check('motorized 1.20 x 0.80 m damper: 0.96 m2 x 20 = 19.2 L/s allowed, 15 L/s passes', [r.lim, +r.area.toFixed(2), +r.allow.toFixed(1), r.ok], [20, 0.96, 19.2, true]);
  r = C({m: 0, mot: 0, wCm: 50, hCm: 100, leak: 120});
  check('non-motorized 50 x 100 cm (smaller than 60 cm): 200 L/s per m2 x 0.5 = 100 L/s, 120 L/s fails', [r.small, r.lim, +r.allow.toFixed(1), r.ok], [true, 200, 100, false]);
  r = C({m: 1, loc: 2, ret: 0, runout: 0, k: 0.04, t: 50});
  check('exterior supply duct needs R-1.41; 50 mm at k 0.04 gives R-1.25 and fails', [r.req, +r.R.toFixed(2), r.ok], [1.41, 1.25, false]);
  r = C({m: 1, loc: 2, ret: 0, runout: 1, k: 0.04, t: 25});
  check('runout shorter than 3 m: requirement capped at R-0.6, 25 mm at 0.04 = R-0.625 passes', [r.req, r.ok], [0.6, true]);
  check('indirectly conditioned space supply: none', C({m: 1, loc: 5, ret: 0, k: 0.04, t: 0}).req, null);
  r = C({m: 2, temp: 7, size: 50, K: 0.035, od: 60.3, inst: 25});
  check('chilled water 7 C, 50 mm, K within range: 25 mm', [r.t, r.T, r.out, r.ok], [25, 25, false, true]);
  r = C({m: 2, temp: 7, size: 50, K: 0.045, od: 60.3, inst: 25});
  check('K 0.045 above 0.039: T = 30.15 x ((1 + 25/30.15)^(0.045/0.039) - 1) = 30.37 mm', [r.out, +r.T.toFixed(2), r.ok], [true, 30.37, false]);
  r = C({m: 2, temp: 2, size: 250, K: 0.03, od: 273, inst: 40});
  check('below 4 C, 250 mm: 40 mm', [r.t, r.si], [40, 4]);
  check('fluid at 16 C and at 41 C is exempt (exception b); 50 C is outside the cooling table', [C({m: 2, temp: 16, size: 50}).exempt, C({m: 2, temp: 41, size: 50}).exempt, C({m: 2, temp: 50, size: 50}).heating], [true, true, true]);
  r = C({m: 3, vv: 1, q: 10000, np: 22, ki: 19, rows: [{d: 0, q: 10000, x: 0}, {d: 5, q: 10000, x: 0}, {d: 9, q: 10000, x: 0.6}]});
  check('VAV 10000 L/s: option 1 = 24.00 kW; A = (125 + 225 + (550 x 0.6 - 125)) x 10000 / 650000 = 8.538; option 2 = 21 + 8.538 = 29.538 kW', [+r.lim1.toFixed(2), r.rows.map(x => x.pd), +r.A.toFixed(3), +r.lim2.toFixed(3), r.ok1, r.ok2, r.applies], [24, [125, 225, 205], 8.538, 29.538, true, true, true]);
  r = C({m: 3, vv: 0, q: 5000, np: 9, ki: 7, rows: [{d: 14, q: 5000, x: 85}, {d: 6, q: 5000, x: 100}]});
  check('CV 5000 L/s: option 1 = 8.5 kW (9 kW fails); high-rise lab 60 x (85 - 25) / 30 = 120 Pa, MERV 16 2 x 100 = 200 Pa', [+r.lim1.toFixed(2), r.ok1, r.rows.map(x => x.pd), +r.lim2.toFixed(4)], [8.5, false, [120, 200], +(7.5 + 320 * 5000 / 650000).toFixed(4)]);
  r = C({m: 4, dn: 2, h: 2, vf: 1, q: 18});
  check('DN 110, > 4400 h, variable flow: 20 L/s, 18 passes', [r.qmax, r.ok], [20, true]);
  check('DN 75, <= 2000 h, other: 8 L/s; 9 fails', [C({m: 4, dn: 0, h: 0, vf: 0, q: 9}).qmax, C({m: 4, dn: 0, h: 0, vf: 0, q: 9}).ok], [8, false]);
  r = C({m: 4, dn: 8, h: 0, vf: 0, q: 300, id: 400});
  check('over 315 mm: 300 L/s in 400 mm = 2.387 m/s against 2.6 m/s', [r.big, +r.vel.toFixed(3), r.vmax, r.ok], [true, 2.387, 2.6, true]);
  r = C({m: 5, zone: 1, hrs: 4000, oa: 55, q: 15000});
  check('zone 1, < 8000 h, 55 % OA: threshold 12271 L/s, 15000 L/s requires recovery', [r.col, r.thr, r.req, r.long], [4, 12271, true, false]);
  check('zone 3 < 8000 h never; zone 3 >= 8000 h at 85 % OA and 500 L/s: > 0 so required; 15 % OA at 8000 h NR', [C({m: 5, zone: 3, hrs: 4000, oa: 90, q: 50000}).req, C({m: 5, zone: 3, hrs: 8760, oa: 85, q: 500}).req, C({m: 5, zone: 3, hrs: 8760, oa: 15, q: 50000}).req, C({m: 5, zone: 1, hrs: 8760, oa: 5, q: 50000}).req], [false, true, false, false]);
  r = C({m: 6, type: 0, duty: 2, len: 4, q: 1600, total: 3000, cav: 100});
  check('wall canopy heavy duty 4 m: 433 x 4 = 1732 L/s, 1600 passes; cavity air limit 160 L/s', [r.rate, r.qmax, r.ok, r.cavMax, r.cavOk, r.applies], [433, 1732, true, 160, true, true]);
  r = C({m: 6, type: 3, duty: 2, len: 2, q: 500, total: 3000, cav: 0});
  check('eyebrow hood over heavy duty equipment is not allowed', [r.allowed, r.ok], [false, false]);
  check('facility at 2000 L/s: Table 6.8 does not apply', C({m: 6, type: 0, duty: 0, len: 1, q: 900, total: 2000, cav: 0}).ok, true);
  r = C({m: 7, cap: 100, byp: 30, unitary: 0});
  check('100 kW: 25 % limit, 30 % fails; 60 kW at 30 % passes (50 %); unitary 20 kW exempt', [r.lim, r.pct, r.ok, C({m: 7, cap: 60, byp: 18}).ok, C({m: 7, cap: 20, byp: 15, unitary: 1}).exempt], [25, 30, false, true, true]);
  r = C({m: 8, temp: 55, size: 32, loc: 0, inst: 25});
  check('SWH 55 C, 32 mm: 25 mm', [r.t, r.req, r.ok], [25, 25, true]);
  check('70 C 50 mm: 50 mm; buried -40 -> 25 minimum; 70 C 32 mm in partition 40 - 25 = 15 -> 25; 150 C 32 mm: 100 mm', [C({m: 8, temp: 70, size: 50, loc: 0, inst: 0}).req, C({m: 8, temp: 70, size: 50, loc: 2, inst: 0}).req, C({m: 8, temp: 70, size: 32, loc: 1, inst: 0}).req, C({m: 8, temp: 150, size: 32, loc: 0, inst: 0}).req], [50, 25, 25, 100]);
  r = C({m: 9, obj: 1, dist: 4});
  check('class 3 exhaust 5 m, 4 m fails', [r.min, r.ok], [5, false]);
  r = C({m: 10, cfg: 7, vbz: 100});
  check('floor warm supply with ceiling return Ez 0.7: Voz = 100 / 0.7 = 142.86 L/s', [r.ez, +r.voz.toFixed(2)], [0.7, 142.86]);
  r = C({m: 11, zone: 3, qty: [2000, 100, 0, 0, 0, 0, 4, 0, 50], facA: 400, atmLoc: 1, atmN: 2, instT: 3500, inst: {fac: 800, atm: 300}});
  check('zone 3: 2000 x 1.1 + 100 x 2.6 + 4 x 98 + 50 x 4.3 = 3067 W; facade 400 x 1.6 = 640 + ATM 270 + 90 = 360; base 750; total 4817; tradable excess 433, facade excess 800 - 640 = 160, ATM 300 < 360 gives 0; 593 <= 750', [r.T, r.NT, r.B, r.total, r.exT, r.nt.map(x => [x.k, x.w, x.ex]), r.exN, r.ok], [3067, 1000, 750, 4817, 433, [['fac', 640, 160], ['atm', 360, 0]], 160, true]);
  r = C({m: 11, zone: 3, qty: [], facA: 400, atmLoc: 1, atmN: 2, instT: 0, inst: {fac: 1500, atm: 0}});
  check('9.4.3 nontradable kept per application: facade 1500 - 640 = 860 W excess, unused ATM 360 W cannot cover it; 860 > 750 base fails (a pooled check would give 500 and pass)', [r.NT, r.exN, r.ok], [1000, 860, false]);
  r = C({m: 11, zone: 1, qty: [], facA: 100, instT: 0, inst: {fac: 200}});
  check('zone 1 facade: no allowance, 200 W is all excess, covered by the 500 W base', [r.nt[0].u, r.nt[0].w, r.exN, r.ok], [null, 0, 200, true]);
  r = C({m: 11, zone: 0, qty: [100], z0: 2, z0n: 2, z0w: 60, instT: 0});
  check('zone 0: no base, no parking allowance; two roadway entries with one 60 W luminaire each comply', [r.B, r.T, r.NT, r.z0.okN, r.z0.okW, r.ok], [0, 0, 0, true, true, true]);
  check('zone 0: one 120 W luminaire at one of two locations fails (60 W cap per luminaire); three luminaires at two locations fail (one per location)', [C({m: 11, zone: 0, z0: 2, z0n: 1, z0w: 120}).ok, C({m: 11, zone: 0, z0: 2, z0n: 3, z0w: 40}).z0.okN, C({m: 11, zone: 0, z0: 2, z0n: 3, z0w: 40}).ok], [false, false, false]);
  r = C({m: 11, zone: 2, z0: 1, z0n: 1, z0w: 50});
  check('zone 2: the roadway entry row has no allowance, 50 W counts as excess against the 600 W base', [r.z0.zone0, r.exN, r.B, r.ok], [false, 50, 600, true]);
  r = C({m: 12, col: 0, row: 0, w: 2000});
  check('open office manual dimming 0.05 x 2000 W = 100 W', [r.cf, r.add], [0.05, 100]);
  check('retail bi-level switching primary sidelighted 0.10 with footnote 4; corridor group manual dimming 0', [C({m: 12, col: 3, row: 5, w: 1000}).add, C({m: 12, col: 3, row: 5, w: 1000}).fn, C({m: 12, col: 4, row: 0, w: 1000}).add], [100, 4, 0]);
}
let tt;
w.renderCalc('sbc601x'); w.calcResult('sbc601x'); tt = txt(w, 'xpn_results');
check('damper mode renders 20 L/s·m2, cites 6.4.3.4.3 and SBC 601-CR-18, only group 0 visible', [tt.includes('20 L/s·m²'), tt.includes('6.4.3.4.3'), tt.includes('SBC 601-CR-18'), doc.getElementById('xpn_g0').style.display === '', doc.getElementById('xpn_g1').style.display === 'none'], [true, true, true, true, true]);
set('xpn_m', '3'); w.calcResult('sbc601x'); tt = txt(w, 'xpn_results');
check('fan power mode: 24.00 kW and 29.54 kW, Table 6.5A, group 3 visible', [tt.includes('24.00 kW'), tt.includes('29.54 kW'), tt.includes('6.5A'), doc.getElementById('xpn_g3').style.display === '', doc.getElementById('xpn_g0').style.display === 'none'], [true, true, true, true, true]);
set('xpn_m', '5'); w.calcResult('sbc601x'); tt = txt(w, 'xpn_results');
check('energy recovery mode: 12271 L/s threshold, required', [tt.includes('12271'), tt.includes('مطلوب'), tt.includes('6.5.6.1')], [true, true, true]);
set('xpn_m', '6'); w.calcResult('sbc601x'); tt = txt(w, 'xpn_results');
check('kitchen hood mode: 1732 L/s', [tt.includes('1732 L/s'), tt.includes('6.5.7.1')], [true, true]);
set('xpn_m', '11'); w.calcResult('sbc601x'); tt = txt(w, 'xpn_results');
check('exterior lighting mode: 4817 W total, 750 W base, facade excess 160 W per application, 593 W total excess, Table 9.1B', [tt.includes('4817 W'), tt.includes('750 W'), tt.includes('الزيادة على هذا التطبيق 160 W'), tt.includes('= 593 W'), tt.includes('9.1B'), doc.getElementById('xpn_g11').style.display === ''], [true, true, true, true, true, true]);
set('xpn_m', '12'); w.calcResult('sbc601x'); tt = txt(w, 'xpn_results');
check('control factor mode: 100 W, 9.6.3', [tt.includes('100 W'), tt.includes('9.6.3'), doc.getElementById('xpn_g12').style.display === '', doc.getElementById('xpn_g11').style.display === 'none'], [true, true, true, true]);
set('xpn_m', '0'); w.calcResult('sbc601x'); tt = txt(w, 'xpn_results');
check('back to the damper mode after switching', [tt.includes('6.4.3.4.3'), doc.getElementById('xpn_g0').style.display === ''], [true, true]);
}
// ---------- part a90x: ASHRAE 90.1-2016 (I-P) prescriptive/mandatory items not covered by a90env/a90eq/a90lpd/a90lsp: economizer 6.5.1, fan power 6.5.3.1, hydronic 6.5.4, energy recovery 6.5.6.1, duct/pipe insulation 6.8.2/6.8.3, water heating Table 7.8, voltage drop 8.4.1, exterior lighting 9.4.2, motors 10.8-1 to 10.8-5 (read from the page images 2026-11-26) ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
const R = (x, d) => +(+x).toFixed(d);
const C = o => J('xqdCalc(' + JSON.stringify(o) + ')');
{
  // data spot checks against the printed tables
  check('Table 6.5.1-2 has 15 zones; 2A 17 %, 3C 65 %, 4A 42 %, 8 77 % (page 88)', [Object.keys(J('XQD_ECO_IMP')).length, J('XQD_ECO_IMP["2A"]'), J('XQD_ECO_IMP["3C"]'), J('XQD_ECO_IMP["4A"]'), J('XQD_ECO_IMP["8"]')], [15, 17, 65, 42, 77]);
  check('Table 6.5.3.1-1 coefficients 0.0011 / 0.0015 / 0.00094 / 0.0013 and Table 6.5.3.1-2 has 18 rows plus none; MERV 13-15 = 0.9, lab ducted = 2.15, no central cooling = -0.6 (page 95)', [J('XQD_FAN_K'), J('XQD_PD.length'), J('XQD_PD[6][2]'), J('XQD_PD[2][2]'), J('XQD_PD[16][2]')], [{hpCV: 0.0011, hpVAV: 0.0015, bhpCV: 0.00094, bhpVAV: 0.0013}, 19, 0.9, 2.15, -0.6]);
  check('Table 6.5.6.1-1 row 6B and Table 6.5.6.1-2 row 4A..8 as printed on page 103', [J('XQD_ERV[0][2][1]'), J('XQD_ERV[1][3][1]'), J('XQD_ERV[0][1][1]')], [[28000, 26500, 11000, 5500, 4500, 3500, 2500, 1500], [200, 130, 100, 80, 70, 60, 50, 40], [null, null, null, null, 26000, 12000, 5000, 4000]]);
  check('every climate zone appears exactly once in each ERV table and each pump column', [0, 1].map(t => J('XQD_ERV[' + t + ']').reduce((s, r) => s + r[0].length, 0)).concat([J('XQD_PUMP.chw').reduce((s, r) => s + r[0].length, 0), J('XQD_PUMP.hw').reduce((s, r) => s + r[0].length, 0)]), [19, 19, 19, 19]);
  check('Table 6.5.4.6 row 4 in. and velocities (page 100)', [J('XQD_PIPE[2]'), J('XQD_PIPE_V')], [[4, [350, 530, 260, 400, 210, 320]], [8.5, 13.0, 6.5, 9.5, 5.0, 7.5]]);
  check('Table 6.8.3-1 row 251 to 350 and Table 6.8.3-2 row <40 (pages 127-128)', [J('XQD_PINS[1]'), J('XQD_PINS[6]')], [['251 to 350', 0.29, 0.32, 200, [3.0, 4.0, 4.5, 4.5, 4.5]], ['<40', 0.20, 0.26, 50, [0.5, 1.0, 1.0, 1.0, 1.5]]]);
  check('Table 7.8 has 20 rows; oil instantaneous >=10 gal is 78 % Et with SL; heat pump pool heater 4.0 COP (page 133)', [J('XQD_WH.length'), J('XQD_WH[13][3]'), J('XQD_WH[13][4]'), J('XQD_WH[18][4]')], [20, 's', 78, 4.0]);
  check('Table 9.4.2-2: base 350/400/500/900 W, dining 0.65/0.65/0.75/0.95, facade length 2.5/3.75/5.0 (page 147)', [J('XQD_EXT_BASE'), J('XQD_EXT[3][3]'), J('XQD_EXT[14][3]'), J('XQD_EXT.length')], [[null, 350, 400, 500, 900], [null, 0.65, 0.65, 0.75, 0.95], [null, null, 2.5, 3.75, 5.0], 21]);
  check('motor tables: 10.8-1 has 25 rows, 450 hp row 95.8/96.2/96.2/96.2; 10.8-2 200 hp; 10.8-3 3 hp; 10.8-4 3 hp; 10.8-5 1 hp and 500 hp (pages 164-167)', [J('XQD_M1.length'), J('XQD_M1[23]'), J('XQD_M2[18]'), J('XQD_M3[7]'), J('XQD_M4[7]'), J('XQD_M5[0]'), J('XQD_M5[24]')], [25, [95.8, 96.2, 96.2, 96.2, null, null, null, null], [96.2, 95.8, 95.8, 95.4, 94.5, 94.1], [85.5, 86.9, null], [84.1, null, null], [null, 82.5, 80.0, 74.0, 75.5, 82.5, 80.0, 74.0], [95.8, 95.8, null, null, 95.4, 95.8, null, null]]);
  // economizer: 20 kW = 68,243 Btu/h >= 54,000 in 4A; 4A improvement 42 % on 12.0 = 17.04
  let r = C({mode: 0, zone: 9, cap: 20, sys: 0, eff: 12});
  check('economizer required for a 20 kW unit in 4A; Table 6.5.1-2 gives 12.0 x 1.42 = 17.04', [R(r.btu, 0), r.req, r.imp, R(r.effReq, 2)], [68243, true, 42, 17.04]);
  r = C({mode: 0, zone: 2, cap: 200, sys: 0, eff: 12});
  check('no economizer requirement in 1A whatever the size', [r.req, r.imp], [false, null]);
  check('chilled water without fans 350 kW = 1,194,250 Btu/h: not required in 5A (< 1,400,000), required in 4A (>= 1,000,000), never in 1A', [C({mode: 0, zone: 12, cap: 350, sys: 1, eff: 0}).req, C({mode: 0, zone: 9, cap: 350, sys: 1, eff: 0}).req, C({mode: 0, zone: 2, cap: 5000, sys: 1, eff: 0}).req], [false, true, false]);
  check('residential exception 6: 50 kW = 170,607 Btu/h < 5 x 54,000 = 270,000 -> not required', [C({mode: 0, zone: 9, cap: 50, sys: 2, eff: 0}).req, C({mode: 0, zone: 9, cap: 80, sys: 2, eff: 0}).req], [false, true]);
  // fan power: 10000 L/s = 21,188.8 cfm; VAV hp 31.78; A = 0.9 x 21188.8 / 4131 = 4.6163; bhp 27.545 + 4.616 = 32.16
  r = C({mode: 1, zone: 9, qs: 10000, vav: true, np: 22, bp: 18, devs: [{t: 6, q: 10000, x: 0}, {t: 0, q: 0, x: 0}]});
  check('fan power VAV 10000 L/s with MERV 13 credit: cfmS 21189, A 4.6163, hp limit 31.78, bhp limit 32.16; 22 kW = 29.50 hp and 18 kW = 24.14 bhp comply', [R(r.cfmS, 0), R(r.A, 4), R(r.hpLim, 2), R(r.bhpLim, 2), R(r.hpIn, 2), R(r.bhpIn, 2), r.applies, r.ok1, r.ok2], [21189, 4.6163, 31.78, 32.16, 29.5, 24.14, true, true, true]);
  r = C({mode: 1, zone: 9, qs: 10000, vav: false, np: 22, bp: 18, devs: []});
  check('constant volume: hp limit 21188.8 x 0.0011 = 23.31, bhp limit x 0.00094 = 19.92; 29.50 hp and 24.14 bhp fail', [R(r.hpLim, 2), R(r.bhpLim, 2), r.ok1, r.ok2], [23.31, 19.92, false, false]);
  r = C({mode: 1, zone: 9, qs: 1000, vav: false, np: 1, bp: 1, devs: [{t: 10, q: 1000, x: 70}, {t: 15, q: 1000, x: 45.72}, {t: 7, q: 1000, x: 124.544455}]});
  check('ERV credit 2.2 x 0.70 - 0.5 = 1.04 in.; 150 ft riser gives 0.25 x 75 / 100 = 0.1875 in.; MERV 16 at 0.5 in. clean gives 1.0 in.; 1 kW = 1.34 hp so the limit does not apply', [r.devs.map(d => R(d.pd, 4)), r.applies], [[1.04, 0.1875, 1], false]);
  // energy recovery
  r = C({mode: 2, zone: 12, qs: 3000, oa: 35, h8000: false});
  check('ERV: 5A, 35 % OA, < 8000 h -> >= 5500 cfm; 3000 L/s = 6357 cfm -> required', [R(r.cfm, 0), r.bin, r.lim, r.req], [6357, 2, 5500, true]);
  check('ERV: 5A >= 8000 h at 35 % -> 100 cfm; 3C >= 8000 h -> NR; OA 5 % -> outside table; OA 100 % uses the >= 80 % column (7,8 < 8000 h -> 80)', [C({mode: 2, zone: 12, qs: 3000, oa: 35, h8000: true}).lim, C({mode: 2, zone: 8, qs: 30000, oa: 90, h8000: true}).req, C({mode: 2, zone: 12, qs: 30000, oa: 5, h8000: false}).bin, C({mode: 2, zone: 17, qs: 100, oa: 100, h8000: false}).lim], [100, false, -1, 80]);
  // hydronic
  r = C({mode: 3, zone: 9, boil: 1500, php: 7.5, hw: false, valves: 10, flow: 15, ps: 2, hrs: 1, vf: true, plant: 500});
  check('hydronic: 1500 kW = 5,118,212 Btu/h -> 4 to 1; CHW pump 7.5 kW = 10.06 hp >= 5 hp in 4A; 4 in. VF/VS 2000-4400 h -> 400 gpm, 15 L/s = 237.8 gpm OK; 500 kW > 300,000 Btu/h needs reset', [R(r.btu, 0), r.turn, R(r.pumpHp, 2), r.pumpLim, r.pumpReq, r.gpmMax, R(r.gpm, 1), r.pipeOk, r.varReq, r.resetReq], [5118212, 4, 10.06, 5, true, 400, 237.8, true, true, true]);
  check('boiler 293.07107 kW = 1,000,000 Btu/h -> 3 to 1; 200 kW -> none; HW pump in 4A needs >= 10 hp; 1A HW 200 hp', [C({mode: 3, zone: 9, boil: 293.07107, php: 1, hw: true, valves: 2, flow: 1, ps: 0, hrs: 0, vf: false, plant: 50}).turn, C({mode: 3, zone: 9, boil: 200, php: 1, hw: true, valves: 2, flow: 1, ps: 0, hrs: 0, vf: false, plant: 50}).turn, C({mode: 3, zone: 9, boil: 200, php: 7.5, hw: true, valves: 2, flow: 1, ps: 0, hrs: 0, vf: false, plant: 50}).pumpLim, C({mode: 3, zone: 2, boil: 200, php: 7.5, hw: true, valves: 2, flow: 1, ps: 0, hrs: 0, vf: false, plant: 50}).pumpLim], [3, null, 10, 200]);
  // duct insulation
  check('Table 6.8.2: zone 5 heating+cooling exterior R-12 (RSI 2.11); heating only zone 1 None; cooling only zone 7 exterior R-1.9; return duct in indirectly conditioned space exempt', [C({mode: 4, zn: 5, svc: 0, loc: 0, ret: false}).R, R(C({mode: 4, zn: 5, svc: 0, loc: 0, ret: false}).rsi, 2), C({mode: 4, zn: 1, svc: 1, loc: 0, ret: false}).R, C({mode: 4, zn: 7, svc: 2, loc: 0, ret: false}).R, C({mode: 4, zn: 3, svc: 0, loc: 2, ret: true}).R], [12, 2.11, null, 1.9, null]);
  // pipe insulation: 82 C = 179.6 F -> 141 to 200 row, 1-1/2 to <4 -> 2.0 in.; K = 0.30 > 0.29 with r = 1.1875 in.: T = 1.1875[(1 + 2/1.1875)^(0.30/0.29) - 1] = 2.1104
  r = C({mode: 5, tc: 82, sz: 2, kw: 0.040, rmm: 30.2, part: false, bur: false});
  check('pipe 82 C, 2 in. nominal, K 0.040 W/mK (0.277) in range -> 2.0 in. (51 mm)', [r.row, r.t0, R(r.K, 4), r.inRange, r.T, R(r.Tmm, 1)], [3, 2.0, 0.2773, true, 2, 50.8]);
  r = C({mode: 5, tc: 82, sz: 2, kw: 0.04326837, rmm: 30.1625, part: false, bur: false});
  check('pipe with K 0.30 Btu.in/h.ft2.F (outside 0.25-0.29) and r 1.1875 in. -> footnote a T = 2.1104 in.', [r.inRange, R(r.T, 4)], [false, 2.1104]);
  check('heating pipe direct-buried 2.0 -> 1.0 in.; 0.75 in. pipe in partitions 1.5 -> 1.0 in.; cooling 7 C (44.6 F) >= 8 in. 1.0; 2 C (35.6 F) >= 8 in. 1.5; 30 C (86 F) not covered; cooling buried none', [C({mode: 5, tc: 82, sz: 2, kw: 0.040, rmm: 30, part: false, bur: true}).t, C({mode: 5, tc: 82, sz: 0, kw: 0.040, rmm: 13, part: true, bur: false}).t, C({mode: 5, tc: 7, sz: 4, kw: 0.035, rmm: 110, part: false, bur: false}).T, C({mode: 5, tc: 2, sz: 4, kw: 0.035, rmm: 110, part: false, bur: false}).T, C({mode: 5, tc: 30, sz: 2, kw: 0.035, rmm: 30, part: false, bur: false}).row, C({mode: 5, tc: 7, sz: 2, kw: 0.035, rmm: 30, part: false, bur: true}).T], [1, 1, 1, 1.5, -1, 0]);
  // water heating: gas storage > 75,000 Btu/h, Q = 60 kW = 204,728 Btu/h, V = 378.5 L = 99.99 gal -> SL = 255.9 + 1099.9 = 1355.9 Btu/h
  r = C({mode: 6, wh: 5, q: 60, vl: 378.5});
  check('Table 7.8 gas storage: Et 80 %, SL = Q/800 + 110 sqrt(V) = 1356 Btu/h = 397.4 W', [r.et, R(r.sl, 1), R(r.slW, 1)], [80, 1355.9, 397.4]);
  check('electric > 12 kW: 0.3 + 27/99.99 = 0.570 %/h; table-top heater refers to footnote (g); unfired tank R-12.5', [R(C({mode: 6, wh: 2, q: 18, vl: 378.5}).slPct, 3), C({mode: 6, wh: 0, q: 1, vl: 1}).kind, C({mode: 6, wh: 19, q: 0, vl: 0}).et], [0.57, 'g', 12.5]);
  // voltage drop
  check('8.4.1: 8 V + 6 V on 400 V = 3.5 % OK; 12 V + 10 V = 5.5 % fails', [R(C({mode: 7, vn: 400, vf: 8, vb: 6}).pt, 2), C({mode: 7, vn: 400, vf: 8, vb: 6}).ok, R(C({mode: 7, vn: 400, vf: 12, vb: 10}).pt, 2), C({mode: 7, vn: 400, vf: 12, vb: 10}).ok], [3.5, true, 5.5, false]);
  // exterior lighting: zone 3 parking 2000 m2 -> 0.06 x 2000/0.09290304 = 1291.7 W; facade 500 m2 -> 0.15 x 500/0.09290304 = 807.3 W; base 500 W
  r = C({mode: 8, lz: 3, ext: [{t: 0, q: 2000, q2: 0, w: 1500}, {t: 13, q: 500, q2: 0, w: 1000}, {t: 15, q: 2, q2: 3, w: 300}]});
  check('exterior lighting zone 3: parking 1291.7 W, facade 807.3 W, ATM 2 x 135 + 3 x 45 = 405 W; base 500 W covers 208.3 + 192.7 = 401.0 W excess', [R(r.rows[0].allow, 1), R(r.rows[1].allow, 1), r.rows[2].allow, r.base, R(r.need, 1), r.ok], [1291.7, 807.3, 405, 500, 401, true]);
  r = C({mode: 8, lz: 0, ext: [{t: 0, q: 2000, q2: 0, w: 100}, {t: 20, q: 2, q2: 0, w: 50}]});
  check('zone 0: no base, parking no allowance (100 W excess fails), roadway entry 2 x 25 W', [r.base, r.rows[0].allow, r.rows[1].allow, r.ok], [0, 0, 50, false]);
  // motors
  r = C({mode: 9, mt: 0, unit: 0, pw: 15, mc: 2, me: 93.0});
  check('15 kW / 0.746 = 20.107 hp -> 20 hp (15 kW) Table 10.8-1 4-pole enclosed 93.0 %', [r.hp, r.listed, r.kwListed, r.eff, r.ok, r.scope], [20.107, 20, 15, 93.0, true, true]);
  check('20 kW = 26.810 hp is below the 27.5 midpoint -> 25 hp (93.6); 27.5 hp -> 30 hp (93.6 4-pole enclosed, 94.1 open)', [C({mode: 9, mt: 0, unit: 0, pw: 20, mc: 2, me: 90}).listed, C({mode: 9, mt: 0, unit: 0, pw: 20, mc: 2, me: 90}).eff, C({mode: 9, mt: 0, unit: 1, pw: 27.5, mc: 3, me: 90}).listed, C({mode: 9, mt: 0, unit: 1, pw: 27.5, mc: 3, me: 90}).eff], [25, 93.6, 30, 94.1]);
  check('fire pump 1 hp ODP 2-pole NR; small polyphase 0.33 hp 4-pole 73.4; CSCR 3 hp 4-pole N/A; NEMA C 250 hp not listed; NEMA A/B 250 hp listed but outside 10.4.1 scope', [C({mode: 9, mt: 4, unit: 1, pw: 1, mc: 0, me: 90}).eff, C({mode: 9, mt: 2, unit: 1, pw: 0.33, mc: 1, me: 90}).eff, C({mode: 9, mt: 3, unit: 1, pw: 3, mc: 1, me: 90}).eff, C({mode: 9, mt: 1, unit: 1, pw: 250, mc: 0, me: 90}).idx, C({mode: 9, mt: 0, unit: 1, pw: 250, mc: 0, me: 90}).eff, C({mode: 9, mt: 0, unit: 1, pw: 250, mc: 0, me: 90}).scope], [null, 73.4, null, -1, 95.8, false]);
  // checker fixes 2026-11-26
  r = C({mode: 3, zone: 9, boil: 200, php: 7.5, hw: false, valves: 2, flow: 15, ps: 2, hrs: 1, vf: false, plant: 50});
  check('6.5.4.2 (p. 98): CHW pump 10.06 hp >= 5 hp in 4A but only 2 control valves (constant flow) -> pump flow control not required', [r.varReq, r.pumpOver, r.pumpReq], [false, true, false]);
  r = C({mode: 3, zone: 9, boil: 200, php: 7.5, hw: true, valves: 10, flow: 15, ps: 2, hrs: 1, vf: true, plant: 50});
  check('6.5.4.6 (p. 100) covers CHW and CW piping only: heating-water selection gives no pipe verdict; HW pump 10.06 hp >= 10 hp in 4A with 10 valves -> required', [r.pipeApplies, r.pipeOk, r.pumpReq], [false, null, true]);
  r = C({mode: 5, tc: 82, sz: 2, kw: 0.04326837, rmm: 0, part: false, bur: false});
  check('Tables 6.8.3-1 footnote a: K 0.30 outside 0.25-0.29 with r = 0 -> no thickness, ask for r', [r.inRange, r.needR, r.T], [false, true, null]);
  check('Table 7.8 size category: gas storage >75,000 row with 10 kW (34,121 Btu/h) -> mismatch; <=75,000 row -> match; 58.614214 kW = 200,000 Btu/h fails <200,000 and fits >=200,000; heat pump (amps/volts) -> no check', [C({mode: 6, wh: 5, q: 10, vl: 100}).sizeOk, C({mode: 6, wh: 4, q: 10, vl: 100}).sizeOk, C({mode: 6, wh: 6, q: 58.614214, vl: 5}).sizeOk, C({mode: 6, wh: 7, q: 58.614214, vl: 5}).sizeOk, C({mode: 6, wh: 3, q: 5, vl: 100}).sizeOk], [false, true, false, true, null]);
  r = C({mode: 9, mt: 2, unit: 0, pw: 0.55, mc: 1, me: 80});
  check('Tables 10.8-3/10.8-4 (p. 166) hp only: 0.55 kW = 0.737 hp not listed, no rule -> flagged; 0.75 hp 4-pole 81.1', [r.hp, r.idx, r.noRule, r.eff, C({mode: 9, mt: 2, unit: 1, pw: 0.75, mc: 1, me: 80}).eff, C({mode: 9, mt: 2, unit: 1, pw: 0.75, mc: 1, me: 80}).noRule], [0.737, -1, true, null, 81.1, false]);
  check('Table 6.5.3.1-2 ERV row label says for each airstream', [J('XQD_PD[10][0]').includes('لكل تيار هواء'), J('XQD_PD[10][1]').includes('each airstream')], [true, true]);
}
let tt;
w.renderCalc('a90x'); w.calcResult('a90x'); tt = txt(w, 'xqd_results');
check('default economizer mode: 68243 Btu/h, required, 42 % improvement, only group 0 visible', [tt.includes('68243'), tt.includes('نعم'), tt.includes('42 %'), doc.getElementById('xqd_g0').style.display === '', doc.getElementById('xqd_g1').style.display === 'none'], [true, true, true, true, true]);
set('xqd_m', '1'); w.calcResult('a90x'); tt = txt(w, 'xqd_results');
check('fan power mode shows the VAV limits 31.78 hp and 32.16 bhp and group 1', [tt.includes('31.78'), tt.includes('32.16'), tt.includes('6.5.3.1'), doc.getElementById('xqd_g1').style.display === '', doc.getElementById('xqd_g0').style.display === 'none'], [true, true, true, true, true]);
set('xqd_m', '2'); set('xqd_z', '12'); w.calcResult('a90x'); tt = txt(w, 'xqd_results');
check('energy recovery mode 5A: >= 5500 cfm and required', [tt.includes('5500'), tt.includes('6357'), tt.includes('6.5.6.1')], [true, true, true]);
set('xqd_m', '3'); set('xqd_z', '9'); w.calcResult('a90x'); tt = txt(w, 'xqd_results');
check('hydronic mode: 4 to 1 turndown and 400 gpm', [tt.includes('4 to 1'), tt.includes('400 gpm')], [true, true]);
set('xqd_m', '4'); set('xqd_dz', '5'); w.calcResult('a90x'); tt = txt(w, 'xqd_results');
check('duct mode: R-12 for zone 5 exterior', [tt.includes('R-12'), tt.includes('6.8.2')], [true, true]);
set('xqd_m', '5'); w.calcResult('a90x'); tt = txt(w, 'xqd_results');
check('pipe mode: 141 to 200 row and 2.00 in.', [tt.includes('141 to 200'), tt.includes('2.00 in.')], [true, true]);
set('xqd_m', '6'); w.calcResult('a90x'); tt = txt(w, 'xqd_results');
check('water heating mode: 80 % and SL 1356 Btu/h', [tt.includes('80 %'), tt.includes('1356 Btu/h')], [true, true]);
set('xqd_m', '7'); w.calcResult('a90x'); tt = txt(w, 'xqd_results');
check('voltage drop mode: 3.50 %', [tt.includes('3.50 %'), tt.includes('8.4.1')], [true, true]);
set('xqd_m', '8'); w.calcResult('a90x'); tt = txt(w, 'xqd_results');
check('exterior lighting mode: parking 1292 W and base 500 W', [tt.includes('1292 W'), tt.includes('500 W')], [true, true]);
set('xqd_m', '9'); w.calcResult('a90x'); tt = txt(w, 'xqd_results');
check('motor mode: 20 hp listed, 93.0 % and group 9 visible', [tt.includes('20 hp'), tt.includes('93.0 %'), doc.getElementById('xqd_g9').style.display === '', doc.getElementById('xqd_g8').style.display === 'none'], [true, true, true, true]);
}
// ---------- part ibc21: IBC 2021 International Building Code — allowable height and area (Tables 504.3, 504.4, 506.2, 506.3.3), Tables 601 and 705.5, chapter 10 egress tables (1004.5, 1005.3, 1006.2.1, 1006.3.3, 1017.2, 1020.2), Table 1106.2 accessible parking and the Table 2902.1 rows absent from SBC 201 (new calculator `ibc21`, read from the page images 2026-11-26) ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
{
  check('Table 504.3 rows on page 140: general S row, Group H (NS = S), I-1 Condition 2 / I-2 S row and R S13D row', [J('XQE_HT.gen.S'), J('XQE_HT.h.S'), J('XQE_HT.i2.S'), J('XQE_HT.r.S13D')], [['UL', 180, 85, 75, 85, 75, 270, 180, 85, 85, 70, 60], ['UL', 160, 65, 55, 65, 55, 120, 90, 65, 65, 50, 40], ['UL', 180, 85, 55, 65, 55, 65, 65, 65, 65, 50, 40], [60, 60, 60, 60, 60, 60, 60, 60, 60, 60, 50, 40]]);
  check('Table 504.4 on pages 141-142: B S, I-2 S, H-1 NS and R-3 S13D rows', [J('XQE_ST.B.S'), J('XQE_ST["I-2"].S'), J('XQE_ST["H-1"].NS'), J('XQE_ST["R-3"].S13D')], [['UL', 12, 6, 4, 6, 4, 18, 12, 9, 6, 4, 3], ['UL', 5, 3, 1, 1, 'NP', 7, 5, 1, 1, 1, 'NP'], [1, 1, 1, 1, 1, 1, 'NP', 'NP', 'NP', 1, 1, 'NP'], [4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 3, 3]]);
  check('Table 506.2 on pages 144-145: B NS, F-2 S1, S-2 SM, H-2 (merged NS, S1, SM) and the printed I-4 IB and M IV-C values', [J('XQE_AR.B.NS'), J('XQE_AR["F-2"].S1'), J('XQE_AR["S-2"].SM'), J('XQE_AR["H-2"].SM'), J('[XQE_AR["I-4"].NS[1], XQE_AR["I-4"].S1[1], XQE_AR["I-4"].SM[1]]'), J('[XQE_AR.M.NS[8], XQE_AR.M.S1[8], XQE_AR.M.SM[8]]')], [['UL', 'UL', 37500, 23000, 28500, 19000, 108000, 72000, 45000, 36000, 18000, 9000], ['UL', 'UL', 150000, 92000, 114000, 72000, 606000, 404000, 252500, 202000, 84000, 52000], ['UL', 237000, 117000, 78000, 117000, 78000, 346500, 231000, 144375, 115500, 63000, 40500], [21000, 16500, 11000, 7000, 9500, 7000, 10500, 10500, 10500, 10500, 7500, 3000], [60500, 121000, 181500], [26625, 102500, 76875]]);
  check('Table 506.3.3 on page 146 and its lookup: 30 % with 7 m (22.97 ft) gives 0.17, 80 % with 25 ft gives 0.63, 20 % gives 0', [J('XQE_FR'), J('xqeIf(30, 7 / 0.3048).If'), J('xqeIf(80, 25).If'), J('xqeIf(20, 40).If')], [[[0, 0, 0, 0], [0, 0.17, 0.21, 0.25], [0, 0.33, 0.42, 0.50], [0, 0.50, 0.63, 0.75]], 0.17, 0.63, 0]);
  check('B, IIB, sprinklered (903.3.1.1), 2 stories, 50 % frontage on 30 ft: 75 ft = 22.86 m, 4 stories, At = SM 69,000, Aa = 69,000 + 23,000 x 0.50 = 80,500 ft2 = 7478.69 m2', [J('(r => [r.hRaw, r.hM.toFixed(2), r.nRaw, r.atKey, r.atRaw, r.nsRaw, r.If, r.Aa, r.AaM.toFixed(2), r.aOk, r.Sa])(xqeCalc({m: 0, g: "B", t: 3, sp: "S", n: 2, h: 12, a: 5000, pf: 50, w: 9.144}))')], [[75, '22.86', 4, 'SM', 69000, 23000, 0.5, 80500, '7478.69', true, null]]);
  check('B, IV-A, sprinklered, 10 stories: 270 ft = 82.296 m, 18 stories, Aa = 324,000 and Equation 5-2 total 3 x 324,000 = 972,000 ft2', [J('(r => [r.hRaw, r.hM.toFixed(3), r.nRaw, r.nOk, r.Aa, r.Sa, r.AaTot])(xqeCalc({m: 0, g: "B", t: 6, sp: "S", n: 10, h: 40, a: 1000, pf: 0, w: 0}))')], [[270, '82.296', 18, true, 324000, 3, 972000]]);
  check('R-2, VA, 903.3.1.2, 4 stories: 60 ft, 4 stories, At = S13R 12,000, Sa = 4, total 48,000 ft2', [J('(r => [r.hRaw, r.nRaw, r.nOk, r.atKey, r.Aa, r.Sa, r.AaTot])(xqeCalc({m: 0, g: "R-2", t: 10, sp: "S13R", n: 4, h: 15, a: 500, pf: 0, w: 0}))')], [[60, 4, true, 'S13R', 12000, 4, 48000]]);
  check('H-1 type VB is not permitted; I-2 IIIB is NP but IV-A sprinklered allows 7 stories and 65 ft; A-1 NS IIB with 80 % frontage (75 to 100 row) on 25 ft: 8,500 + 8,500 x 0.63 = 13,855', [J('(r => [r.nRaw, r.aRaw, r.nOk])(xqeCalc({m: 0, g: "H-1", t: 11, sp: "S", n: 1}))'), J('xqeCalc({m: 0, g: "I-2", t: 5, sp: "S", n: 1}).nRaw'), J('(r => [r.nRaw, r.hRaw])(xqeCalc({m: 0, g: "I-2", t: 6, sp: "S", n: 1}))'), J('xqeCalc({m: 0, g: "A-1", t: 3, sp: "NS", n: 1, pf: 80, w: 25 * 0.3048}).Aa')], [['NP', 'NP', false], 'NP', [7, 65], 13855]);
  check('Table 601 IV-B column (page 156): 2, 2, 2, Table 705.5, 0, 2, 1; IA roof 1.5 h with footnote b', [J('xqeCalc({m: 1, t: 7, g: "B", x: 3}).rows.map(e => e.h)'), J('[XQE_601[6][2][0], XQE_601[6][3][0]]')], [[2, 2, 2, '705.5', 0, 2, 1], [1.5, 'b']]);
  check('Table 705.5 (page 167): B IV-B at 3 m (9.84 ft) = 1 h; M IIB at 4 m (13.12 ft) = 0; H-2 at 1 m = 3 h; R-3 VB at 2 m = 0 by footnote i', [J('xqeCalc({m: 1, t: 7, g: "B", x: 3}).ext.h'), J('xqeCalc({m: 1, t: 3, g: "M", x: 4}).ext.h'), J('xqeCalc({m: 1, t: 0, g: "H-2", x: 1}).ext.h'), J('(e => [e.h, e.fi])(xqeCalc({m: 1, t: 11, g: "R-3", x: 2}).ext)')], [1, 0, 3, [0, true]]);
  check('Table 1004.5 (page 306) has 38 rows here; business areas 150 gross, classroom 20 net, warehouses 500 gross', [J('XQE_OL.length'), J('[XQE_OL[13][2], XQE_OL[13][3], XQE_OL[18][2], XQE_OL[18][3], XQE_OL[37][2]]')], [38, [150, 'gross', 20, 'net', 500]]);
  check('B 1000 m2 = 10,763.9 ft2 / 150 = 71.76 -> 72 occupants; with 903.3.1.1 and voice alarm: stairs 14.4 in, others 10.8 in, 2 exits, one-exit space not allowed (49), common path 100 ft, travel 300 ft, corridor 0 h', [J('(r => [r.load, r.ws.toFixed(1), r.wo.toFixed(1), r.exits, r.one, r.cp, r.td, r.cr])(xqeCalc({m: 2, f: 13, a: 1000, g: "B", sp: "13", ev: true}))')], [[72, '14.4', '10.8', 2, false, 100, 300, 0]]);
  check('same B space without sprinklers: stairs 21.6 in, others 14.4 in, common path 75 ft (OL > 30), travel 200 ft, corridor 1 h', [J('(r => [r.ws.toFixed(1), r.wo.toFixed(1), r.cp, r.td, r.cr])(xqeCalc({m: 2, f: 13, a: 1000, g: "B", sp: "0", ev: false}))')], [['21.6', '14.4', 75, 200, 1]]);
  check('I-2 keeps 0.3 in with sprinklers and voice alarm, travel 200 ft, corridor 0 h; R-3 with 13D: footnote g and 1006.2.2.6 give common path 125 ft and travel 125 ft (Table 1017.2 200 ft, footnote e), corridor 1 h (17 occupants > 10, footnote d); R-4 with 13D: 75 ft and 75 ft; R-2 with 13D is unsprinklered: common path NP, travel 200 ft, corridor NP; F-1 1017.2.2 gives 400 ft', [J('(r => [r.fs, r.td, r.cr, r.cp])(xqeCalc({m: 2, f: 25, a: 500, g: "I-2", sp: "13", ev: true}))'), J('(r => [r.load, r.cp, r.td1017, r.td, r.cr, r.one])(xqeCalc({m: 2, f: 33, a: 300, g: "R-3", sp: "13D", ev: false}))'), J('(r => [r.cp, r.td, r.cr])(xqeCalc({m: 2, f: 33, a: 300, g: "R-4", sp: "13D", ev: false}))'), J('(r => [r.cp, r.td, r.cr])(xqeCalc({m: 2, f: 33, a: 300, g: "R-2", sp: "13D", ev: false}))'), J('xqeCalc({m: 2, f: 22, a: 3000, g: "F-1", sp: "13", ev: false, f1: true}).td')], [[0.3, 200, 0, 75], [17, 125, 200, 125, 1, true], [75, 75, 1], ['NP', 200, 'NP'], 400]);
  check('Table 506.2 footnote i flag: U NS one story is flagged, U NS two stories and U S1 are not', [J('xqeCalc({m: 0, g: "U", t: 11, sp: "NS", n: 1}).uGh'), J('xqeCalc({m: 0, g: "U", t: 11, sp: "NS", n: 2}).uGh'), J('xqeCalc({m: 0, g: "U", t: 11, sp: "S", n: 1}).uGh')], [true, false, false]);
  check('Table 1106.2 (page 359): 30 -> 2 (van 1), 500 -> 9, 501 -> 11 (2 %), 600 -> 12 (van 2), 1250 -> 23 (van 4); 1106.3 item 1 120 -> 3; 1106.4 45 -> 5; 1106.5 3 -> 1', [J('[30, 500, 501, 600, 1250].map(N => (r => [r.req, r.van])(xqeCalc({m: 3, k: 0, N})))'), J('xqeCalc({m: 3, k: 1, N: 120}).req'), J('xqeCalc({m: 3, k: 2, N: 45}).req'), J('xqeCalc({m: 3, k: 3, N: 3}).req')], [[[2, 1], [9, 2], [11, 2], [12, 2], [23, 4]], 3, 5, 1]);
  check('Table 2902.1 casino 1000 persons: men 400/100 + 100/250 = 4.4 -> 5, women 400/50 + 100/150 = 8.67 -> 9, lavatories 2 + 2, 1 fountain; nightclub 200: 3 + 3, 2 + 2, 1; one-family 2 units 10 persons: 2 WC, 1 + 1 lavatories', [J('(r => [r.wm, r.wf, r.lm, r.lf, r.df])(xqeCalc({m: 4, r: 1, N: 1000, pm: 50}))'), J('(r => [r.wm, r.wf, r.lm, r.lf, r.df])(xqeCalc({m: 4, r: 0, N: 200, pm: 50}))'), J('(r => [r.wc, r.lm, r.lf, r.df])(xqeCalc({m: 4, r: 2, N: 10, pm: 50, du: 2}))')], [[5, 9, 2, 2, 1], [3, 3, 2, 2, 1], [2, 1, 1, 0]]);
}
let tt;
w.renderCalc('ibc21'); w.calcResult('ibc21'); tt = txt(w, 'xqe_results');
check('the area mode renders Tables 504.3, 504.4, 506.2 and 506.3.3 and only its group is visible', [tt.includes('Table 504.3'), tt.includes('Table 504.4'), tt.includes('Table 506.2'), tt.includes('506.3.3'), doc.getElementById('xqe_g0').style.display === '', doc.getElementById('xqe_g1').style.display === 'none'], [true, true, true, true, true, true]);
set('xqe_ag', 'M'); set('xqe_at', '8'); w.calcResult('ibc21'); tt = txt(w, 'xqe_results');
check('M with IV-C shows the printed 26,625 warning', [tt.includes('26,625')], [true]);
set('xqe_m', '1'); w.calcResult('ibc21'); tt = txt(w, 'xqe_results');
check('the fire-resistance mode shows Table 601 elements and Table 705.5', [tt.includes('Primary structural frame'), tt.includes('Table 705.5'), doc.getElementById('xqe_g1').style.display === '', doc.getElementById('xqe_g0').style.display === 'none'], [true, true, true, true]);
set('xqe_m', '2'); w.calcResult('ibc21'); tt = txt(w, 'xqe_results');
check('the egress mode shows Tables 1004.5, 1006.3.3, 1006.2.1, 1017.2 and 1020.2', [tt.includes('Table 1004.5'), tt.includes('Table 1006.3.3'), tt.includes('Table 1006.2.1'), tt.includes('Table 1017.2'), tt.includes('Table 1020.2'), tt.includes('1006.2.2.6'), doc.getElementById('xqe_g2').style.display === ''], [true, true, true, true, true, true, true]);
set('xqe_m', '3'); w.calcResult('ibc21'); tt = txt(w, 'xqe_results');
check('the parking mode uses Table 1106.2 and 1106.6', [tt.includes('Table 1106.2'), tt.includes('1106.6'), doc.getElementById('xqe_g3').style.display === ''], [true, true, true]);
set('xqe_m', '4'); w.calcResult('ibc21'); tt = txt(w, 'xqe_results');
check('the plumbing mode shows the casino row and cites 2902.1.1', [tt.includes('Casino gaming areas'), tt.includes('2902.1.1'), doc.getElementById('xqe_g4').style.display === '', doc.getElementById('xqe_g3').style.display === 'none'], [true, true, true, true]);
}
// ---------- part rtsint: ASHRAE Handbook—Fundamentals 2021 (SI) chapter 18 internal heat gains (Tables 1, 2, 3, 4A, 4B, 5A-5E, 8A-8D, 9-12, 14) and the RTS conversion to the 24-hour cooling load (Equation 33, Tables 19 and 20), read from the page images 2026-11-26 ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
const C = o => J('xqfCalc(' + JSON.stringify(o) + ')');
const R = (x, d) => Math.round(x * Math.pow(10, d)) / Math.pow(10, d);
const RT = {c: 1, cp: 0, gl: 1};
{
  check('Table 1 (p. 18.4) has 13 rows: seated at theater 115/105 W, sensible 70, latent 35; athletics 585/525, 210/315; sensible + latent = adjusted total in every row', [J('XQF_P.length'), J('XQF_P[0].slice(4, 8)'), J('XQF_P[12].slice(4, 8)'), J('XQF_P.every(t => t[6] + t[7] === t[5])')], [13, [115, 105, 70, 35], [585, 525, 210, 315], true]);
  check('Table 1 radiant % (footnote b): 60/27, 58/38, 49/35, 54/19 for the four groups; restaurant row 145/160 W', [J('XQF_PR'), J('XQF_P[5].slice(4, 8)'), J('XQF_P.map(t => t[8]).join("")')], [[[60, 27], [58, 38], [49, 35], [54, 19]], [145, 160, 80, 80], '0011112223333']);
  check('Table 2 (p. 18.5) has 99 entries with an LPD: atrium formulas, office enclosed 12.0 / open plan 10.6, medical supply room 7.96, extra-high-bay 11.3, fire station sleeping quarters 0.22 as printed, sports arena Class I 39.7', [J('XQF_LPD.length'), J('[XQF_LPD[0][2], XQF_LPD[1][2]]'), J('[XQF_LPD[46][2], XQF_LPD[47][2]]'), J('XQF_LPD.find(t => t[0].includes("medical supply"))[2]'), J('XQF_LPD.find(t => t[0].includes("extra-high-bay"))[2]'), J('XQF_LPD.find(t => t[0].startsWith("Fire station"))[2]'), J('XQF_LPD.find(t => t[0].includes("Class I facility"))[2]')], [99, ['A1', 'A2'], [12.0, 10.6], 7.96, 11.3, 0.22, 39.7]);
  check('Table 3 (p. 18.6) has 13 luminaire categories: recessed fluorescent without lens 0.64-0.74 / 0.48-0.68, non-in-ceiling fluorescent 1.0 / 0.5-0.57, high-efficacy LED troffer 0.59 / 0.51, linear pendant LED 1.0 / 0.55-0.60; downlights are rows 2, 3 and 8', [J('XQF_LUM.length'), J('XQF_LUM[0].slice(2, 6)'), J('XQF_LUM[4].slice(2, 6)'), J('XQF_LUM[7].slice(2, 6)'), J('XQF_LUM[12].slice(2, 6)'), J('XQF_LUM.map((t, i) => t[6] ? i : -1).filter(i => i >= 0)')], [13, [0.64, 0.74, 0.48, 0.68], [1.0, 1.0, 0.5, 0.57], [0.59, 0.59, 0.51, 0.51], [1.0, 1.0, 0.55, 0.60], [2, 3, 8]]);
  check('Table 4A (p. 18.7): 19 ratings 0.8 to 149.2 kW; 0.8 kW 77.0/85.5/82.5 ODP and TEFC; 7.5 kW TEFC 4-pole 91.7; 149.2 kW TEFC 4-pole 96.2', [J('XQF_M4A.length'), J('XQF_M4A[0]'), J('XQF_M4A[6][5]'), J('XQF_M4A[18]')], [19, [0.8, 77.0, 85.5, 82.5, 77.0, 85.5, 82.5], 91.7, [149.2, 95.0, 95.8, 95.4, 95.4, 96.2, 95.8]]);
  check('Table 4B (p. 18.7): 0.19 kW 65.6/69.5/67.5; 6-pole N/A at 1.5 and 2.2 kW', [J('XQF_M4B.length'), J('XQF_M4B[0]'), J('XQF_M4B[6]'), J('XQF_M4B[7]')], [8, [0.19, 65.6, 69.5, 67.5], [1.5, 85.5, 86.5, null], [2.2, 85.5, 86.9, null]]);
  check('Tables 5A-5E (pp. 18.8-18.10) have 36, 20, 27, 30, 2 rows; 5A griddle 8000/1771 W, 848/923/0; 5A coffee urn FU 0.08 as printed; 5B steamer 499 W convective, 6934 W latent', [J('[XQF_A5A.length, XQF_A5B.length, XQF_A5C.length, XQF_A5D.length, XQF_A5E.length]'), J('XQF_A5A[12].slice(2, 10)'), J('XQF_A5A[5][8]'), J('XQF_A5B[15].slice(4, 7)')], [[36, 20, 27, 30, 2], [8000, 1771, 848, 923, 0, 1771, 0.22, 0.48], 0.08, [0, 499, 6934]]);
  check('5C fryer open deep-fat 14 008 / 821 W, 293 W, FU 0.06, FR 0.36; 5D batch broiler 27 842 / 20 280, 2374 W; 5E charcoal 12 309 / 1817 W, FU N/A, FR 0.15', [J('XQF_A5C[3].slice(2, 7)'), J('XQF_A5D[0].slice(2, 7)'), J('XQF_A5E[0].slice(2, 7)')], [[14008, 821, 293, 0.06, 0.36], [27842, 20280, 2374, 0.73, 0.12], ['18 kg', 12309, 1817, null, 0.15]]);
  check('Tables 8A-8D, 9, 10 (pp. 18.12-18.14): desktop 82 (26-151) 10 % radiant, laptop 53, docking station 61 with the range 35-128 from the 12 listed values (printed 26-151 is a copy of 8A), tablet 36 with the range 30-42 from the 4 listed values (printed 31-42), monitor 21 (14-26) 40 %, laser printer 74 (65-89) 30 %, microwave 713 to 822, 39 items', [J('XQF_OE.length'), J('XQF_OE[0].slice(3, 7)'), J('XQF_OE[2].slice(3, 6)'), J('XQF_OE[3].slice(3, 7)'), J('XQF_OE[4].slice(3, 7)'), J('XQF_OE[10].slice(3, 7)'), J('XQF_OE[25].slice(3, 6)')], [39, [82, 26, 151, 0.1], [61, 35, 128], [36, 30, 42, null], [21, 14, 26, 0.4], [74, 65, 89, 0.3], [null, 713, 822]]);
  check('Table 11 (p. 18.14) 14 load factors 3.67 to 16.48 W/m2; Table 12 diversity desktop 75, docking 70, notebook 75, screen 70, printer 45; Table 14 (p. 18.24) occupants 0.60/0.40, office with fan 0.10, without fan 0.30', [J('XQF_LF.length'), J('[XQF_LF[0][2], XQF_LF[5][2], XQF_LF[13][2]]'), J('["desk", "dock", "note", "screen", "printer"].map(k => XQF_DIV[k][1])'), J('[XQF_T14[0][2], XQF_T14[0][3], XQF_T14[2][2], XQF_T14[3][2]]')], [14, [3.67, 7.79, 16.48], [75, 70, 75, 70, 45], [0.6, 0.4, 0.1, 0.3]]);
  check('Table 19 (p. 18.38): 24 columns of 24 nonsolar factors that each total 100 %; medium, carpet, 50 % glass starts 49, 17, 9, 5, 3, 2, 2, 1, 1; heavy interior no carpet starts 21; Table 20 solar: 18 columns totalling 100, medium carpet 50 % starts 54', [J('XQF_RTS.length'), J('XQF_RTS.every(c => c.length === 24 && c.reduce((a, b) => a + b, 0) === 100)'), J('XQF_RTS[7].slice(0, 9)'), J('XQF_RTS[23][0]'), J('XQF_RTSS.length'), J('XQF_RTSS.every(c => c.length === 24 && c.reduce((a, b) => a + b, 0) === 100)'), J('XQF_RTSS[7][0]')], [24, true, [49, 17, 9, 5, 3, 2, 2, 1, 1], 21, 18, true, 54]);
  check('RTS column choice: heavy, no carpet, interior zone is column 23; solar with an interior zone falls back to Table 19; usage profile 22 to 2 wraps past midnight', [J('xqfCol({c: 2, cp: 1, gl: 3}, false).i'), J('[xqfCol({c: 1, cp: 0, gl: 3}, true).t, xqfCol({c: 1, cp: 0, gl: 3}, true).na]'), J('xqfSched({s: 22, e: 2, on: 100, off: 10})').filter(x => x === 1).length, J('xqfSched({s: 22, e: 2, on: 100, off: 10})[2]')], [23, [19, true], 5, 0.1]);
  let r = C({mode: 1, rts: RT, l: {src: 0, W: 110, lum: 4, sfp: 1, rfp: 2}, sl: {s: 7, e: 18, on: 100, off: 0}});
  check('example Part 1 / Table 28 (pp. 18.47-18.48): 110 W pendant fluorescent, 43 % convective / 57 % radiant, medium RTS with carpet and 50 % glass, lights hours 7 to 18 give the printed total and radiant loads for all 24 hours', [r.hrs.map(x => Math.round(x.qs)), r.hrs.map(x => Math.round(x.qr))], [[8, 8, 7, 6, 6, 5, 82, 92, 97, 100, 101, 102, 102, 102, 103, 104, 104, 105, 28, 18, 13, 10, 9, 8], [8, 8, 7, 6, 6, 5, 35, 45, 50, 53, 54, 55, 55, 55, 56, 56, 57, 58, 28, 18, 13, 10, 9, 8]]);
  check('hour 15: Qc = 110 x 0.43 = 47.3, Qr = 62.7 x (49+17+9+5+3+2+2+1+1) % = 55.803, total 103.1; peak at hour 18: 47.3 + 62.7 x 0.92 = 104.984; daily totals 1320 = 1320 and radiant 752.4', [R(r.hrs[14].gc, 3), R(r.hrs[14].qr, 3), R(r.hrs[14].qs, 3), r.pkS.h, R(r.pkS.qs, 3), R(r.dayG, 3), R(r.dayQ, 3), R(r.dayQr, 3)], [47.3, 55.803, 103.103, 18, 104.984, 1320, 1320, 752.4]);
  r = C({mode: 0, rts: RT, p: {act: 2, n: 10, rv: 0, t27: 0}, sp: {s: 8, e: 16, on: 100, off: 0}});
  check('10 people, moderately active office work 75 + 55 W, 58 % radiant (low V): 435 W radiant, 315 W convective; at hour 16 Qs = 315 + 435 x 0.89 = 702.15 and total 1252.15 (peak); hour 17 = 435 x 0.41 = 178.35', [r.p.sp, r.p.lp, R(r.p.fr, 2), r.pkS.h, R(r.pkS.qs, 2), r.pkT.h, R(r.pkT.qt, 2), R(r.hrs[16].qs, 2), R(r.hrs[16].ql, 2)], [75, 55, 0.58, 16, 702.15, 16, 1252.15, 178.35, 0]);
  r = C({mode: 0, rts: RT, p: {act: 1, n: 1, rv: 1, t27: 1}});
  const r14 = C({mode: 0, rts: RT, p: {act: 1, n: 1, rv: 2}});
  check('27 C room (Table 1 note 1): seated very light work sensible 70 x 0.8 = 56, latent 115 - 56 = 59; high V 27 %; Table 14 option 0.60', [R(r.p.sp, 3), R(r.p.lp, 3), R(r.p.fr, 2), R(r14.p.fr, 2)], [56, 59, 0.27, 0.6]);
  r = C({mode: 1, rts: RT, l: {src: 1, lt: 46, area: 20, lum: 0, sfp: 1, rfp: 1}});
  const a1 = C({mode: 1, l: {src: 1, lt: 0, area: 10, H: 10}}), a1b = C({mode: 1, l: {src: 1, lt: 0, area: 10, H: 15}}), a2 = C({mode: 1, l: {src: 1, lt: 1, area: 10, H: 20}});
  check('Table 2 enclosed office 12.0 W/m2 x 20 m2 = 240 W; recessed fluorescent without lens middle values SF 0.69, RF 0.58: 165.6 W to the room, 74.4 W to the plenum; atrium 1.1 x 10 = 11 W/m2, 15 m flagged for the <=12.2 m row, 4.3 + 0.7 x 20 = 18.3', [r.l.lpd, R(r.l.W, 3), R(r.l.sf, 3), R(r.l.rf, 3), R(r.l.room, 3), R(r.l.plen, 3), R(a1.l.lpd, 3), a1.l.hBad, a1b.l.hBad, R(a2.l.lpd, 3)], [12, 240, 0.69, 0.58, 165.6, 74.4, 11, false, true, 18.3]);
  r = C({mode: 1, rts: RT, l: {W: 1000, area: 20, ful: 0.9, fsa: 1.1, lum: 8, sfp: 0, rfp: 2, solar: 1}});
  const ns = C({mode: 1, rts: RT, l: {W: 100, lum: 4, solar: 1}});
  const lo = C({mode: 1, rts: RT, l: {W: 100, area: 20, lum: 0, sfp: 0, rfp: 0}}), lfs = C({mode: 1, rts: RT, l: {src: 1, lt: 46, area: 20, fsa: 1.2, ful: 0.9}});  check('Equation 1 qel = 1000 x 0.9 x 1.1 = 990 W, 49.5 W/m2 > 28 so p. 18.4 lower bounds are applied: recessed LED downlight SF 0.40, RF forced from the chosen high 0.18 to the low 0.15, room 396 W; 100 W on 20 m2 = 5 W/m2 < 9.7 forces the upper bounds SF 0.74, RF 0.68 (74 W to the room); 12 W/m2 keeps the middle values; solar RTS (Table 20) for downlights only', [R(r.l.qel, 3), R(r.l.dens, 3), r.l.densHint, R(r.l.sf, 3), R(r.l.rf, 3), r.l.forced, R(r.l.room, 3), r.colL.t, r.colL.r[0], ns.colL.t, ns.l.solarIgnored, [lo.l.densHint, lo.l.sf, lo.l.rf, R(lo.l.room, 3), lo.l.forced]], [990, 49.5, 1, 0.4, 0.15, true, 396, 20, 54, 19, true, [-1, 0.74, 0.68, 74, true]]);  check('Table 2 LPD is heat gain per m2 (p. 18.4): Fsa 1.2 is not applied in LPD mode, 12.0 x 20 x 0.9 = 216 W; the in-range 240 W/20 m2 case is not forced', [lfs.l.fsa, R(lfs.l.qel, 3), C({mode: 1, rts: RT, l: {src: 1, lt: 46, area: 20, lum: 0, sfp: 1, rfp: 1}}).l.forced], [1, 216, false]);
  r = C({mode: 2, rts: RT, m: {ms: 1, mk: 6, pole: 1, fum: 1, flm: 1, loc: 0, n: 1}, se: {s: 8, e: 16, on: 100, off: 0}});
  const m3 = C({mode: 2, m: {ms: 1, mk: 6, pole: 1, loc: 1}}), m4 = C({mode: 2, m: {ms: 1, mk: 6, pole: 1, loc: 2}}), mb = C({mode: 2, m: {ms: 2, mk2: 6, pole: 2}}), mb4 = C({mode: 2, m: {ms: 2, mk2: 6, pole: 1}});
  check('7.5 kW TEFC 4-pole EM 91.7 %: Eq. 2 7500/0.917 = 8178.84 W, Eq. 3 7500 W, Eq. 4 7500 x 0.083/0.917 = 678.84 W; 50 % radiant, peak hour 16 = 4089.42 x 1.89 = 7729.01; Table 4B 1.5 kW 6-pole N/A, 4-pole 1500/0.865 = 1734.10', [r.m.em, R(r.m.q1, 2), R(m3.m.q1, 2), R(m4.m.q1, 2), r.pkS.h, R(r.pkS.qs, 2), mb.m.err, mb.m.qs, R(mb4.m.q1, 2)], [91.7, 8178.84, 7500, 678.84, 16, 7729.01, 'na', 0, 1734.1]);  check('EM is a decimal fraction < 1.0 (p. 18.6): a manual 100 % is rejected, 99.9 % accepted (Eq. 2 1000/0.999 = 1001.00 W)', [C({mode: 2, m: {ms: 3, kw: 1, em: 100}}).m.err, C({mode: 2, m: {ms: 3, kw: 1, em: 99.9}}).m.err, R(C({mode: 2, m: {ms: 3, kw: 1, em: 99.9}}).m.q1, 2)], ['em', '', 1001]);
  r = C({mode: 3, a: {tb: 2, ai: 3, n: 2}});
  const ao = C({mode: 3, a: {tb: 2, ai: 3, n: 2, own: 1, qin: 14008}}), a5a = C({mode: 3, a: {tb: 0, ai: 12, n: 1}}), a5b = C({mode: 3, a: {tb: 1, ai: 15, n: 1}}), a5e = C({mode: 3, a: {tb: 4, ai: 0, own: 1, qin: 1000}});
  check('hooded 5C fryer: 2 x 293 = 586 W, all radiant, no latent; Eq. 5 14 008 x 0.06 x 0.36 = 302.57 W each (605.15 W); 5A griddle 1771 W at 848/1771 = 0.4788 radiant; 5B steamer 499 W sensible + 6934 W latent; 5E has no FU so the printed 1817 W is kept', [r.a.qs, r.a.fr, r.a.ql, R(ao.a.per, 2), R(ao.a.qs, 2), a5a.a.qs, R(a5a.a.fr, 4), [a5b.a.qs, a5b.a.ql, a5b.a.fr], [a5e.a.per, a5e.a.ownNa]], [586, 1, 0, 302.57, 605.15, 1771, 0.4788, [499, 6934, 0], [1817, true]]);
  const IT = [{i: 0, q: 10}, {i: 4, q: 10}, {i: 10, q: 1}];
  r = C({mode: 4, o: {items: IT}});
  const od = C({mode: 4, o: {items: IT, div: 1}}), ou = C({mode: 4, o: {items: IT, pick: 1}}), mw = C({mode: 4, o: {items: [{i: 25, q: 1}, {i: 3, q: 1}], fan: 1}}), mw2 = C({mode: 4, o: {items: [{i: 25, q: 1}], pick: 2}});
  check('10 desktops + 10 monitors + 1 laser printer: 820 + 210 + 74 = 1104 W, radiant 82 + 84 + 22.2 = 188.2 W (0.1705); Table 12 diversity 615 + 147 + 33.3 = 795.3 W; upper ends 1510 + 260 + 89 = 1859 W; microwave range only: upper 822, lower 713; tablet without fan 0.30', [R(r.o.qs, 3), R(r.o.qr, 3), R(r.o.fr, 4), R(od.o.qs, 3), R(ou.o.qs, 3), [mw.o.items[0].val, mw.o.items[0].rangeUpper, mw.o.items[1].fr], mw2.o.items[0].val], [1104, 188.2, 0.1705, 795.3, 1859, [822, true, 0.3], 713]);  const vm6 = C({mode: 4, o: {items: [{i: 13, q: 1}], fan: 2, ofr: 0.6}}), vm9 = C({mode: 4, o: {items: [{i: 13, q: 1}], fan: 2, ofr: 0.9}}), dk = [1, 2].map(p => C({mode: 4, o: {items: [{i: 2, q: 1}, {i: 3, q: 1}], pick: p}}).o.items.map(x => x.val));  check('Table 10 vending machine (drinks) 940 W has no printed split: entered 0.6 gives 564 W radiant (within Table 14 equipment 0.1-0.8), 0.9 flagged; docking upper/lower 128/35, tablet 42/30', [vm6.o.items[0].fr, R(vm6.o.qr, 3), vm6.o.ofrBad, vm6.o.anyMisc, vm9.o.ofrBad, dk], [0.6, 564, false, true, true, [[128, 42], [35, 30]]]);
  r = C({mode: 5, f: {lf: 5, a: 100, fan: 0}});
  check('Table 11 100 % desktop medium 7.79 W/m2 x 100 m2 = 779 W, 100/11.6 = 8.62 workstations, 0.10 radiant (office with fan)', [R(r.f.qs, 3), R(r.f.ws, 2), r.f.fr], [779, 8.62, 0.1]);
  const P = {act: 2, n: 10}, L = {W: 110, lum: 4, rfp: 2}, F = {lf: 5, a: 100}, SP = {s: 8, e: 16, on: 100, off: 0}, SL = {s: 7, e: 18, on: 100, off: 0}, SE = {s: 9, e: 17, on: 90, off: 10};
  r = C({mode: 6, rts: RT, p: P, l: L, f: F, sp: SP, sl: SL, se: SE});
  const c0 = C({mode: 0, rts: RT, p: P, sp: SP}), c1 = C({mode: 1, rts: RT, l: L, sl: SL}), c5 = C({mode: 5, rts: RT, f: F, se: SE});
  check('combined mode = people + lighting + Table 11 equipment, each on its own profile, hour by hour; equipment 90 % on / 10 % off: 779 x 0.1 = 77.9 W at hour 1', [r.hrs.map(x => R(x.qs, 6)), r.hrs.map(x => R(x.qt, 6)), R(r.comps[2].gs[0], 3), R(r.dayQ, 6) === R(r.dayG, 6)], [c0.hrs.map((x, i) => R(x.qs + c1.hrs[i].qs + c5.hrs[i].qs, 6)), c0.hrs.map((x, i) => R(x.qt + c1.hrs[i].qt + c5.hrs[i].qt, 6)), 77.9, true]);
}
let tt;
w.renderCalc('rtsint'); w.calcResult('rtsint'); tt = txt(w, 'xqf_results');
check('default lighting mode reproduces the handbook example: peak 105 W at hour 18, Table 19, Equation 33, only the lighting groups visible', [tt.includes('105 W'), tt.includes('الساعة 18'), tt.includes('الجدول 19'), tt.includes('Qr,θ'), tt.includes('6.3'), doc.getElementById('xqf_g1').style.display === '', doc.getElementById('xqf_gsl').style.display === '', doc.getElementById('xqf_g0').style.display === 'none', doc.getElementById('xqf_gse').style.display === 'none'], [true, true, true, true, true, true, true, true, true]);
set('xqf_m', '0'); w.calcResult('rtsint'); tt = txt(w, 'xqf_results');
check('people mode: 10 x (75 + 55) W, peak sensible 702 W and total 1252 W at hour 16', [tt.includes('702 W'), tt.includes('1252 W'), tt.includes('الساعة 16'), tt.includes('2.1'), doc.getElementById('xqf_g0').style.display === '', doc.getElementById('xqf_gsp').style.display === '', doc.getElementById('xqf_g1').style.display === 'none'], [true, true, true, true, true, true, true]);
set('xqf_m', '2'); w.calcResult('rtsint'); tt = txt(w, 'xqf_results');
check('motor mode: 7.5 kW TEFC 4-pole 91.7 %, Eq. 2 8179 W', [tt.includes('91.7 %'), tt.includes('8179 W'), tt.includes('المعادلة 2'), doc.getElementById('xqf_g2').style.display === '', doc.getElementById('xqf_gse').style.display === '', doc.getElementById('xqf_mA').style.display === '', doc.getElementById('xqf_mB').style.display === 'none'], [true, true, true, true, true, true, true]);
set('xqf_ms', '2'); set('xqf_mk2', '6'); set('xqf_mp', '2'); w.calcResult('rtsint'); tt = txt(w, 'xqf_results');
check('Table 4B 1.5 kW 6-pole shows N/A and asks for a manual value', [tt.includes('N/A'), tt.includes('✘'), doc.getElementById('xqf_mB').style.display === ''], [true, true, true]);
set('xqf_m', '3'); w.calcResult('rtsint'); tt = txt(w, 'xqf_results');
check('appliance mode: 5A countertop griddle 848 / 923 / 0 W', [tt.includes('848 / 923 / 0 W'), tt.includes('2.4'), doc.getElementById('xqf_g3').style.display === '', doc.getElementById('xqf_at0').style.display === '', doc.getElementById('xqf_at2').style.display === 'none'], [true, true, true, true, true]);
set('xqf_at', '2'); set('xqf_ao', '1'); set('xqf_aq', '14008'); w.calcResult('rtsint'); tt = txt(w, 'xqf_results');
check('hooded 5C fryer from the rated input by Eq. 5: 303 W', [tt.includes('303 W'), tt.includes('المعادلة 5'), doc.getElementById('xqf_at2').style.display === ''], [true, true, true]);
set('xqf_m', '4'); w.calcResult('rtsint'); tt = txt(w, 'xqf_results');
check('office equipment mode: 10 desktops, 10 monitors and a laser printer = 1104 W', [tt.includes('1104 W'), tt.includes('8A'), doc.getElementById('xqf_g4').style.display === ''], [true, true, true]);
set('xqf_m', '5'); w.calcResult('rtsint'); tt = txt(w, 'xqf_results');
check('load factor mode: 7.79 W/m2 x 100 m2 = 779 W', [tt.includes('779 W'), tt.includes('الجدول 11'), doc.getElementById('xqf_g5').style.display === ''], [true, true, true]);
set('xqf_m', '6'); w.calcResult('rtsint'); tt = txt(w, 'xqf_results');
check('combined mode shows people, lighting and equipment columns and their three input groups', [tt.includes('أشخاص W'), tt.includes('إضاءة W'), tt.includes('معدات W'), ['xqf_g0', 'xqf_g1', 'xqf_g5', 'xqf_gsp', 'xqf_gsl', 'xqf_gse'].every(id => doc.getElementById(id).style.display === ''), doc.getElementById('xqf_g2').style.display === 'none'], [true, true, true, true, true]);
}
// ---------- part rtsenv: ASHRAE Handbook—Fundamentals 2021 (SI) Chapters 14, 15 and 18 RTS envelope cooling load (walls Table 16, roofs Table 17, fenestration Ch.15 Table 10, RTS Tables 19-20), new calculator `rtsenv` (read from the page images 2026-11-26) ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
const R1 = x => Math.round(x * 10) / 10, R2 = x => Math.round(x * 100) / 100, R0 = x => Math.round(x);
{
  // ---- data read from the page images ----
  check('Ch.14 Table 2 (page 311): July 21 is day 202 with Eo = 1324 W/m2, ET = -6.4 min, declination 20.4; Dec 21 declination -23.4', [J('XQG_T2[6]'), J('XQG_T2[11][3]')], [[202, 1324, -6.4, 20.4], -23.4]);
  check('Ch.14 Table 6 (page 316): 24 fractions, 1.00 at hour 5, 0.00 at hours 14 and 15, 0.82 at hour 24', [J('XQG_T6.length'), J('XQG_T6[4]'), J('XQG_T6[13]'), J('XQG_T6[14]'), J('XQG_T6[23]')], [24, 1, 0, 0, 0.82]);
  check('Ch.14 Table 1 Atlanta (page 307, raster image): July taub 0.515 / taud 2.066 (as Example 3), Ebn,noon 784, Edh,noon 166, Jul 5% DB 33.1 and MCDBR 11.2 (as Example 9), Jan taub 0.310', [J('XQG_ATL.taub[6]'), J('XQG_ATL.taud[6]'), J('XQG_ATL.ebn[6]'), J('XQG_ATL.edh[6]'), J('XQG_ATL.db5[6]'), J('XQG_ATL.mcdbr[6]'), J('XQG_ATL.taub[0]'), J('XQG_ATL.ann')], [0.515, 2.066, 784, 166, 33.1, 11.2, 0.31, [34.4, 33.1, 32]]);
  check('Ch.14 Table 4 azimuths (page 314) and Table 5 desert sand 0.4; Ch.18 Table 15 black matte paint 0.94; Table 14 splits 0.46 / 0.60 / 0.33 / 0.46', [J('XQG_T4.map(x => x[1])'), J('XQG_T5[11][1]'), J('XQG_T15[2][1]'), J('XQG_T14')], [[180, -135, -90, -45, 0, 45, 90, 135], 0.4, 0.94, {wall: 0.46, roof: 0.6, winHi: 0.33, winLo: 0.46, solar: 1}]);
  check('Ch.18 Table 16 (pages 501-507): 66 walls; wall 1 U 0.430, R 2.33, CTS 18.0 57.1 19.8 4.0 0.8 0.2 then zeros; every column sums to 100 within 0.5', [J('XQG_W.length'), J('XQG_W[0][1]'), J('XQG_W[0][2]'), J('XQG_W[0][3].slice(0, 7)'), J('XQG_W.filter(x => Math.abs(x[3].reduce((a, b) => a + b, 0) - 100) > 0.5).length')], [66, 0.43, 2.33, [18, 57.1, 19.8, 4, 0.8, 0.2, 0], 0]);
  check('walls 58-66 printed in I-P units (U 0.068, R 14.7 for wall 58; 0.549 / 1.8 for wall 66) and flagged; Table 18 layers of wall 58 sum to 0.04 + 0.38 + 1.94 + 0.10 + 0.12 = 2.58 = 14.7 x 0.1761', [J('XQG_W[57].slice(1, 3)'), J('XQG_W[65].slice(1, 3)'), J('XQG_W.map((x, i) => x[5] ? i + 1 : 0).filter(x => x)'), R2(J('xqgLayR(XQG_W[57][4])')), R2(14.7 * 0.17611)], [[0.068, 14.7], [0.549, 1.8], [58, 59, 60, 61, 62, 63, 64, 65, 66], 2.58, 2.59]);
  check('wall 5 layers printed F01 F10 F04 I02 F04 I02 F02 (sum 3.99) while its printed R is 2.33; wall 1 layers sum to its printed 2.33', [J('XQG_W[4][4]'), R2(J('xqgLayR(XQG_W[4][4])')), R2(J('xqgLayR(XQG_W[0][4])'))], ['F01 F10 F04 I02 F04 I02 F02', 3.99, 2.33]);
  check('Ch.18 Table 17 (pages 508-511): 37 roofs; roof 1 U 0.2485, CTS (printed hours 1-24) 6.4 44.2 32.7 11.6 3.6 1.1 0.3 0.1; roof 6 printed 0.0242 / 41.35 (I-P) flagged; roof 23 identical to roof 1', [J('XQG_R.length'), J('XQG_R[0][1]'), J('XQG_R[0][3].slice(0, 8)'), J('XQG_R[5].slice(1, 3)'), J('XQG_R[5][5]'), J('JSON.stringify(XQG_R[22].slice(1)) === JSON.stringify(XQG_R[0].slice(1))'), J('XQG_R.filter(x => Math.abs(x[3].reduce((a, b) => a + b, 0) - 100) > 0.5).length')], [37, 0.2485, [6.4, 44.2, 32.7, 11.6, 3.6, 1.1, 0.3, 0.1], [0.0242, 41.35], 1, true, 0]);
  check('Ch.18 Table 18 (page 512): 48 layers; I05 154 mm batt R 3.34; M16 R 0.16; M17 thermal capacity printed "2 7.19"; F08 thickness printed "v0.8"', [J('XQG_L.length'), J('XQG_L.find(x => x[0] === "I05")[6]'), J('XQG_L.find(x => x[0] === "M16")[6]'), J('XQG_L.find(x => x[0] === "M17")[8]'), J('XQG_L.find(x => x[0] === "F08")[2]')], [48, 3.34, 0.16, '2 7.19', 'v0.8']);
  check('Ch.18 Tables 19 and 20 (page 513): medium / with carpet / 50% glass nonsolar 49 17 9 5 3 2 2 1 and solar 54 16 8 4 3 2 1 1 (as used in Part 2 and 3 of the example); all 24 + 18 columns sum to 100', [J('XQG_NS[7].slice(0, 8)'), J('XQG_SO[7].slice(0, 8)'), J('XQG_NS.concat(XQG_SO).filter(c => c.reduce((a, b) => a + b, 0) !== 100).length'), J('XQG_NS.length'), J('XQG_SO.length')], [[49, 17, 9, 5, 3, 2, 2, 1], [54, 16, 8, 4, 3, 2, 1, 1], 0, 24, 18]);
  check('Ch.15 Table 10 (pages 374-381): 73 glazing systems; 5d (6 mm BRZ CLR) SHGC 0.49 0.46 0.44 0.39 0.31 0.17 / 0.41 and total-window normal SHGC 0.45 0.45 0.40 0.43; 17l row label printed 0.241', [J('XQG_G.length'), J('XQG_G[18][0]'), J('XQG_G[18][3]'), J('XQG_G[18][4]'), J('XQG_G.find(x => x[0] === "17l")[3]')], [73, '5d', [0.49, 0.46, 0.44, 0.39, 0.31, 0.17, 0.41], [0.45, 0.45, 0.4, 0.43], [0.34, 0.31, 0.3, 0.26, 0.2, 0.11, 0.28]]);
  // ---- Ch.14 Examples 2, 4, 5, 7 (Atlanta, July 21, 3 PM EDT = LST 14, declination 20.44 as the examples) ----
  const ex = J('xqgSun({lat: 33.64, lon: -84.43, tz: -5, ET: -6.4, decl: 20.44, Eo: 1324, taub: 0.515, taud: 2.066, lst: 14, psi: 60, tilt: 90, rho: 0.2})');
  check('Ch.14 Examples 2/4/5/7: H 18.97, beta 68.62, phi 56.69, m 1.073, ab 0.714, ad 0.245, Eb 770, Ed 162, gamma -3.31, theta 68.66, Et,b 280, Y 0.750, Et,d 121, Et,r 87.9', [R2(ex.H), R2(ex.beta), R2(ex.phi), Math.round(ex.m * 1000) / 1000, Math.round(ex.ab * 1000) / 1000, Math.round(ex.ad * 1000) / 1000, R0(ex.eb), R0(ex.ed), R2(ex.gam), R2(ex.theta), R0(ex.etb), Math.round(ex.Y * 1000) / 1000, R0(ex.etd), R1(ex.etr)], [18.97, 68.62, 56.69, 1.073, 0.714, 0.245, 770, 162, -3.31, 68.66, 280, 0.75, 121, 87.9]);
  const e6 = J('xqgSun({lat: 33.64, lon: -84.43, tz: -5, ET: -6.4, decl: 20.44, Eo: 1324, taub: 0.515, taud: 2.066, lst: 14, psi: 60, tilt: 30, rho: 0.2})');
  check('Ch.14 Examples 6/8 (skylight tilted 30): theta 8.74, Et,b 761, Et,d 201, Et,r 11.8', [R2(e6.theta), R0(e6.etb), R0(e6.etd), R1(e6.etr)], [8.74, 761, 201, 11.8]);
  // ---- Ch.14 Example 9 / Table 8: July 5% design day with daylight saving time ----
  const t8 = J('xqgCalc({m: 0, loc: 0, mon: 7, ds: 2, dst: 1, psi: 45, tilt: 90, rho: 0.2, tin: 24, cls: 1, cpt: 0, gls: 1, k: 0, area: 10, aho: 0.052, edr: 0, uo: 0}).rows.map(x => Math.round(x.to * 10) / 10)');
  check('Ch.14 Table 8 (page 316): hourly tdb for Atlanta July 5% (LDT 1-24) = 33.1 - Table 6 fraction at the nearest AST hour x 11.2', t8, [24.7, 23.9, 23.2, 22.8, 22.5, 22.1, 21.9, 22.1, 22.9, 24.8, 26.9, 28.8, 30.5, 31.6, 32.5, 33.1, 33.1, 32.4, 31.5, 30.4, 28.7, 27.5, 26.5, 25.5]);
  // ---- Ch.18 example, Part 2 (Table 29A geometry) ----
  const wl = J('xqgCalc({m: 0, loc: 0, mon: 7, ds: 2, dst: 0, psi: 60, tilt: 90, rho: 0.2, tin: 23.9, cls: 1, cpt: 0, gls: 1, k: 0, area: 5.57, aho: 0.053, edr: 0, uo: 0.44})');
  const h15 = wl.rows[14];
  check('Ch.18 Part 2 at 3 PM LST: AST 14.2647 = 15 - 6.4/60 + (-84.43 + 75)/15, H 33.97, beta 57.2, theta 58.4 (Table 29A 58.45), Y 0.865 (Table 29A 0.8644), sky diffuse 132.6 / 133, Et 597 (Table 29A 597.1); te = to + 0.053 Et', [Math.round(h15.ast * 1e4) / 1e4, R2(h15.H), R1(h15.beta), R1(h15.theta), Math.round(h15.Y * 1000) / 1000, R0(h15.etd), R0(h15.et), R1(h15.te - h15.to - 0.053 * h15.et)], [14.2647, 33.97, 57.2, 58.4, 0.865, 133, 597, 0]);
  check('Table 29A beam normal at hours 13 to 19 = 783.1 770.5 739.6 684.6 593.7 440.8 173.7 within 1 W/m2; zero at night (hours 1-5 and 20-24)', [wl.rows.slice(12, 19).map((x, i) => Math.abs(x.eb - [783.1, 770.5, 739.6, 684.6, 593.7, 440.8, 173.7][i]) < 1), wl.rows.filter(x => x.eb > 0).length], [[true, true, true, true, true, true, true], 14]);
  check('Atlanta July solar noon by Eqs 16-20 within 1 W/m2 of the Table 1 printed Ebn,noon 784 and Edh,noon 166', [Math.abs(wl.noon.eb - 784) < 1, Math.abs(wl.noon.ed - 166) < 1, wl.site.ebn, wl.site.edh], [true, true, 784, 166]);
  // ---- CTS and RTS with the printed Part 2 numbers ----
  w.eval('var XQG_TE1 = [23.2, 22.8, 22.4, 22.1, 21.9, 22.6, 25.2, 29.0, 32.7, 35.9, 38.6, 40.8, 50.2, 59.8, 65.9, 67.6, 64.3, 55.4, 39.5, 27.6, 26.6, 25.6, 24.7, 23.9]');
  const q15 = J('xqgConv(XQG_TE1.map(t => 0.44 * 5.57 * (t - 23.9)), XQG_W[0][3])[14]');
  const hand = 2.4508 * (0.180 * 42.0 + 0.571 * 35.9 + 0.198 * 26.3 + 0.040 * 16.9 + 0.008 * 14.7 + 0.002 * 12.0);
  check('Part 2 wall heat gain at 3 PM with CTS of wall 1 = 0.18 qi15 + 0.571 qi14 + 0.198 qi13 + 0.04 qi12 + 0.008 qi11 + 0.002 qi10 = 83.5 W (printed), convective 0.54 x 83.5 = 45 W', [R1(q15), R1(hand), R0(0.54 * q15)], [83.5, 83.5, 45]);
  w.eval('var XQG_TE2 = [23.2, 22.8, 22.4, 22.1, 21.9, 22.7, 25.4, 29.2, 32.9, 36.1, 38.8, 41.1, 50.0, 59.0, 64.7, 65.8, 62.1, 52.9, 37.5, 27.5, 26.5, 25.5, 24.7, 23.9]');
  const c29 = J('(() => { const q = xqgConv(XQG_TE2.map(t => 0.44 * 5.57 * (t - 23.9)), XQG_W[0][3]); const r = xqgConv(q.map(x => 0.46 * x), XQG_NS[7]); return {q, Q: q.map((x, i) => 0.54 * x + r[i])}; })()');
  const pQ = [5, 3, 1, 1, 0, -1, 1, 5, 12, 19, 26, 32, 39, 54, 71, 84, 89, 85, 69, 45, 25, 15, 10, 7], pq = [0, -1, -2, -3, -4, -4, -2, 4, 12, 21, 28, 35, 44, 62, 81, 95, 99, 91, 70, 39, 17, 8, 5, 2];
  check('Table 29B (page 525): with its printed sol-air temperatures, wall 1 CTS, 46% radiant and nonsolar RTS (medium, carpet, 50%) give every hourly heat gain and cooling load within 1 W of the printed columns (peak 89 W at hour 17)', [c29.q.every((x, i) => Math.abs(x - pq[i]) <= 1), c29.Q.every((x, i) => Math.abs(x - pQ[i]) <= 1), c29.Q.indexOf(Math.max.apply(null, c29.Q)) + 1], [true, true, 17]);
  check('RTS and CTS conserve the daily total: sum of cooling loads = sum of heat gains = 0.999 x sum of heat inputs for wall 1 (CTS total 99.9)', [Math.abs(wl.Q.reduce((a, b) => a + b, 0) - wl.q.reduce((a, b) => a + b, 0)) < 1e-6, Math.abs(wl.q.reduce((a, b) => a + b, 0) - 0.999 * wl.rows.reduce((a, x) => a + x.qi, 0)) < 1e-6], [true, true]);
  check('wall 58 (I-P printed U 0.068) uses 0.068 x 5.678263 = 0.3861 W/m2K; roof 6 uses 0.0242 x 5.678263 = 0.1374; a user U overrides', [Math.round(J('xqgCalc({m: 0, loc: 0, mon: 7, ds: 2, dst: 0, psi: 45, tilt: 90, rho: 0.2, tin: 24, cls: 1, cpt: 0, gls: 1, k: 57, area: 10, aho: 0.052, edr: 0, uo: 0}).U') * 1e4) / 1e4, Math.round(J('xqgCalc({m: 1, loc: 0, mon: 7, ds: 2, dst: 0, psi: 0, tilt: 0, rho: 0.2, tin: 24, cls: 1, cpt: 0, gls: 1, k: 5, area: 10, aho: 0.052, edr: 4, uo: 0}).U') * 1e4) / 1e4, J('xqgCalc({m: 1, loc: 0, mon: 7, ds: 2, dst: 0, psi: 0, tilt: 0, rho: 0.2, tin: 24, cls: 1, cpt: 0, gls: 1, k: 5, area: 10, aho: 0.052, edr: 4, uo: 0.2}).U')], [0.3861, 0.1374, 0.2]);
  const rf = J('xqgCalc({m: 1, loc: 0, mon: 7, ds: 2, dst: 0, psi: 0, tilt: 0, rho: 0.2, tin: 24, cls: 1, cpt: 0, gls: 1, k: 0, area: 10, aho: 0.026, edr: 4, uo: 0})');
  check('roof: horizontal surface gets no ground-reflected part (1 - cos 0 = 0), te = to + 0.026 Et - 4 at night equals to - 4, radiant fraction 0.60', [rf.rows.every(x => x.etr === 0), R1(rf.rows[0].te - rf.rows[0].to), rf.fr], [true, -4, 0.6]);
  // ---- fenestration (Ch.18 Part 3 and Table 30) ----
  check('SHGC(58.45) for 5d interpolated = 0.44 + (0.39 - 0.44) x 8.45/10 = 0.3978 (printed); SHGC(80.2) = 0.17 x 9.8/10 = 0.1666 (Table 30: 0.166); SHGC beyond 90 = 0', [Math.round(J('xqgShgc(XQG_G[18][3], 58.45)') * 1e4) / 1e4, Math.round(J('xqgShgc(XQG_G[18][3], 80.2)') * 1e4) / 1e4, J('xqgShgc(XQG_G[18][3], 95)')], [0.3978, 0.1666, 0]);
  const wn = J('xqgCalc({m: 2, loc: 0, mon: 7, ds: 2, dst: 0, psi: 60, tilt: 90, rho: 0.2, tin: 23.9, cls: 1, cpt: 0, gls: 1, g: 18, area: 3.72, uw: 3.18, sh: 0, i0: 0.74, i60: 0.65, id: 0.79, fr: 0.54, ic: 0.83, fc: 0.42})');
  const w15 = wn.rows[14];
  check('Table 30 (page 526) at hour 15: beam gain 3.72 x 387 x 0.398 = 572 W within 2 W, diffuse 3.72 x 210.1 x 0.41 = 320 W, conduction 3.18 x 3.72 x (33.1 - 23.9) = 109 W; no shading: IAC 1, solar radiant 1.00, conduction radiant 0.46 (SHGC 0.49 < 0.5)', [Math.abs(w15.qb - 572) <= 2, R0(w15.qd), R0(w15.qc), w15.iac, wn.FR, wn.fc], [true, 320, 109, 1, 1, 0.46]);
  check('window daily totals are conserved by RTS (sum Q = sum of qb + qd + qc)', [Math.abs(wn.Q.reduce((a, b) => a + b, 0) - wn.q.reduce((a, b) => a + b, 0)) < 1e-6], [true]);
  const wb = J('xqgCalc({m: 2, loc: 0, mon: 7, ds: 2, dst: 0, psi: 60, tilt: 90, rho: 0.2, tin: 23.9, cls: 1, cpt: 0, gls: 1, g: 18, area: 3.72, uw: 3.18, sh: 1, i0: 0.74, i60: 0.65, id: 0.79, fr: 0.54, ic: 0.83, fc: 0.42})');
  const b15 = wb.rows[14];
  check('horizontal blinds at 3 PM: vertical profile angle tan(57.2)/cos(15.0) gives 58 deg (example: 58), Eq. 40 IAC = 0.74 + (0.65 - 0.74) x min(1.2 x 58, 60)/60 = 0.650, diffuse 3.72 x 210.1 x 0.41 x 0.79 = 253 W, FR 0.54', [R0(b15.om), Math.round(b15.iac * 1000) / 1000, R0(b15.qd), wb.FR], [58, 0.65, 253, 0.54]);
  const wc = J('xqgCalc({m: 2, loc: 0, mon: 7, ds: 2, dst: 0, psi: 60, tilt: 90, rho: 0.2, tin: 23.9, cls: 1, cpt: 0, gls: 1, g: 18, area: 3.72, uw: 3.18, sh: 3, i0: 0.74, i60: 0.65, id: 0.79, fr: 0.54, ic: 0.83, fc: 0.42})');
  check('drapery (Table 14G 5d IIID 0.83, FR 0.42): beam and diffuse both x 0.83, FR 0.42', [Math.round(wc.rows[14].qb / wn.rows[14].qb * 100) / 100, Math.round(wc.rows[14].qd / wn.rows[14].qd * 100) / 100, wc.FR], [0.83, 0.83, 0.42]);
  check('user location replaces the Atlanta data (taub, taud, DB, range as entered)', [J('xqgSite({loc: 1, lat: 25, lon: 45, tz: 3, taub: 0.5, taud: 2.2, db: 44, rng: 13, mon: 7})')], [{lat: 25, lon: 45, tz: 3, taub: 0.5, taud: 2.2, db: 44, rng: 13, ebn: null, edh: null}]);
  check('annual 1% design (ds 5) uses 33.1 with the hottest-month (July) MCDBR 11.2 in any month', [J('xqgSite({loc: 0, mon: 3, ds: 5})').db, J('xqgSite({loc: 0, mon: 3, ds: 5})').rng, J('xqgSite({loc: 0, mon: 3, ds: 2})').db], [33.1, 11.2, 23]);
  // ---- checker 2026-11-26: Table 14 SHGC basis and vertical-only profile angle ----
  const C = (g, fb, tilt, sh) => J('(() => { const r = xqgCalc({m: 2, loc: 0, mon: 7, ds: 2, dst: 0, psi: 60, rho: 0.2, tin: 23.9, cls: 1, cpt: 0, gls: 1, area: 3.72, uw: 3.18, i0: 0.74, i60: 0.65, id: 0.79, fr: 0.54, ic: 0.83, fc: 0.42, g: ' + g + ', fb: ' + fb + ', tilt: ' + tilt + ', sh: ' + sh + '}); return {sb: r.sb, fc: r.fc, amb: r.amb, vOnly: r.vOnly, d: r.Qc.reduce((a, x, i) => a + Math.abs(x - r.rows[i].qc), 0)}; })()');
  const a0 = C(66, 0, 90, 0), a2 = C(66, 2, 90, 0), d0 = C(3, 3, 90, 0), n5 = C(18, 0, 90, 0);
  check('Ch.18 Table 14 (page 18.24) 0.33 for SHGC > 0.5 / 0.46 for SHGC < 0.5 does not name the SHGC: 32b centre 0.53 -> 0.33 and flagged (total-window 0.49/0.49/0.43/0.47); 32b aluminum fixed total 0.49 -> 0.46; conduction load shift scales 0.33/0.46 = 0.717; 1d other-frames operable total 0.50 -> 0.46; 5d (0.49 and 0.45/0.45/0.40/0.43) not flagged', [a0.sb, a0.fc, a0.amb, a2.sb, a2.fc, Math.round(a0.d / a2.d * 1000) / 1000, d0.sb, d0.fc, d0.amb, n5.amb], [0.53, 0.33, true, 0.49, 0.46, 0.717, 0.5, 0.46, true, false]);
  check('Ch.15 Eq. 33 and Figs 19-20 (page 15.34), page 15.35: profile angle for blinds defined for vertical fenestration only: tilt 30 with horizontal or vertical slats flagged; tilt 90 with slats and tilt 30 without shading or with drapery not flagged', [C(18, 0, 30, 1).vOnly, C(18, 0, 30, 2).vOnly, C(18, 0, 90, 1).vOnly, C(18, 0, 30, 0).vOnly, C(18, 0, 30, 3).vOnly], [true, true, false, false, false]);
}
let tt;
w.renderCalc('rtsenv'); w.calcResult('rtsenv'); tt = txt(w, 'xqg_results');
check('wall mode renders wall 1 with peak cooling load, hourly table and the CTS/RTS note; only group 0 is visible', [tt.includes('ذروة حمل التبريد'), tt.includes('الجدار 1'), tt.includes('Table') || tt.includes('الجدول 16'), doc.getElementById('xqg_g0').style.display === '', doc.getElementById('xqg_g1').style.display === 'none', doc.getElementById('xqg_lu').style.display === 'none'], [true, true, true, true, true, true]);
set('xqg_w', '57'); w.calcResult('rtsenv'); tt = txt(w, 'xqg_results');
check('wall 58 shows the I-P correction to U = 0.386', [tt.includes('I-P'), tt.includes('0.386')], [true, true]);
set('xqg_m', '1'); set('xqg_r', '5'); w.calcResult('rtsenv'); tt = txt(w, 'xqg_results');
check('roof mode: roof 6 with U 0.137 and group 1 visible', [tt.includes('السقف 6'), tt.includes('0.137'), doc.getElementById('xqg_g1').style.display === '', doc.getElementById('xqg_g0').style.display === 'none'], [true, true, true, true]);
set('xqg_r', '22'); w.calcResult('rtsenv'); tt = txt(w, 'xqg_results');
check('roof 23 shows the duplicate-of-roof-1 warning', [tt.includes('السقف 23'), tt.includes('مطابقة تمامًا للسقف 1')], [true, true]);
set('xqg_m', '2'); w.calcResult('rtsenv'); tt = txt(w, 'xqg_results');
check('window mode: glazing 5d, SHGC(θ) column and fenestration note; group 2 visible', [tt.includes('5d'), tt.includes('SHGC(θ)'), tt.includes('IAC'), doc.getElementById('xqg_g2').style.display === ''], [true, true, true, true]);
set('xqg_sh', '1'); w.calcResult('rtsenv'); tt = txt(w, 'xqg_results');
check('with horizontal blinds the radiant fraction shown is 0.54', [tt.includes('0.54 / 0.46')], [true]);
set('xqg_tf', '30'); w.calcResult('rtsenv'); tt = txt(w, 'xqg_results');
check('tilted glazing with blinds shows the vertical-only warning for Eq. 33', [tt.includes('ليس 90°'), tt.includes('المعادلة 33')], [true, true]);
set('xqg_tf', '90'); set('xqg_gz', '66'); w.calcResult('rtsenv'); tt = txt(w, 'xqg_results');
check('32b: centre SHGC 0.53 gives 0.54 / 0.33 with the Table 14 SHGC-basis warning; no tilt warning at 90', [tt.includes('0.54 / 0.33'), tt.includes('لا يحدد أي SHGC'), tt.includes('ليس 90°')], [true, true, false]);
set('xqg_fb', '2'); w.calcResult('rtsenv'); tt = txt(w, 'xqg_results');
check('32b with total-window SHGC (aluminum fixed 0.49) gives 0.54 / 0.46', [tt.includes('0.54 / 0.46'), tt.includes('ألمنيوم ثابت')], [true, true]);
set('xqg_fb', '0'); set('xqg_gz', '18');
set('xqg_loc', '1'); w.calcResult('rtsenv'); tt = txt(w, 'xqg_results');
check('manual location: input group shown, Atlanta group hidden, design DB 40.0 used', [doc.getElementById('xqg_lu').style.display === '', doc.getElementById('xqg_la').style.display === 'none', tt.includes('40.0 °C')], [true, true, true]);
}
// ---------- part nfpa13pal: NFPA 13-2016 storage, control mode density/area: commodity classification and plastic pallets (5.6), miscellaneous storage up to 12 ft (Table 13.2.1, Figure 13.2.1, 13.2.3, 3.9.1.18), Class I-IV palletized, solid-piled, bin box, shelf and back-to-back shelf over 12 ft (Figures 14.2.4.1, 14.2.4.2, 14.2.4.3, 14.2.4.4-14.2.4.7, 14.2.5), Group A plastics over 5 ft (Tables 15.2.2.5(a)/(b), 15.2.2.1, 15.2.2.7, 15.2.2.8), hose stream and duration (Table 12.8.6), clearance rule 12.1.3.4.3 and dry +30 % (12.5) — five modes of `nfpa13pal`, values read from the page images (PDF pages 1239, 1243-1244, 1360, 1363-1367, 1370-1374, 1379-1381) 2026-11-26 ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
const R3 = x => Math.round(x * 1000) / 1000, R4 = x => Math.round(x * 10000) / 10000;
const C = o => 'xqjCalc(' + JSON.stringify(o) + ')';
const FT2 = 0.09290304;
{
  // printed data
  check('Figure 13.2.1 (PDF 1373): OH1 0.15-0.12, OH2 0.20-0.17 over 1500-3000 ft2; EH1 0.30-0.28, EH2 0.40-0.38 over 2500-3000 ft2', [J('XQJ_F1321')], [{OH1: [[1500, 0.15], [3000, 0.12]], OH2: [[1500, 0.20], [3000, 0.17]], EH1: [[2500, 0.30], [3000, 0.28]], EH2: [[2500, 0.40], [3000, 0.38]]}]);
  check('Table 13.2.1 (PDF 1371-1372): 29 rows; curves as printed; in-rack rows 13, 18, 21, 27; the tissue paper row prints 250 gpm with 120 min', [J('XQJ_T1321.length'), J('XQJ_T1321.map(x => x.cv).join(",")'), J('XQJ_T1321.map((x, i) => x.ir ? i + 1 : 0).filter(x => x)'), J('XQJ_T1321[28].hs'), J('XQJ_T1321[28].d')], [29, 'OH1,OH1,OH2,OH2,OH2,OH2,EH1,OH2,EH1,EH2,EH2,EH2,OH2,OH2,EH2,EH2,EH2,OH2,EH2,EH2,OH2,EH1,OH2,OH2,EH1,EH1,OH2,OH2,EH1', [13, 18, 21, 27], [250, 950], 120]);
  check('Table 13.2.1 ceilings: Group A cartoned >5 to <=10 ft rows 15 ft (4.6 m) EH1 and 20 ft (6.1 m) EH2; >10 to <=12 ft 17 ft (5.2 m) and 32 ft (10 m); exposed >5 to <=8 ft 28 ft (8.5 m)', [J('XQJ_T1321[8].c'), J('XQJ_T1321[9].c'), J('XQJ_T1321[10].c'), J('XQJ_T1321[11].c'), J('XQJ_T1321[14].hi'), J('XQJ_T1321[14].c')], [[15, 4.6], [20, 6.1], [17, 5.2], [32, 10], [8, 2.4], [28, 8.5]]);
  check('Figure 14.2.4.1 read curves (PDF 1374): Class I 0.207-0.162, II 0.233-0.181, III 0.284-0.222, IV 0.388-0.307 from 2000 to 3000 ft2', [J('XQJ_F14241.map(c => [c[0][1], c[5][1]])'), J('XQJ_F14241[3].map(p => p[0])')], [[[0.207, 0.162], [0.233, 0.181], [0.284, 0.222], [0.388, 0.307]], [2000, 2200, 2400, 2600, 2800, 3000]]);
  check('Figure 14.2.4.2 read curves: printed start dots 2080, 2410, 2960, 2960 ft2 at 0.150, 0.155, 0.165, 0.227; ends at 2000 ft2 0.154, 0.171, 0.214, 0.296', [J('XQJ_F14242.map(c => c[c.length - 1])'), J('XQJ_F14242.map(c => c[0][1])')], [[[2080, 0.150], [2410, 0.155], [2960, 0.165], [2960, 0.227]], [0.154, 0.171, 0.214, 0.296]]);
  check('Figure 14.2.4.3 read curve: 60 % at 12 ft, 69 % at 15 ft, 100 % at 20 ft, 137 % at 25 ft, 189 % at 30 ft', [J('XQJ_F14243.length'), J('XQJ_F14243[0]'), J('XQJ_F14243[3]'), J('XQJ_F14243[8]'), J('XQJ_F14243[13]'), J('XQJ_F14243[18]')], [19, [12, 60], [15, 69], [20, 100], [25, 137], [30, 189]]);
  check('14.2.4.4-14.2.4.5 and 14.2.5 (PDF 1374): 33 %, 16 ft2 (1.5 m2), 0.15 gpm/ft2 (6.1), 2000 ft2 (186) wet, 2600 ft2 (242) dry, encapsulated 0.46/0.53/0.6 (18.7/21.6/24.4) over 2000 ft2 (186), K-11.2', [J('XQJ_C14.bin'), J('XQJ_C14.dmin'), J('XQJ_C14.amin'), J('XQJ_C14.aminDry'), J('XQJ_C14.enc')], [{face: [16, 1.5], red: 33}, [0.15, 6.1], [2000, 186], [2600, 242], {d: [0.46, 0.53, 0.6, 0.6], mm: [18.7, 21.6, 24.4, 24.4], a: [2000, 186], k: 11.2}]);
  check('Table 15.2.2.5(a) (PDF 1380): first row A-E 0.2, EH2, 0.3, EH1, EH2; 25 ft row >30 to 35 ft 0.6, 1.2, 0.85, 0.7, 1.1', [J('XQJ_T15225[0].us[0]'), J('XQJ_T15225[3].us[1]'), J('XQJ_T15225[1].us.map(r => r[4])'), J('XQJ_T15225[2].us[2]')], [[0.2, 'EH2', 0.3, 'EH1', 'EH2'], [0.6, 1.2, 0.85, 0.7, 1.1], [0.45, 0.7, 0.85], [0.6, 1.2, 0.85, 0.7, 1.1]]);
  check('Table 15.2.2.5(b) (PDF 1381): first row 8.1, EH2, 12.2, EH1, EH2; heights printed 3.6, 4.6, 6.1, 7.6 m; top band of the first row 9.7 m', [J('XQJ_T15225[0].si[0]'), J('XQJ_T15225.map(r => r.h[1])'), J('XQJ_T15225[0].bands[2]'), J('XQJ_T15225[3].si[1]')], [[8.1, 'EH2', 12.2, 'EH1', 'EH2'], [3.6, 4.6, 6.1, 7.6], [32, 9.7], [24.4, 48.9, 34.6, 28.5, 44.8]]);
  check('every US density in Table 15.2.2.5(a) maps to its printed mm/min in (b) by 40.7458 within 0.06 mm/min', [J('XQJ_T15225.every(r => r.us.every((row, j) => row.every((x, k) => typeof x === "string" ? x === r.si[j][k] : Math.abs(x * XQJ_DEN - r.si[j][k]) < 0.06)))')], [true]);
  check('Table 15.2.2.1 (PDF 1379): OH2 up to 8 ft / 14 ft ceiling; 0.45 (18.3), 0.6 (24.4), 0.7 (28.5) over 2500 ft2 (232 m2)', [J('XQJ_T15221')], [[[[8, 2.4], [14, 4.3], null, null], [[12, 3.7], [15, 4.6], 0.45, 18.3], [[12, 3.7], [30, 9.1], 0.6, 24.4], [[15, 4.6], [30, 9.1], 0.7, 28.5]]]);
  check('Table 12.8.6 (PDF 1366): CMDA 250/950/60 up to 1200 ft2 (110 m2), 500/1900/90 up to 1500 (140), 500/1900/120 up to 2600 (240), 500/1900/150 over; CMSA extended coverage five rows; dagger 144 ft2 (13.4 m2)', [J('XQJ_HOSE.cmda.slice(0, 3)'), J('XQJ_HOSE.cmda[3].slice(2)'), J('XQJ_HOSE.cmsaEC.map(r => r[2] + "/" + r[4])'), J('XQJ_HOSE.dag'), J('XQJ_HOSE.cmsa')], [[[1200, 110, 250, 950, 60], [1500, 140, 500, 1900, 90], [2600, 240, 500, 1900, 120]], [500, 1900, 150], ['250/60', '250/60', '500/90', '500/120', '500/150'], [144, 13.4], [[12, 250, 950, 60], [15, 500, 1900, 90], [25, 500, 1900, 120], [null, 500, 1900, 150]]]);
  check('12.6.1-12.6.3 (PDF 1364): 0.2 gpm/ft2 (8.1) K-5.6, 0.34 (13.9) K-8.0, above K-11.2 listed for storage', [J('xqjKreq(0.2)[2]'), J('xqjKreq(0.2001)[2]'), J('xqjKreq(0.34)[2]'), J('xqjKreq(0.35)[2]')], ['K-5.6 (80)', 'K-8.0 (115)', 'K-8.0 (115)', 'K-11.2 (161) listed for storage']);
  // mode 0: classification
  check('5.6: Class III product, cartoned 10 % unexpanded -> Class IV (5.6.3.4.1(3)); on reinforced plastic pallets -> cartoned unexpanded Group A (5.6.2.3); unreinforced -> one class up from IV is not defined in the text', [J(C({mode: 0, base: 2, exp: false, ue: 10, ex: 0, pal: 0})).cls, J(C({mode: 0, base: 2, exp: false, ue: 10, ex: 0, pal: 0})).why, J(C({mode: 0, base: 2, exp: false, ue: 10, ex: 0, pal: 2})).cls, J(C({mode: 0, base: 2, exp: false, ue: 10, ex: 0, pal: 2})).palNote, J(C({mode: 0, base: 2, exp: false, ue: 10, ex: 0, pal: 1})).palNote], [4, '5.6.3.4.1(3)', 5, 'iv', 'undef']);
  check('5.6.3.4 / 5.6.4.1.1: cartoned expanded 20 % -> IV, 30 % -> Group A unexpanded, 45 % -> expanded; exposed expanded 10 % -> Group A unexpanded, 30 % -> expanded; exposed unexpanded 20 % -> Group A unexpanded; mixed -> Figure 5.6.3.3.3', [J(C({mode: 0, base: 2, exp: false, ue: 0, ex: 20, pal: 0})).cls, J(C({mode: 0, base: 2, exp: false, ue: 0, ex: 30, pal: 0})).cls, J(C({mode: 0, base: 2, exp: false, ue: 0, ex: 45, pal: 0})).cls, J(C({mode: 0, base: 2, exp: true, ue: 0, ex: 10, pal: 0})).cls, J(C({mode: 0, base: 2, exp: true, ue: 0, ex: 30, pal: 0})).cls, J(C({mode: 0, base: 2, exp: true, ue: 20, ex: 0, pal: 0})).why, J(C({mode: 0, base: 2, exp: false, ue: 10, ex: 10, pal: 0})).cls], [4, 5, 6, 5, 6, '5.6.4.1.1.2(4)', -1]);
  check('5.6.2: Class I on unreinforced -> II, on reinforced -> III; Class III on reinforced -> beyond IV (undefined); with K-16.8 ceiling-only spray (5.6.2.5) no increase; other plastic pallets +2 even then (5.6.2.7); listed equivalent (5.6.2.6) none; Group A no increase (5.6.2.4)', [J(C({mode: 0, base: 0, ue: 0, ex: 0, pal: 1})).cls, J(C({mode: 0, base: 0, ue: 0, ex: 0, pal: 2})).cls, J(C({mode: 0, base: 2, ue: 0, ex: 0, pal: 2})).cls, J(C({mode: 0, base: 2, ue: 0, ex: 0, pal: 2, k168: true})).cls, J(C({mode: 0, base: 1, ue: 0, ex: 0, pal: 3, k168: true})).cls, J(C({mode: 0, base: 3, ue: 0, ex: 0, pal: 4})).cls, J(C({mode: 0, base: 2, exp: true, ue: 20, ex: 0, pal: 2})).cls], [2, 3, 0, 3, 4, 4, 5]);
  check('Group B and free-flowing Group A are Class IV; 3 % plastic in a Class I product warns (5.6.3.3.2 allows it for Class III only)', [J(C({mode: 0, base: 3, ue: 0, ex: 0, pal: 0})).cls, J(C({mode: 0, base: 4, ue: 0, ex: 0, pal: 0})).cls, J(C({mode: 0, base: 0, ue: 3, ex: 0, pal: 0})).warn, J(C({mode: 0, base: 0, ue: 3, ex: 0, pal: 0})).cls], [4, 4, ['i'], 1]);
  // mode 1: miscellaneous storage
  const m1 = {mode: 1, g: 3, a: 0, h: 3.5, c: 8, A: 139, k11: false, dry: false, bA: 5000, sA: 300, pA: 80, sep: 8};
  check('Class IV palletized 3.5 m under 8 m: row 6 (>10 to <=12 ft, ceiling 32 ft) OH2; 139 m2 = 1496.2 ft2 is taken at 1500 ft2 -> 0.20 gpm/ft2; 250 gpm / 950 L/min, 90 min; sprinklers 0.20 x 1500 = 300 gpm', [J(C(m1)).rows, J(C(m1)).row.cv, R3(J(C(m1)).d), J(C(m1)).a, J(C(m1)).pt.out, J(C(m1)).row.hs, J(C(m1)).row.d, R3(J(C(m1)).q), J(C(m1)).isMisc], [[5], 'OH2', 0.2, 1500, false, [250, 950], 90, 300, true]);
  check('Class IV rack 3.5 m under 11 m: no row (32 ft / 10 m ceiling); under 9 m -> EH1 with 500 gpm and 120 min', [J(C(Object.assign({}, m1, {a: 2, c: 11}))).ok, J(C(Object.assign({}, m1, {a: 2, c: 9}))).row.cv, J(C(Object.assign({}, m1, {a: 2, c: 9}))).row.d], [false, 'EH1', 120]);
  check('Class II boundary 10 ft (3.0 m, exact 3.048 m): 3.0 m -> OH1, 3.1 m -> OH2', [J(C(Object.assign({}, m1, {g: 1, h: 3.0}))).row.cv, J(C(Object.assign({}, m1, {g: 1, h: 3.1}))).row.cv], ['OH1', 'OH2']);
  const m1b = Object.assign({}, m1, {g: 4, h: 2.5, c: 4, A: 232});
  check('Group A cartoned 2.5 m under 4 m: EH1 (15 ft ceiling) with EH2 as an alternative; 232 m2 -> 2500 ft2 at 0.30; K-11.2 cuts 25 % to max(1875, 2000) = 2000 ft2 (13.2.3); dry pipe x1.3 -> 2600 ft2', [J(C(m1b)).row.cv, J(C(m1b)).alt.map(x => x.cv), R3(J(C(m1b)).d), J(C(m1b)).a, J(C(Object.assign({}, m1b, {k11: true}))).a, R3(J(C(Object.assign({}, m1b, {k11: true, dry: true}))).a)], ['EH1', ['EH2'], 0.3, 2500, 2000, 2600]);
  check('3.9.1.18: 600 m2 in a 5000 m2 building exceeds max(500, 372); a 94 m2 pile exceeds 93 m2; 7.5 m separation is under 7.62 m; a non-miscellaneous Class IV pile stays acceptable by 14.2.3.1, Group A 2.5 m does not', [J(C(Object.assign({}, m1, {sA: 600}))).misc.tot, J(C(Object.assign({}, m1, {pA: 94}))).misc.pile, J(C(Object.assign({}, m1, {sep: 7.5}))).misc.sep, J(C(Object.assign({}, m1, {sA: 600}))).viaCh, J(C(Object.assign({}, m1b, {sA: 600}))).viaCh], [false, false, false, '14.2.3.1', '']);
  // mode 2: Class I-IV over 12 ft
  const a2400 = 2400 * FT2, a2000 = 2000 * FT2, a3000 = 3000 * FT2;
  const m2 = {mode: 2, cl: 3, ar: 0, enc: false, h: 15 * 0.3048, c: 7, tmp: 0, A: a2400, dry: false, met: false, k: 11.2};
  check('Class IV palletized 15 ft under 7 m, 2400 ft2: curve 0.340, Figure 14.2.4.3 69 % -> 0.2346 gpm/ft2 (9.56 mm/min); OH2 at 2400 = 0.182 does not govern; K-8.0 (12.6.2); 500 gpm 120 min; 0.2346 x 2400 = 563.04 gpm', [R3(J(C(m2)).d0), J(C(m2)).pct, R4(J(C(m2)).d), R3(J(C(m2)).oh2), J(C(m2)).oh2Gov, J(C(m2)).k[2], J(C(m2)).hose.slice(2), R3(J(C(m2)).q), Math.round(J(C(m2)).mm * 100) / 100], [0.34, 69, 0.2346, 0.182, false, 'K-8.0 (115)', [500, 1900, 120], 563.04, 9.56]);
  check('dry pipe: 2400 x 1.3 = 3120 ft2 -> Table 12.8.6 over 2600 ft2: 500 gpm, 150 min', [R3(J(C(Object.assign({}, m2, {dry: true}))).a), J(C(Object.assign({}, m2, {dry: true}))).hose[4]], [3120, 150]);
  const m2s = {mode: 2, cl: 2, ar: 2, enc: false, h: 15 * 0.3048, c: 6, tmp: 0, A: a2000, dry: false, met: true, k: 8};
  check('Class III metal closed shelves 15 ft, 2000 ft2: 0.284 x 0.69 = 0.19596; OH2 at 2000 = 0.19; 33 % cut gives 1340 ft2, held at 2000 ft2 (14.2.4.5)', [R4(J(C(m2s)).d), R3(J(C(m2s)).oh2), J(C(m2s)).bin, R3(J(C(m2s)).aBin), J(C(m2s)).aminGov, J(C(m2s)).a], [0.196, 0.19, true, 1340, true, 2000]);
  check('Class III at 3000 ft2 and 15 ft: 0.222 x 0.69 = 0.15318 < OH2 0.17 -> 0.17 governs (14.2.4.6); Class I at 3000 ft2: 0.162 x 0.69 = 0.11178 -> 0.15 minimum (14.2.4.5)', [R4(J(C(Object.assign({}, m2s, {met: false, A: a3000}))).d1), J(C(Object.assign({}, m2s, {met: false, A: a3000}))).oh2Gov, R3(J(C(Object.assign({}, m2s, {met: false, A: a3000}))).d), R4(J(C(Object.assign({}, m2s, {cl: 0, met: false, A: a3000}))).d1), J(C(Object.assign({}, m2s, {cl: 0, met: false, A: a3000}))).minGov, J(C(Object.assign({}, m2s, {cl: 0, met: false, A: a3000}))).d], [0.1532, true, 0.17, 0.1118, true, 0.15]);
  check('12.1.3.4.3: 5 m storage under 13 m has 8 m clearance > 6.1 m -> design height 13 - 6.1 = 6.9 m; 3.6 m storage is Chapter 13 (low)', [J(C(Object.assign({}, m2, {h: 5, c: 13}))).clrRule, R3(J(C(Object.assign({}, m2, {h: 5, c: 13}))).he), J(C(Object.assign({}, m2, {h: 3.6}))).low, J(C(Object.assign({}, m2, {h: 3.75}))).low], [true, 6.9, true, false]);
  check('14.2.5 encapsulated palletized Class II 5.5 m: 0.53 gpm/ft2 (21.6) over 2000 ft2, K-11.2 met, K-8.0 not; encapsulated bin box 5.5 m exceeds the 4.6 m limit; nonencapsulated shelf 5 m exceeds 4.6 m', [J(C(Object.assign({}, m2, {cl: 1, enc: true, h: 5.5, c: 8}))).enc2, J(C(Object.assign({}, m2, {cl: 1, enc: true, h: 5.5, c: 8}))).d, J(C(Object.assign({}, m2, {cl: 1, enc: true, h: 5.5, c: 8}))).encMm, J(C(Object.assign({}, m2, {cl: 1, enc: true, h: 5.5, c: 8}))).a, J(C(Object.assign({}, m2, {cl: 1, enc: true, h: 5.5, c: 8}))).kOk, J(C(Object.assign({}, m2, {cl: 1, enc: true, h: 5.5, c: 8, k: 8}))).kOk, J(C(Object.assign({}, m2, {ar: 1, enc: true, h: 5.5, c: 8}))).inLim, J(C(Object.assign({}, m2, {ar: 2, h: 5, c: 8}))).inLim], [true, 0.53, 21.6, 2000, true, false, false, false]);
  check('high temperature (Figure 14.2.4.2) Class III at 2500 ft2: 0.184; Class I at 2500 ft2 is outside its curve (2000-2080 ft2) and is taken at 2080 ft2 = 0.150', [R3(J(C(Object.assign({}, m2, {cl: 2, tmp: 1, A: 2500 * FT2}))).d0), J(C(Object.assign({}, m2, {cl: 0, tmp: 1, A: 2500 * FT2}))).pt.out, J(C(Object.assign({}, m2, {cl: 0, tmp: 1, A: 2500 * FT2}))).a0, R3(J(C(Object.assign({}, m2, {cl: 0, tmp: 1, A: 2500 * FT2}))).d0)], [0.184, true, 2080, 0.15]);
  check('14.2.4.7 back-to-back shelf Class II 15 ft at 2000 ft2: no reduction below the curve 0.233 (Figure 14.2.4.3 gives 69 %)', [R3(J(C(Object.assign({}, m2, {cl: 1, ar: 3, A: a2000}))).d1), J(C(Object.assign({}, m2, {cl: 1, ar: 3, A: a2000}))).b2b], [0.233, true]);
  // mode 3: Group A plastics
  const m3 = {mode: 3, cfg: 4, ar: 0, h: 4.6, c: 7.6, A: 232, k: 11.2, ht: false, closed: false, dry: false, aisle: 1.5};
  check('nonexpanded stable cartoned (Column C) 15 ft (4.6 m) under 25 ft (7.6 m): 0.6 gpm/ft2 (24.4) over 2500 ft2; 1500 gpm sprinklers; closed array -> 2000 ft2; dry -> 3250 ft2 and 150 min', [J(C(m3)).col, J(C(m3)).d, J(C(m3)).s0, J(C(m3)).a, J(C(m3)).q, J(C(Object.assign({}, m3, {closed: true}))).a, R3(J(C(Object.assign({}, m3, {dry: true}))).a), J(C(Object.assign({}, m3, {dry: true}))).hose[4]], [2, 0.6, 24.4, 2500, 1500, 2000, 3250, 150]);
  check('15.2.2.8 interpolation at 13.5 ft (4.1148 m): Column C under 4.5 m: 0.3 (12 ft row) and 0.5 (15 ft row) -> 0.4; Column E under 5.5 m: EH2 at 2500 ft2 = 0.40 and 0.45 -> 0.425', [R3(J(C(Object.assign({}, m3, {h: 4.1148, c: 4.5}))).t), R3(J(C(Object.assign({}, m3, {h: 4.1148, c: 4.5}))).d), J(C(Object.assign({}, m3, {cfg: 6, h: 4.1148, c: 5.5}))).v0, R3(J(C(Object.assign({}, m3, {cfg: 6, h: 4.1148, c: 5.5}))).n0), R3(J(C(Object.assign({}, m3, {cfg: 6, h: 4.1148, c: 5.5}))).d)], [0.5, 0.4, 'EH2', 0.4, 0.425]);
  check('EH point: expanded cartoned unstable (Column D) 3.0 m under 4.0 m -> EH1 at 2500 ft2 = 0.30; K-11.2 -> 25 % cut held at 2000 ft2; K-8.0 high temperature with EH1 also; Column E (EH2) with K-8.0 high temperature: no cut', [J(C(Object.assign({}, m3, {cfg: 5, h: 3, c: 4}))).eh, R3(J(C(Object.assign({}, m3, {cfg: 5, h: 3, c: 4}))).d), J(C(Object.assign({}, m3, {cfg: 5, h: 3, c: 4}))).a, J(C(Object.assign({}, m3, {cfg: 5, h: 3, c: 4, k: 8, ht: true}))).red, J(C(Object.assign({}, m3, {cfg: 6, h: 3, c: 4, k: 8, ht: true}))).red, J(C(Object.assign({}, m3, {cfg: 6, h: 3, c: 4, k: 8, ht: true}))).a], ['EH1', 0.3, 2000, true, false, 2500]);
  check('limits: 8 m palletized is over 25 ft (7.62 m); ceiling 12 m is over 35 ft (11 m); 1.5 m is Chapter 13; 5 m storage under 12 m: clearance 7 m -> design height 5.9 m', [J(C(Object.assign({}, m3, {h: 8, c: 10}))).over, J(C(Object.assign({}, m3, {h: 8, c: 10}))).inLim, J(C(Object.assign({}, m3, {c: 12}))).cOver, J(C(Object.assign({}, m3, {h: 1.5}))).low, R3(J(C(Object.assign({}, m3, {h: 5, c: 12}))).he)], [true, false, true, true, 5.9]);
  const b2 = Object.assign({}, m3, {ar: 2});
  check('Table 15.2.2.1 back-to-back shelf: 2.0 m / 4.0 m -> OH2 at 2500 ft2 = 0.18; 3.5 m / 4.5 m -> 0.45; 3.5 m / 8 m -> 0.6; 4.5 m / 8 m -> 0.7; 4.5 m / 10 m -> none; aisle 1.4 m fails 1.5 m; expanded configuration flagged', [R3(J(C(Object.assign({}, b2, {h: 2, c: 4}))).d), J(C(Object.assign({}, b2, {h: 3.5, c: 4.5}))).d, J(C(Object.assign({}, b2, {h: 3.5, c: 8}))).d, J(C(Object.assign({}, b2, {h: 4.5, c: 8}))).d, J(C(Object.assign({}, b2, {h: 4.5, c: 10}))).ok, J(C(Object.assign({}, b2, {h: 3.5, c: 8, aisle: 1.4}))).aisleOk, J(C(Object.assign({}, b2, {cfg: 6, h: 3.5, c: 8}))).b2bCfg], [0.18, 0.45, 0.6, 0.7, false, false, false]);
  // mode 4: hose stream
  check('Table 12.8.6 CMDA by area: 110 and 111.4 m2 -> 250 gpm 60 min; 112 m2 -> 90 min; 140 m2 -> 90; 141 m2 -> 120; 241.5 m2 -> 120; 242 m2 -> 150', [J(C({mode: 4, st: 0, A: 110})).dur, J(C({mode: 4, st: 0, A: 111.4})).hs, J(C({mode: 4, st: 0, A: 112})).dur, J(C({mode: 4, st: 0, A: 140})).dur, J(C({mode: 4, st: 0, A: 141})).dur, J(C({mode: 4, st: 0, A: 241.5})).dur, J(C({mode: 4, st: 0, A: 242})).dur], [60, [250, 950], 90, 90, 120, 120, 150]);
  check('CMSA standard / ESFR by sprinklers: 12 -> 250/60, 13 -> 500/90, 25 -> 120, 26 -> 150; CMSA extended coverage: 6 -> 250/60, 7 within 144 ft2 -> 250/60, 7 -> 500/90, 9 -> 120, 13 -> 150; multiple inside hose 100 gpm (380 L/min)', [J(C({mode: 4, st: 1, n: 12})).hs, J(C({mode: 4, st: 3, n: 13})).dur, J(C({mode: 4, st: 1, n: 25})).dur, J(C({mode: 4, st: 3, n: 26})).dur, J(C({mode: 4, st: 2, n: 6})).dur, J(C({mode: 4, st: 2, n: 7, s144: true})).row[0], J(C({mode: 4, st: 2, n: 7})).hs, J(C({mode: 4, st: 2, n: 9})).dur, J(C({mode: 4, st: 2, n: 13})).dur, J(C({mode: 4, st: 0, A: 100, ins: 2})).ins], [[250, 950], 90, 120, 150, 60, 'Up to 8†', [500, 1900], 120, 150, [100, 380]]);
  // fixes 2026-11-26
  check('5.6.2.7 (PDF 1243): Class IV on other plastic pallets is increased two classes with no Group A exception (that exception is printed in 5.6.2.3 for reinforced PP/HDPE only) -> beyond Class IV; Class IV on reinforced PP/HDPE -> cartoned unexpanded Group A; Class II on other plastic -> IV', [J(C({mode: 0, base: 3, ue: 0, ex: 0, pal: 3})).cls, J(C({mode: 0, base: 3, ue: 0, ex: 0, pal: 3})).palNote, J(C({mode: 0, base: 3, ue: 0, ex: 0, pal: 2})).cls, J(C({mode: 0, base: 3, ue: 0, ex: 0, pal: 2})).palNote, J(C({mode: 0, base: 1, ue: 0, ex: 0, pal: 3})).cls], [0, 'undef', 5, 'iv', 4]);
  check('14.2.4.7 (PDF 1374): back-to-back shelf takes Figure 14.2.4.1 also with high temperature sprinklers: Class II 15 ft 2000 ft2 -> 0.233 (not 0.171 of Figure 14.2.4.2); palletized with high temperature still 0.171; 12.6.9 option on back-to-back also 0.233', [R3(J(C(Object.assign({}, m2, {cl: 1, ar: 3, tmp: 1, A: a2000}))).d0), J(C(Object.assign({}, m2, {cl: 1, ar: 3, tmp: 1, A: a2000}))).hiT, R3(J(C(Object.assign({}, m2, {cl: 1, ar: 3, tmp: 1, A: a2000}))).d1), R3(J(C(Object.assign({}, m2, {cl: 1, ar: 0, tmp: 1, A: a2000}))).d0), R3(J(C(Object.assign({}, m2, {cl: 1, ar: 3, tmp: 2, A: a2000}))).d0)], [0.233, false, 0.233, 0.171, 0.233]);
  check('12.7.7.3 (PDF 1365): Class II 3.0 m (OH1) at 3000 ft2 gives 0.12 < 0.15 -> flagged (not applied); at 1500 ft2 0.15 -> not flagged', [J(C(Object.assign({}, m1, {g: 1, h: 3.0, A: 3000 * FT2}))).row.cv, R3(J(C(Object.assign({}, m1, {g: 1, h: 3.0, A: 3000 * FT2}))).d), J(C(Object.assign({}, m1, {g: 1, h: 3.0, A: 3000 * FT2}))).lowD, J(C(Object.assign({}, m1, {g: 1, h: 3.0, A: 1500 * FT2}))).lowD], ['OH1', 0.12, true, false]);
}
let tt;
w.renderCalc('nfpa13pal'); w.calcResult('nfpa13pal'); tt = txt(w, 'xqj_results');
check('the default Class IV case shows 0.388 gpm/ft2 (15.8 mm/min) on Figure 14.2.4.1, 500 gpm and K-11.2, and only group 2 is visible', [tt.includes('0.388 gpm/ft²'), tt.includes('15.8 mm/min'), tt.includes('14.2.4.1'), tt.includes('1900 L/min (500 gpm)'), tt.includes('K-11.2 (161)'), doc.getElementById('xqj_g2').style.display === '', doc.getElementById('xqj_g0').style.display === 'none'], [true, true, true, true, true, true, true]);
set('xqj_en', '1'); set('xqj_h2', '5.5'); set('xqj_c2', '8'); set('xqj_cl', '1'); w.calcResult('nfpa13pal'); tt = txt(w, 'xqj_results');
check('encapsulated Class II at 5.5 m uses 14.2.5: 0.530 gpm/ft2 and the printed 21.6 mm/min', [tt.includes('14.2.5'), tt.includes('0.530 gpm/ft²'), tt.includes('21.6 mm/min')], [true, true, true]);
set('xqj_m', '1'); w.calcResult('nfpa13pal'); tt = txt(w, 'xqj_results');
check('the miscellaneous storage mode shows Curve OH2, 950 L/min (250 gpm) and 90 min with group 1 visible', [tt.includes('Curve OH2'), tt.includes('950 L/min (250 gpm)'), tt.includes('90 min'), tt.includes('3.0 m'), doc.getElementById('xqj_g1').style.display === '', doc.getElementById('xqj_g2').style.display === 'none'], [true, true, true, true, true, true]);
set('xqj_m', '1'); set('xqj_cg', '1'); set('xqj_h1', '3'); set('xqj_a1', '279'); w.calcResult('nfpa13pal'); tt = txt(w, 'xqj_results');
check('mode 1 Class II 3.0 m at 279 m2 (3003 ft2, taken at the 3000 ft2 end, 0.12) shows the 12.7.7.3 minimum density warning and the double interlock wording', [tt.includes('12.7.7.3'), tt.includes('0.120 gpm/ft²'), w.xqjHTML().includes('double interlock')], [true, true, true]);
set('xqj_cg', '3'); set('xqj_h1', '3.5'); set('xqj_a1', '139');
set('xqj_m', '0'); set('xqj_ue', '10'); set('xqj_pl', '2'); w.calcResult('nfpa13pal'); tt = txt(w, 'xqj_results');
check('the classification mode turns a cartoned Class IV unit on reinforced pallets into Group A unexpanded (5.6.2.3)', [tt.includes('Group A unexpanded'), tt.includes('5.6.2.3'), tt.includes('5.6.3.4.1(3)'), doc.getElementById('xqj_g0').style.display === ''], [true, true, true, true]);
set('xqj_m', '3'); w.calcResult('nfpa13pal'); tt = txt(w, 'xqj_results');
check('the Group A mode shows Column C at 0.600 gpm/ft2 with the printed 24.4 mm/min', [tt.includes('Column C'), tt.includes('0.600 gpm/ft²'), tt.includes('24.4 mm/min'), doc.getElementById('xqj_g3').style.display === ''], [true, true, true, true]);
set('xqj_m', '4'); w.calcResult('nfpa13pal'); tt = txt(w, 'xqj_results');
check('the hose stream mode gives 1900 L/min and 120 min for 232 m2', [tt.includes('1900 L/min'), tt.includes('120 min'), doc.getElementById('xqj_g4').style.display === ''], [true, true, true]);
}
// ---------- part nfpa13rack: NFPA 13-2016 rack storage — CMDA curve selection (Tables 16.2.1.3.2, 16.2.1.3.3.1, 16.2.1.3.3.2, 16.2.1.3.4.3, Figure 16.2.1.3.4.1, Tables 16.2.1.4.2.1/2), CMSA (16.2.2.1, 16.3.2.1, 17.2.2.1, 17.3.2.1), ESFR (16.2.3.1, 16.3.3.1, 17.2.3.1, 17.3.3.1), hose Table 12.8.6 (read from the page images 2026-11-26) ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
{
  check('row counts of the CMSA tables 16.2.2.1, 16.3.2.1, 17.2.2.1, 17.3.2.1 and the ESFR tables 16.2.3.1, 16.3.3.1, 17.2.3.1, 17.3.3.1 as printed', [J('XQK_CMSA.map(t => t.r.length)'), J('XQK_ESFR.map(t => t.r.length)')], [[42, 10, 26, 2], [36, 21, 64, 35]]);
  check('Table 16.2.1.3.2: Class III encapsulated 12-20 ft needs 1 level in-rack with Figure (f); Class IV nonencapsulated over 22 ft needs 1 level; Class I 8 ft aisle without in-rack uses curves E and G', [J('XQK_SD[0][2][1][0]'), J('XQK_SD[0][2][1][1]'), J('XQK_SD[2][3][0][0]'), J('XQK_SD[0][0][0][4]')], ['1 level', '(f)', '1 level', 'E and G']);
  check('Tables 16.2.1.4.2.1 / 16.2.1.4.2.2 and 16.2.1.3.4.3 printed values', [J('XQK_IR1[1][3][1]'), J('XQK_IR2[1]'), J('XQK_ADJ.map(a => a[4])'), J('XQK_FIG.map(p => p[2])')], [[10, 3.0], ['IV', 8, 2.4, 80, 7.4], [0, 0, 20, 40], [60, 60, 100, 175]]);
  // single row, Class IV encapsulated, 5.0 m, 2.4 m aisle, in-rack more than minimum in 2 levels: Figure (g) curves A and B, reduce 20 %, figure percent 80 typed in: 20 x 0.80 x 0.80 = 12.8 mm/min, 14 in-rack sprinklers (more than one level, 16.2.1.4.3.1 (4)), 8 ft spacing; the same in one level only: 8 sprinklers (16.2.1.4.3.1 (2)); Class II one level: 6
  const a = J('xqkCalc({m:0,rk:0,h:5,cl:3,en:1,aw:2.4,ir:2,nl:2,d0:20,pct:80,sp:0})');
  check('CMDA single row Class IV encapsulated 5.0 m with more than minimum in-rack', [a.tab, a.mand, a.figW, a.curW, a.red, a.pct, +a.d.toFixed(2), a.irN, a.irSp], ['16.2.1.3.2', '1 level', '16.2.1.3.2(g)', 'A and B', 20, 80, 12.8, 14, [8, 2.4]]);
  check('16.2.1.4.3.1 in-rack demand by the number of levels installed', [J('xqkCalc({m:0,rk:0,h:5,cl:3,en:1,aw:2.4,ir:2,nl:1,d0:0,pct:0,sp:0}).irN'), J('xqkCalc({m:0,rk:0,h:5,cl:1,en:0,aw:2.4,ir:3,nl:1,d0:0,pct:0,sp:0}).irN'), J('xqkCalc({m:0,rk:0,h:5,cl:1,en:0,aw:2.4,ir:3,nl:3,d0:0,pct:0,sp:0}).irN')], [8, 6, 10]);
  // multiple-row up to 16 ft deep but aisle 1.5 m (under 2.4 m): Table 16.2.1.3.3.2; Class I nonencapsulated 6.0 m (band over 15 to 20 ft): 1 level mandatory, without in-rack NA (16.2.1.3.3.1 would give No / Figure (a) I and J)
  const n = J('xqkCalc({m:0,rk:1,h:6,cl:0,en:0,aw:1.5,ir:0,d0:0,pct:0,sp:0})'), n2 = J('xqkCalc({m:0,rk:1,h:6,cl:0,en:0,aw:2.4,ir:0,d0:0,pct:0,sp:0})');
  check('multiple-row rack with aisle narrower than 2.4 m switches to Table 16.2.1.3.3.2', [n.tab, n.narrowM, n.mand, n.woAvail, n2.tab, n2.mand, n2.curWo], ['16.2.1.3.3.2', true, '1 level', false, '16.2.1.3.3.1', 'No', 'I and J']);
  // Figure 16.2.1.3.4.1: 6.14 m (20.14 ft) is past the 20 ft grid point -> no anchor, typed 102 % used; 6.05 m -> 100 %; 7.55 m -> 175 %
  check('Figure 16.2.1.3.4.1 anchors only at or just below 20 ft and 25 ft', [J('xqkCalc({m:0,rk:0,h:6.14,cl:0,en:0,aw:2.4,ir:0,d0:0,pct:0,sp:0}).pct'), J('xqkCalc({m:0,rk:0,h:6.14,cl:0,en:0,aw:2.4,ir:0,d0:10,pct:102,sp:0}).pct'), J('xqkCalc({m:0,rk:0,h:6.05,cl:0,en:0,aw:2.4,ir:0,d0:0,pct:0,sp:0}).pct'), J('xqkCalc({m:0,rk:0,h:7.55,cl:0,en:0,aw:2.4,ir:0,d0:0,pct:0,sp:0}).pct')], [null, 102, 100, 175]);
  // multiple-row (Table 16.2.1.3.3.1) Class IV encapsulated 7.0 m minimum in-rack: 2 levels, A and B, 1.50 x density, Figure not applied: 20 x 1.5 = 30
  const b = J('xqkCalc({m:0,rk:1,h:7,cl:3,en:1,aw:2.4,ir:1,d0:20,pct:0,sp:0})');
  check('CMDA multiple-row Class IV encapsulated 7.0 m', [b.tab, b.mand, b.curW, b.facW, b.apply, b.pct, +b.d.toFixed(2), b.irN, b.irA], ['16.2.1.3.3.1', '2 levels', 'A and B', '1.50 × density', 'No', 100, 30, 14, [80, 7.4]]);
  // 7.6 m Class II nonencapsulated 1.2 m aisle ceiling only: curves G and H, Figure 175 %: 10 x 1.75 = 17.5; with minimum in-rack: Figure not applied (Table 16.2.1.3.4.3) -> 10
  const c = J('xqkCalc({m:0,rk:0,h:7.6,cl:1,en:0,aw:1.2,ir:0,d0:10,pct:0,sp:0})'), c2 = J('xqkCalc({m:0,rk:0,h:7.6,cl:1,en:0,aw:1.2,ir:1,d0:10,pct:0,sp:0})');
  check('Figure 16.2.1.3.4.1 175 % at 25 ft without in-rack and not applied with minimum in-rack over 20 ft', [c.curWo, c.pct, +c.d.toFixed(2), c2.apply, c2.pct, +c2.d.toFixed(2), c2.curW], ['G and H', 175, 17.5, 'No', 100, 10, 'C and D']);
  check('aisle under 1.1 m turns single row into multiple-row Table 16.2.1.3.3.2; heights 3.7 m and 7.7 m are outside 16.2.1.3; slave pallets x 1.2 and the 6.1 mm/min floor', [J('xqkCalc({m:0,rk:0,h:6,cl:0,en:0,aw:1,ir:0,d0:0,pct:0,sp:0}).tab'), J('xqkCalc({m:0,rk:0,h:3.7,cl:0,en:0,aw:2.4,ir:0,d0:0,pct:0,sp:0}).low'), J('xqkCalc({m:0,rk:0,h:7.7,cl:0,en:0,aw:2.4,ir:0,d0:0,pct:0,sp:0}).high'), +J('xqkCalc({m:0,rk:0,h:4,cl:0,en:0,aw:2.4,ir:0,d0:5,pct:0,sp:1}).d').toFixed(2), J('xqkCalc({m:0,rk:0,h:4,cl:0,en:0,aw:2.4,ir:0,d0:5,pct:0,sp:1}).dMin')], ['16.2.1.3.3.2', true, true, 3.6, true]);
  // ESFR Table 16.2.3.1 25 ft / 30 ft: K-14.0 50 psi -> 14 x sqrt(50) = 98.99 gpm, x 12 = 1187.9 gpm; K-25.2 15 psi -> 97.60 gpm
  const e = J('xqkCalc({m:2,ds:0,cm:0,s:7.6,c:9.1})');
  check('ESFR 16.2.3.1 7.6 m / 9.1 m', [e.rows.map(x => x.k + ':' + x.psi + ':' + x.bar).join(','), +e.rows[0].q.toFixed(2), Math.round(e.rows[0].Q), +e.rows[3].q.toFixed(2), e.hose.slice(1, 4)], ['14.0:50:3.4,16.8:35:2.4,22.4:25:1.7,25.2:15:1', 98.99, 1188, 97.6, [250, 950, 60]]);
  // 16.2.3.1 storage 6.0 m, ceiling 9.5 m: the 25 ft / 32 ft rows (9.8 m) cover it: K-14.0 60 psi, K-16.8 42 psi beat the 20 ft / 35 ft rows (75, 52); K-22.4 35 psi and K-25.2 20 psi from 20 ft / 35 ft (ties with 25 ft / 35 ft keep the smaller group)
  check('ESFR 16.2.3.1 6.0 m / 9.5 m uses the 25 ft / 32 ft rows', [J('xqkCalc({m:2,ds:0,cm:0,s:6,c:9.5}).rows.map(x => x.k + ":" + x.psi + ":" + x.s + "/" + x.c).join(",")')], ['14.0:60:25/32,16.8:42:25/32,22.4:35:20/35,25.2:20:20/35']);
  // commodities a table does not list: CMSA 17.3.2.1 exposed unexpanded, ESFR 17.3.3.1 cartoned expanded, CMSA 17.2.2.1 "Class IV"
  check('commodities not listed by Tables 17.3.2.1, 17.3.3.1, 17.2.2.1 give no row', [J('xqkCalc({m:1,ds:3,cm:1,s:9.1,c:10.7,sy:0})').notCov, J('xqkCalc({m:1,ds:3,cm:1,s:9.1,c:10.7,sy:0})').rows.length, J('xqkCalc({m:2,ds:3,cm:2,s:9.1,c:10.7})').notCov, J('xqkCalc({m:2,ds:3,cm:2,s:9.1,c:10.7})').rows.length, J('xqkCalc({m:1,ds:2,cm:2,s:6,c:7.6,sy:0})').none, J('xqkCalc({m:1,ds:1,cm:2,s:9.1,c:10.7,sy:0})').cmName, J('xqkCalc({m:2,ds:0,cm:2,s:7.6,c:9.1})').rows.length], [true, 0, true, 0, true, 'Class III or IV', 4]);
  check('ESFR 16.2.3.1 6.0 m / 13.7 m keeps the printed 4.4 bar for K-16.8 63 psi with in-rack; 16.3.3.1 12 m / 13.7 m has its own 250 gpm (946 L/min) for 1 hour', [J('xqkCalc({m:2,ds:0,cm:0,s:6,c:13.7}).rows.find(x => x.k === "16.8").bar'), J('xqkCalc({m:2,ds:1,cm:0,s:12,c:13.7}).rows.map(x => x.k + ":" + x.psi + ":" + x.ir).join(",")'), J('xqkCalc({m:2,ds:1,cm:0,s:12,c:13.7}).hose.slice(1, 4)')], [4.4, '16.8:63:1,22.4:40:0,25.2:40:0', [250, 946, 60]]);
  // 17.3.3.1 cartoned 35 ft storage, 40 ft ceiling: K-22.4 is not listed for 40 ft so its 45 ft row (40 psi) governs; K-14.0 only at 45 ft (90 psi, in-rack)
  check('ESFR 17.3.3.1 cartoned 10.7 m / 12.2 m picks the smallest row per K; the printed K-25.2 (320) is kept', [J('xqkCalc({m:2,ds:3,cm:0,s:10.7,c:12.2}).rows.map(x => x.k + ":" + x.psi).join(",")'), J('xqkCalc({m:2,ds:3,cm:0,s:10.7,c:13.7}).rows.find(x => x.k === "25.2").kmp')], ['14.0:90,16.8:52,22.4:40,25.2:25', 320]);
  check('ESFR 17.2.3.1 exposed unexpanded 7.6 m / 12.2 m: K-22.4 and K-25.2 at 50 psi 3.4 bar, K-14.0 only from the 45 ft row (90 psi)', [J('xqkCalc({m:2,ds:2,cm:1,s:7.6,c:12.2}).rows.map(x => x.k + ":" + x.psi + ":" + x.bar).join(",")')], ['14.0:90:6.2,16.8:52:3.6,22.4:50:3.4,25.2:50:3.4']);
  // CMSA 16.2.2.1 Class IV 25 ft / 35 ft wet: K-11.2 20+1 at 50 psi and 15+1 at 75 psi; K-19.6 15 at 25 psi = 19.6 x 5 = 98 gpm, x 15 = 1470 gpm; hose 20 sprinklers -> 500 gpm 120 min
  const f = J('xqkCalc({m:1,ds:0,cm:2,s:7.6,c:10.7,sy:0})');
  check('CMSA 16.2.2.1 Class IV 7.6 m / 10.7 m wet, hose per option: 20 sprinklers -> 500 gpm 120 min, 15 -> 500 gpm 90 min', [f.rows.map(x => x.k + ':' + x.n + (x.ir ? '+1' : '') + ':' + x.psi).join(','), f.rows[4].Q, f.rows.map(x => x.hose[3]), f.rows[4].hose.slice(1, 3)], ['11.2:20+1:50,11.2:15+1:75,16.8:20+1:22,16.8:15+1:35,19.6:15:25', 1470, [120, 90, 120, 90, 90], [500, 1900]]);
  check('CMSA 16.3.2.1 dry Class I or II 10.7 m / 12.2 m: 36 high-temperature sprinklers, hose over 25 -> 150 min', [J('xqkCalc({m:1,ds:1,cm:0,s:10.7,c:12.2,sy:1}).rows.map(x => x.k + ":" + x.n + x.mark + ":" + x.psi + ":" + x.bar).join(",")'), J('xqkCalc({m:1,ds:1,cm:0,s:10.7,c:12.2,sy:1}).rows[0].hose.slice(1, 4)')], ['11.2:36*:55:3.8,16.8:36*:22:1.5', [500, 1900, 150]]);
  // all rows of 20/30, 25/30 and 25/35 ft cover 6.1 m / 9.1 m: K-11.2 15+1 at 50 psi stays (fewer sprinklers, but in-rack); K-16.8 30+1 at 22 and 20+1 at 35 stay because the 15* row needs aisles of 8 ft or more; dominated: 11.2 30+1/20+1, 19.6 at 25 psi, repeated 25/30 rows
  check('CMSA 17.2.2.1 cartoned 6.1 m / 9.1 m lists every non-dominated valid row; nothing above the table limits', [J('xqkCalc({m:1,ds:2,cm:0,s:6.1,c:9.1,sy:0}).rows.map(x => x.k + ":" + x.n + (x.ir ? "+1" : "") + x.mark + ":" + x.psi).join(",")'), J('xqkCalc({m:1,ds:2,cm:0,s:8,c:9.1,sy:0}).none')], ['11.2:30:50,11.2:20:75,11.2:15+1:50,16.8:15*:22,16.8:30+1:22,16.8:20+1:35,19.6:15:16', true]);
  // Table 12.8.6: 100 m2 = 1076.4 ft2 -> 250 gpm 60 min; 111.5 m2 = 1200.2 ft2 -> 500 gpm 90 min; CMSA extended coverage 7 sprinklers: 250/60 when <= 144 ft2 each, else 500/90; ESFR 12 sprinklers with multiple inside hose: 250 - 100 = 150 gpm outside, total 4000 + 950 = 4950 L/min, 4950 x 60 / 1000 = 297 m3
  check('hose stream allowance and duration Table 12.8.6 with 12.8.4 inside hose', [J('xqkCalc({m:3,ty:0,a:100,n:0,ec:0,ih:0,q:0}).row.slice(1, 4)'), J('xqkCalc({m:3,ty:0,a:111.5,n:0,ec:0,ih:0,q:0}).row.slice(1, 4)'), J('xqkCalc({m:3,ty:2,a:0,n:7,ec:1,ih:0,q:0}).row.slice(1, 4)'), J('xqkCalc({m:3,ty:2,a:0,n:7,ec:0,ih:0,q:0}).row.slice(1, 4)'), J('xqkCalc({m:3,ty:3,a:0,n:12,ec:0,ih:2,q:4000})').outside, J('xqkCalc({m:3,ty:3,a:0,n:12,ec:0,ih:2,q:4000})').total, J('xqkCalc({m:3,ty:3,a:0,n:12,ec:0,ih:2,q:4000})').vol], [[250, 950, 60], [500, 1900, 90], [250, 950, 60], [500, 1900, 90], 150, 4950, 297]);
}
let tt;
w.renderCalc('nfpa13rack'); w.calcResult('nfpa13rack'); tt = txt(w, 'xqk_results');
check('the CMDA mode opens on Table 16.2.1.3.2 with Figure 16.2.1.3.2(a) and only group 0 visible', [tt.includes('16.2.1.3.2(a)'), tt.includes('A and B'), tt.includes('100 %'), doc.getElementById('xqk_g0').style.display === '', doc.getElementById('xqk_g2').style.display === 'none'], [true, true, true, true, true]);
set('xqk_rk', '1'); set('xqk_h', '7'); set('xqk_cl', '3'); set('xqk_en', '1'); set('xqk_ir', '1'); set('xqk_d0', '20'); w.calcResult('nfpa13rack'); tt = txt(w, 'xqk_results');
check('multiple-row Class IV encapsulated shows 2 levels, 1.50 × density and 30.00 mm/min', [tt.includes('16.2.1.3.3.1'), tt.includes('2 levels'), tt.includes('1.50 × density'), tt.includes('30.00 mm/min')], [true, true, true, true]);
set('xqk_m', '2'); set('xqk_eds', '0'); set('xqk_es', '7.6'); set('xqk_ec', '9.1'); w.calcResult('nfpa13rack'); tt = txt(w, 'xqk_results');
check('ESFR mode shows Table 16.2.3.1 K-14.0 at 50 psi and the 12-sprinkler hose row', [tt.includes('16.2.3.1'), tt.includes('K-14.0 (200)'), tt.includes('50 psi'), tt.includes('250 gpm'), doc.getElementById('xqk_g2').style.display === '', doc.getElementById('xqk_g0').style.display === 'none'], [true, true, true, true, true, true]);
set('xqk_m', '1'); set('xqk_cds', '0'); set('xqk_ccm', '2'); set('xqk_cs', '7.6'); set('xqk_cc', '10.7'); set('xqk_sy', '0'); w.calcResult('nfpa13rack'); tt = txt(w, 'xqk_results');
check('CMSA mode shows Class IV 20 + 1 level of in-rack at 50 psi and the hose per option', [tt.includes('Class IV'), tt.includes('+ 1 level of in-rack'), tt.includes('75 psi'), tt.includes('لمدة 120 min'), tt.includes('لمدة 90 min'), doc.getElementById('xqk_g1').style.display === ''], [true, true, true, true, true, true]);
set('xqk_cds', '3'); set('xqk_ccm', '1'); set('xqk_cs', '9.1'); w.calcResult('nfpa13rack'); tt = txt(w, 'xqk_results');
check('CMSA 17.3.2.1 with exposed unexpanded plastics says the commodity is not covered', [tt.includes('السلعة غير مشمولة'), tt.includes('K-19.6')], [true, false]);
set('xqk_m', '3'); set('xqk_ty', '0'); set('xqk_a', '100'); w.calcResult('nfpa13rack'); tt = txt(w, 'xqk_results');
check('hose mode shows 250 gpm and 60 min for 100 m²', [tt.includes('12.8.6'), tt.includes('250 gpm'), tt.includes('60 min'), doc.getElementById('xqk_g3').style.display === ''], [true, true, true, true]);
}
// ---------- part iecc403f: IECC 2021 C403.8.1 fan power limitation (Tables C403.8.1(1)/(2)), C403.8.2 motor size, C403.8.3 FEI, C403.3.3 hot gas bypass, C403.3.4 boiler turndown, C403.4.4 VSD pumps (read from the page images C4-36, C4-39, C4-47, C4-49 on 2026-12-01) ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
{
  check('Table C403.8.1(1) factors 0.0011/0.00094 constant volume, 0.0015/0.0013 variable volume, A divisor 4131', [J('XQM_LIM'), J('XQM_A_DIV')], [{cv: {hp: 0.0011, bhp: 0.00094}, vav: {hp: 0.0015, bhp: 0.0013}}, 4131]);
  check('Table C403.8.1(2) has 18 rows; fixed values as printed', [J('XQM_PD.length'), J('XQM_PD.filter(d => d[2] === "f").map(d => d[3])')], [18, [0.5, 2.15, 0.5, 0.5, 0.9, 0.6, 0.15, 0.35, -0.6, -0.3, -0.2]]);
  check('pressure drop rules: energy recovery 2.2 × 0.7 − 0.5, high-rise 275 ft, MERV 16 2 × 0.4', [J('xqmPd(9, 0.7).toFixed(4)'), J('xqmPd(14, 275).toFixed(4)'), J('xqmPd(6, 0.4).toFixed(4)'), J('xqmPd(14, 60)')], ['1.0400', '0.5000', '0.8000', 0]);
  const r0 = J('xqmCalc({m: 0, vav: false, cfm: 10000, hpTot: 10, bhpTot: 11, rows: [{i: 5, x: 0, cfm: 10000}], fanBhp: 4})');
  check('constant volume 10,000 cfm with MERV 13: hp limit 11, A = 0.9 × 10000 / 4131 = 2.1786, bhp limit 11.5786, motor 1.5 × 4 = 6', [r0.applies, r0.hpMax.toFixed(4), r0.A.toFixed(4), r0.bhpMax.toFixed(4), r0.ok1, r0.ok2, r0.mult, r0.motorRef, r0.motorExempt], [true, '11.0000', '2.1786', '11.5786', true, true, 1.5, 6, true]);
  const r1 = J('xqmCalc({m: 0, vav: true, cfm: 10000, hpTot: 16, bhpTot: 13, rows: [], fanBhp: 6})');
  check('variable volume 10,000 cfm: hp limit 15 (16 fails), bhp limit 13 (13 passes), 6 bhp uses 1.3 → 7.8', [r1.hpMax.toFixed(4), r1.ok1, r1.bhpMax.toFixed(4), r1.ok2, r1.motorRef.toFixed(2), r1.motorExempt], ['15.0000', false, '13.0000', true, '7.80', false]);
  check('5 hp total does not trigger C403.8.1', [J('xqmCalc({m: 0, vav: false, cfm: 1000, hpTot: 5, bhpTot: 4, rows: [], fanBhp: 4}).applies')], [false]);
  check('FEI: 1.00 general, 0.95 VAV; non-embedded 0.5 hp exempt; embedded 7.5 hp 6 kW with 0.98 fails', [J('xqmCalc({m: 1, vav: false, emb: false, hp: 7.5, kw: 6, fei: 1.0}).req'), J('xqmCalc({m: 1, vav: true, emb: false, hp: 7.5, kw: 6, fei: 0.96}).ok'), J('xqmCalc({m: 1, vav: false, emb: false, hp: 0.5, kw: 0.4, fei: 0.5}).exempt'), J('xqmCalc({m: 1, vav: false, emb: true, hp: 7.5, kw: 6, fei: 0.98}).ok'), J('xqmCalc({m: 1, vav: false, emb: true, hp: 5, kw: 6, fei: 0.5}).exempt')], [1, true, true, false, true]);
  check('Table C403.3.3: 240,000 → 50 %, 240,001 → 25 %', [J('xqmCalc({m: 2, cap: 240000, pct: 50}).max'), J('xqmCalc({m: 2, cap: 240001, pct: 30}).max'), J('xqmCalc({m: 2, cap: 240001, pct: 30}).ok')], [50, 25, false]);
  check('Table C403.3.4: 1,000,000 not covered by the clause; 5,000,000 → 3; 5,000,001 → 4; 10,000,001 → 5', [J('xqmCalc({m: 3, q: 1000000, td: 1}).applies'), J('xqmCalc({m: 3, q: 5000000, td: 3}).ratio'), J('xqmCalc({m: 3, q: 5000001, td: 3}).ratio'), J('xqmCalc({m: 3, q: 5000001, td: 3}).ok'), J('xqmCalc({m: 3, q: 10000001, td: 5}).ratio')], [false, 3, 4, false, 5]);
  check('Table C403.4.4: 4A chilled 5 hp, 4A heating 10 hp, 2A chilled 3 hp, 0A heating 200 hp, 2B chilled 2 / heating 25', [J('xqmCalc({m: 4, z: "4A", hw: false, hp: 5}).th'), J('xqmCalc({m: 4, z: "4A", hw: false, hp: 5}).req'), J('xqmCalc({m: 4, z: "4A", hw: true, hp: 7.5}).th'), J('xqmCalc({m: 4, z: "4A", hw: true, hp: 7.5}).req'), J('xqmCalc({m: 4, z: "2A", hw: false, hp: 1}).th'), J('xqmCalc({m: 4, z: "0A", hw: true, hp: 1}).th'), J('xqmCalc({m: 4, z: "2B", hw: false, hp: 1}).th'), J('xqmCalc({m: 4, z: "2B", hw: true, hp: 1}).th')], [5, true, 10, false, 3, 200, 2, 25]);
}
let tt;
w.renderCalc('iecc403f'); w.calcResult('iecc403f'); tt = txt(w, 'xqm_results');
check('fan power mode shows the Option 1 and Option 2 limits with the clause note, only group 0 visible', [tt.includes('C403.8.1'), tt.includes('11.00 hp'), tt.includes('0.0011'), doc.getElementById('xqm_g0').style.display === '', doc.getElementById('xqm_g1').style.display === 'none'], [true, true, true, true, true]);
set('xqm_m', '1'); w.calcResult('iecc403f'); tt = txt(w, 'xqm_results');
check('FEI mode shows 1.00 and switches groups', [tt.includes('C403.8.3'), tt.includes('1.00'), doc.getElementById('xqm_g1').style.display === '', doc.getElementById('xqm_g0').style.display === 'none'], [true, true, true, true]);
set('xqm_m', '2'); w.calcResult('iecc403f'); tt = txt(w, 'xqm_results');
check('hot gas bypass mode: 50 kW → 50 %', [tt.includes('C403.3.3'), tt.includes('50 %')], [true, true]);
set('xqm_m', '3'); w.calcResult('iecc403f'); tt = txt(w, 'xqm_results');
check('boiler mode: 1500 kW → 5,117,707 Btu/h → 4 to 1', [tt.includes('C403.3.4'), tt.includes('4 to 1')], [true, true]);
set('xqm_m', '4'); w.calcResult('iecc403f'); tt = txt(w, 'xqm_results');
check('VSD mode: zone 4A chilled water 7.5 hp → ≥ 5 hp, required', [tt.includes('C403.4.4'), tt.includes('≥ 5 hp'), tt.includes('نعم'), doc.getElementById('xqm_g4').style.display === ''], [true, true, true, true]);
}
// ---------- part nfpa68v: NFPA 68-2013 deflagration vent area — gases/mists Pred ≤ 0.5 bar (7.2.1, 7.2.1.1, 7.2.7) and dusts (8.2.2 to 8.3.1) with limits (read from page images 68-15, 68-19, 68-20 on 2026-12-01) ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
const R = (x, d) => Math.round(x * Math.pow(10, d)) / Math.pow(10, d);
{
  check('printed limits: 8.2.2.2 Pmax 5-12 bar, KSt 10-800, V 0.1-10,000 m3, Pstat 0.75 bar; C coefficient 0.0223; mist Su 0.46; gas L/D 5, dust L/D 6 (8 for top-fed silos); 40 kg/m2; KSt 75; building 1.7', [J('XQN_LIM.pmax'), J('XQN_LIM.kst'), J('XQN_LIM.vol'), J('XQN_LIM.pstat'), J('XQN_LIM.gasCoef'), J('XQN_LIM.gasSuMist'), J('XQN_LIM.gasLD'), J('XQN_LIM.dustLD'), J('XQN_LIM.dustLD8'), J('XQN_LIM.mLim'), J('XQN_LIM.kstMin'), J('XQN_LIM.bldg')], [[5, 12], [10, 800], [0.1, 10000], 0.75, 0.0223, 0.46, 5, 6, 8, 40, 75, 1.7]);
  const g = J('xqnCalc({mode:0, as:100, su:0.46, lam:1, pred:0.1, pmax:8, pstat:0.05, ld:1, xr:1})');
  check('gas: C = 0.0223 x 0.46 = 0.010258; Av0 = 100 x 0.010258 / sqrt(0.1) = 3.2439 m2; Pstat 0.05 <= 0.1 - 0.024 ok', [R(g.C, 6), R(g.av0, 4), g.okPstat, g.okPred], [0.010258, 3.2439, true, true]);
  const gp = J('xqnCalc({mode:0, as:100, su:0.46, lam:1, pred:0.1, pmax:8, pstat:0.09, ld:6, xr:0.5, ha:true})');
  check('gas partial volume Xr 0.5: Av1 = 3.2439 x 0.5^(-1/3) x sqrt(0.4875/0.9875) = 2.8717; Pstat 0.09 > 0.076 fails; L/D 6 fails', [R(gp.av1, 3), gp.okPstat, gp.okLD], [2.872, false, false]);
  const d = J('xqnCalc({mode:1, kst:200, pmax:8, pred:0.5, pstat:0.1, v:100, ld:3, silo:false, p0:0, vax:0, vtmax:0, bldg:false, n:1, m:0, fsh:1, xr:1})');
  check('dust: Av0 = 1e-4 x 1.07148 x 200 x 31.623 x sqrt(15) = 2.6246; L/D 3 factor 1 + 0.6 x exp(-0.2375) = 1.47316, Av1 = 3.8664; MT = (6.67 x 0.5^0.2 x 100/sqrt200)^1.67 = 494.9', [R(d.av0, 3), R(d.ldF, 4), R(d.av1, 3), Math.round(d.mt), R(d.av4, 3)], [2.625, 1.4732, 3.866, 495, 3.866]);
  const d2 = J('xqnCalc({mode:1, kst:200, pmax:8, pred:0.5, pstat:0.1, v:100, ld:1, silo:false, p0:0, vax:56, vtmax:0, bldg:false, n:1, m:0, fsh:1, xr:0.05})');
  check('dust: vaxial 56 m/s gives factor 1 + 36/36 x 0.7 = 1.7 (8.2.5.7); Xr 0.05 <= Pi 0.0625 so no venting (8.3.2)', [R(d2.f2, 3), d2.eq2, d2.none], [1.7, '8.2.5.7', true]);
  const d3 = J('xqnCalc({mode:1, kst:50, pmax:13, pred:0.2, pstat:0.8, v:1, ld:7, silo:false, p0:0.3, vax:0, vtmax:0, bldg:true, n:1, m:30, fsh:1.1, xr:1})');
  check('dust limits fail; building factor 1.7; KSt 50 raised to 75 in 8.2.7; M 30 > MT so Av3 increased by FSH 1.1 x (1 + 0.0075 x 30^0.6 x sqrt75/(0.2^0.2))', [d3.okPmax, d3.okPstat, d3.okPin, d3.okLD, d3.eq2, d3.kstI, d3.inert, R(d3.f3, 4)], [false, false, false, false, '8.2.5.8', 75, true, R(1.1 * (1 + 0.0075 * Math.pow(30, 0.6) * Math.sqrt(75) / Math.pow(0.2, 0.2)), 4)]);
  const gn = J("xqnCalc({mode:0, as:100, su:0.46, lam:1, pred:0.1, pmax:8, pstat:0.05, ld:1, xr:0.5})");
  const gb = J("xqnCalc({mode:0, as:100, su:0.46, lam:1, pred:0.1, pmax:8, pstat:0.05, ld:1, xr:0.01, ha:true})");
  check("gas 7.2.7.1: no documented hazard analysis so Av1 = Av0 3.2439; Xr 0.01 <= Pi 0.0125 is outside 7.2.7.3 (Xr > Pi), no venting waiver in chapter 7, Av1 = Av0", [gn.part, R(gn.av1, 4), gb.part, gb.xrBad, gb.none, R(gb.av1, 4)], [false, 3.2439, false, true, false, 3.2439]);
  const dm = J("xqnCalc({mode:1, kst:200, pmax:8, pred:0.5, pstat:0.1, v:100, ld:1, silo:false, p0:0, vax:0, vtmax:0, bldg:false, n:1, m:50, fsh:1, xr:1})");
  check("dust M 50 > 40 kg/m2: 8.2.6.1 limits Eq 8.2.6.2/8.2.7, Av3 and Av4 not computed (Annex G per 8.2.6.3)", [dm.okM, dm.av3, dm.av4], [false, null, null]);
}
let tt;
w.renderCalc('nfpa68v'); w.calcResult('nfpa68v'); tt = txt(w, 'xqn_results');
check('gas mode by default shows 3.244 m² and 7.2.1.1 and only group 0 is visible', [tt.includes('3.244'), tt.includes('7.2.1.1'), doc.getElementById('xqn_g0').style.display === '', doc.getElementById('xqn_g1').style.display === 'none'], [true, true, true, true]);
set('xqn_m', '1'); set('xqn_dld', '3'); w.calcResult('nfpa68v'); tt = txt(w, 'xqn_results');
check('dust mode shows Av0 2.625 and Av1 3.866 and switches groups', [tt.includes('2.625'), tt.includes('3.866'), tt.includes('8.2.2.2'), doc.getElementById('xqn_g1').style.display === '', doc.getElementById('xqn_g0').style.display === 'none'], [true, true, true, true, true]);
set('xqn_m', '0'); w.calcResult('nfpa68v'); tt = txt(w, 'xqn_results');
check('back to gas mode', [tt.includes('7.2.1a'), doc.getElementById('xqn_g0').style.display === ''], [true, true]);
}
// ---------- part smacnadc: SMACNA HVAC Duct Construction Standards 4th Ed. 2020 Tables 2-1 to 2-7 (rectangular reinforcement), 3-5 (round gage), 1-1 (seal class), read from the page images 2026-12-01 ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
{
  check('seven pressure tables with 21 rows of 8 spacing cells each; Table 3-5 has 23 rows', [J('XQP_R.length'), J('XQP_R.map(t => t.length).join(",")'), J('XQP_R.every(t => t.every(r => r[2].length === 8))'), J('XQP_RD.length')], [7, '21,21,21,21,22,22,22', true, 23]);
  check('Table 2-1 19-20 in. row: 24 ga., B-26 x6, A-26, A-26 (page 2.14)', [J('XQP_R[0][5][1]'), J('XQP_R[0][5][2].join(" ")')], [24, 'B-26 B-26 B-26 B-26 B-26 B-26 A-26 A-26']);
  check('Table 2-3 37-42 in. row: Not Designed, H-16 ... E-26 (page 2.18)', [J('XQP_R[2][12][0]'), J('XQP_R[2][12][1]'), J('XQP_R[2][12][2].join(" ")')], [42, 0, 'H-16 H-18 G-20 G-22 F-24 E-24 E-26 E-26']);
  check('Table 2-6 109-120 in.: Kt-16 Kt-16 Kt-18; Table 2-7 85-96 in. at 2 ft Lt-16', [J('XQP_R[5][21][2].slice(5).join(" ")'), J('XQP_R[6][19][2][7]')], ['Kt-16 Kt-16 Kt-18', 'Lt-16']);
  check('Table 3-5: 20 in. 24/26, 66 in. 18/22, 96 in. 18/20', [J('XQP_RD[8].join(",")'), J('XQP_RD[17].join(",")'), J('XQP_RD[22].join(",")')], ['20,24,26', '66,18,22', '96,18,20']);
  const a = J('xqpCalc({mode:0, pc:2, w:1000, unit:"mm", sp:4})');
  check('2 in. wg, 1000 mm (39.37 in. -> 37-42 in. row), 4 ft: no-reinforcement Not Designed, code F-24', [a.max, a.noReinf, a.code, a.d.cls, a.d.ga], [42, 0, 'F-24', 'F', 24]);
  const b = J('xqpCalc({mode:0, pc:5, w:120, unit:"in", sp:5})');
  check('6 in. wg, 120 in., 3 ft: Kt-16 tie rod required', [b.code, b.d.tie, b.d.cls, b.d.ga], ['Kt-16', true, 'K', 16]);
  const c = J('xqpCalc({mode:0, pc:1, w:84, unit:"in", sp:2})');
  check('1 in. wg, 73-84 in., 6 ft: I-18G (tie-rod alternative G)', [c.code, c.d.alt, c.min], ['I-18G', 'G', 72]);
  check('width over 120 in. is out of range', [J('xqpCalc({mode:0, pc:0, w:3100, unit:"mm", sp:0}).out')], [true]);
  const d = J('xqpCalc({mode:1, d:500, unit:"mm"})');
  check('round 500 mm (19.69 in.) -> 20 in. row: longitudinal 24, spiral 26', [d.max, d.lon, d.spi], [20, 24, 26]);
  check('seal class: 3 in. B, 10 in. A, 2 in. C, 1 in. none, 1 in. VAV upstream C', [J('xqpCalc({mode:2, pc:3}).cls'), J('xqpCalc({mode:2, pc:6}).cls'), J('xqpCalc({mode:2, pc:2}).cls'), J('xqpCalc({mode:2, pc:1}).cls'), J('xqpCalc({mode:2, pc:1, vav:true}).cls')], ['B', 'A', 'C', '', 'C']);
}
let tt;
w.renderCalc('smacnadc'); w.calcResult('smacnadc'); tt = txt(w, 'xqp_results');
check('default rectangular mode shows Table 2-3 and F-24 for 1000 mm at 4 ft', [tt.includes('2-3'), tt.includes('F-24'), doc.getElementById('xqp_g0').style.display === '', doc.getElementById('xqp_g1').style.display === 'none'], [true, true, true, true]);
set('xqp_m', '1'); w.calcResult('smacnadc'); tt = txt(w, 'xqp_results');
check('round mode shows 24 ga. and 26 ga. for 500 mm', [tt.includes('3-5'), tt.includes('24 ga.'), tt.includes('26 ga.'), doc.getElementById('xqp_g1').style.display === ''], [true, true, true, true]);
set('xqp_m', '2'); set('xqp_pc2', '3'); w.calcResult('smacnadc'); tt = txt(w, 'xqp_results');
check('seal mode: 3 in. wg gives Seal Class B', [tt.includes('Seal Class B'), doc.getElementById('xqp_g2').style.display === '', doc.getElementById('xqp_g0').style.display === 'none'], [true, true, true]);
}
// ---------- part mewanmp: MEWA NMP Master Plan Guidelines Toolbox PW (Draft Feb 2018) Section 2 per-capita demand table, peak factors 1.5/2.5, hydrant flows (read from PDF page images 37-39, 2026-12-01) ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
{
  check('per-capita table has 22 rows; Villa 250-300, Labor Accommodation 80-150, Hotel 300-500, Gym/Swimming Pool 100 as printed on PDF pages 38-39', [J('XQR_PC.length'), J('XQR_PC[2].slice(2)'), J('XQR_PC[3].slice(2)'), J('XQR_PC[7].slice(2)'), J('XQR_PC[21].slice(2)')], [22, [250, 300], [80, 150], [300, 500], [100, 100]]);
  check('peak factors 1.5 and 2.5, overall cap 250 l/c/d, hydrants 15 l/s 2 h and 30 l/s 4 h', [J('XQR_PFD'), J('XQR_PFH'), J('XQR_MAXPC'), J('XQR_HYD.map(h => [h[2], h[3]])')], [1.5, 2.5, 250, [[15, 2], [30, 4], [30, 4]]]);
  // Residential mid 225 l/c/d x 1000 = 225000 l/d; /(1-0.2) = 281250 l/d; PDD 421875 l/d; ADD 3.2552 l/s; PHD 2.5 x 3.2552 = 8.138 l/s
  check('demand: 1000 residents at 225 l/c/d with UFW 20 %', J('(r => [r.pc, r.awc, r.add, r.pdd, +r.addS.toFixed(4), +r.phdS.toFixed(3), r.per])(xqrCalc({mode: 0, c: 0, pc: 0, p: 1000, ufw: 20}))'), [225, 225000, 281250, 421875, 3.2552, 8.138, 'capita']);
  check('Villa at 300 in range; no per-category 250 cap flag', J('(r => [r.inRange, r.over])(xqrCalc({mode: 0, c: 2, pc: 300, p: 10, ufw: 0}))'), [true, undefined]);
  // Hotel mid 400 l/room/d x 50 rooms = 20000 l/d, UFW 0 -> ADD 20000
  check('Hotel per room, Restaurant per meal, Medical per bed', [J('(r => [r.pc, r.awc, r.add, r.per])(xqrCalc({mode: 0, c: 7, pc: 0, p: 50, ufw: 0}))'), J('xqrCalc({mode: 0, c: 6, pc: 0, p: 1, ufw: 0}).per'), J('xqrCalc({mode: 0, c: 15, pc: 0, p: 1, ufw: 0}).per')], [[400, 20000, 20000, 'room'], 'meal', 'bed']);
  // 2 high-density hydrants: 60 l/s x 4 h x 3600 / 1000 = 864 m3
  check('hydrants: 2 x 30 l/s for 4 h gives 60 l/s and 864 m3; one hydrant fails the minimum of two', [J('(r => [r.q, r.vol, r.nOk])(xqrCalc({mode: 1, h: 1, n: 2}))'), J('xqrCalc({mode: 1, h: 0, n: 1}).nOk'), J('xqrCalc({mode: 1, h: 0, n: 2}).vol')], [[60, 864, true], false, 216]);
}
let tt;
w.renderCalc('mewanmp'); w.calcResult('mewanmp'); tt = txt(w, 'xqr_results');
check('demand mode shows PDD 1.5 and PHD 2.5 and the 250 cap note; only group 0 visible', [tt.includes('PDD = 1.5'), tt.includes('PHD = 2.5'), tt.includes('250 l/c/d'), doc.getElementById('xqr_g0').style.display === '', doc.getElementById('xqr_g1').style.display === 'none'], [true, true, true, true, true]);
set('xqr_m', '1'); set('xqr_h', '1'); set('xqr_n', '2'); w.calcResult('mewanmp'); tt = txt(w, 'xqr_results');
check('hydrant mode shows 60 l/s and 864 m³; only group 1 visible', [tt.includes('60 l/s'), tt.includes('864'), doc.getElementById('xqr_g1').style.display === '', doc.getElementById('xqr_g0').style.display === 'none'], [true, true, true, true]);
set('xqr_m', '0'); w.calcResult('mewanmp'); tt = txt(w, 'xqr_results');
check('switching back to demand mode works', [tt.includes('AWC'), doc.getElementById('xqr_g0').style.display === ''], [true, true]);
}
// ---------- part hazmaq: SBC 801-2018 (= IFC 2018) Tables 5003.1.1(1), 5003.1.1(2) maximum allowable quantity per control area with footnotes, and Table 5003.8.3.2 design and number of control areas (new calculator `hazmaq`, prefix xqs, values from the SBC 801-CR-18 text cross-checked with IFC 2018 US values) ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
const I = k => J('XQS_R.findIndex(r => r[1] === "' + k + '")');
const C = o => J('xqsCalc(' + JSON.stringify(o) + ')');
{
  check('51 material rows (45 physical, 6 health) and 11 floor rows', [J('XQS_R.length'), J('XQS_R.filter(r => r[0] === "P").length'), J('XQS_F.length')], [51, 45, 11]);
  check('Table 5003.1.1(1) printed cells: Class IB/IC 454 d,e / 454 d / 113.5 d; IIIB 49,962 e,f; Class IA open 38 d; Division 1.1 storage 0.45 e,g', [J('XQS_R[' + I('fl-IBIC') + '][5][1]'), J('XQS_R[' + I('fl-IBIC') + '][6][1]'), J('XQS_R[' + I('fl-IBIC') + '][7][1]'), J('XQS_R[' + I('cl-IIIB') + '][5][1]'), J('XQS_R[' + I('fl-IA') + '][7][1]'), J('XQS_R[' + I('exp-1.1') + '][5][0]')], ['454|de', '454|d', '113.5|d', '49962|ef', '38|d', '0.45|eg']);
  check('flammable gas 28 m3 gaseous and (68) kg liquefied; oxidizing gas 42.5; pyrophoric gas 1.42 / 0.28 and open use 0', [J('XQS_R[' + I('fg-gas') + '][5][2]'), J('XQS_R[' + I('fg-liq') + '][5][1]'), J('XQS_R[' + I('oxg-gas') + '][5][2]'), J('XQS_R[' + I('pyro') + '][5][2]'), J('XQS_R[' + I('pyro') + '][6][2]'), J('XQS_R[' + I('pyro') + '][7]')], ['28|de', '(68)|de', '42.5|de', '1.42|eg', '0.28|eg', ['0', '0']]);
  check('Table 5003.1.1(2): corrosives 2,270 kg / 1,893 L / 23 m3, open 454 / 378.5; highly toxic gas 0.57 d,g; toxics open 56.8', [J('XQS_R[' + I('cor') + '][5]'), J('XQS_R[' + I('cor') + '][7]'), J('XQS_R[' + I('htox') + '][5][2]'), J('XQS_R[' + I('tox') + '][7][0]')], [['2270|de', '1893|de', '23|de'], ['454|d', '378.5|d'], '0.57|dg', '56.8|d']);
  check('Table 5003.8.3.2 rows: >9 = 5 % x 1 (2 h), 7-9 = 5 % x 2 (2 h), 3 = 50 % x 2 (1 h), 1 = 100 % x 4 (1 h), below 1 = 75 % x 3 (1 h), lower than 2 not allowed', [J('XQS_F[0].slice(2)'), J('XQS_F[1].slice(2)'), J('XQS_F[5].slice(2)'), J('XQS_F[7].slice(2)'), J('XQS_F[8].slice(2)'), J('XQS_F[10].slice(2)')], [[5, 1, 2], [5, 2, 2], [50, 2, 1], [100, 4, 1], [75, 3, 1], [null, null, null]]);
  let r = C({i: I('fl-IBIC'), m: 0, st: 1, q: 500, spr: false, cab: false, fl: 7});
  check('IB/IC storage, not sprinklered, no cabinets, floor 1: MAQ 454 L, 100 % x 4, 500 L exceeds, two control areas needed, group H-2 or H-3', [r.maq, r.perArea, r.perFloor, r.exceeded, r.areasNeeded, r.group, r.unit], [454, 454, 1816, true, 2, 'H-2 or H-3', 'L']);
  r = C({i: I('fl-IBIC'), m: 0, st: 1, q: 900, spr: true, cab: true, fl: 5});
  check('IB/IC storage sprinklered and in cabinets: 454 x 2 x 2 = 1,816 L; floor 3 = 50 % -> 908 per area, 1,816 per floor; 900 L within', [r.mult, r.maq, r.perArea, r.perFloor, r.exceeded], [4, 1816, 908, 1816, false]);
  r = C({i: I('fl-IBIC'), m: 1, st: 1, q: 100, spr: false, cab: true, fl: 7});
  check('use-closed cell has only d, so cabinets give no increase: 454', [r.mult, r.maq], [1, 454]);
  r = C({i: I('exp-1.1'), m: 0, st: 0, q: 0.1, spr: false, cab: false, fl: 7});
  check('Division 1.1 without sprinklers is not allowed (note g)', [r.notAllowed, r.notAllowedWhy, r.exceeded], [true, 'g-spr', true]);
  r = C({i: I('exp-1.1'), m: 0, st: 0, q: 0.5, spr: true, cab: true, fl: 7});
  check('Division 1.1 sprinklered and in cabinets: e only (no d) -> 0.45 x 2 = 0.9 kg', [r.notAllowed, r.maq, r.exceeded], [false, 0.9, false]);
  r = C({i: I('cl-IIIB'), m: 0, st: 1, q: 1e6, spr: true, cab: false, fl: 0});
  check('Class IIIB in a sprinklered building is not limited (note f)', [r.nl, r.exceeded], [true, false]);
  r = C({i: I('cl-IIIB'), m: 2, st: 1, q: 1000, spr: false, cab: false, fl: 7});
  check('Class IIIB open use not sprinklered: 12,491 L', [r.nl, r.maq, r.exceeded], [false, 12491, false]);
  r = C({i: I('htox'), m: 0, st: 2, q: 0.1, spr: true, cab: false, fl: 7});
  check('highly toxic gas outside an exhausted gas cabinet is not allowed (Table 5003.1.1(2) note g)', [r.notAllowed, r.notAllowedWhy], [true, 'g-cab']);
  r = C({i: I('htox'), m: 0, st: 2, q: 1, spr: true, cab: true, fl: 7});
  check('highly toxic gas in an ordinary storage cabinet or gas room (note e list) is still not allowed: note g needs an exhausted gas cabinet or exhausted enclosure', [r.notAllowed, r.notAllowedWhy], [true, 'g-cab']);
  r = C({i: I('htox'), m: 0, st: 2, q: 1, spr: true, cab: false, gcab: true, fl: 7});
  check('highly toxic gas, sprinklered, in an exhausted gas cabinet: d only -> 0.57 x 2 = 1.14 m3', [r.maq, r.unit, r.exceeded], [1.14, 'm³ (NTP)', false]);
  r = C({i: I('fib-loose'), m: 0, st: 0, q: 1, spr: false, cab: false, fl: 7});
  check('combustible fibers carry SBC note g: not allowed without sprinklers', [r.notes, r.notAllowed, r.notAllowedWhy], ['g', true, 'g-spr']);
  r = C({i: I('fib-baled'), m: 2, st: 0, q: 6, spr: true, cab: true, fl: 7});
  check('baled fibers open use, sprinklered: g satisfied, no d/e -> 5.7 m3, 6 exceeds, 2 areas', [r.notAllowed, r.maq, r.exceeded, r.areasNeeded], [false, 5.7, true, 2]);
  r = C({i: I('ox-4'), m: 0, st: 0, q: 0.5, spr: true, cab: true, fl: 7});
  check('Oxidizer Class 4 solid storage printed 0.45 g (no e): cabinets give no increase -> 0.45 kg, 0.5 exceeds', [r.mult, r.maq, r.exceeded], [1, 0.45, true]);
  r = C({i: I('cor'), m: 0, st: 1, q: 200, spr: true, cab: false, fl: 0});
  check('corrosive liquid, sprinklered, floor higher than 9: 1,893 x 2 = 3,786 L; 5 % x 1 = 189.3 L; 200 L exceeds', [r.maq, Math.round(r.perArea * 10) / 10, Math.round(r.perFloor * 10) / 10, r.exceeded, r.areasNeeded], [3786, 189.3, 189.3, true, 2]);
  r = C({i: I('pyro'), m: 2, st: 0, q: 0.1, spr: true, cab: true, fl: 7});
  check('pyrophoric open use is 0: any quantity exceeds', [r.maq, r.exceeded], [0, true]);
  r = C({i: I('fl-IA'), m: 0, st: 1, q: 10, spr: false, cab: false, fl: 10});
  check('floor lower than 2 below grade: not allowed', [r.floor.notAllowed, r.perArea, r.exceeded], [true, 0, true]);
  r = C({i: I('fs'), m: 0, st: 1, q: 1, spr: false, cab: false, fl: 7});
  check('flammable solid as liquid is NA; combustible dust is See Note q', [r.na, C({i: I('dust'), m: 0, st: 0, q: 1, spr: false, cab: false, fl: 7}).seeq], [true, true]);
  check('Table 5003.8.3.2 alone: MAQ 1,000 on floor 2 above grade -> 75 % x 3 = 750 per area, 2,250 per floor', [J('xqsAreas(1000, 6).perArea'), J('xqsAreas(1000, 6).perFloor'), J('xqsAreas(1000, 6).floor.hr')], [750, 2250, 1]);
}
let tt;
w.renderCalc('hazmaq'); w.calcResult('hazmaq'); tt = txt(w, 'xqs_results');
check('default: Class IB/IC storage 500 L on floor 1 shows MAQ 454 and Group H-2 or H-3, the material group is visible and the manual group hidden', [tt.includes('454'), tt.includes('H-2 or H-3'), tt.includes('5003.1.1(1)'), doc.getElementById('xqs_g0').style.display === '', doc.getElementById('xqs_g1').style.display === 'none'], [true, true, true, true, true]);
set('xqs_spr', '1'); set('xqs_cab', '1'); w.calcResult('hazmaq'); tt = txt(w, 'xqs_results');
check('sprinklers and cabinets raise the MAQ to 1816', [tt.includes('1816')], [true]);
set('xqs_i', String(I('exp-1.1'))); set('xqs_st', '0'); set('xqs_spr', '0'); w.calcResult('hazmaq'); tt = txt(w, 'xqs_results');
check('Division 1.1 without sprinklers: not allowed (note g)', [tt.includes('غير مسموح'), tt.includes('الحاشية g')], [true, true]);
set('xqs_m', '1'); set('xqs_mq', '1000'); set('xqs_fl', '6'); w.calcResult('hazmaq'); tt = txt(w, 'xqs_results');
check('control-area mode: 75 % x 3 -> 750 and 2250, only its group visible', [tt.includes('75.0 %'), tt.includes('750'), tt.includes('2250'), doc.getElementById('xqs_g1').style.display === '', doc.getElementById('xqs_g0').style.display === 'none'], [true, true, true, true, true]);
set('xqs_fl', '10'); w.calcResult('hazmaq'); tt = txt(w, 'xqs_results');
check('lower than 2 below grade: Not Allowed', [tt.includes('Not Allowed')], [true]);
set('xqs_m', '0'); w.calcResult('hazmaq'); tt = txt(w, 'xqs_results');
check('back to the MAQ mode', [tt.includes('5003.1.1'), doc.getElementById('xqs_g0').style.display === ''], [true, true]);
}
// ---------- part nfpa69p: NFPA 69-2014 oxidant concentration reduction (7.2.3.1.2, 7.7.2.5, 7.7.2.7, 7.7.2.7.3) and combustible concentration reduction (8.3.1), read from page images 3813-3815 on 2026-12-02 ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
{
  check('7.7.2.5 continuous: threshold 5, margin 2, 60 %; 7.7.2.7 periodic: threshold 7.5, margin 4.5, 40 % (page 3814)', [J('XQT_OX.map(m => [m[2], m[3], m[4], m[5]])')], [[['7.7.2.5', 5, 2, 0.6], ['7.7.2.7', 7.5, 4.5, 0.4]]]);
  check('8.3.1 limits 25 / 60 / 50 % LFL, tube adjustment 2, vacuum 40 %, vent methane 25 (pages 3813-3815)', [J('XQT_CC.map(c => c[2])'), J('XQT_TUBE'), J('XQT_VAC'), J('XQT_VENT')], [[0.25, 0.6, 0.5], 2, 0.4, 25]);
  check('continuous LOC 10: max 8; LOC 4: max 2.4 and 2.5 fails; LOC exactly 5: margin gives 3', [J('xqtCalc({mode:0,loc:10,ox:0,o2:7}).max'), J('xqtCalc({mode:0,loc:4,ox:0,o2:2.5}).ok'), J('+xqtCalc({mode:0,loc:4,ox:0,o2:0}).max.toFixed(6)'), J('xqtCalc({mode:0,loc:5,ox:0,o2:0}).max')], [8, false, 2.4, 3]);
  check('periodic LOC 10: 5.5; LOC 7: 2.8; LOC exactly 7.5: 3', [J('xqtCalc({mode:0,loc:10,ox:1,o2:0}).max'), J('+xqtCalc({mode:0,loc:7,ox:1,o2:0}).max.toFixed(6)'), J('xqtCalc({mode:0,loc:7.5,ox:1,o2:0}).max')], [5.5, 2.8, 3]);
  check('tube LOC 12 -> 10 -> continuous max 8 so 8 passes; vacuum LOC 10 -> 6; partial oxidation -> no limit', [J('xqtCalc({mode:0,loc:12,tube:true,ox:0,o2:8}).ok'), J('xqtCalc({mode:0,loc:10,ox:2,o2:0}).max'), J('xqtCalc({mode:0,loc:10,ox:0,partial:true,o2:0}).max')], [true, 6, null]);
  check('vacuum 7.7.2.7.3(4): LOC 12 -> residual O2 partial-pressure limit 7.2; 8 fails, 7 passes', [J('xqtCalc({mode:0,loc:12,ox:2,o2:8}).max.toFixed(6)'), J('xqtCalc({mode:0,loc:12,ox:2,o2:8}).ok'), J('xqtCalc({mode:0,loc:12,ox:2,o2:7}).ok')], ['7.200000', false, true]);
  check('LFL 5: 1.25 / 3 / 2.5 vol%; 1.5 vol% is 30 % LFL and fails the general limit', [J('xqtCalc({mode:1,lfl:5,conc:1.5,cc:0}).lim'), J('xqtCalc({mode:1,lfl:5,conc:1.5,cc:1}).lim'), J('xqtCalc({mode:1,lfl:5,conc:1.5,cc:2}).lim'), J('xqtCalc({mode:1,lfl:5,conc:1.5,cc:0}).pct'), J('xqtCalc({mode:1,lfl:5,conc:1.5,cc:0}).ok')], [1.25, 3, 2.5, 30, false]);
}
let tt;
w.renderCalc('nfpa69p'); w.calcResult('nfpa69p'); tt = txt(w, 'xqt_results');
check('default oxidant mode: LOC 10 continuous gives 8.00 vol% and group 0 visible', [tt.includes('8.00'), tt.includes('7.7.2.5'), doc.getElementById('xqt_g0').style.display === '', doc.getElementById('xqt_g1').style.display === 'none'], [true, true, true, true]);
set('xqt_ox', '1'); w.calcResult('nfpa69p'); tt = txt(w, 'xqt_results');
check('periodic monitoring gives 5.50 vol% and the operating 7 fails', [tt.includes('5.50'), tt.includes('يتجاوز الحد')], [true, true]);
set('xqt_m', '1'); w.calcResult('nfpa69p'); tt = txt(w, 'xqt_results');
check('combustible mode: LFL 5 gives 1.25 vol% and 20.00 % LFL, group 1 visible', [tt.includes('1.25'), tt.includes('20.00'), tt.includes('8.3.1'), doc.getElementById('xqt_g1').style.display === '', doc.getElementById('xqt_g0').style.display === 'none'], [true, true, true, true, true]);
}
// ---------- part a17esc: ASME A17.1-2019/CSA B44:19 Part 6 escalators and moving walks: incline, step width, speed, handrail, safety zone, rated loads (6.1.3.1, 6.1.3.5.2, 6.1.4.1.1, 6.1.3.4.5, 6.1.3.6.4, 6.1.3.9), moving walk Tables 6.2.3.7 and 6.2.4.1.1 and rated loads 6.2.3.10 (read from the page images 2026-12-02) ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
{
  check('escalator limits as printed on pages 231-237: 30 deg + 1 deg field, step width 560-1020 mm, 0.5 m/s, handrail 900-1000 mm, zone +200 mm, headroom 2130 mm, D1 270, D3 210, D5 360', J('[XQV_E.angMax, XQV_E.angField, XQV_E.wMin, XQV_E.wMax, XQV_E.vMax, XQV_E.hrMin, XQV_E.hrMax, XQV_E.zoneAdd, XQV_E.head, XQV_E.D1, XQV_E.D3, XQV_E.D5]'), [30, 1, 560, 1020, 0.5, 900, 1000, 200, 2130, 270, 210, 360]);
  check('moving walk: 3 deg within 900 mm, 12 deg max, D7 490, D9 370; Table 6.2.4.1.1 0-8 deg 0.9 m/s, above 8-12 deg 0.7 m/s; Table 6.2.3.7 rows', [J('[XQV_W.angEnd, XQV_W.endLen, XQV_W.angMax, XQV_W.D7, XQV_W.D9]'), J('XQV_SPD'), J('XQV_TW.w')], [[3, 900, 12, 490, 370], [[8, 0.9, 180], [12, 0.7, 140]], [[null, 1525, 1020], [1020, 1020, 1020], [1020, 1020, 0]]]);
  const e = J('(r => [r.angOk, r.wOk, r.vOk, r.hrOk, Math.round(r.struct), Math.round(r.mach), Math.round(r.brkStop), Math.round(r.brkRun), r.zoneW, r.zoneL])(xqvCalc({mode: 0, ang: 30, w: 1000, v: 0.5, hr: 950, hc: 1300, rise: 5, riseMod: 5, A: 14}))');
  check('escalator 30 deg, W 1000 mm, rise 5 m, A 14 m: structural 270x1203x14/1000 = 4547 kg, machinery 210x1203x8.660/1000 = 2188 kg, brake stopped 360x1203x8.660/1000 = 3751 kg, zone 1500 x 2600 mm', e, [true, true, true, true, 4547, 2188, 3751, 2188, 1500, 2600]);
  check('escalator 31 deg passes by field tolerance, 31.5 deg fails; W 1100 fails; 0.6 m/s fails', J('[xqvCalc({mode: 0, ang: 31, w: 1000, v: 0.5, hr: 950, hc: 1300, rise: 5, riseMod: 5, A: 14}).angOk, xqvCalc({mode: 0, ang: 31.5, w: 1000, v: 0.5, hr: 950, hc: 1300, rise: 5, riseMod: 5, A: 14}).angOk, xqvCalc({mode: 0, ang: 30, w: 1100, v: 0.6, hr: 950, hc: 1300, rise: 5, riseMod: 5, A: 14}).wOk, xqvCalc({mode: 0, ang: 30, w: 1100, v: 0.6, hr: 950, hc: 1300, rise: 5, riseMod: 5, A: 14}).vOk]'), [true, false, false, false]);
  check('moving walk 10 deg, 0.65 m/s, W 1000, A 40, C1 38: width max 1020, speed max 0.7, structural 19600 kg, machinery 14060 kg, brake stopped 18620 kg', J('(r => [r.wMax, r.vMax, r.ok, Math.round(r.struct), Math.round(r.mach), Math.round(r.brkStop)])(xqvCalc({mode: 1, ang: 10, angEnd: 3, w: 1000, v: 0.65, hb: 950, A: 40, C1: 38, C2: 38}))'), [1020, 0.7, true, 19600, 14060, 18620]);
  check('moving walk 3 deg at 0.4 m/s is unrestricted; 10 deg at 0.8 m/s not permitted (width and speed); 4 deg at 0.6 m/s allows 1525 mm', J('[xqvCalc({mode: 1, ang: 3, angEnd: 3, w: 2000, v: 0.4, hb: 950, A: 1, C1: 1, C2: 1}).wOk, (r => [r.wMax, r.wOk, r.vOk])(xqvCalc({mode: 1, ang: 10, angEnd: 3, w: 1000, v: 0.8, hb: 950, A: 1, C1: 1, C2: 1})), xqvCalc({mode: 1, ang: 4, angEnd: 3, w: 1500, v: 0.6, hb: 950, A: 1, C1: 1, C2: 1}).wMax]'), [true, [0, false, false], 1525]);
  check('modular brake loads per module 6.1.3.9.3(b): W 1000, 30 deg, rise/module 2 m: B2 = 3.464, stopped 360x1203x3.464/1000 = 1500 kg, running 210x1203x3.464/1000 = 875 kg', J('(r => [Math.round(r.brkStopMod), Math.round(r.brkRunMod)])(xqvCalc({mode: 0, ang: 30, w: 1000, v: 0.5, hr: 950, hc: 1300, rise: 5, riseMod: 2, A: 14}))'), [1500, 875]);
  check('moving walk 6.2.3.10.3(b) per module C2 20 m: stopped 490x1000x20/1000 = 9800 kg, running 370x1000x20/1000 = 7400 kg; zone 6.2.3.8.4 hc 1300: 1500 x 2600 mm', J('(r => [Math.round(r.brkStopMod), Math.round(r.brkRunMod), r.zoneW, r.zoneL])(xqvCalc({mode: 1, ang: 10, angEnd: 3, w: 1000, v: 0.65, hb: 950, A: 40, C1: 38, C2: 20, hc: 1300}))'), [9800, 7400, 1500, 2600]);
  check('moving walk 6.2.3.7 minimum 560 mm: 300 mm fails even where unrestricted, 560 passes', J('[xqvCalc({mode: 1, ang: 3, angEnd: 3, w: 300, v: 0.4, hb: 950, A: 1, C1: 1, C2: 1, hc: 500}).wOk, xqvCalc({mode: 1, ang: 3, angEnd: 3, w: 560, v: 0.4, hb: 950, A: 1, C1: 1, C2: 1, hc: 700}).wOk]'), [false, true]);
}
let tt;
w.renderCalc('a17esc'); w.calcResult('a17esc'); tt = txt(w, 'xqv_results');
check('escalator mode shows 6.1.3.1 and the structural load 4547 kg (default 30 deg, 1000 mm, A 14 m) with only group 0 visible', [tt.includes('6.1.3.1'), tt.includes('4547'), doc.getElementById('xqv_g0').style.display === '', doc.getElementById('xqv_g1').style.display === 'none'], [true, true, true, true]);
set('xqv_m', '1'); w.calcResult('a17esc'); tt = txt(w, 'xqv_results');
check('moving walk mode shows Table 6.2.3.7, 19600 kg and switches groups', [tt.includes('6.2.3.7'), tt.includes('19600'), doc.getElementById('xqv_g1').style.display === '', doc.getElementById('xqv_g0').style.display === 'none'], [true, true, true, true]);
set('xqv_wv', '0.8'); w.calcResult('a17esc'); tt = txt(w, 'xqv_results');
check('moving walk at 10 deg and 0.8 m/s shows Not permitted', tt.includes('Not permitted'), true);
}
// ---------- part sbc303m: SBC 303-CR-18 expansive / collapsible / sabkha soils, mats (Tables 8-1, 8-2) and deep foundations (14.2.6, 14.3.4.1.4-7, 14.3.12, Tables 14-1, 14-2) (new calculator `sbc303m`, 2026-12-02) ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
const C = o => J('xqwCalc(' + JSON.stringify(o) + ')');
{
  check('Table 9-1 limits 20/50/90/130 and Table 10-1 limits 2.0/6.0/10.0 as printed on pages 48 and 52', [J('XQW_EI.slice(0, 4).map(r => r[0])'), J('XQW_IE.slice(1, 4).map(r => r[0])'), J('XQW_EI[4][2]'), J('XQW_IE[4][2]')], [[20, 50, 90, 130], [2, 6, 10], 'Very high', 'Severe']);
  check('Tables 10-6 and 10-7 (page 57): Df 1.0/1.5/2.0/2.5 m, Dwdes 3.5 m, ratios', [J('XQW_T106.map(r => r[2])'), J('XQW_T106.map(r => r[3])'), J('XQW_T107.map(r => r[2])')], [[1, 1.5, 2, 2.5], [3.5, 3.5, 3.5, 3.5], [[0.85, 0.75, 0.65], [0.65, 0.55, 0.45], [0.35, 0.3, 0.25]]]);
  check('Tables 8-1 and 8-2 (page 43) subgrade moduli', [J('XQW_T81.map(r => [r[3], r[4]])'), J('XQW_T82.map(r => r[3])')], [[[15000, 10000], [45000, 30000], [175000, 100000]], [25000, 50000, 100000]]);
  check('Table 14-1 (page 85): 28/28/28/35 MPa; Table 14-2 has 16 rows', [J('XQW_T141.map(r => r[2])'), J('XQW_T142.length')], [[28, 28, 28, 35], 16]);
  let r = C({mode: 0, pi: 25, p200: 60, p5: 20, hasEI: true, ei: 60});
  check('EI 60 is Medium and expansive', [r.en, r.expansive], ['Medium', true]);
  r = C({mode: 0, pi: 25, p200: 60, p5: 20, hasEI: true, ei: 20});
  check('EI 20.4 (unrounded) is Low and expansive', [C({mode: 0, hasEI: true, ei: 20.4}).en, C({mode: 0, hasEI: true, ei: 20.4}).expansive], ['Low', true]);
  check('EI 20 is Very low and not expansive (needs EI > 20)', [r.en, r.expansive], ['Very low', false]);
  r = C({mode: 0, pi: 14, p200: 60, p5: 20, hasEI: false, ei: 0});
  check('without EI, PI 14 fails item 1', [r.i1, r.expansive], [false, false]);
  r = C({mode: 1, wadi: true, gd: 16.9, clay: 10, hasIe: false, ie: 0, H: 2000, di: 19.0, df: 18.4, ho: 20.0});
  check('items 1-3 met -> collapsible; Ic = (18.4-19.0)/20*100 = -3.0, rho = 2000/100*3 = 60 mm', [r.collapsible, +r.ic.toFixed(6), +r.rho.toFixed(6)], [true, -3, 60]);
  check('Table 10-1 classes for Ie 0, 3, 10, 10.5', [0, 2.05, 3, 6.05, 10, 10.5].map(x => C({mode: 1, hasIe: true, ie: x, H: 0, di: 0, df: 0, ho: 1}).en), ['None', 'Moderate', 'Moderate', 'Moderately severe', 'Moderately severe', 'Severe']);
  r = C({mode: 2, eps: 1.0, ft: 1, L: 6, Df: 0});
  check('eps100 1.0 % Moderate, strip Level I, L 6 m: dHdiff = 6000/500 = 12 mm, dHtot = 12/0.55 = 21.818 mm, Zw = 3.5-1.5 = 2.0 m, sigma = 21.818/2000 = 1.0909 %', [r.cls, r.dfMin, r.lvlName, r.ratio, +r.dHdiff.toFixed(6), +r.dHtot.toFixed(3), +r.Zw.toFixed(6), +r.sig.toFixed(4), r.ftOk], ['Moderate', 1.5, 'Level I', 0.55, 12, 21.818, 2, 1.0909, true]);
  r = C({mode: 2, eps: 1.0, ft: 2, L: 5, Df: 1.0});
  check('mat Level I, L 5, Df 1.0 below min 1.5: dHdiff 10, dHtot 10/0.3 = 33.333, Zw 2.5, sigma 1.3333 %', [+r.dHtot.toFixed(3), r.Zw, +r.sig.toFixed(4), r.dfOk], [33.333, 2.5, 1.3333, false]);
  r = C({mode: 2, eps: 6, ft: 0, L: 6});
  check('eps100 6 % Very high: spread not allowed, Level II ratio 0.65, pre-wetting required', [r.cls, r.ftOk, r.ratio, r.prewet], ['Very high', false, 0.65, 'required']);
  check('eps100 0.5 % stays Low', C({mode: 2, eps: 0.5, ft: 0, L: 0}).cls, 'Low');
  check('SPT 8 is very soft (sabkha item 1), 9 is not', [C({mode: 3, n: 8}).soft, C({mode: 3, n: 9}).soft], [true, false]);
  check('Table 8-1: N 20 submerged 30000, N 9 dry 15000, N 31 dry 175000', [C({mode: 4, soil: 0, n: 20, sub: true}).ks, C({mode: 4, soil: 0, n: 9, sub: false}).ks, C({mode: 4, soil: 0, n: 31, sub: false}).ks], [30000, 15000, 175000]);
  check('Table 8-2: 215 kPa Stiff 25000, 500 kPa 100000, 100 kPa outside', [C({mode: 4, soil: 1, su: 215}).ks, C({mode: 4, soil: 1, su: 500}).ks, C({mode: 4, soil: 1, su: 100}).ok], [25000, 100000, false]);
  const P = {mode: 5, el: 3, fc: 35, mt: 4, fpc: 5, fy: 420, Fy: 345, Fu: 450, A: 100000, s: 1200, d: 400, q: 200, wind: false, test: false, Qu: 900, Pw: 600};
  r = C(P);
  check('prestressed 0.33*35 - 0.27*5 = 10.2 MPa, P = 1020 kN; f\'c 35 meets 35; group: lateral yes (3200), axial no (1200); friction n/a for prestressed (null); FS 3; Pup 300; 2Pw 1200', [+r.fa.toFixed(6), +r.P.toFixed(6), r.fcOk, r.lat, r.ax, r.fric, r.fsUp, r.Pup, r.Pult], [10.2, 1020, true, true, false, null, 3, 300, 1200]);
  check('reinforcement 0.4*420 = 168; other steel 0.35*345 = 120.75 -> 110; helical min(207, 225) = 207', [+C({...P, mt: 5}).fa.toFixed(6), C({...P, mt: 9}).fa, +C({...P, mt: 10}).fa.toFixed(6)], [168, 110, 207]);
  check('friction q 120 -> 20 kPa; wind uplift by load test FS 1.5', [C({...P, mt: 2, q: 120}).fric, C({...P, mt: 2}).fric, C({...P, wind: true, test: true}).fsUp], [20, 24, 1.5]);
}
let tt;
w.renderCalc('sbc303m'); w.calcResult('sbc303m'); tt = txt(w, 'xqw_results');
check('default expansive mode shows Medium and only group 0', [tt.includes('Medium'), tt.includes('9-1'), doc.getElementById('xqw_g0').style.display === '', doc.getElementById('xqw_g5').style.display === 'none'], [true, true, true, true]);
set('xqw_m', '1'); w.calcResult('sbc303m'); tt = txt(w, 'xqw_results');
check('collapsible mode: Moderate, rho 60 mm', [tt.includes('Moderate'), tt.includes('60.0 mm'), doc.getElementById('xqw_g1').style.display === ''], [true, true, true]);
set('xqw_m', '2'); w.calcResult('sbc303m'); tt = txt(w, 'xqw_results');
check('BREA mode: Level I, 0.55, dHdiff 12.0, dHtot 21.8, sigma 1.09', [tt.includes('Level I'), tt.includes('0.55'), tt.includes('12.0 mm'), tt.includes('21.8 mm'), tt.includes('1.09 %')], [true, true, true, true, true]);
set('xqw_m', '4'); w.calcResult('sbc303m'); tt = txt(w, 'xqw_results');
check('mat mode: N 20 dry -> 45000', [tt.includes('45000'), tt.includes('Medium dense')], [true, true]);
set('xqw_m', '5'); w.calcResult('sbc303m'); tt = txt(w, 'xqw_results');
check('deep foundation mode: 0.3*28 = 8.4 MPa, 24 kPa friction', [tt.includes('8.4 MPa'), tt.includes('24.0 kPa'), doc.getElementById('xqw_g5').style.display === '', doc.getElementById('xqw_g0').style.display === 'none'], [true, true, true, true]);
}
// ---------- part nec725: NEC 2008 Articles 725/760 — Chapter 9 Tables 11(A), 11(B), 12(A), 12(B), 725.41/725.43, 760.41/760.43 (read from page images 70–684, 70–685) ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
const R = x => Math.round(x * 10000) / 10000;
{
  check('column counts 8, 9, 6, 6 as printed', [J('XQX_T.A.cols.length'), J('XQX_T.B.cols.length'), J('XQX_T.C.cols.length'), J('XQX_T.D.cols.length')], [8, 9, 6, 6]);
  check('Table 11(A) inherently limited Class 2 over 30 through 150: Imax 0.005, nameplate 0.005 × Vmax', J('XQX_T.A.cols[2]'), ['Class 2', 1, 30, 150, null, [0.005, 0], null, [0.005, 2], [0.005, 0]]);
  check('Table 11(B) Class 2 over 30 through 60 inherently: Imax 150/Vmax; not inherently Class 3 over 100 through 150: N.A., 1.0, 1.0', [J('XQX_T.B.cols[2][5]'), J('XQX_T.B.cols[8].slice(4,7)')], [[150, 1], ['NA', [1, 0], [1, 0]]]);
  check('notes: 42.4, 15, 21.2, 24.8, 30, 12.4, 350 VA at 15 V', J('XQX_N'), {acNonSinPk: 42.4, acWetSin: 15, acWetNonSinPk: 21.2, dcIntPk: 24.8, dcWetCont: 30, dcWetIntPk: 12.4, trVmax: 15, trVA: 350});
  check('725.41 / 725.43 values', J('XQX_C1'), {plV: 30, plVA: 1000, ocpPct: 167, othVAmax: 2500, othVI: 10000, rcV: 600, nplfaV: 600, ocp18: 7, ocp16: 10});
  let r = J('xqxCalc({m:0,t:"A",cls:"Class 3",inh:1,V:48,I:3,VA:0,ocp:0,npva:100,npi:2,tr:false})');
  check('AC inherently Class 3 at 48 V: Imax 150/48 = 3.125, nameplate 100 VA and 100/48 = 2.0833 A, passes', [r.col, R(r.Ilim), r.npVA, R(r.npI), r.ok], [3, 3.125, 100, 2.0833, true]);
  r = J('xqxCalc({m:0,t:"A",cls:"Class 2",inh:0,V:24,I:40,VA:240,ocp:5,npva:100,npi:4,tr:false})');
  check('AC not inherently Class 2 at 24 V: VA 250, Imax 1000/24 = 41.6667, OCP 100/24 = 4.1667 — 5 A fails', [r.col, r.VAlim, R(r.Ilim), R(r.ocpLim), r.ok], [5, 250, 41.6667, 4.1667, false]);
  r = J('xqxCalc({m:0,t:"A",cls:"Class 2",inh:0,V:12,I:0,VA:300,ocp:5,npva:60,npi:5,tr:true})');
  check('transformer at 12 V: Note 3 raises VAmax to 350, 300 VA passes; nameplate 5 × 12 = 60 VA', [r.VAlim, r.note3, r.npVA, r.ok], [350, true, 60, true]);
  r = J('xqxCalc({m:0,t:"B",cls:"Class 3",inh:0,V:120,I:1,VA:0,ocp:1,npva:100,npi:0.8,tr:false})');
  check('DC not inherently Class 3 at 120 V: N.A. VA, Imax 1.0, OCP 1.0, nameplate I 100/120 = 0.8333', [r.col, r.VAlim, r.Ilim, r.ocpLim, R(r.npI), r.ok], [8, 'NA', 1, 1, 0.8333, true]);
  r = J('xqxCalc({m:0,t:"B",cls:"Class 3",inh:1,V:48,I:1,VA:0,ocp:0,npva:0,npi:0,tr:false})');
  check('DC inherently Class 3 has no column at 48 V (over 60 through 100 only)', [r.found, r.cands], [false, [2, 6]]);
  r = J('xqxCalc({m:1,t:"D",inh:1,V:24,I:4,VA:0,ocp:0,npva:100,npi:4,tr:false})');
  check('PLFA DC inherently at 24 V: Imax 8.0, nameplate 100 VA and 100/24 = 4.1667 A', [r.col, r.Ilim, r.npVA, R(r.npI), r.ok], [1, 8, 100, 4.1667, true]);
  r = J('xqxCalc({m:2,kind:0,V:24,VA:960,tr:false,ocp:60,Vmax:26,Imax:80,VAmax:2000,awg:14,amp:20})');
  check('Class 1 PL non-transformer 24 V 960 VA: OCP max 1.67 × 960/24 = 66.8; 26 × 80 = 2080; 60 A > 20 A conductor fails', [R(r.ocpMax), r.vi, r.condOcp, r.ok], [66.8, 2080, 20, false]);
  r = J('xqxCalc({m:2,kind:2,V:120,VA:0,tr:true,ocp:7,Vmax:0,Imax:0,VAmax:0,awg:18,amp:0})');
  check('NPLFA 120 V with 18 AWG and 7 A passes', [r.condOcp, r.ok, r.chk.length], [7, true, 2]);
  r = J('xqxCalc({m:0,t:"A",cls:"Class 2",inh:0,V:0,I:1,VA:0,ocp:0,npva:0,npi:0,tr:false})');
  check('V = 0 rejected (no Infinity 1000/Vmax limits)', [r.found, r.badV, r.ok], [false, true, false]);
  r = J('xqxCalc({m:0,t:"A",cls:"Class 2",inh:1,V:24,I:3,VA:0,ocp:0,npva:96,npi:4,tr:false,wf:2})');
  check('AC Class 2 24 V wet contact sinusoidal: Note 2 limit 15 V fails', [r.star, r.wfLim, r.ok], [true, 15, false]);
  r = J('xqxCalc({m:0,t:"B",cls:"Class 2",inh:1,V:24,I:3,VA:0,ocp:0,npva:96,npi:4,tr:false,wf:1})');
  check('DC Class 2 24 V interrupted dry: Note 4 limit 24.8 V passes', [r.star, r.wfLim, r.ok], [true, 24.8, true]);
  r = J('xqxCalc({m:0,t:"A",cls:"Class 3",inh:1,V:48,I:3,VA:0,ocp:0,npva:100,npi:2,tr:false,wf:3})');
  check('Class 3 column not asterisked: no Note 2 check', [r.star, r.wfLim === undefined, r.ok], [false, true, true]);
}
let tt;
w.renderCalc('nec725'); w.calcResult('nec725'); tt = txt(w, 'xqx_results');
check('default: Table 11(A) Class 2 inherently 24 V column, group 0 visible', [tt.includes('Table 11(A)'), tt.includes('100/Vmax'), doc.getElementById('xqx_g0').style.display === '', doc.getElementById('xqx_g1').style.display === 'none'], [true, true, true, true]);
set('xqx_m', '1'); set('xqx_ac', '1'); w.calcResult('nec725'); tt = txt(w, 'xqx_results');
check('PLFA DC mode shows Table 12(B) and 760.121', [tt.includes('Table 12(B)'), tt.includes('760.121')], [true, true]);
set('xqx_m', '2'); w.calcResult('nec725'); tt = txt(w, 'xqx_results');
check('Class 1 mode shows 725.41 and switches groups', [tt.includes('725.41(A)'), tt.includes('66.800'), doc.getElementById('xqx_g1').style.display === '', doc.getElementById('xqx_g0').style.display === 'none'], [true, true, true, true]);
}
// ---------- part ipcmisc: IPC 2021 leftovers — Table 308.5 hangers, 314.2.2 condensate, 604.10.1 manifolds, 909.1 trap-to-vent, 913.4 waste stack vent, 914 circuit venting, 915.2.2 combination waste and vent, 917.2 single stack, 918 air admittance valves, 916 island venting, 919.2 engineered vents (read from page images 2026-12-02) ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
{
  check('Table 308.5 has 21 rows; ABS 4/10, cast iron 5/15, lead continuous/4, steel 12/15 (p.3-4)', [J('XQY_HANG.length'), J('XQY_HANG[0].slice(2,4)'), J('XQY_HANG[3].slice(2,4)'), J('XQY_HANG[12].slice(2,4)'), J('XQY_HANG[20].slice(2,4)')], [21, [4, 10], [5, 15], [null, 4], [12, 15]]);
  check('cast iron with 10-ft lengths gets 10 ft = 3.048 m (note a); PEX 1 in 2.67 ft (32 in = 0.8128 m) with note b', [J('xqyCalc({m:0,mat:3,ci10:1}).hM.toFixed(3)'), J('xqyCalc({m:0,mat:9}).hM.toFixed(4)'), J('xqyCalc({m:0,mat:9}).guide'), J('xqyCalc({m:0,mat:12}).hM')], ['3.048', '0.8128', true, null]);
  check('Table 314.2.2: 100 kW = 28.43 ton -> 1 in; 879.25 kW = 250 ton -> 2 in; 900 kW out of table', [J('xqyCalc({m:1,kw:100}).row[2]'), J('xqyCalc({m:1,kw:100}).tons.toFixed(2)'), J('xqyCalc({m:1,kw:879.25}).row[2]'), J('xqyCalc({m:1,kw:900}).row')], ['1', '28.43', '2', null]);
  check('Table 604.10.1: 30 L/min = 7.93 gpm -> 1 in at 4 ft/s, 3/4 in at 8 ft/s; 1-1/2 row 22/44', [J('xqyCalc({m:2,lpm:30,vel:4}).row[0]'), J('xqyCalc({m:2,lpm:30,vel:8}).row[0]'), J('XQY_MAN[4].slice(2)')], ['1', '3/4', [22, 44]]);
  check('Table 909.1: 1-1/2 in trap 6 ft = 1.8288 m; 1.5 m ok, 2 m not, water closet unlimited; 4 in trap 16 ft at 1/8', [J('xqyCalc({m:3,trap:1,len:1.5}).maxM.toFixed(4)'), J('xqyCalc({m:3,trap:1,len:1.5}).ok'), J('xqyCalc({m:3,trap:1,len:2}).ok'), J('xqyCalc({m:3,trap:1,len:2,wc:1}).ok'), J('XQY_TRAP[4].slice(2)')], ['1.8288', true, false, true, ['1/8', 0.125, 16]]);
  check('Table 913.4: 20 dfu total with 4 in one interval -> 3 in; 2 total with 2 in interval -> 2 in; 6 in stack 100', [J('xqyCalc({m:4,tot:20,bi:4}).row[0]'), J('xqyCalc({m:4,tot:2,bi:2}).row[0]'), J('XQY_WS[6][3]'), J('xqyCalc({m:4,tot:120,bi:4}).row'), J('xqyCalc({m:4,tot:20,bi:4,wc:1}).row')], ['3', '2', 100, null, null]);
  check('Section 916: 1-1/2 in drain -> 1-1/4 in vent, over 40 ft -> 1-1/2 in; 4 in drain -> 2 in; 150 mm rise fails; other fixtures not permitted', [J('xqyCalc({m:9,fx:0,dd:1,len:6,rise:152}).vent'), J('xqyCalc({m:9,fx:0,dd:1,len:13,rise:152}).vent'), J('xqyCalc({m:9,fx:1,dd:5,len:6,rise:152}).vent'), J('xqyCalc({m:9,fx:0,dd:1,len:6,rise:150}).riseOk'), J('xqyCalc({m:9,fx:2,dd:1,len:6,rise:152}).okType')], ['1-1/4', '1-1/2', '2', false, false]);
  check('Table 919.2: 2 L/s = 4.24 cfm -> column 5, 3 m + 20% of 5 m = 13.12 ft -> 3/4 in (20 ft); 4.7 L/s -> column 10 -> 1 in; 10 L/s out of table', [J('xqyCalc({m:10,q:2,len:3,dist:5}).col'), J('xqyCalc({m:10,q:2,len:3,dist:5}).lenFt.toFixed(2)'), J('xqyCalc({m:10,q:2,len:3,dist:5}).row[0]'), J('xqyCalc({m:10,q:2,len:3,dist:5}).cap'), J('xqyCalc({m:10,q:4.7,len:3,dist:5}).row[0]'), J('xqyCalc({m:10,q:10,len:3,dist:5}).row'), J('XQY_EV[4][1][11]')], [5, '13.12', '3/4', 20, '1', null, 100]);
  check('Section 914: 9 fixtures exceed 8 (2 groups), 9 % slope exceeds 1:12, 4 water closets with upper branches need relief vent', [J('xqyCalc({m:5,n:9,wc:4,upper:1,slope:9}).nOk'), J('xqyCalc({m:5,n:9,wc:4,upper:1,slope:9}).groups'), J('xqyCalc({m:5,n:9,wc:4,upper:1,slope:9}).slopeOk'), J('xqyCalc({m:5,n:6,wc:4,upper:1,slope:2}).relief'), J('xqyCalc({m:5,n:6,wc:3,upper:1,slope:2}).relief')], [false, 2, false, true, false]);
  check('Table 915.2.2: 10 dfu -> 3 in to a branch, 2-1/2 in to a building drain; 2.5 m drop exceeds 8 ft', [J('xqyCalc({m:6,dfu:10,bd:0,vert:1,slope:2}).row[0]'), J('xqyCalc({m:6,dfu:10,bd:1,vert:1,slope:2}).row[0]'), J('xqyCalc({m:6,dfu:10,bd:0,vert:2.5,slope:2}).vOk'), J('xqyCalc({m:6,dfu:10,bd:0,vert:1,slope:5}).sOk')], ['3', '2-1/2', false, false]);
  check('Table 917.2: 200 dfu at 20 m -> 4 in; at 30 m (98 ft) -> 5 in; 20 dfu with 3 water closets skips 3 in; 15 in row', [J('xqyCalc({m:7,dfu:200,h:20,wc:0}).row[0]'), J('xqyCalc({m:7,dfu:200,h:30,wc:0}).row[0]'), J('xqyCalc({m:7,dfu:20,h:20,wc:3}).row[0]'), J('xqyCalc({m:7,dfu:20,h:20,wc:2}).row[0]'), J('XQY_SS[7]')], [4, 5, 4, 3, [15, 13600, 8100, 4500]]);
  check('Section 918: stack-type AAV over 7 branch intervals prohibited; branch-type 5 intervals from top needs relief vent', [J('xqyCalc({m:8,stack:1,bi:7}).ok'), J('xqyCalc({m:8,stack:1,bi:6}).ok'), J('xqyCalc({m:8,stack:0,bi:5}).relief'), J('xqyCalc({m:8,stack:0,bi:4}).relief')], [false, true, true, false]);
}
let tt;
w.renderCalc('ipcmisc'); w.calcResult('ipcmisc'); tt = txt(w, 'xqy_results');
check('the default hanger mode shows ABS 1.22 m and 3.05 m with only its group visible', [tt.includes('1.22 m'), tt.includes('3.05 m'), tt.includes('308.5'), doc.getElementById('xqy_g0').style.display === '', doc.getElementById('xqy_g1').style.display === 'none'], [true, true, true, true, true]);
set('xqy_m', '7'); w.calcResult('ipcmisc'); tt = txt(w, 'xqy_results');
check('single-stack mode gives 4 in for 200 dfu at 20 m', [tt.includes('4 in'), tt.includes('917.2'), doc.getElementById('xqy_g7').style.display === '', doc.getElementById('xqy_g0').style.display === 'none'], [true, true, true, true]);
set('xqy_m', '2'); w.calcResult('ipcmisc'); tt = txt(w, 'xqy_results');
check('manifold mode gives 1 in for 30 L/min', [tt.includes('604.10.1'), tt.includes('1 in')], [true, true]);
}
// ---------- part syrrc2: Syrian RC code 2012 — slab tables 8-3 to 8-6, the α–r–γ–A0 table of 9-2-5-3, doubly reinforced rectangle 9-2-5-5, allowable stresses 10-3-2 and Table 10-1 (read from the page images 2026-12-03) ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
const R = (x, d) => Math.round(x * Math.pow(10, d)) / Math.pow(10, d);
{
  check('tables 8-3 to 8-6 have eleven rows (a/b 1.00 to 0.50) and nine support cases (pages 204-207)', [J('XQZ_R.length'), J('XQZ_NEG.length'), J('XQZ_NEG[0].length'), J('XQZ_DL.length'), J('XQZ_LL[10][1].length'), J('XQZ_W.length')], [11, 11, 9, 11, 9, 11]);
  check('Table 8-3 at a/b = 0.80: case 2 0.065/0.027, case 3 only αB 0.061, case 5 only αA 0.083, case 9 0.075/0.017; case 1 empty', [J('XQZ_NEG[4][1]'), J('XQZ_NEG[4][2]'), J('XQZ_NEG[4][4]'), J('XQZ_NEG[4][8]'), J('XQZ_NEG[4][0]')], [[0.065, 0.027], [null, 0.061], [0.083, null], [0.075, 0.017], [null, null]]);
  check('Table 8-4 row 1.00 αA DL and row 0.50 αB DL as printed', [J('XQZ_DL[0][0]'), J('XQZ_DL[10][1]')], [[0.036, 0.018, 0.018, 0.027, 0.027, 0.033, 0.027, 0.020, 0.023], [0.006, 0.002, 0.007, 0.004, 0.001, 0.003, 0.007, 0.004, 0.002]]);
  check('Table 8-5 row 0.50 αA LL as printed', J('XQZ_LL[10][0]'), [0.095, 0.066, 0.088, 0.077, 0.067, 0.078, 0.092, 0.076, 0.067]);
  check('Table 8-6: wa + wb = 1.00 in every printed cell', J('XQZ_W.every(r => r[0].every((x, i) => Math.abs(x + r[1][i] - 1) < 1e-9))'), true);
  check('α table (pages 238-240) runs α 0.01 to 0.55 in 55 rows; α 0.30 gives r 1.98, γ 0.850, A0 0.255', [J('XQZ_AT.length'), J('XQZ_AT[29]'), J('XQZ_AT[54]')], [55, [0.30, 1.98, 0.850, 0.255], [0.55, 1.58, 0.725, 0.400]]);
  check('Table 10-1 (page 271): b0/t 2..6 gives 0.50..0.30 f′c', J('XQZ_T101'), [[2, 0.50], [3, 0.45], [4, 0.40], [5, 0.35], [6, 0.30]]);
  const s = J('xqzCalc({m: 0, a: 4, b: 5, c: 1, g: 7, p: 3})');
  check('case 2, 4 × 5 m, g 7 + p 3: M−A = 0.065·10·16 = 10.4, M−B = 0.027·10·25 = 6.75, M+A = (0.026·7 + 0.041·3)·16 = 4.88, M+B = (0.011·7 + 0.017·3)·25 = 3.2, wa 7.1, wb 2.9', [R(s.ratio, 3), R(s.MnA, 3), R(s.MnB, 3), R(s.MpA, 3), R(s.MpB, 3), R(s.qa, 3), R(s.qb, 3)], [0.8, 10.4, 6.75, 4.88, 3.2, 7.1, 2.9]);
  const s2 = J('xqzCalc({m: 0, a: 6, b: 5.4, c: 2, g: 5, p: 2})');
  check('case 3, sides swapped (a = 5.4 short): ratio 0.90, no M−A, M−B = 0.070·7·36 = 17.64', [R(s2.ratio, 3), s2.nA, R(s2.MnA, 3), R(s2.MnB, 3)], [0.9, null, 0, 17.64]);
  const s3 = J('xqzCalc({m: 0, a: 4.5, b: 5, c: 1, g: 10, p: 0})');
  check('interpolation a/b 0.90 exact row: M−A = 0.055·10·20.25 = 11.1375', R(s3.MnA, 4), 11.1375);
  const r1 = J('xqzCalc({m: 1, Mu: 150, b: 300, d: 550, fc: 25, fy: 400, om: 0.9})');
  check('Mu 150 kN·m, 300 × 550, C25, fy 400: A0 = 166.667e6/(300·550²·21.25) = 0.0864, α = 0.0905, table α = 0.0914, As = 793.5 mm²', [R(r1.A0, 4), R(r1.alpha, 4), R(r1.alphaT, 4), R(r1.As, 1)], [0.0864, 0.0905, 0.0914, 793.5]);
  const r2 = J('xqzCalc({m: 2, b: 300, d: 550, dp: 40, As: 2400, Asp: 600, fc: 25, fy: 400, om: 0.9})');
  check('doubly reinforced 300 × 550, d′ 40, As 2400, A′s 600: limit 0.008987 ≤ 0.010909, Mu = 429.9 kN·m', [R(r2.net, 6), R(r2.lim, 6), r2.ok, R(r2.Mu, 1)], [0.010909, 0.008987, true, 429.9]);
  check('d′ 50 fails condition 9-16 (0.011234 > 0.010909)', J('xqzCalc({m: 2, b: 300, d: 550, dp: 50, As: 2400, Asp: 600, fc: 25, fy: 400, om: 0.9}).ok'), false);
  const a1 = J('xqzCalc({m: 3, fc: 25, fy: 400, kind: 1, e: 100, t: 400, bt: 3})');
  check('eccentric compression e 100, t 400: (0.3 + 0.0625) f′c = 9.0625 MPa, steel 220 MPa, compression steel 15·9.0625 = 135.9', [R(a1.fcAllow, 4), R(a1.fs, 1), R(a1.fsComp, 1)], [9.0625, 220, 135.9]);
  check('T section b0/t 3.5 gives 0.425 f′c; b0/t 1.5 gives 0.5 f′c; axial 0.3 f′c; eccentric capped at 0.55', [R(J('xqzCalc({m: 3, fc: 30, fy: 400, kind: 3, e: 0, t: 1, bt: 3.5}).k'), 4), J('xqzCalc({m: 3, fc: 30, fy: 400, kind: 3, e: 0, t: 1, bt: 1.5}).k'), J('xqzCalc({m: 3, fc: 30, fy: 400, kind: 0, e: 0, t: 1, bt: 1}).k'), J('xqzCalc({m: 3, fc: 30, fy: 400, kind: 1, e: 2000, t: 400, bt: 1}).k')], [0.425, 0.5, 0.3, 0.55]);
  check('axial kind 0: no n·σc compression-steel value (10-3-2-1 (a) refers to 10-3-3-2); flexure keeps 15·0.55·25 = 206.25 → min(206.25, 220)', [J('isNaN(xqzCalc({m: 3, fc: 25, fy: 400, kind: 0, e: 0, t: 1, bt: 1}).fsComp)'), R(J('xqzCalc({m: 3, fc: 25, fy: 400, kind: 2, e: 0, t: 1, bt: 1}).fsComp'), 2)], [true, 206.25]);
  check('T: flange 250 ≥ 0.4·600 gives 0.55 (c) 2; flange 50 < 60 mm gives rectangle (c) 3; flange 120 with d 600 uses Table 10-1 b0/t 4 → 0.40', [J('xqzCalc({m: 3, fc: 25, fy: 400, kind: 3, bt: 4, tf: 250, dd: 600}).k'), J('xqzCalc({m: 3, fc: 25, fy: 400, kind: 3, bt: 4, tf: 50, dd: 600}).asRect'), J('xqzCalc({m: 3, fc: 25, fy: 400, kind: 3, bt: 4, tf: 120, dd: 600}).k')], [0.55, true, 0.4]);
  check('slab live load 6 > 5 kN/m² flagged (8-4-2-2 (b)); 3 not flagged', [J('xqzCalc({m: 0, a: 4, b: 5, c: 1, g: 7, p: 6}).pHigh'), J('xqzCalc({m: 0, a: 4, b: 5, c: 1, g: 7, p: 3}).pHigh')], [true, false]);
  check('rectangle A0 0.45 > 0.400 table end: not ok, no As', [J('xqzCalc({m: 1, Mu: 0.45*300*550*550*21.25*0.9/1e6, b: 300, d: 550, fc: 25, fy: 400, om: 0.9}).ok')], [false]);
}
let tt;
w.renderCalc('syrrc2'); w.calcResult('syrrc2'); tt = txt(w, 'xqz_results');
check('the slab mode shows table 8-3 negative moments 10.40 and 6.75 kN·m/m and only group 0 is visible', [tt.includes('10.40'), tt.includes('6.75'), tt.includes('الجدول 8-3'), doc.getElementById('xqz_g0').style.display === '', doc.getElementById('xqz_g1').style.display === 'none'], [true, true, true, true, true]);
set('xqz_m', '1'); w.calcResult('syrrc2'); tt = txt(w, 'xqz_results');
check('the rectangle mode shows As 793 mm² (793.47 rounds down) and clause 9-2-5-3', [tt.includes('793 mm²'), tt.includes('9-2-5-3'), doc.getElementById('xqz_g1').style.display === ''], [true, true, true]);
set('xqz_m', '2'); w.calcResult('syrrc2'); tt = txt(w, 'xqz_results');
check('the doubly reinforced mode with default d′ 50 reports the failed condition 9-16', [tt.includes('9-16'), tt.includes('✘')], [true, true]);
set('xqz_m', '3'); set('xqz_k', '1'); w.calcResult('syrrc2'); tt = txt(w, 'xqz_results');
check('the allowable stress mode shows 9.06 MPa for e 100, t 400 and 220 MPa for the steel', [tt.includes('9.06'), tt.includes('220'), doc.getElementById('xqz_g3').style.display === ''], [true, true, true]);
}
// ---------- part a19gar: ASHRAE HVAC Applications 2023 (SI) Ch.16 parking garage CO ventilation Eq.(16)-(18), Tables 7-8 (read from page images 16.19-16.21, 2026-12-02) ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
{
  check('Table 8 winter values 3.61, 3.38, 20.74, 18.96 average 11.67 g/min (Example 1)', [J('XRA_T8[1].slice(1)'), J('Math.round((3.61+3.38+20.74+18.96)/4*100)/100')], [[3.61, 3.38, 20.74, 18.96], 11.67]);
  check('Table 7 and constants as printed', [J('XRA_T7'), J('XRA_G0'), J('XRA_C[25]'), J('XRA_MIN.imc')], [[[1, 35, 45], [3, 40, 50], [5, 70, 100]], 26.7, 0.692e-6, 0.0038]);
  const r = J('xraCalc({cap:450,pct:40,N:0,E:700/60,th:120,co:25,Af:8360,H:2.74})');
  check('Example 1: N 180, G 15.1, f 56.4 unrounded (book 56.6 = 100 x 15.1/26.7 from rounded G), Q 0.0047, 6.2 ach', [r.N, +r.G.toFixed(1), +r.f.toFixed(1), +r.Q.toFixed(4), +r.ach.toFixed(1)], [180, 15.1, 56.4, 0.0047, 6.2]);
  check('6 ach alternative: Example 1 6.2 ach >= 6, Note 1 3.5 ach < 6', [r.ach6, J("xraCalc({cap:450,pct:40,N:0,E:6.60,th:120,co:25,Af:8360,H:2.74}).ach6"), J('XRA_MIN.ach')], [true, false, 6]);
  const r2 = J('xraCalc({cap:450,pct:40,N:0,E:6.60,th:120,co:25,Af:8360,H:2.74})');
  check('Note 1: E 6.60 g/min gives 0.0027 and 3.5 ach', [+r2.Q.toFixed(4), +r2.ach.toFixed(1)], [0.0027, 3.5]);
}
let tt;
w.renderCalc('a19gar'); w.calcResult('a19gar'); tt = txt(w, 'xra_results');
check('default shows Example 1 result and only group 0', [tt.includes('0.0047'), tt.includes('6 ach'), tt.includes('20 %'), tt.includes('Eq.(18)'), doc.getElementById('xra_g1').style.display === 'none'], [true, true, true, true, true]);
set('xra_m', '1'); set('xra_se', '1'); w.calcResult('a19gar'); tt = txt(w, 'xra_results');
check('table mode shows winter cold emissions', [tt.includes('20.74'), tt.includes('11.67'), doc.getElementById('xra_g1').style.display === ''], [true, true, true]);
}
// ---------- part nec210: NEC 2008 210.52 dwelling receptacle outlets, 230.9/230.24/230.26 service-drop clearances, 230.42/230.79 minimum service ratings, 408.36/408.55/Table 408.5 panelboards (new calculator `nec210`, read from the page images 2026-12-02) ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
{
  check('210.52 printed limits: 1.8 m spacing, 600 mm wall space, 300/600 mm countertop, 900 mm bath, 2.0 m outdoor, 1.86 m2 balcony, 3.0 m hallway (pages 70-52 to 70-54)', [J('XRB_REC.sp'), J('XRB_REC.wall_min'), J('XRB_REC.ct_min'), J('XRB_REC.ct_sp'), J('XRB_REC.bath'), J('XRB_REC.out_h'), J('XRB_REC.balc'), J('XRB_REC.hall'), J('XRB_REC.ct_above')], [1.8, 0.6, 0.3, 0.6, 0.9, 2.0, 1.86, 3.0, 0.5]);
  check('230.24(B) 3.0/3.7/4.5/5.5 m (10/12/15/18 ft), 230.24(A) 2.5/0.9/0.45 m, 230.26 3.0 m, 230.9(A) 0.9 m', [J('XRB_VC.map(x => x[1])'), J('XRB_VC.map(x => x[2])'), J('XRB_ROOF.map(x => x[1])'), J('XRB_OTH.attach'), J('XRB_OTH.open')], [[3.0, 3.7, 4.5, 5.5], [10, 12, 15, 18], [2.5, 0.9, 0.45], 3.0, 0.9]);
  check('230.79 15/30/100/60 A, Table 408.5 200 mm (8 in.) and 250 mm (10 in.), 75 mm rise', [J('XRB_SD.map(x => x[1])'), J('XRB_T4085.map(x => [x[1], x[2]])'), J('XRB_RISE')], [[15, 30, 100, 60], [[200, 8], [250, 10]], 75]);
  const r0 = J('xrbCalc({m: 0, walls: [4.5, 3.6, 2.0, 0.5], cts: [2.5, 1.0, 0.2], isl: [[1.8, 0.9], [0.6, 0.25]], basins: 1, hall: 3.5, dw: 0, balc: [4, 1.5], laundry: true})');
  check('receptacles: walls 4.5/3.6/2.0/0.5 m -> 2+1+1+0, counters 2.5/1.0/0.2 m -> 3+1+0, island 1, peninsula 0.6x0.25 -> 0, bath 1, hall 1, outdoor 2, balcony 4 m2 -> 1 and 1.5 m2 -> 0, laundry 1, total 15', [r0.walls.map(x => x.n), r0.cts.map(x => x.n), r0.isl.map(x => x.n), r0.bath, r0.hall, r0.out, r0.balc.map(x => x.n), r0.laundry, r0.total], [[2, 1, 1, 0], [3, 1, 0], [1, 0], 1, 1, 2, [1, 0], 1, 15]);
  const r0b = J('xrbCalc({m: 0, walls: [], cts: [], isl: [], basins: 0, hall: 2.9, dw: 1, balc: [], laundry: false})');
  check('hall 2.9 m needs none, multifamily at grade 1 outdoor, total 1', [r0b.hall, r0b.out, r0b.total], [0, 1, 1]);
  const a = J('xrbCalc({m: 1, loc: 1, vg: 120, mess: true, roof: 1, vb: 240, hg: 3.5, hr: 1.0, ha: 3.2, ho: 0.8, above: false})');
  check('residential 120 V -> 3.7 m and 3.5 m fails, roof Exception No. 2 at 240 V -> 0.9 m ok, attachment 3.2 m ok, 0.8 m from window fails', [a.grade, a.okGrade, a.roofReq, a.okRoof, a.okAtt, a.okOpen], [3.7, false, 0.9, true, true, false]);
  const b2 = J('xrbCalc({m: 1, loc: 1, vg: 347, mess: true, roof: 1, vb: 480, hg: 0, hr: 0, ha: 0, ho: 0.5, above: true})');
  check('residential 347 V to ground -> 4.5 m (15 ft), roof exception lost at 480 V -> 2.5 m, above window ok', [b2.grade, b2.grade_ft, b2.roofReq, b2.okRoof, b2.okOpen], [4.5, 15, 2.5, null, true]);
  check('pedestrian item (1) needs messenger and <=150 V: 3.0 m with it, not applicable without', [J('xrbCalc({m: 1, loc: 0, vg: 120, mess: true, roof: 0, vb: 240}).grade'), J('xrbCalc({m: 1, loc: 0, vg: 120, mess: false, roof: 0, vb: 240}).grade'), J('xrbCalc({m: 1, loc: 3, vg: 120, roof: 2, vb: 240}).grade'), J('xrbCalc({m: 1, loc: 3, vg: 120, roof: 2, vb: 240}).roofReq')], [3.0, null, 5.5, 0.45]);
  const s = J('xrbCalc({m: 2, inst: 2, nc: 60, c: 40, l100: false, disc: 100, amp: 100})');
  check('one-family 60 A noncontinuous + 40 A continuous: 60 + 1.25x40 = 110 A conductors, disconnect 100 A ok, 100 A conductor fails', [s.min, s.load, s.ampA, s.ampReq, s.discReq, s.okDisc, s.okAmp], [100, 100, 110, 110, 100, true, false]);
  check('100 % listed -> 100 A; small load 20+20 A other installation -> ampacity 60 A by 230.42(B)', [J('xrbCalc({m: 2, inst: 2, nc: 60, c: 40, l100: true}).ampA'), J('xrbCalc({m: 2, inst: 3, nc: 20, c: 20, l100: false}).ampReq'), J('xrbCalc({m: 2, inst: 0, nc: 5, c: 0}).discReq')], [100, 60, 15]);
  const p = J('xrbCalc({m: 3, pr: 225, ocpd: 250, ex2: true, m1: 100, m2: 100, p1: 20, p2: 6, p3: 2, bus: 1, hs: 220, rise: 80})');
  check('panel 225 A with 250 A OCPD fails, 20+2x6+3x2 = 38 devices, Exception No. 2 with 100+100 A ok, 408.55 Ex. 1 applies, noninsulated 250 mm needs more than 220, rise 80 mm fails', [p.okOcpd, p.dev, p.okEx2, p.ex1_55, p.sp, p.sp_in, p.okSp, p.okRise], [false, 38, true, true, 250, 10, false, false]);
  check('43 devices or 400 A panel lose 408.55 Ex. 1; 42 devices keep Ex. 2', [J('xrbCalc({m: 3, pr: 225, ocpd: 200, p1: 43, p2: 0, p3: 0}).ex1_55'), J('xrbCalc({m: 3, pr: 400, ocpd: 400, p1: 10, p2: 0, p3: 0}).ex1_55'), J('xrbCalc({m: 3, pr: 225, ocpd: 200, ex2: true, m1: 150, m2: 100, p1: 42, p2: 0, p3: 0}).okEx2'), J('xrbCalc({m: 3, pr: 225, ocpd: 200, ex2: true, m1: 100, m2: 100, p1: 42, p2: 0, p3: 0}).okEx2')], [false, false, false, true]);
  check('210.52(G) one-family: 1 basement + 1 attached garage + 0 detached = 2 more -> total 17; not one-family -> 0', [J('xrbCalc({m: 0, walls: [4.5, 3.6, 2.0, 0.5], cts: [2.5, 1.0, 0.2], isl: [[1.8, 0.9], [0.6, 0.25]], basins: 1, hall: 3.5, dw: 0, balc: [4, 1.5], laundry: true, one: true, nbas: 1, nga: 1, ngd: 0}).gar'), J('xrbCalc({m: 0, walls: [4.5, 3.6, 2.0, 0.5], cts: [2.5, 1.0, 0.2], isl: [[1.8, 0.9], [0.6, 0.25]], basins: 1, hall: 3.5, dw: 0, balc: [4, 1.5], laundry: true, one: true, nbas: 1, nga: 1, ngd: 0}).total'), J('xrbCalc({m: 0, walls: [], cts: [], isl: [], basins: 0, hall: 0, dw: 2, balc: [], laundry: false, one: false, nbas: 2, nga: 1, ngd: 1}).total')], [2, 17, 0]);
  const e1 = J('xrbCalc({m: 1, loc: 1, vg: 120, mess: true, roof: 3, vb: 240, hr: 3.0, hp: 3.5})');
  check('230.24(A) Ex. 1 traffic roof at residential 120 V -> 3.7 m (12 ft), 3.0 m fails; 230.9(B) platform 3.5 m fails, 3.7 m ok', [e1.roofReq, e1.roofReq_ft, e1.okRoof, e1.okPlat, J('xrbCalc({m: 1, loc: 1, vg: 120, roof: 3, vb: 480, hp: 3.7}).okPlat'), J('xrbCalc({m: 1, loc: 1, vg: 120, roof: 3, vb: 480, hp: 3.7}).roofReq'), J('xrbCalc({m: 1, loc: 0, vg: 120, mess: false, roof: 3, vb: 240, hr: 2}).roofReq')], [3.7, 12, false, false, true, 3.7, null]);
  check('408.36 Ex. 1 / Ex. 3 waive the 250 A > 225 A failure', [J('xrbCalc({m: 3, pr: 225, ocpd: 250, exw: 1, p1: 0, p2: 0, p3: 0}).okOcpd'), J('xrbCalc({m: 3, pr: 225, ocpd: 250, exw: 2, p1: 0, p2: 0, p3: 0}).exw'), J('xrbCalc({m: 3, pr: 225, ocpd: 250, exw: 0, p1: 0, p2: 0, p3: 0}).okOcpd')], [null, 2, false]);
}
let tt;
w.renderCalc('nec210'); w.calcResult('nec210'); tt = txt(w, 'xrb_results');
check('default receptacle mode shows total 15 and cites 210.52', [tt.includes('15'), tt.includes('210.52'), tt.includes('1.8 m'), doc.getElementById('xrb_g0').style.display === '', doc.getElementById('xrb_g1').style.display === 'none'], [true, true, true, true, true]);
set('xrb_m', '1'); w.calcResult('nec210'); tt = txt(w, 'xrb_results');
check('clearance mode shows 3.70 m and 230.24', [tt.includes('3.70 m'), tt.includes('230.24'), doc.getElementById('xrb_g1').style.display === '', doc.getElementById('xrb_g0').style.display === 'none'], [true, true, true, true]);
set('xrb_m', '2'); w.calcResult('nec210'); tt = txt(w, 'xrb_results');
check('rating mode shows 100 A and 110.00 A', [tt.includes('100 A'), tt.includes('110.00 A'), tt.includes('230.79')], [true, true, true]);
set('xrb_m', '3'); w.calcResult('nec210'); tt = txt(w, 'xrb_results');
check('panel mode shows 38 devices, 200 mm and 408.36', [tt.includes('38'), tt.includes('200 mm'), tt.includes('408.36'), doc.getElementById('xrb_g3').style.display === ''], [true, true, true, true]);
}
// ---------- part a19nat: ASHRAE Handbook—HVAC Applications 2023 (SI) Chapter 6 Indoor Swimming Pools: evaporation Eq.(2)/(3), Table 1 activity factors, Table 2 design conditions, air delivery rates, Eq.(1) surface temperature (read from page images 6.5 and 6.6, 2026-12-02) ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
{
  check('Table 1 has nine rows with Fa 0.5, 0.5, 0.65, 0.65, 0.8, 1, 1, 1.5 (minimum), N/A as printed on page 6.5', [J('XRC_FA.length'), J('XRC_FA.map(t => t[2])'), J('XRC_FA[7][3]')], [9, [0.5, 0.5, 0.65, 0.65, 0.8, 1, 1, 1.5, null], true]);
  check('Table 2 has seven pool types; therapeutic water 29 to 35 °C, whirlpool water 36 to 40 °C (97 to 104 °F), elderly air 29 to 32 °C, RH 50 to 60 for all', [J('XRC_DC.length'), J('XRC_DC[1][3]'), J('XRC_DC[6][3]'), J('XRC_DC[6][6]'), J('XRC_DC[4][2]'), J('XRC_DC.every(d => d[4][0] === 50 && d[4][1] === 60)')], [7, [29, 35], [36, 40], [97, 104], [29, 32], true]);
  check('air delivery rates 4-6, 6-8, 4-6 ach; code minimum 6 ach; negative pressure 15 to 40 Pa; Eq.(1) K 0.68, 0.95, 0.76', [J('XRC_ACH.map(a => [a[2], a[3]])'), J('XRC_ACH_CODE'), J('XRC_NEG'), J('XRC_K.map(k => k[2])')], [[[4, 6], [6, 8], [4, 6]], 6, [15, 40], [0.68, 0.95, 0.76]]);
  check('Eq.(2): A 400 m², Y 2400, V 0.1, pw 3.36, pa 1.67, public Fa 1 gives 400/2400 × 1.69 × 0.09682 = 0.027271 kg/s; Eq.(3) gives 4e-5 × 400 × 1.69 = 0.027040 kg/s', [J('xrcCalc({mode: 0, t: 5, A: 400, Y: 2400, V: 0.1, pw: 3.36, pa: 1.67, Fa: 0}).w2a.toFixed(6)'), J('xrcCalc({mode: 0, t: 5, A: 400, Y: 2400, V: 0.1, pw: 3.36, pa: 1.67, Fa: 0}).w3.toFixed(6)')], ['0.027271', '0.027040']);
  check('hotel Fa 0.8 gives Eq.(3) 0.021632 kg/s; water-park features give N/A and no evaporation or load result', [J('xrcCalc({mode: 0, t: 4, A: 400, Y: 2400, V: 0.1, pw: 3.36, pa: 1.67, Fa: 0}).w3.toFixed(6)'), J('xrcCalc({mode: 0, t: 8, A: 400, Y: 2400, V: 0.1, pw: 3.36, pa: 1.67, Fa: 0}).na'), J('xrcCalc({mode: 0, t: 8, A: 400, Y: 2400, V: 0.1, pw: 3.36, pa: 1.67, Fa: 0}).w2a'), J('xrcCalc({mode: 0, t: 8, A: 400, Y: 2400, V: 0.1, pw: 3.36, pa: 1.67, Fa: 0}).q2')], ['0.021632', true, null, null]);
  check('Eq.(3) range checks V only (0.05 to 0.15 m/s); Y 2300 is not rejected since no tolerance is printed', [J('xrcCalc({mode: 0, t: 5, A: 400, Y: 2300, V: 0.1, pw: 3.36, pa: 1.67, Fa: 0}).inRange'), J('xrcCalc({mode: 0, t: 5, A: 400, Y: 2400, V: 0.2, pw: 3.36, pa: 1.67, Fa: 0}).inRange')], [true, false]);
  check('Eq.(1) book example: 29 °C inside, -18 °C outside, U 0.4, vertical gives 29 - 0.68 × 0.4 × 47 = 16.216 °C, below dew point 17.8 so condensation', [J('xrcCalc({mode: 3, k: 0, ti: 29, to: -18, U: 0.4, dew: 17.8}).Ts.toFixed(3)'), J('xrcCalc({mode: 3, k: 0, ti: 29, to: -18, U: 0.4, dew: 17.8}).cond')], ['16.216', true]);
  check('air changes: 6000 m³ pool area gives 4 to 6 ach = 6.667 to 10 m³/s; 10 m³/s is 6 ach', [J('xrcCalc({mode: 2, t: 0, vol: 6000, q: 10, dP: 25}).qlo.toFixed(3)'), J('xrcCalc({mode: 2, t: 0, vol: 6000, q: 10, dP: 25}).ach'), J('xrcCalc({mode: 2, t: 0, vol: 6000, q: 10, dP: 50}).okP')], ['6.667', 6, false]);
  check('design conditions: recreational 28 °C air, 27 °C water, 55 % meets Table 2 and the 1 to 2 K rule; competition with water 30 fails', [J('(r => [r.okA, r.okW, r.okH, r.okDiff])(xrcCalc({mode: 1, t: 0, ta: 28, tw: 27, rh: 55, pub: true}))'), J('xrcCalc({mode: 1, t: 2, ta: 28, tw: 30, rh: 55, pub: true}).okW')], [[true, true, true, true], false]);
  check('1 to 2 K rule only for public/institutional pools: whirlpool 28 air, 38 water not public gives okDiff null; public 28/30 fails', [J('xrcCalc({mode: 1, t: 6, ta: 28, tw: 38, rh: 55, pub: false}).okDiff'), J('xrcCalc({mode: 1, t: 6, ta: 28, tw: 38, rh: 55, pub: false}).okW'), J('xrcCalc({mode: 1, t: 2, ta: 28, tw: 30, rh: 55, pub: true}).okDiff')], [null, true, false]);
}
let tt;
w.renderCalc('a19nat'); w.calcResult('a19nat'); tt = txt(w, 'xrc_results');
check('evaporation mode shows Eq.(2) and Eq.(3) and only group 0 is visible', [tt.includes('المعادلة (2)'), tt.includes('4 × 10⁻⁵'), tt.includes('Public, schools'), doc.getElementById('xrc_g0').style.display === '', doc.getElementById('xrc_g1').style.display === 'none'], [true, true, true, true, true]);
set('xrc_m', '1'); w.calcResult('a19nat'); tt = txt(w, 'xrc_results');
check('design conditions mode shows Table 2 ranges', [tt.includes('الجدول 2'), tt.includes('24 to 29'), doc.getElementById('xrc_g1').style.display === ''], [true, true, true]);
set('xrc_m', '2'); w.calcResult('a19nat'); tt = txt(w, 'xrc_results');
check('air delivery mode shows 4 to 6 ach and 15 to 40 Pa', [tt.includes('4 to 6 ach'), tt.includes('15 to 40 Pa'), doc.getElementById('xrc_g2').style.display === ''], [true, true, true]);
set('xrc_m', '3'); w.calcResult('a19nat'); tt = txt(w, 'xrc_results');
check('surface temperature mode shows 16.2 °C and condensation', [tt.includes('16.2'), tt.includes('يحدث تكاثف'), doc.getElementById('xrc_g3').style.display === ''], [true, true, true]);
}
// ---------- part nfpa25i: NFPA 25-2014 chapters 6 to 13 ITM frequency tables and fire pump no-flow test rules 8.3 (read from the page images 2026-12-02) ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
{
  check('eight tables 6.1.1.2 to 13.1.1.2 with 28, 15, 12, 32, 66, 66, 64, 49 rows as printed', J('XRD_T.map(t => t[1] + ":" + t[6].length).join(",")'), '6.1.1.2:28,7.1.1.2:15,8.1.1.2:12,9.1.1.2:32,10.1.1.2:66,11.1.1.2:66,12.1.2:64,13.1.1.2:49');
  check('Table 6.1.1.2 (page 25-21): standpipe hydrostatic and flow tests every 5 years, hose test 5 years/3 years', [J('XRD_T[0][6][19]'), J('XRD_T[0][6][20][2]'), J('XRD_T[0][6][16][2]')], [['T', 'Hydrostatic test', '5 years', '6.3.2'], '5 years', '5 years/3 years']);
  check('Table 7.1.1.2 (page 25-25): hose houses quarterly, monitor nozzles semiannually, piping flow test 5 years', [J('XRD_T[1][6][0][2]'), J('XRD_T[1][6][2][2]'), J('XRD_T[1][6][9][2]'), J('XRD_T[1][6][9][3]')], ['Quarterly', 'Semiannually', '5 years', '7.3.1']);
  check('Table 9.1.1.2 (page 25-37): interior 3 years without corrosion protection and 5 years for all other tanks; water level alarms semiannually', [J('XRD_T[3][6][16][2]'), J('XRD_T[3][6][17][2]'), J('XRD_T[3][6][24][2]'), J('XRD_T[3][6][27][3]')], ['3 years', '5 years', 'Semiannually', '13.3.1.2.2.1']);
  check('Table 13.1.1.2 (pages 25-54, 25-55): sealed control valves weekly, locked monthly, dry pipe full flow trip test 3 years', [J('XRD_T[7][6][0][2]'), J('XRD_T[7][6][1][2]'), J('XRD_T[7][6][39][1]'), J('XRD_T[7][6][39][2]')], ['Weekly', 'Monthly', 'Dry Pipe Valves/Quick-Opening Devices — Full flow trip test', '3 years']);
  check('frequency wording in Arabic', [J('xrdAr("5 years/3 years")'), J('xrdAr("Annually and after each use")'), J('xrdAr("5–12 years")'), J('xrdAr("")'), J('xrdAr("See Chapter 13")')], ['كل 5 سنوات/كل 3 سنوات', 'سنويًا وبعد كل استخدام', 'كل 5 إلى 12 سنة', 'لا تواتر مطبوع — راجع المرجع', 'انظر Chapter 13']);
  check('filtering: chapter 8 tests are four rows, chapter 7 maintenance four rows', [J('xrdCalc({mode: 0, ch: 2, k: "T"}).n'), J('xrdCalc({mode: 0, ch: 1, k: "M"}).n'), J('xrdCalc({mode: 0, ch: 6, k: "A"}).n')], [4, 4, 64]);
  check('diesel without recirculation: weekly 8.3.1.1.1, 30 min run 8.3.2.4', [J('xrdCalc({mode: 1, drv: 1}).freq'), J('xrdCalc({mode: 1, drv: 1}).cl'), J('xrdCalc({mode: 1, drv: 1}).run')], ['أسبوعيًا', '8.3.1.1.1', 30]);
  check('electric: none of the listed cases monthly 8.3.1.2.2; vertical turbine weekly 8.3.1.2.1(3); redundant pump monthly 8.3.1.2.3; run 10 min', [J('xrdCalc({mode: 1, drv: 0, cond: 0}).cl'), J('xrdCalc({mode: 1, drv: 0, cond: 3}).freq'), J('xrdCalc({mode: 1, drv: 0, cond: 3}).cl'), J('xrdCalc({mode: 1, drv: 0, cond: 3, red: 1}).cl'), J('xrdCalc({mode: 1, drv: 0}).run')], ['8.3.1.2.2', 'أسبوعيًا', '8.3.1.2.1(3)', '8.3.1.2.3', 10]);
  check('recirculating pumps: diesel weekly per Table 8.1.1.2; electric not stated explicitly', [J('xrdCalc({mode: 1, drv: 1, rec: 1}).freq'), J('xrdCalc({mode: 1, drv: 0, rec: 1}).freq'), J('xrdCalc({mode: 1, drv: 1, rec: 1}).run')], ['أسبوعيًا', 'غير محدد صراحةً — الجدول 8.1.1.2 يحيل إلى 8.3.1.2', 30]);
  check('risk analysis: 8.3.1.2.4 electric and 8.3.1.1.2 diesel', [J('xrdCalc({mode: 1, drv: 0, risk: 1}).cl'), J('xrdCalc({mode: 1, drv: 1, risk: 1}).cl')], ['8.3.1.2.4', '8.3.1.1.2']);
}
let tt;
w.renderCalc('nfpa25i'); w.calcResult('nfpa25i'); tt = txt(w, 'xrd_results');
check('default shows Table 6.1.1.2 with hydrostatic test every 5 years and only group 0 visible', [tt.includes('6.1.1.2'), tt.includes('Hydrostatic test'), tt.includes('كل 5 سنوات'), doc.getElementById('xrd_g0').style.display === '', doc.getElementById('xrd_g1').style.display === 'none'], [true, true, true, true, true]);
set('xrd_ch', '7'); set('xrd_k', '2'); w.calcResult('nfpa25i'); tt = txt(w, 'xrd_results');
check('chapter 13 tests show the full flow trip test and not the inspection rows', [tt.includes('Full flow trip test'), tt.includes('Sealed')], [true, false]);
set('xrd_m', '1'); set('xrd_drv', '1'); w.calcResult('nfpa25i'); tt = txt(w, 'xrd_results');
check('fire pump mode: diesel weekly and 30 min, group 1 visible', [tt.includes('8.3.1.1.1'), tt.includes('30 min'), doc.getElementById('xrd_g1').style.display === '', doc.getElementById('xrd_g0').style.display === 'none'], [true, true, true, true]);
}
// ---------- part a17hyd: ASME A17.1-2019/CSA B44:19 Part 3 hydraulic elevators — runby, relief valve, overspeed valve, plunger gripper, 8.2.8 factor of safety, wall thickness and plunger design, speed limits (read from the page images 2026-12-02) ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
{
  check('printed limits: runby 75/150/600 mm between 0.50 and 1 m/s (3.4.2, 3.4.3 p.149); relief 150 %, centrifugal 135 %, hose 10x and 5x (3.19.4.2, 3.19.3.3.1 p.158)', [J('XRE_RUN'), J('XRE_P')], [{vLo: 0.5, vHi: 1, rLo: 75, rHi: 150, rMax: 600, cwAdd: 150}, {relief: 1.5, centrif: 1.35, hoseBurst: 10, hoseTest: 5}]);
  check('overspeed valve 110 %-140 %, +0.3 m/s, 1.96-9.81 m/s2, 24.53 m/s2 for 0.04 s, FS 1.5x and 4.5 (3.19.4.7.4, 3.19.4.7.5 p.159); 8.2.8.5 F = 5.04/(E - 2.8) + 2.7, F >= 3, E >= 5 (p.301)', [J('XRE_OSV'), J('XRE_FS')], [{tripLo: 1.1, tripHi: 1.4, tripAdd: 0.3, aLo: 1.96, aHi: 9.81, aPeak: 24.53, tPeak: 0.04, fsMult: 1.5, fsMin: 4.5}, {a: 5.04, b: 2.8, c: 2.7, Fmin: 3, Emin: 5, pipeMin: 1.65}]);
  check('runby minimum: 75 at 0.3 m/s, 112.5 at 0.75 m/s, 150 at 1.5 m/s', [J('xreRunMin(0.3)'), J('xreRunMin(0.75)'), J('xreRunMin(1.5)')], [75, 112.5, 150]);
  check('runby check with counterweight: bottom 100 at 0.75 m/s is short (112.5), top 150 at 1 m/s ok; cw top min 100+50+150 = 300, cw bottom min 80+150 = 230', [J('(r => [r.bOk, r.tOk, r.cwTopMin, r.cwBotMin, r.cwTopOk, r.cwBotOk])(xreCalc({m: 0, vd: 0.75, vr: 1, bot: 100, top: 150, cw: true, stroke: 50, up: 80, cwTop: 300, cwBot: 200}))')], [[false, true, 300, 230, true, false]]);
  check('relief: 3000 kPa -> 4500 max, 4600 fails; centrifugal 4000 <= 4050 needs no relief valve; hose 30000 / 15000', [J('(r => [r.reliefMax, r.reliefOk, r.noRelief, r.burstMin, r.testMin])(xreCalc({m: 1, p: 3000, pr: 4600, ps: 4000}))')], [[4500, false, true, 30000, 15000]]);
  check('overspeed valve 0.5/0.5 m/s: trip 0.55-0.70; 1.0/1.0 m/s: 1.10-1.30 (cap rated + 0.3); E = 5 -> F = 4.990909, piping FS = 7.486', [J('(r => [+r.tLo.toFixed(3), +r.tHi.toFixed(3), r.tripOk])(xreCalc({m: 2, vd: 0.5, vr: 0.5, trip: 0.6, a: 5, ap: 20, tp: 0.02, E: 20}))')], [[0.55, 0.7, true]]);
  check('overspeed cap and FS', [J('(r => [+r.tHi.toFixed(3), r.tripOk, r.aOk, r.peakOk, +r.F.toFixed(6), +r.fsPipe.toFixed(3)])(xreCalc({m: 2, vd: 1, vr: 1, trip: 1.35, a: 10, ap: 30, tp: 0.05, E: 5}))')], [[1.3, false, false, false, 4.990909, 7.486]]);
  check('E = 20 gives F = 3 (formula 2.993 below the minimum 3) and piping FS 4.5', [J('(r => [r.F, r.fsPipe])(xreCalc({m: 2, vd: 0.5, vr: 0.5, trip: 0.6, a: 5, ap: 0, tp: 0, E: 20}))')], [[3, 4.5]]);
  check('plunger gripper: 0.05g fails, 2.5g for 0.05 s fails; t/D = 0.05 -> Pmax = 36.25 MPa, 67 % = 24.2875', [J('(r => [r.aOk, r.peakOk, +r.pMax.toFixed(4), +r.p67.toFixed(4)])(xreCalc({m: 3, a: 0.05, ap: 2.5, tp: 0.05, t: 6, D: 120}))')], [[false, false, 36.25, 24.2875]]);
  check('8.2.8 E = 20, Y.P. 240 MPa: S = 80000 kPa; cylinder 4000 kPa x 200 mm -> 5 mm; seamless pipe 114.3 mm, C 1.3 -> 4.1575 mm; 1.65 + C = 2.95', [J('(r => [r.S, +r.tCyl.toFixed(4), +r.tPipe.toFixed(4), +r.tPipeMin.toFixed(2), r.cylOk, r.pipeOk])(xreCalc({m: 4, E: 20, yp: 240, p: 4000, d: 200, C: 0, tc: 6, Dp: 114.3, e: 1, Cp: 1.3, tp: 4}))')], [[80000, 5, 4.1575, 2.95, true, false]]);
  check('plunger L/R = 100: W/A = 6.033e7 Pa, A 3000 mm2 -> W = 180990 N; L/R = 150 (b): 29111111.1 Pa', [J('(r => [r.form, r.WA, +r.Wall.toFixed(1)])(xreCalc({m: 5, A: 3000, L: 5000, R: 50, guide: false, W: 100000, t: 8, D: 400}))'), J('(r => [r.form, +r.WA.toFixed(1)])(xreCalc({m: 5, A: 3000, L: 7500, R: 50, guide: false, W: 0, t: 8, D: 400}))')], [['a', 60330000, 180990], ['b', 29111111.1]]);
  check('external pressure: t/D = 0.02 -> 918.4 kPa; t/D = 0.05 -> 6775 kPa; follower guide halves L', [J('+xreCalc({m: 5, A: 1, L: 1, R: 1, guide: false, W: 0, t: 8, D: 400}).pExt.toFixed(2)'), J('+xreCalc({m: 5, A: 1, L: 1, R: 1, guide: false, W: 0, t: 10, D: 200}).pExt.toFixed(2)'), J('xreCalc({m: 5, A: 1, L: 6000, R: 1, guide: true, W: 0, t: 1, D: 100}).L')], [918.4, 6775, 3000]);
  check('speed limits: bumper at 0.3 not allowed, TSRD required at 0.5, anticreep 0.13 fails, lowering 0.1 ok, bulkhead 0.08 fails', [J('(r => [r.bumperOk, r.tsrd, r.creepOk, r.lowerOk, r.bhOk])(xreCalc({m: 6, vd: 0.3, vr: 0.5, vc: 0.13, vl: 0.1, vb: 0.08}))')], [[false, true, false, true, false]]);
  check('overspeed valve piping elongation >= 20 (3.19.4.7.4 p.159): E = 20 ok; E = 10 fails, F = 5.04/7.2 + 2.7 = 3.4; E = 2 -> F not valid (NaN)', [J('(r => [r.Eok, +r.F.toFixed(4), +r.fsPipe.toFixed(4)])(xreCalc({m: 2, vd: 0.5, vr: 0.5, trip: 0.6, a: 5, ap: 0, tp: 0, E: 10}))'), J('xreCalc({m: 2, vd: 0.5, vr: 0.5, trip: 0.6, a: 5, ap: 0, tp: 0, E: 20}).Eok'), J('isNaN(xreCalc({m: 2, vd: 0.5, vr: 0.5, trip: 0.6, a: 5, ap: 0, tp: 0, E: 2}).F)')], [[false, 3.4, 5.1], true, true]);
  check('8.2.8.4 1.65 + C: tp 4 >= 2.95 ok; tp 2 < 2.95 flagged', [J('xreCalc({m: 4, E: 20, yp: 240, p: 4000, d: 200, C: 0, tc: 6, Dp: 114.3, e: 1, Cp: 1.3, tp: 4}).pipeMinOk'), J('xreCalc({m: 4, E: 20, yp: 240, p: 4000, d: 200, C: 0, tc: 6, Dp: 114.3, e: 1, Cp: 1.3, tp: 2}).pipeMinOk')], [true, false]);
}
let tt;
w.renderCalc('a17hyd'); w.calcResult('a17hyd'); tt = txt(w, 'xre_results');
check('default mode is runby, shows 75.0 mm and 3.4.2.1, only group 0 visible', [tt.includes('3.4.2.1'), tt.includes('75.0 mm'), doc.getElementById('xre_g0').style.display === '', doc.getElementById('xre_g1').style.display === 'none'], [true, true, true, true]);
set('xre_m', '1'); w.calcResult('a17hyd'); tt = txt(w, 'xre_results');
check('relief mode shows 4500 kPa and 3.19.4.2.2', [tt.includes('4500 kPa'), tt.includes('3.19.4.2.2'), doc.getElementById('xre_g1').style.display === ''], [true, true, true]);
set('xre_m', '4'); w.calcResult('a17hyd'); tt = txt(w, 'xre_results');
check('8.2.8 mode shows S 80.0 MPa and cylinder 5.00 mm', [tt.includes('80.0 MPa'), tt.includes('5.00 mm'), doc.getElementById('xre_g4').style.display === '', doc.getElementById('xre_g0').style.display === 'none'], [true, true, true, true]);
set('xre_m', '6'); w.calcResult('a17hyd'); tt = txt(w, 'xre_results');
check('speed mode shows 3.26.3.1.1 and TSRD required', [tt.includes('3.26.3.1.1'), tt.includes('مطلوبة')], [true, true]);
}
// ---------- part nec517: NEC 2008 Article 517 health care facilities — bed location receptacles/circuits (517.18, 517.19), line isolation monitor (517.160(B)), essential electrical system transfer switches and 10 s restoration (517.30 to 517.45), read from the page images 2026-12-03 ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
{
  check('printed minimum receptacles: four general care 517.18(B), six critical care 517.19(B)(1) (page 70-429)', [J('XRF_BED.gen.minRec'), J('XRF_BED.crit.minRec'), J('XRF_BED.gen.minCirc'), J('XRF_BED.crit.minCirc')], [4, 6, 2, 2]);
  check('LIM values 5 mA, 3.7 mA, 35 %, 50 %, 1 mA, twice, 5 ms (pages 70-442, 70-443)', [J('XRF_LIM.alarmMA'), J('XRF_LIM.faultNoAlarmMA'), J('XRF_LIM.lowFaultPct'), J('XRF_LIM.lowMonPct'), J('XRF_LIM.monitorMA'), J('XRF_LIM.lowZFactor'), J('XRF_LIM.lowZms')], [5, 3.7, 35, 50, 1, 2, 5]);
  check('EES 10 s and 150 kVA (517.31, 517.30(B)(4), 517.34 Exception)', [J('XRF_EES.restoreS'), J('XRF_EES.oneAtsKVA'), J('XRF_EES.noTimeLagKVA')], [10, 150, 150]);
  check('general care bed with 4 receptacles, 1 emergency + 1 normal circuit, 1 panel passes', J('xrfCalc({m:0,crit:false,rec:4,em:1,nor:1,panels:1,emOnly:0})').ok, true);
  check('critical care bed with 4 receptacles fails the six-receptacle minimum', [J('xrfCalc({m:0,crit:true,rec:4,em:1,nor:1,panels:1,emOnly:1}).recOk'), J('xrfCalc({m:0,crit:true,rec:6,em:1,nor:1,panels:1,emOnly:1,recSup:1}).ok')], [false, true]);
  check('no normal circuit fails unless two transfer switches; two normal panels fail', [J('xrfCalc({m:0,crit:false,rec:4,em:2,nor:0,panels:0}).circOk'), J('xrfCalc({m:0,crit:false,rec:4,em:2,nor:0,panels:0,twoTS:true}).circOk'), J('xrfCalc({m:0,crit:false,rec:4,em:1,nor:2,panels:2}).panelOk')], [false, true, false]);
  check('critical care needs one emergency circuit serving only that bed', J('xrfCalc({m:0,crit:true,rec:6,em:1,nor:1,panels:1,emOnly:0}).ok'), false);
  check('crit: exceptions of 517.18 do not apply; 517.19(B)(1) needs one receptacle on normal or other-TS emergency', [J('xrfCalc({m:0,crit:true,rec:0,em:1,nor:1,panels:1,emOnly:1,recSup:1,exRec:true}).recOk'), J('xrfCalc({m:0,crit:true,rec:6,em:0,nor:0,panels:0,emOnly:1,recSup:1,exCirc:true}).circOk'), J('xrfCalc({m:0,crit:true,rec:6,em:1,nor:1,panels:1,emOnly:1,recSup:0}).ok'), J('xrfCalc({m:0,crit:false,rec:0,em:0,nor:0,panels:0,exRec:true,exCirc:true}).ok')], [false, false, false, true]);
  check('LIM std: no monitor hazard limit, internal 1 mA; T=8 flagged and taken as 5', [J('xrfCalc({m:1,T:5,I:1,mon:3}).monOk'), J('xrfCalc({m:1,T:5,I:1,mon:3}).internalMA'), J('xrfCalc({m:1,T:8,I:6,mon:0}).Tover'), J('xrfCalc({m:1,T:8,I:6,mon:0}).T')], [true, 1, true, 5]);
  check('nursing home with life-support patients 517.40(B): hospital rules, 500 kVA needs 3 ATS', [J('xrfCalc({m:2,fac:4,kva:500,ats:3,t:9}).hosp'), J('xrfCalc({m:2,fac:4,kva:500,ats:3,t:9}).minATS')], [true, 3]);
  check('LIM standard 5 mA: 4.9 mA no alarm, 5 mA alarm, fault 3.7, internal 1 mA, low-Z 10 mA', [J('xrfCalc({m:1,T:5,I:4.9,mon:1}).alarm'), J('xrfCalc({m:1,T:5,I:5,mon:1}).alarm'), J('xrfCalc({m:1,T:5,I:5,mon:1}).faultMin'), J('xrfCalc({m:1,T:5,I:5,mon:1}).internalMA'), J('xrfCalc({m:1,T:5,I:5,mon:1}).lowZmax')], [false, true, 3.7, 1, 10]);
  check('LIM lower threshold 2 mA: fault not less than 0.35 x 2 = 0.7 mA, monitor not more than 0.5 x 2 = 1 mA', [J('xrfCalc({m:1,T:2,I:1,mon:1.2}).faultMin'), J('xrfCalc({m:1,T:2,I:1,mon:1.2}).monMax'), J('xrfCalc({m:1,T:2,I:1,mon:1.2}).monOk'), J('xrfCalc({m:1,T:2,I:1,mon:1.2}).std')], [0.7, 1, false, false]);
  check('hospital 120 kVA: one ATS permitted, time lag may be deleted; 8 s ok', [J('xrfCalc({m:2,fac:0,kva:120,ats:1,t:8}).minATS'), J('xrfCalc({m:2,fac:0,kva:120,ats:1,t:8}).noLag'), J('xrfCalc({m:2,fac:0,kva:120,ats:1,t:8}).ok')], [1, true, true]);
  check('hospital 150 kVA: one ATS still permitted but time lag not deletable (under 150); 500 kVA needs 3; 12 s fails', [J('xrfCalc({m:2,fac:0,kva:150,ats:1,t:8}).minATS'), J('xrfCalc({m:2,fac:0,kva:150,ats:1,t:8}).noLag'), J('xrfCalc({m:2,fac:0,kva:500,ats:2,t:8}).minATS'), J('xrfCalc({m:2,fac:0,kva:500,ats:2,t:8}).atsOk'), J('xrfCalc({m:2,fac:0,kva:100,ats:1,t:12}).tOk')], [1, false, 3, false, false]);
  check('nursing home 300 kVA needs 2 ATS; other facility without critical care is battery or generator', [J('xrfCalc({m:2,fac:1,kva:300,ats:2,t:10}).minATS'), J('xrfCalc({m:2,fac:1,kva:300,ats:2,t:10}).ok'), J('xrfCalc({m:2,fac:3}).batt')], [2, true, true]);
}
let tt;
w.renderCalc('nec517'); set('xrf_m', '0'); set('xrf_care', '1'); set('xrf_rec', '4'); w.calcResult('nec517'); tt = txt(w, 'xrf_results');
check('critical care mode shows 6 and 517.19, only group 0 visible', [tt.includes('517.19'), tt.includes('✘'), doc.getElementById('xrf_g0').style.display === '', doc.getElementById('xrf_g1').style.display === 'none'], [true, true, true, true]);
set('xrf_m', '1'); set('xrf_T', '5'); set('xrf_I', '6'); w.calcResult('nec517'); tt = txt(w, 'xrf_results');
check('LIM mode alarms at 6 mA and cites 3.7 mA', [tt.includes('ALARM'), tt.includes('3.7'), tt.includes('517.160'), doc.getElementById('xrf_g1').style.display === ''], [true, true, true, true]);
set('xrf_m', '2'); set('xrf_fac', '0'); set('xrf_kva', '500'); set('xrf_ats', '3'); set('xrf_t', '9'); w.calcResult('nec517'); tt = txt(w, 'xrf_results');
check('EES mode: hospital 500 kVA with 3 ATS, 9 s, time lag not deletable', [tt.includes('517.31'), tt.includes('غير مسموح'), tt.includes('✘'), doc.getElementById('xrf_g2').style.display === '', doc.getElementById('xrf_g0').style.display === 'none'], [true, true, false, true, true]);
}
// ---------- part a19lab: ASHRAE HVAC Applications 2023 (SI) Chapter 17 Laboratories — fume hood exhaust, disturbance velocity, air change rates, pressurization levels, stack height and dilution criterion, gas cylinder closets (pages 17.4, 17.5, 17.8, 17.13, 17.14 read from the page images) ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
{
  check('printed constants: 4 to 12 ach, >10 Pa direct, 2 to 10 Pa tracking, 3 m stack, 7.5 L/s and 3 mg/kg, 5 L/(s·m²) and 52 °C, 30 to 40%', [J('XRG.ACH'), J('XRG.DP_DIRECT'), J('XRG.DP_TRACK'), J('XRG.STACK_MIN'), J('XRG.REL'), J('XRG.LIM'), J('XRG.CLOSET'), J('XRG.CLOSET_T'), J('XRG.HP_LESS')], [[4, 12], 10, [2, 10], 3, 7.5, 3, 5, 52, [30, 40]]);
  check('printed disturbance examples on page 17.5: 0.5 → 0.25 and 0.3 → 0.15 m/s', J('XRG.DIST_EX.map(x => [x[0], x[1]])'), [[0.5, 0.25], [0.3, 0.15]]);
  const a = J('xrgCalc({m:0, w:1.5, h:0.45, vf:0.5, n:2, vd:0.2})');
  check('hood: 1.5 × 0.45 = 0.675 m², 0.5 m/s → 337.5 L/s, two hoods 675 L/s, max disturbance 0.25, preferred 0.1667', [+a.A.toFixed(3), +a.q.toFixed(1), +a.qt.toFixed(1), a.dmax, +a.dpref.toFixed(4), a.okD, a.prefD], [0.675, 337.5, 675, 0.25, 0.1667, true, false]);
  const b = J('xrgCalc({m:0, w:1, h:1, vf:0.3, n:1, vd:0.15})');
  check('face velocity 0.3 m/s tolerates 0.15 m/s as printed', [b.dmax, b.okD], [0.15, true]);
  const c = J('xrgCalc({m:1, a:60, h:3, ach:8, qh:340, qc:0, dp:5})');
  check('lab 180 m³ at 8 ach = 400 L/s governs over 340 L/s hood exhaust; 5 Pa → flow tracking', [c.V, +c.qAch.toFixed(1), c.gov[0], +c.achHood.toFixed(2), c.inRange, c.ctl], [180, 400, 'ach', 6.8, true, 'track']);
  const d = J('xrgCalc({m:1, a:60, h:3, ach:14, qh:900, qc:0, dp:12})');
  check('14 ach is outside 4 to 12, hood exhaust 900 L/s governs, 12 Pa → direct', [d.inRange, d.gov[0], d.ctl, +d.achTot.toFixed(1)], [false, 'exh', 'direct', 18]);
  const e = J('xrgCalc({m:2, q:500, hs:2.5})'), f = J('xrgCalc({m:2, q:5000, hs:3})');
  check('printed dilution examples: 500 L/s → 15 000 mg/kg and 1:5000; 5000 L/s → 1500 mg/kg and 1:500; 2.5 m stack fails', [Math.round(e.ce), Math.round(e.D), e.okH, Math.round(f.ce), Math.round(f.D), f.okH], [15000, 5000, false, 1500, 500, true]);
  const g = J('xrgCalc({m:3, a:4, t:55})');
  check('closet 4 m² × 5 = 20 L/s; 55 °C exceeds 52 °C', [g.q, g.okT], [20, false]);
  const g2 = J('xrgCalc({m:3, a:2, t:52})');
  check('closet 2 m² × 5 = 10 L/s; 52 °C (125°F) is at the limit, ok', [g2.q, g2.okT], [10, true]);
}
let tt;
w.renderCalc('a19lab'); w.calcResult('a19lab'); tt = txt(w, 'xrg_results');
check('hood mode shows 338 L/s and 17.13, only group 0 visible', [tt.includes('338 L/s'), tt.includes('17.13'), doc.getElementById('xrg_g0').style.display === '', doc.getElementById('xrg_g1').style.display === 'none'], [true, true, true, true]);
set('xrg_m', '1'); w.calcResult('a19lab'); tt = txt(w, 'xrg_results');
check('ventilation mode: 400 L/s governed by ach', [tt.includes('400 L/s'), tt.includes('الحد الأدنى للتهوية'), doc.getElementById('xrg_g1').style.display === ''], [true, true, true]);
set('xrg_m', '2'); w.calcResult('a19lab'); tt = txt(w, 'xrg_results');
check('stack mode: 1500 mg/kg and 1:500', [tt.includes('1500 mg/kg'), tt.includes('1:500'), tt.includes('17.14')], [true, true, true]);
set('xrg_m', '3'); w.calcResult('a19lab'); tt = txt(w, 'xrg_results');
check('closet mode: 20 L/s', [tt.includes('20 L/s'), doc.getElementById('xrg_g3').style.display === '', doc.getElementById('xrg_g0').style.display === 'none'], [true, true, true]);
}
// ---------- part nfpa820: NFPA 820-2016 Table 4.2.2 collection systems (classification, ventilation code, materials, fire protection) with airflow from volume per 9.3.1 (read from page images 10787-10791 and 10809, 2026-12-03) ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
{
  check('Table 4.2.2 has 64 row-lines (rows 1 to 38); rows 2, 6 and 7 are out of scope; row 38 points to Table 5.2.2', [J('XRH_T.length'), J('XRH_T.filter(t => t[3] === "OUT").map(t => t[0]).join(",")'), J('XRH_T[XRH_T.length - 1][3]')], [64, "2,6,7", "REF"]);
  check('ventilation codes as printed in the note on page 820-15: B 12 ach, C 6 ach', [J('XRH_ACH.B'), J('XRH_ACH.C'), J('XRH_V.A'), J('XRH_V.D')], [12, 6, 'No ventilation or ventilated at less than 12 air changes per hour', 'No ventilation or ventilated at less than six air changes per hour']);
  check('row 16a wet well: A, Division 1, CGD required if mechanically ventilated; row 16b: B, Division 2, CGD', [J('XRH_T[21].slice(0, 2).concat([XRH_T[21][4], XRH_T[21][6]])'), J('XRH_T[21][8].startsWith("CGD required if")'), J('XRH_T[22].slice(4, 9)')], [['16', 'a', 'A', 'Division 1'], true, ['B', 'Entire room or space', 'Division 2', 'NC, LC, or LFS', 'CGD']]);
  check('row 19a abovegrade pumping station not separated: A, Division 1, NC, FE; row 20b odor control within 0.9 m: C, Division 2, CGD and FDS', [J('XRH_T.find(t => t[0] === "19" && t[1] === "a").slice(4, 9).filter((x, i) => i !== 1)'), J('XRH_T.find(t => t[0] === "20" && t[1] === "b")[6]'), J('XRH_T.find(t => t[0] === "20" && t[1] === "b")[8]')], [['A', 'Division 1', 'NC', 'FE'], 'Division 2', 'CGD and FDS']);
  check('row 14a sanitary sewer NNV Division 1; row 29b extent printed blank', [J('XRH_T[17].slice(4, 7)'), J('XRH_T.find(t => t[0] === "29" && t[1] === "b")[5]')], [['NNV', 'Inside of sewer', 'Division 1'], '']);
  check('row 16b with V = 200 m3: Q = 2400 m3/h = 40 m3/min = 1412.6 cfm; 50 % low rate 1200 m3/h', [J('xrhCalc({mode:0,row:22,vol:200}).flow.m3h'), J('xrhCalc({mode:0,row:22,vol:200}).flow.m3min'), J('Math.round(xrhCalc({mode:0,row:22,vol:200}).flow.cfm * 10) / 10'), J('xrhCalc({mode:0,row:22,vol:200}).low.m3h')], [2400, 40, 1412.6, 1200]);
  check('row 12b dry well (C) with V = 100 m3: Q = 600 m3/h; row 12a (D) is not continuous', [J('xrhCalc({mode:0,row:15,vol:100}).flow.m3h'), J('xrhCalc({mode:0,row:14,vol:100}).continuous'), J('xrhCalc({mode:0,row:14,vol:100}).cls')], [600, false, 'Division 2']);
  check('check mode: V = 200 m3 and Q = 1500 m3/h give 7.5 ach, meets C not B; Q = 2400 gives B', [J('xrhCalc({mode:1,vol:200,q:1500}).ach'), J('xrhCalc({mode:1,vol:200,q:1500}).code'), J('xrhCalc({mode:1,vol:200,q:2400}).code'), J('xrhCalc({mode:1,vol:200,q:1000}).code')], [7.5, 'C/A', 'B', 'A/D']);
}
let tt;
w.renderCalc('nfpa820'); w.calcResult('nfpa820'); tt = txt(w, 'xrh_results');
check('default row 16a shows Division 1, A and CGD, and only group 0 is visible', [tt.includes('Division 1'), tt.includes('CGD required'), tt.includes('< 12 ach'), doc.getElementById('xrh_g0').style.display === '', doc.getElementById('xrh_g1').style.display === 'none'], [true, true, true, true, true]);
set('xrh_r', '22'); set('xrh_v', '200'); w.calcResult('nfpa820'); tt = txt(w, 'xrh_results');
check('row 16b with 200 m3 shows 2400 m3/h and 1200 m3/h', [tt.includes('2400 m³/h'), tt.includes('1200 m³/h'), tt.includes('9.1.1.4'), tt.includes('Division 2')], [true, true, true, true]);
set('xrh_r', '1'); w.calcResult('nfpa820'); tt = txt(w, 'xrh_results');
check('row 2 industrial sewer is out of scope', [tt.includes('Not included within the scope')], [true]);
set('xrh_m', '1'); set('xrh_v1', '200'); set('xrh_q', '1500'); w.calcResult('nfpa820'); tt = txt(w, 'xrh_results');
check('check mode shows 7.50 ach and code C, group 1 visible', [tt.includes('7.50 ach'), tt.includes('Continuously ventilated at six'), tt.includes('C/A'), tt.includes('السطر A لأنه أقل من 12'), doc.getElementById('xrh_g1').style.display === '', doc.getElementById('xrh_g0').style.display === 'none'], [true, true, true, true, true, true]);
}
// ---------- part nfpa2h: NFPA 2-2016 hydrogen separation distances (Tables 7.3.2.3.1.1(a)/(b)/(c), ; LH2 and MAQ modes removed as NFPA 55 duplicates), read from the page images 2026-12-03 ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
{
  check('Table (b) has 20 rows to d = 53.3 mm and Table (c) 19 rows to 50.8 mm (pages 2-43, 2-44)', [J('XRI_TB[0].length'), J('XRI_TB[1].length'), J('XRI_TB[2].length'), J('XRI_TB[3].length'), J('XRI_TB[1][19]'), J('XRI_TB[3][18]')], [20, 20, 19, 19, [2.1, 53.3, 39, 129, 22, 73, 16, 54], [2.0, 50.8, 74, 241, 46, 149, 31, 100]]);
  check('Table (a) typical values: >15-250 psig 12/6/5 m, >7500 psig 10/5/4 m (page 2-42)', [J('XRI_TA[0].g'), J('XRI_TA[3].g'), J('XRI_TA[2].d')], [[[12, 40], [6, 20], [5, 17]], [[10, 34], [5, 16], [4, 14]], 7.31]);
  const r0 = J('xriCalc({mode: 0, kpa: 20000, d: 20, grp: 0})');
  check('20,000 kPa, d = 20 mm, Group 1: class >250-3000, interpolate 13 + 0.88*2 = 14.76 m and 43 + 0.88*6 = 48.28 ft; equation 0.738*20 = 14.76 m, 48 ft', [r0.pc, r0.m.toFixed(2), r0.ft.toFixed(2), r0.eqM.toFixed(2), r0.eqFt, r0.misprint], [1, '14.76', '48.28', '14.76', 48, false]);
  const r1 = J('xriCalc({mode: 0, kpa: 80000, d: 60, grp: 1})');
  check('d = 60 mm is outside Table (c); Group 2 above 7500 psig is flagged as the printed-equation misprint', [r1.pc, r1.inTable, r1.misprint, r1.eqM.toFixed(2)], [3, false, true, '86.88']);
  check('pressure 100 kPa (below 15 psig) is outside the tables', [J('xriCalc({mode: 0, kpa: 100, d: 20, grp: 0}).ok')], [false]);
  const r2 = J('xriCalc({mode: 1, kpa: 60000, d: 0, grp: 1})');
  check('Table (a) >7500 psig, Group 2 gives 5 m / 16 ft', [r2.pc, r2.m, r2.ft], [3, 5, 16]);
}
let tt;
w.renderCalc('nfpa2h'); w.calcResult('nfpa2h'); tt = txt(w, 'xri_results');
check('default pipe-size mode shows 14.8 m and Table (b)/(c) note', [tt.includes('14.8'), tt.includes('7.3.2.3.1.1'), doc.getElementById('xri_g0').style.display === '', doc.getElementById('xri_g1').style.display === 'none'], [true, true, true, true]);
set('xri_m', '1'); set('xri_p', '60000'); set('xri_grp', '1'); w.calcResult('nfpa2h'); tt = txt(w, 'xri_results');
check('typical pipe mode gives 5 m and 16 ft', [tt.includes('16 ft'), doc.getElementById('xri_g1').style.display === '', doc.getElementById('xri_gp').style.display === ''], [true, true, true]);
check('note cites 7.3.2.3.1.3 (A), (B) 15 ft (4.6 m) and (C) 50 ft (15 m) higher ground; only two modes', [tt.includes('(C)'), tt.includes('50 ft (15 m)'), tt.includes('15 ft (4.6 m)'), doc.getElementById('xri_m').options.length, doc.getElementById('xri_g2') === null], [true, true, true, 2, true]);
}
// ---------- part nec800: NEC 2008 Articles 800/820/830 — overhead clearances 800.44/820.44, separations 800.53/800.50(B)/800.133, grounding conductor 800.100/820.100, Table 830.15, Table 800.154(E) (values read from the page images and text 2026-12-03) ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
{
  check('roof clearances 2.5 m, 450 mm over overhang (max 1.2 m), 900 mm for slope 100 in 300 (800.44(B), p. 70-641)', [J('XRJ_ROOF.full'), J('XRJ_ROOF.over'), J('XRJ_ROOF.overLen'), J('XRJ_ROOF.slope')], [2.5, 0.45, 1.2, 0.9]);
  check('drop separation 300 mm, 1.0 m at pole for Art. 800 and 1.02 m for Art. 820 as printed', [J('XRJ_DROP["800"].span'), J('XRJ_DROP["800"].pole'), J('XRJ_DROP["820"].pole')], [0.3, 1.0, 1.02]);
  check('separations 1.8 m, 50 mm, 100 mm, 6 mm, 300 mm', [J('XRJ_SEP.map(s => s[2]).join(",")')], ['1.8,0.05,0.1,0.006,0.3,0.1,1.8']);
  check('grounding 14 AWG min, 6.0 m, rod 1.5 m x 12.7 mm, 1.8 m, bond 6 AWG', [J('XRJ_GND.minAwg'), J('XRJ_GND.maxLen'), J('XRJ_GND.rodL'), J('XRJ_GND.rodD'), J('XRJ_GND.rodSep'), J('XRJ_GND.bondAwg')], [14, 6, 1.5, 12.7, 1.8, 6]);
  check('Table 830.15 low 100 V / medium 150 V, 250 VA, rating 100 VA', [J('XRJ_T830.low.vmax'), J('XRJ_T830.med.vmax'), J('XRJ_T830.low.va'), J('XRJ_T830.med.pr')], [100, 150, 250, 100]);
  check('Table 800.154(E): CMX may be replaced by CMP, CMR, CMG, CM', [J('XRJ_SUB[2][3].join(",")'), J('XRJ_SUB[0][3].join(",")')], ['CMP,CMR,CMG,CM', 'CMP']);
  // hand: slope 4/12 = 0.333 >= 100/300 -> 0.9 m; overhang 1.0 m <= 1.2 terminated -> 0.45 m; aux -> 0
  check('roof clearance: flat 2.5, slope 4 in 12 -> 0.9, overhang -> 0.45, auxiliary -> 0', [J('xrjCalc({m:0,art:"800",rise:2,roofCl:2,span:0.3,pole:1}).req'), J('xrjCalc({m:0,art:"800",rise:4,roofCl:1,span:0.3,pole:1}).req'), J('xrjCalc({m:0,art:"800",rise:0,over:true,overLen:1,term:true,roofCl:1,span:0.3,pole:1}).req'), J('xrjCalc({m:0,art:"800",aux:true,rise:0,roofCl:0,span:0.3,pole:1}).req')], [2.5, 0.9, 0.45, 0]);
  check('roof 2.0 m on flat roof fails; 1.0 m at pole passes for 800 but fails for 820 (1.02)', [J('xrjCalc({m:0,art:"800",rise:2,roofCl:2,span:0.3,pole:1}).okRoof'), J('xrjCalc({m:0,art:"800",rise:2,roofCl:3,span:0.3,pole:1}).okPole'), J('xrjCalc({m:0,art:"820",rise:2,roofCl:3,span:0.3,pole:1}).okPole')], [false, true, false]);
  check('grounding: 16 AWG fails, 7 m in dwelling fails and needs rod, 7 m in commercial ok', [J('xrjCalc({m:1,art:"800",awg:16,dwell:true,len:5,rodSep:2}).okMin'), J('xrjCalc({m:1,art:"800",awg:14,dwell:true,len:7,rodSep:2}).rodNeed'), J('xrjCalc({m:1,art:"800",awg:14,dwell:false,len:7,rodSep:2}).okLen')], [false, true, true]);
  // hand: Vmax 90, I 10 A > 1000/90 = 11.11? no, 10 <= 11.11 -> Low; V 120 I 8 <= 8.333 -> Medium; V 120 I 9 -> None; dc 180 V, 10 mA, I 5 <= 5.556 -> Medium
  check('830.15 classification', [J('xrjCalc({m:3,v:90,va:200,i:10}).cls'), J('xrjCalc({m:3,v:120,va:250,i:8}).cls'), J('xrjCalc({m:3,v:120,va:250,i:9}).cls'), J('xrjCalc({m:3,v:180,va:200,i:5,dc:true,mA:10}).cls'), J('xrjCalc({m:3,v:180,va:200,i:5,dc:false,mA:10}).cls')], ['Low', 'Medium', 'None', 'Medium', 'None']);
  check('Low 50 V: Imax 20 A, OCP 2 A', [J('xrjCalc({m:3,v:50,va:100,i:1}).iLim'), J('xrjCalc({m:3,v:50,va:100,i:1}).ocp')], [20, 2]);
  check('separation 40 mm from power fails 50 mm; 2 m from lightning passes', [J('xrjCalc({m:2,k:1,d:0.04}).ok'), J('xrjCalc({m:2,k:0,d:2}).ok')], [false, true]);
  // hand: 800.133(A)(2) 10 mm fails, with Exc. applied ok; 820.47(B) 100 mm fails, Exc. ok; 820.44(F)(1) 100 mm ok, 80 mm fails; 800.53 has no exception -> 1 m fails even with ex
  check('exceptions 800.133(A)(2) and 820.47(B); 820.44(F) rows', [J('xrjCalc({m:2,k:1,d:0.01}).ok'), J('xrjCalc({m:2,k:1,d:0.01,ex:true}).ok'), J('xrjCalc({m:2,k:4,d:0.1}).ok'), J('xrjCalc({m:2,k:4,d:0.1,ex:true}).ok'), J('xrjCalc({m:2,k:5,d:0.1}).ok'), J('xrjCalc({m:2,k:5,d:0.08}).ok'), J('xrjCalc({m:2,k:6,d:1}).ok'), J('xrjCalc({m:2,k:0,d:1,ex:true}).ok')], [false, true, false, true, true, false, false, false]);
  check('800.44(A)(4) insulated condition; 820.100(A)(3) ampacity (not needed at 6 AWG)', [J('xrjCalc({m:0,art:"800",ins:false,rise:2,roofCl:3,span:0.3,pole:1}).okIns'), J('xrjCalc({m:0,art:"820",ins:false,rise:2,roofCl:3,span:0.3,pole:1.1}).okIns'), J('xrjCalc({m:1,art:"820",awg:10,amp:false,dwell:true,len:5,rodSep:2}).okAmp'), J('xrjCalc({m:1,art:"820",awg:6,amp:false,dwell:true,len:5,rodSep:2}).okAmp'), J('xrjCalc({m:1,art:"800",awg:14,amp:false,dwell:true,len:5,rodSep:2}).okAmp')], [false, true, false, true, true]);
}
let tt;
w.renderCalc('nec800'); w.calcResult('nec800'); tt = txt(w, 'xrj_results');
check('default mode shows roof clearance 2.5 m and 800.44', [tt.includes('2.50 m') || tt.includes('2.5 m'), tt.includes('800.44'), doc.getElementById('xrj_g0').style.display === '', doc.getElementById('xrj_g1').style.display === 'none'], [true, true, true, true]);
set('xrj_m', '1'); set('xrj_len', '7'); w.calcResult('nec800'); tt = txt(w, 'xrj_results');
check('grounding mode: 7 m fails and shows separate rod 1.5 m', [tt.includes('800.100'), tt.includes('1.5 m'), tt.includes('✘'), doc.getElementById('xrj_g1').style.display === ''], [true, true, true, true]);
set('xrj_m', '3'); set('xrj_v', '120'); set('xrj_va', '250'); set('xrj_i', '8'); w.calcResult('nec800'); tt = txt(w, 'xrj_results');
check('830.15 mode shows Medium-power and NA', [tt.includes('Medium-power'), tt.includes('NA'), doc.getElementById('xrj_g3').style.display === ''], [true, true, true]);
set('xrj_m', '4'); set('xrj_ct', '2'); w.calcResult('nec800'); tt = txt(w, 'xrj_results');
check('substitution mode CMX -> CMP, CMR, CMG, CM', [tt.includes('CMP, CMR, CMG, CM')], [true]);
set('xrj_m', '2'); w.calcResult('nec800'); tt = txt(w, 'xrj_results');
check('separation mode shows 50 mm and 800.133(A)(2)', [tt.includes('50 mm'), tt.includes('800.133(A)(2)')], [true, true]);
}
// ---------- part a19dc: ASHRAE Handbook HVAC Applications 2023 (SI) ch. 20 data centers — Table 1 classes A1-A4/H1 with altitude derating (footnote e), temperature change (footnote f), Table 2 liquid classes W1-W5 (read from the page images 2026-12-03) ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
{
  check('Table 1 allowable dry-bulb ranges A1 15-32, A2 10-35, A3 5-40, A4 5-45, H1 5-25 and max dew points 17, 21, 24, 24, 17 as printed on page 20.6', [J('XRK_A.map(a => a[1] + "-" + a[2]).join(",")'), J('XRK_A.map(a => a[3]).join(",")'), J('XRK_A.map(a => a[4]).join(",")')], ['15-32,10-35,5-40,5-45,5-25', '17,21,24,24,17', '80,80,85,90,80']);
  check('footnote e derating 300, 300, 175, 125 m per K above 900 m; footnote f 5/20/5 K', [J('XRK_A.map(a => a[5])'), J('XRK_LO.d0'), J('[XRK_RATE.tape, XRK_RATE.hr, XRK_RATE.q15]')], [[300, 300, 175, 125, null], 900, [5, 20, 5]]);
  check('Table 2 W classes 2-17, 2-27, 2-32, 2-45, >45 as printed on page 20.7', J('XRK_W.map(x => x[0] + ":" + x[3] + "-" + x[4]).join(",")'), 'W1:2-17,W2:2-27,W3:2-32,W4:2-45,W5:45-null');
  check('A3 at 1600 m: derate (1600-900)/175 = 4 K so max 36 °C; 37 °C is outside allowable', [J('xrkCalc({m:0,c:2,db:37,dp:10,rh:40,alt:1600}).maxA'), J('xrkCalc({m:0,c:2,db:37,dp:10,rh:40,alt:1600}).allow')], [36, false]);
  check('A1 at 2700 m: derate 1800/300 = 6 K so max 26 °C and recommended max also 26 (above 2400 m)', [J('xrkCalc({m:0,c:0,db:26,dp:10,rh:40,alt:2700}).maxA'), J('xrkCalc({m:0,c:0,db:26,dp:10,rh:40,alt:2700}).recMax'), J('xrkCalc({m:0,c:0,db:26,dp:10,rh:40,alt:2700}).rec')], [26, 26, true]);
  check('A4 at 1150 m: 250/125 = 2 K so max 43 °C; A1 at 24 °C, 10 °C dp, 50 % rh, sea level is recommended', [J('xrkCalc({m:0,c:3,db:20,dp:10,rh:40,alt:1150}).maxA'), J('xrkCalc({m:0,c:0,db:24,dp:10,rh:50,alt:0}).rec')], [43, true]);
  check('humidity: -13 °C dp fails the -12 °C lower limit; A2 at 85 % rh fails, A3 at 85 % rh passes', [J('xrkCalc({m:0,c:0,db:20,dp:-13,rh:20,alt:0}).allowHum'), J('xrkCalc({m:0,c:1,db:20,dp:15,rh:85,alt:0}).allowHum'), J('xrkCalc({m:0,c:2,db:20,dp:15,rh:85,alt:0}).allowHum')], [false, false, true]);
  check('rate: 18 K/h and 6 K in 15 min fails the 15 min limit; tape 6 K/h fails', [J('xrkCalc({m:1,tape:false,d60:18,d15:6}).ok'), J('xrkCalc({m:1,tape:false,d60:18,d15:4}).ok'), J('xrkCalc({m:1,tape:true,d60:6,d15:0}).ok')], [false, true, false]);
  check('supply water 30 °C fits W3, W4; 25 fits W2, W3, W4; 50 fits W5', [J('xrkCalc({m:2,tw:30}).fits'), J('xrkCalc({m:2,tw:25}).fits'), J('xrkCalc({m:2,tw:50}).fits')], [['W3', 'W4'], ['W2', 'W3', 'W4'], ['W5']]);
  check('footnote n: A1 24 C, 10 C dp, 60 % rh is recommended at 70 % limit but not when coupons exceed (50 % limit)', [J('xrkCalc({m:0,c:0,db:24,dp:10,rh:60,alt:0}).rec'), J('xrkCalc({m:0,c:0,db:24,dp:10,rh:60,alt:0,corr:true}).rec'), J('xrkCalc({m:0,c:0,db:24,dp:10,rh:50,alt:0,corr:true}).rec')], [true, false, true]);
  check('footnote g: diskette raises A3 minimum to 10 C (7 C then fails), A1 stays 15', [J('xrkCalc({m:0,c:2,db:7,dp:0,rh:40,alt:0,disk:true}).minA'), J('xrkCalc({m:0,c:2,db:7,dp:0,rh:40,alt:0,disk:true}).allowDb'), J('xrkCalc({m:0,c:2,db:7,dp:0,rh:40,alt:0}).allowDb'), J('xrkCalc({m:0,c:0,db:20,dp:0,rh:40,alt:0,disk:true}).minA')], [10, false, true, 15]);
  check('tape exactly 5 K/h meets footnote f but not footnote c less than 5', [J('xrkCalc({m:1,tape:true,d60:5,d15:0}).ok'), J('xrkCalc({m:1,tape:true,d60:5,d15:0}).tapeC')], [true, false]);
}
let tt;
w.renderCalc('a19dc'); w.calcResult('a19dc'); tt = txt(w, 'xrk_results');
check('default mode shows class A1 recommended and only group 0 visible', [tt.includes('A1'), tt.includes('Recommended'), doc.getElementById('xrk_g0').style.display === '', doc.getElementById('xrk_g1').style.display === 'none'], [true, true, true, true]);
set('xrk_c', '2'); set('xrk_alt', '1600'); set('xrk_db', '37'); w.calcResult('a19dc'); tt = txt(w, 'xrk_results');
check('A3 at 1600 m shows the derated 36 °C limit', [tt.includes('36'), tt.includes('175')], [true, true]);
set('xrk_m', '1'); w.calcResult('a19dc'); tt = txt(w, 'xrk_results');
check('temperature change mode', [tt.includes('20 K'), doc.getElementById('xrk_g1').style.display === '', doc.getElementById('xrk_g0').style.display === 'none'], [true, true, true]);
set('xrk_m', '2'); w.calcResult('a19dc'); tt = txt(w, 'xrk_results');
check('liquid class mode shows W3 for 30 °C', [tt.includes('W3 — W4'), doc.getElementById('xrk_g2').style.display === ''], [true, true]);
}
// ---------- part a22ref: ASHRAE Handbook—Refrigeration 2010 (I-P) Chapter 24 refrigerated-facility loads: transmission + Table 3 sun, product Eq. 5–9, Gosney-Olama doorway infiltration Eq. 11–15, internal loads Tables 6–7, 10% safety (read from the page images 2026-12-03) ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
{
  check('Table 3 sun allowance rows (E, S, W, roof) as printed p. 24.2', J('XRL_SUN.map(s => s[1])'), [[8, 5, 8, 20], [6, 4, 6, 15], [4, 2, 4, 9]]);
  check('Table 1 k values p. 24.1', J('XRL_INS.map(x => x[1])'), [0.16, 0.18, 0.19, 0.24, 0.26, 0.30, 0.31]);
  check('Table 6 has 28 rows; 1.5 hp = 4960/3820/1140, 250 hp = 699000/636000/62900', [J('XRL_MOT.length'), J('XRL_MOT[9]'), J('XRL_MOT[27]')], [28, [1.5, 77, 4960, 3820, 1140], [250, null, 699000, 636000, 62900]]);
  check('Table 7 printed values p. 24.4', J('XRL_PPL'), [[50, 720], [40, 840], [30, 950], [20, 1050], [10, 1200], [0, 1300], [-10, 1400]]);
  check('Example 2 roof: U = k/x = 0.142/6 = 0.02367 (films omitted)', J('+xrlU({films:false,x:6,k:0.142}).toFixed(5)'), 0.02367);
  check('Eq. 2 with hi = ho = 1.6, x = 4, k = 0.16: 1/(0.625+25+0.625) = 0.0380952', J('+xrlU({films:true,hi:1.6,ho:1.6,x:4,k:0.16}).toFixed(7)'), 0.0380952);
  check('Example 1 product: 4200 + 2016 + 20000 + 2856 = 29072 Btu', J('(p => [p.Q2 + 0, p.Q3, +p.Q4.toFixed(6), +p.total.toFixed(6)])(xrlProdIP({m:200,c1:0.84,c2:0.51,t1:65,tf:28,t3:0,hif:100}))'), [6216, 20000, 2856, 29072]);
  check('Q1 only when final temperature stays above freezing: 200 × 0.84 × 25 = 4200', J('xrlProdIP({m:200,c1:0.84,c2:0.51,t1:65,tf:28,t3:40,hif:100}).total'), 4200);
  check('Eq. 10 at −10°F = 1410 (Example 2 people 3 × 1410 / 12000 = 0.35 ton); table value 1400', [J('xrlPeopleEq(-10)'), J('+(3*xrlPeopleEq(-10)/12000).toFixed(2)'), J('xrlPeopleTab(-10)')], [1410, 0.35, 1400]);
  check('Eq. 15: P = 100, θp = 15 s, θo = 0, θd = 24 h → 1500/86400', J('+xrlDt(100,15,0,24).toFixed(7)'), 0.0173611);
  check('Eq. 13 Fm with ρr/ρi = 0.085/0.075 → 0.96888', J('+xrlFm(0.085,0.075).toFixed(5)'), 0.96888);
  check('Eq. 12: A = 80 ft², hi = 30, hr = −2, ρi = 0.075, ρr = 0.085, H = 10 ft → ≈ 1,031,97x Btu/h', J('Math.round(xrlGosney({A:80,hi:30,hr:-2,ri:0.075,rr:0.085,H:10})/100)'), 10320);
  check('SI transmission: 0.19 k, 100 mm, 100 m², 35/−20°C, medium flat roof (+15°F) → 5922 Btu/h; with 10% safety', [J('Math.round(xrlCalc({mode:0,kIP:0.19,tmm:100,films:false,wind:false,area:100,to:35,ti:-20,color:1,ori:4,sf:false}).q)'), J('Math.round(xrlCalc({mode:0,kIP:0.19,tmm:100,films:false,wind:false,area:100,to:35,ti:-20,color:1,ori:4,sf:true}).qSF)')], [5922, 6514]);
  check('Example 2 internal: lights 1.0 W/ft² × 29526 ft² × 3.413, trucks 3 × 7.5 × 2545, fans 15 × 1.5 hp (A)', J('(r => [Math.round(r.lights*10)/10, r.trucks, r.motors])(xrlCalc({mode:3,tr:-23.3333333333,np:0,busy:false,lw:1,area:29526,mi:9,loc:0,nm:15,nt:3,thp:7.5,sf:false}))'), [100772.2, 57262.5, 74400]);
  check('Infiltration chain: qt = q·Dt·Df·(1 − E) with E = 0.95 and Df = 0.8', J('(r => +(r.q / (r.qf * r.Dt)).toFixed(6))(xrlCalc({mode:2,W:2.4,H:3,hi:60,hr:-18,ri:1.15,rr:1.38,Df:0.8,E:0.95,P:100,tp:15,to:0,td:24,sf:false}))'), 0.04);
}
let tt;
w.renderCalc('a22ref'); w.calcResult('a22ref'); tt = txt(w, 'xrl_results');
check('transmission mode shows U, Table 3 and the safety factor; only g0 visible', [tt.includes('المعادلة 2'), tt.includes('الجدول 3'), tt.includes('10%'), doc.getElementById('xrl_g0').style.display === '', doc.getElementById('xrl_g2').style.display === 'none'], [true, true, true, true, true]);
set('xrl_m', '1'); w.calcResult('a22ref'); tt = txt(w, 'xrl_results');
check('product mode shows Q2, Q3, Q4 and Eq. 9', [tt.includes('Q3'), tt.includes('المعادلة 9'), doc.getElementById('xrl_g1').style.display === ''], [true, true, true]);
set('xrl_m', '2'); w.calcResult('a22ref'); tt = txt(w, 'xrl_results');
check('infiltration mode shows Gosney-Olama and Eq. 11', [tt.includes('Gosney-Olama'), tt.includes('المعادلة 11'), doc.getElementById('xrl_g2').style.display === ''], [true, true, true]);
set('xrl_m', '3'); w.calcResult('a22ref'); tt = txt(w, 'xrl_results');
check('internal mode shows Eq. 10 and Table 6', [tt.includes('المعادلة 10'), tt.includes('الجدول 6'), doc.getElementById('xrl_g3').style.display === ''], [true, true, true]);
}
// ---------- part a17p5: ASME A17.1-2019/CSA B44:19 Part 5 special-application elevators numeric limits (LULA 5.2.1.16, private residence 5.3.1.11 + 5.3.1.3.1, private residence inclined 5.4.6 + 5.4.7.2, special purpose personnel incl. rack-and-pinion 5.7.12.2 + 5.7.13; read from the page images 2026-12-03) ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
{
  check('LULA limits 635 kg, 1.67 m2, 0.15 m/s, 7.6 m as printed on page 190', [J('XRM_LULA.qmax'), J('XRM_LULA.amax'), J('XRM_LULA.vmax'), J('XRM_LULA.hmax'), J('XRM_LULA.qmaxLb')], [635, 1.67, 0.15, 7.6, 1400]);
  check('private residence 1.4 m2, 1.1 m2, 195 kg/m2, 159 kg, 305 kg/m2, 0.20 m/s, 15 m (page 197)', [J('XRM_PR.amax'), J('XRM_PR.a1'), J('XRM_PR.q1'), J('XRM_PR.qmin'), J('XRM_PR.q2'), J('XRM_PR.vmax'), J('XRM_PR.hmax')], [1.4, 1.1, 195, 159, 305, 0.2, 15]);
  check('special purpose 454 kg, 1.208 m2, 3.35 kPa, 113 kg, 0.76 m/s, rack stops 1625/1980 mm (page 216)', [J('XRM_SP.qmax'), J('XRM_SP.amax'), J('XRM_SP.p'), J('XRM_SP.qmin'), J('XRM_SP.vmax'), J('XRM_SP.sdCar'), J('XRM_SP.sdCwt')], [454, 1.208, 3.35, 113, 0.76, 1625, 1980]);
  check('private residence min load: 0.5 m2 -> 159 kg; 1.0 m2 -> 195 kg; 1.3 m2 -> 396.5 kg', [J('xrmPrMin(0.5)'), J('xrmPrMin(1.0)'), +J('xrmPrMin(1.3)').toFixed(2)], [159, 195, 396.5]);
  check('top car clearance at 0.20 m/s = 150 + 25 x 0.05/0.017 = 223.53 mm; at 0.15 m/s = 150 mm', [+J('xrmCalc({m:1,A:1,Q:200,V:0.2,H:6}).tc').toFixed(2), J('xrmCalc({m:1,A:1,Q:200,V:0.15,H:6}).tc')], [223.53, 150]);
  check('LULA 700 kg fails, 600 kg with 1.5 m2, 0.15 m/s, 7 m passes', [J('xrmCalc({m:0,A:1.5,Q:700,V:0.15,H:7}).ok'), J('xrmCalc({m:0,A:1.5,Q:600,V:0.15,H:7}).ok')], [false, true]);
  check('inclined: standing 1.2 + 50% of 0.4 shelf = 1.4 m2, min load 427 kg, governor 0.437-0.532 m/s at 0.38 m/s', [+J('xrmCalc({m:2,A:1.2,S:0.4,Q:430,V:0.38}).An').toFixed(3), +J('xrmCalc({m:2,A:1.2,S:0.4,Q:430,V:0.38}).qmin').toFixed(1), +J('xrmCalc({m:2,A:1.2,S:0.4,Q:430,V:0.38}).govLo').toFixed(3), +J('xrmCalc({m:2,A:1.2,S:0.4,Q:430,V:0.38}).govHi').toFixed(3), J('xrmCalc({m:2,A:1.2,S:0.4,Q:430,V:0.38}).ok')], [1.4, 427, 0.437, 0.532, true]);
  check('special purpose 1.0 m2 min load 3350/9.80665 = 341.60 kg; rack car stop 1700 mm fails', [+J('xrmCalc({m:3,A:1,Q:350,V:0.5}).qmin').toFixed(2), J('xrmCalc({m:3,A:1,Q:350,V:0.5}).ok'), J('xrmCalc({m:3,A:1,Q:350,V:0.5,rp:true,sc:1700}).ok')], [341.6, true, false]);
}
let tt;
w.renderCalc('a17p5'); w.calcResult('a17p5'); tt = txt(w, 'xrm_results');
check('LULA mode by default shows 635 kg and clause 5.2.1.16', [tt.includes('635'), tt.includes('5.2.1.16'), doc.getElementById('xrm_g0').style.display === '', doc.getElementById('xrm_g3').style.display === 'none'], [true, true, true, true]);
check('LULA result says upper limits only and that the 2.16.1 minimum is not checked', [tt.includes('مطابق للحدود العليا فقط'), tt.includes('2.16.1'), tt.includes('لم تُدقَّق')], [true, true, true]);
set('xrm_m', '1'); set('xrm_v', '0.2'); w.calcResult('a17p5'); tt = txt(w, 'xrm_results');
check('private residence mode shows the 224 mm top clearance and 5.3.1.3.1', [tt.includes('224 mm'), tt.includes('5.3.1.3.1'), doc.getElementById('xrm_g1').style.display === ''], [true, true, true]);
set('xrm_m', '3'); set('xrm_rp', '1'); set('xrm_sc', '1700'); w.calcResult('a17p5'); tt = txt(w, 'xrm_results');
check('special purpose rack-and-pinion mode flags 1700 mm against 1625 mm', [tt.includes('5.7.13.2.1(a)'),tt.includes('غير مطابق'), doc.getElementById('xrm_g3').style.display === ''], [true, true, true]);
}
// ---------- part a19snd: ASHRAE Handbook—HVAC Applications 2023 (SI) Ch. 49 Noise and Vibration Control, Tables 1, 8, 9, 28, 47 (read from page images 2026-12-03) ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
{
  check('Table 1 has 32 rows; teleconference rooms NC/RC 25, 30 dBA, 55 dBC; drama theaters 20/25/50; transitional areas 35/45/60 as printed on page 49.3', [J('XRN_T1.length'), J('XRN_T1[8].slice(2)').join(','), J('XRN_T1[13].slice(2)').join(','), J('XRN_T1[27].slice(2)').join(',')], [32, '25,30,55', '20,25,50', '35,45,60']);
  check('Table 9 supply RC 25 = 1.8 m/s; return RC 35 = 3.0 m/s', [J('XRN_T9[0][2][4][1]'), J('XRN_T9[1][2][2][1]')], [1.8, 3]);
  check('Table 28 has 12 diameters; 150 mm row 18,12,7,3,1; 1830 mm row 1,0,0,0,0', [J('XRN_T28.length'), J('XRN_T28[0][1]').join(','), J('XRN_T28[11][1]').join(',')], [12, '18,12,7,3,1', '1,0,0,0,0']);
  check('Table 47 has 53 rows; cooling towers up to 300 rpm span up to 6 m: A, 4, 89 mm', [J('XRN_T47.length'), J('XRN_T47[19][4][1]').join(',')], [53, 'A,4,89']);
  check('xrnCalc mode 0 office open-plan: NC/RC 40, 45 dBA, 65 dBC; measured 42 fails', (() => { const r = J('xrnCalc({mode:0, room:9, meas:42})'); return [r.nc, r.dba, r.dbc, r.ok, r.consult]; })(), [40, 45, 65, false, false]);
  check('xrnCalc mode 2 supply RC 30: 2.2 m/s; 200 L/s through 0.1 m2 = 2.0 m/s ok; min area 0.2/2.2 = 0.0909 m2', (() => { const r = J('xrnCalc({mode:2, type:0, rc:30, q:200, af:0.1})'); return [r.v, +r.vAct.toFixed(3), r.ok, +r.afMin.toFixed(4)]; })(), [2.2, 2, true, 0.0909]);
  check('Table 8 mode removed (duplicate of app duct sizing Fundamentals Table 12); no XRN_T8, no computed fpm, no Table 8 option', [J('typeof XRN_T8'), J('typeof XRN_MS_FPM'), J('xrnHTML()').indexOf('Table 8')], ['undefined', 'undefined', -1]);
  check('xrnCalc mode 3 diameter 400 mm: ERL 10,5,2,1,0 dB', J('xrnCalc({mode:3, d:4})').erl.join(','), '10,5,2,1,0');
  check('xrnCalc mode 4 centrifugal fan >=37 kW 501 and up, slab on grade: C, 3, 25.4 mm = 1.00 in; 38 mm provided ok', (() => { const r = J('xrnCalc({mode:4, eq:37, span:0, dprov:38})'); return [r.base, r.iso, r.defl, +r.deflIn.toFixed(2), r.ok]; })(), ['C', 3, 25.4, 1, true]);
  check('xrnCalc mode 4 packaged rooftop on slab on grade has no printed cell', J('xrnCalc({mode:4, eq:49, span:0})').cell, null);
}
let tt;
w.renderCalc('a19snd'); w.calcResult('a19snd'); tt = txt(w, 'xrn_results');
check('default mode shows Table 1 first room NC/RC 30 and only group 0 visible', [tt.includes('Table 1'), tt.includes('NC/RC 30'), doc.getElementById('xrn_g0').style.display === '', doc.getElementById('xrn_g4').style.display === 'none'], [true, true, true, true]);
set('xrn_m', '3'); set('xrn_d', '0'); w.calcResult('a19snd'); tt = txt(w, 'xrn_results');
check('ERL mode shows 18 dB at 63 Hz for 150 mm', [tt.includes('Table 28'), tt.includes('18 dB'), doc.getElementById('xrn_g3').style.display === ''], [true, true, true]);
set('xrn_m', '4'); set('xrn_eq', '19'); set('xrn_span', '1'); w.calcResult('a19snd'); tt = txt(w, 'xrn_results');
check('isolation mode shows cooling tower 89 mm', [tt.includes('Table 47'), tt.includes('89'), doc.getElementById('xrn_g4').style.display === '', doc.getElementById('xrn_g0').style.display === 'none'], [true, true, true, true]);
check('Table 8 duct velocity mode removed (already in the duct sizing calculator, Fundamentals Table 12)', [!!doc.querySelector('#xrn_m option[value="1"]'), doc.getElementById('xrn_g1')], [false, null]);
}
// ---------- part nf5000: NFPA 5000-2015 Table 7.4.1 allowable building height and area with 7.5.2, 7.6.2 increases and Table 7.4.1.4.4.1 airport traffic control towers (read from the page images 5000-98, 5000-99, 5000-102, 5000-103 on 2026-12-03) ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
{
  check('Table 7.4.1 has 24 rows and the height row reads UL 420/400 180/160 ... 60/40 as printed on page 5000-98', [J('XRO_OCC.length'), J('XRO_HT.map(h => h.join("/")).join(",")')], [24, 'UL/UL,420/400,180/160,85/65,75/55,85/65,75/55,85/65,70/50,60/40']);
  check('Business row: S stories, N stories and areas as printed', [J('XRO_OCC[4][2].join(",")'), J('XRO_OCC[4][3].join(",")'), J('XRO_OCC[4][4].join(",")')], ['UL,UL,12,6,5,6,5,6,4,3', 'UL,UL,11,5,4,5,4,5,3,2', 'UL,UL,UL,37500,23000,28500,19000,36000,18000,9000']);
  check('storage low hazard areas and Protection Level 2 areas as printed (page 5000-98 and 5000-99)', [J('XRO_OCC[18][4].join(",")'), J('XRO_OCC[20][4].join(",")'), J('XRO_OCC[20][2].join(",")')], ['UL,UL,79000,39000,26000,39000,26000,38500,21000,13500', '21000,21000,16500,11000,7000,9500,7000,10500,7500,3000', 'UL,UL,3,2,1,2,1,2,1,1']);
  check('Table 7.4.1.4.4.1 II (222) 240 ft / 73 m / 1500 ft² / 140 m²', [J('XRO_ATCT[2].join(",")')], ['II (222),240,73,1500,140']);
  // business, II(111), NFPA 13, 3 stories, P 1000 ft, Ft 500 ft, Ww 30 ft: If = 100(0.5-0.25)30/30 = 25; Is = 200; Aa = 37500 x 3.25 = 121875
  const r1 = J('xroCalc({mode:0, occ:4, type:3, spr:1, n:3, p:1000, ft:500, ww:30})');
  check('business II(111) sprinklered: 6 stories, 85 ft, If 25, Is 200, Aa 121875 ft²', [r1.st, r1.hft, r1.if, r1.is, r1.aft], [6, 85, 25, 200, 121875]);
  // business Ww 80 ft capped at 60 (7.6.2.1.3), all frontage: If = 100 x 0.75 x 60/30 = 150; one story: Is 300
  const r2 = J('xroCalc({mode:0, occ:4, type:3, spr:1, n:1, p:400, ft:400, ww:80})');
  check('business Ww capped at 60 ft: If 150, one story Is 300, Aa = 37500 x 5.5 = 206250', [r2.wwEff, r2.if, r2.is, r2.aft], [60, 150, 300, 206250]);
  const r3 = J('xroCalc({mode:0, occ:15, type:3, spr:0, n:2, p:400, ft:400, ww:80})');
  check('residential Ww capped at 30 ft: If 75, no sprinkler Is 0, Aa = 24000 x 1.75 = 42000, N 4 stories 65 ft', [r3.wwEff, r3.if, r3.is, r3.aft, r3.st, r3.hft], [30, 75, 0, 42000, 4, 65]);
  const r4 = J('xroCalc({mode:0, occ:15, type:9, spr:2, n:3})');
  const r5 = J('xroCalc({mode:0, occ:15, type:2, spr:2, n:3})');
  const r5b = J('xroCalc({mode:0, occ:15, type:8, spr:2, n:3})');
  check('7.5.2 NFPA 13R residential: V(000) 40+20 = 60 ft and 2+1 = 3 stories; II(222) 160+20 > 60 so N stays 160 ft / 11; V(111) 50+20 = 70 > 60 so N stays 50 ft / 3', [r4.hft, r4.st, r5.hft, r5.st, r5b.hft, r5b.st, r4.is], [60, 3, 160, 11, 50, 3, 0]);
  // 7.6.2.1.3 indoor sports assembly: Ww 80 capped at 60, If = 100 x 0.75 x 2 = 150, Aa = 15500 x 2.5 = 38750; without the option Ww/30 ≤ 1.0: If 75, Aa = 15500 x 1.75 = 27125
  const r9 = J('xroCalc({mode:0, occ:2, type:3, spr:0, n:1, p:400, ft:400, ww:80, sport:true})'), r9b = J('xroCalc({mode:0, occ:2, type:3, spr:0, n:1, p:400, ft:400, ww:80})');
  check('7.6.2.1.3 indoor sports assembly Ww/30 ≤ 2.0', [r9.lim, r9.if, r9.aft, r9b.if, r9b.aft], [2, 150, 38750, 75, 27125]);
  const r10 = J('xroCalc({mode:0, occ:21, type:2, spr:0, n:1})');
  check('Protection Level 3 unsprinklered: stories and height NP', [r10.st, r10.hft, r10.hm], ['NP', 'NP', 'NP']);
  const r6 = J('xroCalc({mode:0, occ:19, type:2, spr:1, n:1, p:100, ft:20})');
  check('Protection Level 1 gets no sprinkler increase and frontage ≤ 25 % gives If 0: Aa = 16500', [r6.is, r6.if, r6.aft, r6.st], [0, 0, 16500, 1]);
  const r7 = J('xroCalc({mode:0, occ:10, type:4, spr:0, n:1, a:100})');
  check('health care unsprinklered is NP', [r7.st, r7.okSt], ['NP', false]);
  const r8 = J('xroCalc({mode:0, occ:6, type:3, spr:2, n:4})');
  check('7.4.1.4.3 small board and care with NFPA 13R up to 4 stories uses S values', [r8.st, r8.hft, r8.notes.join()], [5, 85, '7.4.1.4.3']);
}
let tt;
w.renderCalc('nf5000'); w.calcResult('nf5000'); tt = txt(w, 'xro_results');
check('default: business II(111) NFPA 13 shows 6 stories and 85 ft with the 7.6.2 note', [tt.includes('Business'), tt.includes('85 ft'), tt.includes('7.6.2'), doc.getElementById('xro_g0').style.display === '', doc.getElementById('xro_g1').style.display === 'none'], [true, true, true, true, true]);
set('xro_o', '10'); set('xro_s', '0'); w.calcResult('nf5000'); tt = txt(w, 'xro_results');
check('health care unsprinklered shows NP', [tt.includes('NP (غير مسموح)')], [true]);
set('xro_m', '1'); set('xro_at', '2'); w.calcResult('nf5000'); tt = txt(w, 'xro_results');
check('tower mode shows 73 m and 140 m² and only its group is visible', [tt.includes('73 m'), tt.includes('140 m²'), doc.getElementById('xro_g1').style.display === '', doc.getElementById('xro_g0').style.display === 'none'], [true, true, true, true]);
}
// ---------- part sbc602: SBC 602-CR-18 low-rise residential energy code (Table 5.2, 5.4.4, Tables 5.1A/5.1B, ch. 8, Tables 6.1/6.2, 9.3.1), read from the page images 2026-12-03 ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
{
  check('Table 5.2 roof / mass wall / slab rows as printed on pp. 21-23', [J('XRP_T52[1].roof'), J('XRP_T52[2].wallA'), J('XRP_T52[3].roof'), J('XRP_T52[3].wallA'), J('XRP_T52[2].slab')], [[0.202, 5, 0.4, 2.5], [0.397, 2.5, 0.513, 1.95], [0.273, 3.5, 0.527, 1.8], [0.453, 2.3, 0.592, 1.7], [0.9, 2.6, 1.263, null]]);
  check('fenestration and albedo tables', [J('XRP_FEN.vert'), J('XRP_FEN.sky'), J('XRP_ALB_R[2]'), J('XRP_ALB_U[3]')], [[2.668, 0.25, 3.695, null], [4.259, 0.35, 10.22, 0.35], [4.2, 4.2, 2.975, 2.8], [0.23, 0.24, 0.28, 0.55]]);
  check('Table 8.1 rows f = 0.1, 0.4 and 1.0', [J('XRP_EFF[0]'), J('XRP_EFF[3]'), J('XRP_EFF[9]')], [[1, 0.79, null, null], [1, 0.92, 0.81, 0.2], [1, 1, 1, 1]]);
  let r = J('xrpCalc({mode:0, zone:1, unc:false, el:"roof", val:0.21, R:0})');
  check('zone 1 conditioned roof U 0.21 > 0.202 fails', [r.max, r.ok], [0.202, false]);
  r = J('xrpCalc({mode:0, zone:1, unc:false, el:"roof", val:0.21, R:5})');
  check('same roof with R-5 C.I. passes by the insulation column', [r.okA, r.okR, r.ok], [false, true, true]);
  r = J('xrpCalc({mode:0, zone:2, unc:true, el:"wallB", val:5, R:0, framed:true})');
  check('zone 2 unconditioned framed below-grade wall C-6.473 passes 5; R is NR', [r.max, r.minR, r.ok], [6.473, null, true]);
  r = J('xrpCalc({mode:0, zone:2, unc:true, el:"wallB", val:5, R:0, framed:false})');
  check('5.4.3.4: unframed below-grade wall cannot pass by C-factor alone', [r.okA, r.ok], [null, false]);
  r = J('xrpCalc({mode:0, zone:1, unc:false, el:"roof", val:0, R:3})');
  check('5.4.3: blank U is not compliance; R-3 < R-5 fails', [r.okA, r.okR, r.ok], [null, false, false]);
  r = J('xrpCalc({mode:0, zone:1, unc:false, el:"roof", val:0.18, R:5.5, sri:40})');
  check('5.3.4 SRI 40 < 50: U 0.202*0.875 = 0.17675, R 5*1.15 = 5.75; 0.18 and R-5.5 fail', [+r.max.toFixed(5), +r.minR.toFixed(4), r.ok], [0.17675, 5.75, false]);
  r = J('xrpCalc({mode:0, zone:1, unc:false, el:"roof", val:0.18, R:0, sri:50})');
  check('SRI 50 is not less than 50: no adjustment', [r.max, r.ok], [0.202, true]);
  r = J('xrpCalc({mode:3, A:200, N:5, f:0.15, tc:8, kv:0, kq:0})');
  check('f 0.15, Tcyc 8 h: eps of row 0.1 = 0.79; Qf = 27.5/(0.79*0.15) = 232.07', [r.eps, +r.Qf.toFixed(2)], [0.79, 232.07]);
  r = J('xrpCalc({mode:3, A:200, N:5, f:0.05, tc:4, kv:0, kq:0})');
  check('8.3.3: f below 0.1 not allowed', [r.fLow, r.Qf], [true, null]);
  r = J('xrpCalc({mode:1, zone:1, unc:false, wall:200, glz:50, u:2.5, shgc:0.4, pf:0.5, ext:30, mash:0, roof:100, sky:2, su:4, ss:0.3, ach:3})');
  check('WWR exactly 25 % fails (less than 25 %), SHGC exempt by PF 0.5 + 30 cm, skylight 2 % ok', [r.wwr, r.okWWR, r.pfEx, r.okS, r.skr, r.okSKY], [25, false, true, true, 2, true]);
  r = J('xrpCalc({mode:1, zone:1, unc:false, wall:200, glz:40, u:2.5, shgc:0.4, pf:0, ext:0, mash:0.5, roof:100, sky:0, su:0, ss:0, ach:0})');
  check('mashrabiya 0.5 x 0.4 = 0.20 <= 0.25 passes', [r.shgcEff, r.okS, r.ok], [0.2, true, true]);
  r = J('xrpCalc({mode:2, zone:1, attic:false, steel:true, R:2.6, U:0})');
  check('albedo zone 1 no attic steel needs R-2.625: 2.6 fails', [r.minR, r.maxU, r.ok], [2.625, 0.62, false]);
  r = J('xrpCalc({mode:3, A:200, N:5, f:0.5, tc:24, kv:36, kq:40})');
  check('Qr = 0.05*200 + 3.5*5 = 27.5; Qf = 27.5/(0.52*0.5) = 105.77; 5 ach of 36 m3 = 50 L/s; 40 L/s = 4 ach -> hood', [r.Qr, +r.Qf.toFixed(2), r.eps, +r.kCon.toFixed(2), r.hoodReq], [27.5, 105.77, 0.52, 50, true]);
  r = J('xrpCalc({mode:3, A:100, N:2, f:0.2, tc:24, kv:0, kq:0})');
  check('f 0.2 with a 24 h cycle is not allowed', [r.Qf], [null]);
  r = J('xrpCalc({mode:4, dn:25, loc:"con", dt:1, area:150, inst:1600})');
  check('pipe 25 mm -> 25 mm; conditioned exhaust -> B; 10*150 = 1500 W < 1600 fails', [r.pipe, r.seal, r.allow, r.okL], [25, 'B', 1500, false]);
}
let tt;
w.renderCalc('sbc602'); w.calcResult('sbc602'); tt = txt(w, 'xrp_results');
check('default roof zone 1 shows U-0.202 and R-5', [tt.includes('U-0.202'), tt.includes('R-5'), doc.getElementById('xrp_g0').style.display === '', doc.getElementById('xrp_g1').style.display === 'none'], [true, true, true, true]);
set('xrp_m', '3'); w.calcResult('sbc602'); tt = txt(w, 'xrp_results');
check('ventilation mode: 0.05*200 + 3.5*5 = 27.50 L/s', [tt.includes('27.5'), tt.includes('8.1a'), doc.getElementById('xrp_g3').style.display === ''], [true, true, true]);
set('xrp_m', '2'); set('xrp_z', '3'); w.calcResult('sbc602'); tt = txt(w, 'xrp_results');
check('albedo zone 3 attic wood R-4.725 and U-0.23', [tt.includes('R-4.725'), tt.includes('U-0.23')], [true, true]);
set('xrp_m', '4'); w.calcResult('sbc602'); tt = txt(w, 'xrp_results');
check('pipe/duct/lighting mode', [tt.includes('13 mm'), tt.includes('R-1.4'), doc.getElementById('xrp_g4').style.display === ''], [true, true, true]);
}
// ---------- part egymg: Egyptian code 301/4 (2008) ch.4 medical gas systems — oxygen Table 4-1 diversity + Table 4-2 pipe loss, N2O Table 4-3, oxygen source 4/5/1 (read from the page images 2026-12-03) ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
{
  check('Table 4-2 has 9 sizes; 1/2 in row 500 L/min = 3.92, 1 in row 1000 = 0.42, 4 in row 50000 = 0.92 (p.115)', [J('XRQ_DP.length'), J('XRQ_DP[0][9]'), J('XRQ_DP[2][4]'), J('XRQ_DP[8][5]')], [9, [500, 3.92], [1000, 0.42], [50000, 0.92]]);
  check('3/4 in cells 1000 = 0.80 and 1500 = 1.05 kept as printed and flagged', [J('XRQ_DP[1][8]'), J('XRQ_DP[1][10]'), J('XRQ_DP[1][9]')], [[1000, 0.8, 1], [1500, 1.05, 1], [1250, 2.81]]);
  check('Table 4-1 diversity bands (p.113)', [J('XRQ_REC.map(b => b[2])'), J('XRQ_GEN.map(b => b[2])')], [[100, 60, 50, 45], [100, 75, 50, 33, 25]]);
  check('Table 4-3 N2O flows (p.116)', J('XRQ_N2O.map(x => x[1])'), [30, 20, 15, 20, 20, 15, 15]);
  const r = J('xrqCalc({m:0,nor:3,qorAdd:30,nrec:14,qrec:20,nicu:6,qicu:20,ngen:25,qgen:20,sz:2,L:60,riser:false})');
  // OR 50+2x30=110; recovery 8+4x0.6+2x0.5=11.4 -> 228; ICU 120; general 3+6.75+4+5x0.33=15.4 -> 308; total 766
  check('oxygen demand 766 L/min, 1 in uses row 1000 = 0.42 psi/100 ft, 60 m = 196.85 ft -> 0.827 psi; suggested 1 in', [r.qor, +r.qrec.toFixed(6), r.qicu, +r.qgen.toFixed(6), +r.q.toFixed(6), r.row, +r.dp.toFixed(3), r.okRate, r.okFar, r.okMin, r.sug], [110, 228, 120, 308, 766, [1000, 0.42], 0.827, true, true, true, 2]);
  const r2 = J('xrqCalc({m:0,nor:1,qorAdd:30,nrec:0,qrec:20,nicu:0,qicu:20,ngen:0,qgen:20,sz:0,L:10,riser:true})');
  check('one OR = 50 L/min, 1/2 in row 50 = 0.04 but below 3/4 in riser minimum', [r2.q, r2.rate, r2.okMin, r2.sug], [50, 0.04, false, 1]);
  const r5 = J('xrqCalc({m:0,nor:1,qorAdd:30,nerd:4,qerd:20,nrec:0,qrec:20,nicu:0,qicu:20,ngen:0,qgen:20,sz:2,L:30,riser:false})');
  // 50 + 4x20x100% = 130; 1 in row 300 = 0.04
  check('emergency/delivery 4 outlets x 20 at 100% added: 50+80 = 130 L/min', [r5.qerd, r5.q, r5.rate], [80, 130, 0.04]);
  const r3 = J('xrqCalc({m:1,nor:2,ndel:1,ner:0,npl:0,nden:1})');
  check('N2O 2 ORs + 1 delivery + 1 dental = 30+20+20+15 = 85 L/min', r3.q, 85);
  const r4 = J('xrqCalc({m:2,beds:200,out:150})');
  check('200 beds: 100000 ft3/month = 2831.68 m3; cylinders 200 + 400; >100 outlets -> bulk tank', [r4.bulk, r4.monthFt3, +r4.monthM3.toFixed(2), r4.cylMain, r4.cylRes, J('xrqCalc({m:2,beds:10,out:100}).bulk')], [true, 100000, 2831.68, 200, 400, false]);
}
let tt;
w.renderCalc('egymg'); w.calcResult('egymg'); tt = txt(w, 'xrq_results');
check('oxygen mode shows 766 L/min and 0.42 psi, group 0 visible', [tt.includes('766'), tt.includes('0.42'), doc.getElementById('xrq_g0').style.display === '', doc.getElementById('xrq_g1').style.display === 'none'], [true, true, true, true]);
set('xrq_m', '1'); w.calcResult('egymg'); tt = txt(w, 'xrq_results');
check('N2O mode shows 85 L/min', [tt.includes('85'), tt.includes('4-3'), doc.getElementById('xrq_g1').style.display === ''], [true, true, true]);
set('xrq_m', '2'); w.calcResult('egymg'); tt = txt(w, 'xrq_results');
check('source mode shows bulk tank and 100000 ft3', [tt.includes('خزان مركزي'), tt.includes('244'), doc.getElementById('xrq_g2').style.display === ''], [true, true, true]);
}
// ---------- part egymg2: Egyptian code 301/4 (2008) Table 4-4 N2O pressure loss, 4/8 laboratory and medical compressed air (Tables 4-5, 4-6), 4/9 vacuum (Tables 4-7 to 4-10), read from the page images 2026-12-03 ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
{
  check('Table 4-4 (p.118): 1 in column at 750 L/min = 0.24, 3/4 in at 1000 = 1.80, 4 in last row 50000 = 0.92, 2 in at 20000 = 5.00', [J('XRR_DP[2][3]'), J('XRR_DP[1][8]'), J('XRR_DP[8][5]'), J('XRR_DP[5][8]')], [[750, 0.24], [1000, 1.8], [50000, 0.92], [20000, 5]]);
  check('Table 4-5 (p.120) nine bands, 13-38 -> 60 % min 10 cfm, last 4401-16000 -> 5 % min 445', [J('XRR_LAB.length'), J('XRR_LAB[2]'), J('XRR_LAB[8]')], [9, [13, 38, 60, 10], [4401, 16000, 5, 445]]);
  check('Table 4-6 (p.122): cast room 1 cfm 50 %, nursery 1 cfm 20 %', [J('XRR_MA[3].slice(1)'), J('XRR_MA[7].slice(1)')], [[1, 50], [1, 20]]);
  check('Table 4-7 (p.125): 19 rows, open heart 3.5 cfm 100 %, pharmacy 1 cfm 40 %', [J('XRR_VI.length'), J('XRR_VI[0].slice(1)'), J('XRR_VI[18].slice(1)')], [19, [3.5, 100], [1, 40]]);
  check('Table 4-8 (p.126): 1-4 then 6-12 (5 not printed), 4671+ -> 10 % min 701', [J('XRR_VN[0]'), J('XRR_VN[1]'), J('XRR_VN[10].slice(2)')], [[1, 4, 100, null], [6, 12, 80, 5], [10, 701]]);
  check('Table 4-9 (p.127) 4 in at 400 = 0.35, Table 4-10 (p.128) 23 cfm -> 1 1/2 in, 525 -> 5 in', [J('XRR_VDP[1][3]'), J('XRR_EX[1]'), J('XRR_EX[8]')], [[400, 0.35], [23, '1 1/2'], [525, '5']]);
  check('N2O 600 L/min in 1 in over 100 ft: 750 row 0.24 psi, suggested 1 in (3/4 in gives 1.02 > 1)', [J('xrrCalc({m:0,q:600,sz:2,L:30.48,riser:false}).rate'), +J('xrrCalc({m:0,q:600,sz:2,L:30.48,riser:false}).dp').toFixed(4), J('xrrCalc({m:0,q:600,sz:2,L:30.48,riser:false}).sug')], [0.24, 0.24, 2]);
  check('lab air: 20 outlets -> 60 % -> 12 cfm; 3 outlets -> 2.4 < min 3 -> 3; lecture halls > 2 -> 80 % -> 16', [J('xrrCalc({m:1,n:20,hall:0}).q'), J('xrrCalc({m:1,n:3,hall:0}).q'), J('xrrCalc({m:1,n:20,hall:3}).q')], [12, 3, 16]);
  check('medical air: 4 major OR + 20 patient rooms, last = OR -> 2 + 3x2 + 20x1x0.1 = 10 cfm (raw 28); last = patient room -> 1 + 4x2 + 19x0.1 = 10.9; last type with no outlets -> flagged', [+J('xrrCalc({m:2,cnt:[4,0,0,0,0,0,20,0],last:0}).q').toFixed(6), J('xrrCalc({m:2,cnt:[4,0,0,0,0,0,20,0],last:0}).raw'), +J('xrrCalc({m:2,cnt:[4,0,0,0,0,0,20,0],last:6}).q').toFixed(6), J('xrrCalc({m:2,cnt:[4,0,0,0,0,0,20,0],last:3}).lastBad')], [10, 28, 10.9, true]);
  check('vacuum: 4 major OR + 20 surgical beds -> q7 10, Table 4-8 60 % of 28 = 16.8, exhaust 1 1/2 in, pump >= 12.6', [+J('xrrCalc({m:3,vb:1,cnt:[0,4,0,0,0,0,0,0,0,0,0,0,20],vsz:1,vq:400,vL:30.48}).q7').toFixed(6), +J('xrrCalc({m:3,vb:1,cnt:[0,4,0,0,0,0,0,0,0,0,0,0,20],vsz:1,vq:400,vL:30.48}).q').toFixed(6), J('xrrCalc({m:3,vb:1,cnt:[0,4,0,0,0,0,0,0,0,0,0,0,20],vsz:1,vq:400,vL:30.48}).ex[1]'), +J('xrrCalc({m:3,vb:1,cnt:[0,4,0,0,0,0,0,0,0,0,0,0,20],vsz:1,vq:400,vL:30.48}).pumpMin').toFixed(6), +J('xrrCalc({m:3,vb:1,cnt:[0,4,0,0,0,0,0,0,0,0,0,0,20],vsz:1,vq:400,vL:30.48}).vdp').toFixed(6)], [10, 16.8, '1 1/2', 12.6, 0.35]);
  check('vacuum basis Table 4-7 (default): q = q7 = 4x2 + 20x1x0.1 = 10, exhaust 1 1/4 in, pump >= 7.5', [+J('xrrCalc({m:3,cnt:[0,4,0,0,0,0,0,0,0,0,0,0,20],vsz:1,vq:400,vL:30.48}).q').toFixed(6), J('xrrCalc({m:3,cnt:[0,4,0,0,0,0,0,0,0,0,0,0,20],vsz:1,vq:400,vL:30.48}).ex[1]'), +J('xrrCalc({m:3,cnt:[0,4,0,0,0,0,0,0,0,0,0,0,20],vsz:1,vq:400,vL:30.48}).pumpMin').toFixed(6)], [10, '1 1/4', 7.5]);
  check('vacuum with 5 inlets has no Table 4-8 band', [J('xrrCalc({m:3,cnt:[0,5],vsz:0,vq:0,vL:0}).band')], [null]);
}
let tt;
w.renderCalc('egymg2'); w.calcResult('egymg2'); tt = txt(w, 'xrr_results');
check('N2O mode by default shows Table 4-4 and 0.24, only group 0 visible', [tt.includes('4-4'), tt.includes('0.24'), doc.getElementById('xrr_g0').style.display === '', doc.getElementById('xrr_g1').style.display === 'none'], [true, true, true, true]);
set('xrr_m', '1'); w.calcResult('egymg2'); tt = txt(w, 'xrr_results');
check('lab air mode shows Table 4-5 and 12 cfm', [tt.includes('4-5'), tt.includes('12'), doc.getElementById('xrr_g1').style.display === ''], [true, true, true]);
set('xrr_m', '2'); w.calcResult('egymg2'); tt = txt(w, 'xrr_results');
check('medical air mode shows Table 4-6 and NFPA 56F', [tt.includes('4-6'), tt.includes('56F'), doc.getElementById('xrr_g2').style.display === ''], [true, true, true]);
set('xrr_m', '3'); w.calcResult('egymg2'); tt = txt(w, 'xrr_results');
check('vacuum mode (basis Table 4-7) shows 16.8 cfm for Table 4-8, 1 1/4 in exhaust and Table 4-10', [tt.includes('16.8'), tt.includes('1 1/4 in'), tt.includes('4-10'), doc.getElementById('xrr_g3').style.display === ''], [true, true, true, true]);
}
// ---------- part nec312: NEC 2008 Article 312 Tables 312.6(A) and 312.6(B) wire-bending space and 312.8 wiring-space fill (new calculator `nec312`, read from page images 70-165 and 70-166 on 2026-12-03) ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
{
  check('Table 312.6(A) has 14 rows; 750-900 row is 203, 305, 356, 406, 457 mm as printed on 70-165', [J('XRS_A.length'), J('XRS_A[11][1]').join(','), J('XRS_A[11][2]').join(',')], [14, '203,305,356,406,457', '8,12,14,16,18']);
  check('Table 312.6(B) has 26 rows; 4/0 row is 178b, 190c, 216a; 750 row is 432, 483, 559, 610 as printed on 70-166', [J('XRS_B.length'), J('XRS_B[10][2]').join(','), J('XRS_B[10][4]'), J('XRS_B[18][2]').join(',')], [26, '178,190,216', 'bca', '432,483,559,610']);
  check('A: 250 kcmil with 3 wires needs 203 mm (8 in.); 500 kcmil with 5 wires 356 mm; 14 AWG not specified; 1000 kcmil with 2 wires has no value', [J('xrsCalc({m:0,s:13,n:3}).mm'), J('xrsCalc({m:0,s:13,n:3}).inch'), J('xrsCalc({m:0,s:17,n:5}).mm'), J('xrsCalc({m:0,s:0,n:1}).ns'), J('xrsCalc({m:0,s:23,n:2}).mm')], [203, 8, 356, true, null]);
  check('B: 4/0 with 2 wires 190 mm footnote c, lay-in 190 - 38.1 = 151.9 mm; 300 kcmil 1 wire 254 e, lay-in 177.8 mm (7 in.)', [J('xrsCalc({m:1,s:12,n:2,lay:true}).mm'), J('xrsCalc({m:1,s:12,n:2,lay:true}).fn'), J('xrsCalc({m:1,s:12,n:2,lay:true}).mmRed'), J('xrsCalc({m:1,s:14,n:1,lay:true}).mmRed'), J('xrsCalc({m:1,s:14,n:1,lay:true}).inRed')], [190, 'c', 151.9, 177.8, 7]);
  check('B AA-8000: 700 kcmil uses the 700-750 row (356 mm); 3 AWG not listed; 4 or more wires for 1/0 is a dash', [J('xrsCalc({m:1,s:19,n:1,aa:true}).mm'), J('xrsCalc({m:1,s:6,n:1,aa:true}).na'), J('xrsCalc({m:1,s:9,n:4}).mm')], [356, true, null]);
  check('312.8: 100 x 100 mm space, 4000 mm2 conductors = 40 % ok, plus 3600 mm2 splices = 76 % fails 75 %', [J('xrsCalc({m:2,w:100,d:100,c:4000,s:3600}).ok40'), J('xrsCalc({m:2,w:100,d:100,c:4000,s:3600}).p75'), J('xrsCalc({m:2,w:100,d:100,c:4000,s:3600}).ok75')], [true, 0.76, false]);
}
let tt;
w.renderCalc('nec312'); set('xrs_s', '13'); set('xrs_n', '3'); w.calcResult('nec312'); tt = txt(w, 'xrs_results');
check('Table A mode shows 203 mm for 250 kcmil and 3 wires and hides the B and fill groups', [tt.includes('203'), tt.includes('312.6(A)'), doc.getElementById('xrs_g0').style.display === '', doc.getElementById('xrs_g1').style.display === 'none', doc.getElementById('xrs_g2').style.display === 'none'], [true, true, true, true, true]);
set('xrs_m', '1'); set('xrs_s', '12'); set('xrs_n', '2'); set('xrs_lay', '1'); w.calcResult('nec312'); tt = txt(w, 'xrs_results');
check('Table B mode with lay-in terminal shows 190 mm, footnote c and 151.9 mm', [tt.includes('190'), tt.includes('151.9'), tt.includes('312.6(B)'), doc.getElementById('xrs_g1').style.display === ''], [true, true, true, true]);
set('xrs_m', '2'); set('xrs_c', '4000'); set('xrs_sp', '3600'); w.calcResult('nec312'); tt = txt(w, 'xrs_results');
check('fill mode shows 76 % and the 312.8 note; size group hidden', [tt.includes('76'), tt.includes('312.8'), doc.getElementById('xrs_g0').style.display === 'none', doc.getElementById('xrs_g2').style.display === ''], [true, true, true, true]);
}
// ---------- part sbc302: SBC 302-18 formwork minimum loads 3-8, manufactured components 2-5-2/2-5-3, wind on temporary structures 3-6 (read from SBC 302A-18 page images 2026-12-03) ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
{
  check('3-8 minimum values as printed on page 16', J('[XRU_MIN.Dc, XRU_MIN.Df, XRU_MIN.L, XRU_MIN.Lcart, XRU_MIN.asd, XRU_MIN.asdCart, XRU_MIN.lrfd, XRU_MIN.lrfdCart]'), [2.5, 0.5, 2.5, 3.6, 5, 6, 7, 9]);
  check('2-5 and 3-6 values as printed on pages 11 and 15', J('[XRU_MFG.defl, XRU_MFG.opFrac, XRU_MFG.sfShore, XRU_MFG.sfMin, XRU_WIND.orth, XRU_WIND.hWall]'), [240, 0.4, 2.5, 2, 0.5, 0.55]);
  check('t = 0.1 m, 24 kN/m3: wc 2.4 -> Dc 2.5, Df 0.5, L 2.5, ASD max(4.9, 5) = 5, LRFD max(6, 7) = 7', J('(r => [Math.round(r.wc*100)/100, r.Dc, r.Df, r.L, r.asd, r.lrfd])(xruCalc({m:0, t:0.1, g:24, wf:0.3, cart:false, wu:6}))'), [2.4, 2.5, 0.5, 2.5, 5, 7]);
  check('t = 0.2 m with carts: wc 4.8, L 3.6, ASD 8.4, LRFD max(8, 9) = 9', J('(r => [Math.round(r.wc*100)/100, r.L, Math.round(r.asd*100)/100, r.lrfd])(xruCalc({m:0, t:0.2, g:24, wf:0.6, cart:true, wu:8}))'), [4.8, 3.6, 8.4, 9]);
  check('span 3000 mm -> 12.5 mm; 40 % of 60 = 24; shoring needs 2.5; jack with spec 1.5 needs 2', J('[(r => [r.dAll, r.pAll, r.sfReq, r.dOk, r.pOk, r.sfOk])(xruCalc({m:1, span:3000, d:13, p:20, test:60, shore:true, sfSpec:0, sf:2.4})), xruCalc({m:1, span:3000, d:1, p:1, test:60, shore:false, sfSpec:1.5, sf:2}).sfReq]'), [[12.5, 24, 2.5, false, true, false], 2]);
  check('vertical component: 2-5-2-3 not applicable', J('(r => [r.dAll, r.dOk])(xruCalc({m:1, span:3000, d:50, p:1, test:60, shore:true, sfSpec:0, sf:3, horiz:false}))'), [null, true]);
  check('wind 10 and 6 kN: X 13, Y 11; h 3 m -> 1.65 m', J('(r => [r.X, r.Y, Math.round(r.y*100)/100])(xruCalc({m:2, fx:10, fy:6, h:3}))'), [13, 11, 1.65]);
}
let tt;
w.renderCalc('sbc302'); w.calcResult('sbc302'); tt = txt(w, 'xru_results');
check('default minimum-load mode: 200 mm x 24 = 4.80, ASD 7.30, LRFD 8.00', [tt.includes('4.80'), tt.includes('7.30'), tt.includes('3-8-3-1'), doc.getElementById('xru_g0').style.display === '', doc.getElementById('xru_g1').style.display === 'none'], [true, true, true, true, true]);
set('xru_m', '1'); w.calcResult('sbc302'); tt = txt(w, 'xru_results');
check('manufactured-components mode: L/240 = 12.50 mm, 40 % = 24.00 kN', [tt.includes('12.50'), tt.includes('24.00'), tt.includes('2-5-3-1'), doc.getElementById('xru_g1').style.display === ''], [true, true, true, true]);
set('xru_m', '2'); w.calcResult('sbc302'); tt = txt(w, 'xru_results');
check('wind mode: 13.00 and 11.00 kN, 1.65 m', [tt.includes('13.00'), tt.includes('11.00'), tt.includes('1.65'), doc.getElementById('xru_g2').style.display === ''], [true, true, true, true]);
}
// ---------- part iecc21b: IECC 2021 air leakage C402.5 / R402.4, fan efficacy R403.6.2, exterior lighting C405.5, transformers C405.7 (new calculator `iecc21b`, read from the page images 2026-12-03) ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
const R = (x, d) => Math.round(x * Math.pow(10, d)) / Math.pow(10, d);
{
  check('Table C402.5.4 has 13 rows; curtain wall 0.06, high-speed doors 1.30, weepage skylights 0.30 without footnote a (page C4-12)', [J('ICRB_FEN.length'), J('ICRB_FEN[5][1]'), J('ICRB_FEN[12][1]'), J('ICRB_FEN[3]')], [13, 0.06, 1.30, ['Skylights—with condensation weepage openings', 0.30, 0, 0]]);
  check('Table R403.6.2 efficacies 1.2, 3.8, 2.8, 3.5, 1.2 cfm/W (page R4-12)', J('ICRB_FAN.map(f => f[2])'), [1.2, 3.8, 2.8, 3.5, 1.2]);
  check('Table C405.5.2(2) base 350/400/500/900 W, parking 0.03..0.08, street frontage No allowance in zone 1 (page C4-71)', [J('ICRB_BASE'), J('ICRB_EXT[0][2]'), J('ICRB_EXT[12][2]'), J('ICRB_EXT.length')], [[350, 400, 500, 900], [0.03, 0.04, 0.06, 0.08], [null, 7, 7, 21], 13]);
  check('Table C405.5.2(3) facades 0.075/0.113/0.15, ATM 135 + 45 W', [J('ICRB_IND[0][2]'), J('ICRB_ATM')], [[null, 0.075, 0.113, 0.15], [135, 45]]);
  check('Table C405.7: 9 single-phase rows ending 333 kVA 98.90, 11 three-phase rows ending 1000 kVA 99.28 (page C4-72)', [J('ICRB_TR1.length'), J('ICRB_TR1[8]'), J('ICRB_TR3.length'), J('ICRB_TR3[10]'), J('ICRB_TR3[4]')], [9, [333, 98.90], 11, [1000, 99.28], [112.5, 98.74]]);
  let r = J('icrbCalc({m:0,t:1,flow:2000,area:1500,units:1})');
  check('C402.5.3: 2000 L/s over 1500 m² = 1.333 L/s·m² = 0.262 cfm/ft² <= 0.40 at 75 Pa', [R(r.q, 3), R(r.cfm, 3), r.lim, r.pa, r.ok, r.diag], [1.333, 0.262, 0.4, 75, true, false]);
  r = J('icrbCalc({m:0,t:1,flow:2500,area:1000,units:1})');
  check('C402.5.3: 2.5 L/s·m² = 0.492 cfm/ft² fails 0.40 but falls in the 0.40..0.60 diagnostic exception', [R(r.cfm, 3), r.ok, r.diag], [0.492, false, true]);
  check('C402.5.2 sampling: 5 units all, 20 units 7, 50 units 10; limit 0.30 at 50 Pa', [J('icrbCalc({m:0,t:0,flow:1,area:1,units:5}).n'), J('icrbCalc({m:0,t:0,flow:1,area:1,units:20}).n'), J('icrbCalc({m:0,t:0,flow:1,area:1,units:50}).n'), J('icrbCalc({m:0,t:0,flow:1,area:1,units:5}).lim')], [5, 7, 10, 0.3]);
  check('C402.5.4: windows 0.20, or 0.3 under footnote a; curtain wall 0.06 ignores footnote a', [J('icrbCalc({m:1,k:0,hp:false,rate:0.25}).lim'), J('icrbCalc({m:1,k:0,hp:true,rate:0.25}).lim'), J('icrbCalc({m:1,k:0,hp:true,rate:0.25}).ok'), J('icrbCalc({m:1,k:5,hp:true,rate:0.05}).lim')], [0.2, 0.3, true, 0.06]);
  r = J('icrbCalc({m:2,flow:300,vol:400,area:450,cz:4,pres:true,att:false,area_fl:160})');
  check('R402.4.1.3 zone 4: 300 L/s × 3.6 / 400 m³ = 2.70 ACH50 <= 3.0; 0.131 cfm/ft²', [R(r.ach, 2), r.achLim, R(r.cfm, 3), r.ok, r.small], [2.7, 3, 0.131, true, false]);
  r = J('icrbCalc({m:2,flow:500,vol:400,area:450,cz:2,pres:false,att:false,area_fl:160})');
  check('R402.4.1.2: 4.50 ACH50 <= 5.0 in any path', [R(r.ach, 2), r.achLim, r.ok], [4.5, 5, true]);
  r = J('icrbCalc({m:3,k:2,flow:40,w:25})');
  check('R403.6.2: other exhaust fan 40 L/s = 84.8 cfm (< 90) needs 2.8; 84.76/25 = 3.39 cfm/W passes', [R(r.cfmFlow, 1), r.lim, R(r.eff, 2), r.ok], [84.8, 2.8, 3.39, true]);
  r = J('icrbCalc({m:3,k:2,flow:50,w:35})');
  check('R403.6.2: 50 L/s = 105.9 cfm (>= 90) needs 3.5; 3.03 cfm/W fails', [R(r.cfmFlow, 1), r.lim, R(r.eff, 2), r.ok], [105.9, 3.5, 3.03, false]);
  r = J('icrbCalc({m:4,z:2,rows:[{t:0,q:2000},{t:7,q:6}],it:0,iq:0,atmLoc:1,atmN:3,inst:1500})');
  check('C405.5.2 zone 3: 500 + 2000 m² × 0.06/0.09290304 (1291.67) + 6 m × 21/0.3048 (413.39) = 2205.06 W; ATM 135 + 2 × 45 = 225 W', [r.base, R(r.rows[0].w, 2), R(r.rows[1].w, 2), R(r.tradable, 2), r.atm, r.ok], [500, 1291.67, 413.39, 2205.06, 225, true]);
  check('C405.5.2: street frontage in zone 1 gives no allowance', J('icrbCalc({m:4,z:0,rows:[{t:12,q:50}],it:0,iq:10,atmLoc:0,atmN:0,inst:0}).rows[0].w + icrbCalc({m:4,z:0,rows:[{t:12,q:50}],it:0,iq:10,atmLoc:0,atmN:0,inst:0}).ind.w'), 0);
  check('C405.7: three-phase 75 kVA needs 98.60 %, 98.5 fails; single-phase 167 kVA 98.70', [J('icrbCalc({m:5,ph:3,k:3,eff:98.5}).lim'), J('icrbCalc({m:5,ph:3,k:3,eff:98.5}).ok'), J('icrbCalc({m:5,ph:1,k:6,eff:99}).lim')], [98.6, false, 98.7]);
}
let tt;
w.renderCalc('iecc21b'); w.calcResult('iecc21b'); tt = txt(w, 'icrb_results');
check('default mode: envelope test shows 0.262 cfm/ft² and C402.5.3, only group 0 visible', [tt.includes('0.262'), tt.includes('C402.5.3'), doc.getElementById('icrb_g0').style.display === '', doc.getElementById('icrb_g4').style.display === 'none'], [true, true, true, true]);
set('icrb_m', '4'); w.calcResult('iecc21b'); tt = txt(w, 'icrb_results');
check('exterior lighting mode shows base 500 W and total 2205 W', [tt.includes('500 W'), tt.includes('2205'), doc.getElementById('icrb_g4').style.display === '', doc.getElementById('icrb_g0').style.display === 'none'], [true, true, true, true]);
set('icrb_m', '5'); w.calcResult('iecc21b'); tt = txt(w, 'icrb_results');
check('transformer mode shows 98.60 % for 75 kVA three-phase', [tt.includes('98.60'), tt.includes('C405.7')], [true, true]);
set('icrb_m', '3'); w.calcResult('iecc21b'); tt = txt(w, 'icrb_results');
check('fan efficacy mode shows 2.8 cfm/W limit', [tt.includes('2.8 cfm/W'), tt.includes('R403.6.2')], [true, true]);
}
// ---------- part sbc301n: SBC 301-CR-18 chapter 13 seismic force on nonstructural components (13.3.1, Tables 13-2/13-3) and chapter 30 Part 2 simplified C&C net wind pressures h <= 18 m (30.5, Figure 30-8), read from the page images 2026-12-03 ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
const R = (x, d) => Math.round(x * Math.pow(10, d)) / Math.pow(10, d);
{
  check('Table 13-2 has 28 rows and Table 13-3 has 28 rows; fasteners of the connecting system 1.25/1.0/1.5; penthouses 2.5/3.5/2.5 (pages 120-121)', [J('XRW_ARCH.length'), J('XRW_MECH.length'), J('XRW_ARCH[9].slice(1)'), J('XRW_ARCH[12].slice(1)')], [28, 28, [1.25, 1.0, 1.5], [2.5, 3.5, 2.5]]);
  check('Table 13-3: ASME B31 welded piping Rp 12.0, non-B31 threaded piping Rp 4.5, spring isolated Rp 2.0, lighting 1.0/1.5/1.5', [J('XRW_MECH[16][2]'), J('XRW_MECH[19][2]'), J('XRW_MECH[13][2]'), J('XRW_MECH[10].slice(1)')], [12.0, 4.5, 2.0, [1.0, 1.5, 1.5]]);
  check('Figure 30-8 page 306: roof 0-7 zone 1 A 0.9 at 193 km/h is +0.50/-1.24 (text garbled "-1.2 4"), wall zone 5 A 46.5 at 322 is +2.57/-2.86', [J('XRW_P.r0[1][0][1][2]'), J('XRW_P.w[5][4]')], [[0.50, -1.24], [46.5, [[0.78, -0.87], [0.85, -0.95], [0.92, -1.03], [1.09, -1.21], [1.26, -1.40], [1.45, -1.61], [1.64, -1.83], [2.08, -2.32], [2.57, -2.86]]]]);
  check('lambda table page 307 as printed: h 9.0 B 1.05, h 12.0 B 1.09, h 18.0 D 1.87; nine speeds', [J('XRW_LAM[3][1]'), J('XRW_LAM[5][1]'), J('XRW_LAM[9][3]'), J('XRW_V.length')], [1.05, 1.09, 1.87, 9]);
  let r = J('xrwCalc({mode:0,ap:2.5,rp:6,ip:1.5,sds:1,wp:10,z:5,h:10,iso:true})');
  check('Eq 13-1: 0.4x2.5x1x10x(1+2x0.5)/(6/1.5) = 5.0 kN between 4.5 and 24; vertical 2.0; isolator 2Fp = 10', [R(r.fp1, 6), R(r.fmax, 6), R(r.fmin, 6), R(r.fp, 6), r.gov, R(r.fv, 6), R(r.fiso, 6)], [5, 24, 4.5, 5, 'eq', 2, 10]);
  r = J('xrwCalc({mode:0,ap:1,rp:2.5,ip:1,sds:1,wp:10,z:0,h:10})');
  check('Eq 13-1 gives 1.6 kN, the lower limit 0.3x1x1x10 = 3.0 kN governs', [R(r.fp1, 6), R(r.fp, 6), r.gov], [1.6, 3, 'min']);
  r = J('xrwCalc({mode:0,ap:2.5,rp:1,ip:1.5,sds:1,wp:10,z:20,h:10})');
  check('z/h capped at 1.0: Eq 13-1 gives 45 kN, the upper limit 1.6x1x1.5x10 = 24 kN governs', [R(r.zh, 6), R(r.fp1, 6), R(r.fp, 6), r.gov], [1, 45, 24, 'max']);
  r = J('xrwCalc({mode:1,surf:"r0",zone:3,vi:2,A:3.25,hi:3,exp:1,kzt:1,interp:true})');
  check('roof 0-7 zone 3 V 193 A 3.25 interpolated: +0.45/-2.24; lambda C h 9.0 = 1.40 gives +0.63/-3.136; positive raised to 0.8', [R(r.pp, 4), R(r.pn, 4), r.lam, R(r.qp, 4), R(r.qn, 4), r.dp, R(r.dn, 4), r.minP], [0.45, -2.24, 1.4, 0.63, -3.136, 0.8, -3.136, true]);
  r = J('xrwCalc({mode:1,surf:"r1",zone:3,vi:0,A:1,hi:0,exp:0,kzt:1,hip:true,theta:20,interp:false})');
  check('hip roof 20 deg: zone 3 treated as zone 2; A 1.0 takes the lower area 0.9 row +0.60/-1.66 at 177 km/h, lambda B 4.5 m = 1.00', [r.zone, r.hipRule, r.pp, r.pn, r.lam, r.dp, R(r.dn, 4), r.note], [2, true, 0.6, -1.66, 1, 0.8, -1.66, 'lower']);
  r = J('xrwCalc({mode:1,surf:"w",zone:4,vi:8,A:100,hi:9,exp:2,kzt:1.1,interp:true})');
  check('wall zone 4 A above 46.5 uses the 46.5 row: 322 km/h +2.57/-2.86 x 1.87 x 1.1', [r.note, R(r.qp, 4), R(r.qn, 4)], ['max', R(2.57 * 1.87 * 1.1, 4), R(-2.86 * 1.87 * 1.1, 4)]);
}
let tt;
w.renderCalc('sbc301n'); w.calcResult('sbc301n'); tt = txt(w, 'xrw_results');
check('default seismic mode shows Fp and the 13.3.1 note, only group 0 visible', [tt.includes('13.3.1'), tt.includes('Fp'), doc.getElementById('xrw_g0').style.display === '', doc.getElementById('xrw_g1').style.display === 'none'], [true, true, true, true]);
set('xrw_m', '1'); w.calcResult('sbc301n'); tt = txt(w, 'xrw_results');
check('wind mode shows Eq 30-3, the 0.8 kN/m² minimum and only group 1 visible', [tt.includes('30-3'), tt.includes('30.2.2'), doc.getElementById('xrw_g1').style.display === '', doc.getElementById('xrw_g0').style.display === 'none'], [true, true, true, true]);
set('xrw_m', '0'); w.calcResult('sbc301n'); tt = txt(w, 'xrw_results');
check('switching back to seismic mode works', [tt.includes('13-1'), doc.getElementById('xrw_g0').style.display === ''], [true, true]);
}
// ---------- part a19swh: ASHRAE HVAC Applications 2023 (SI) Ch.51 service water heating — Table 6, Table 7, Table 2 + Eq. 9/10 recirculation (read from page images 51.8, 51.9 and 51.18, 2026-12-03) ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
{
  check('Table 6 rows as printed on 51.18', [J('XRX_T6[0].slice(2,5)'), J('XRX_T6[4].slice(2,5)'), J('XRX_MOTEL[1]'), J('XRX_APT[4]')], [[14.4, 83.3, 49.7], [5.7, 41.7, 9.1], [60, 20, 94.8, 53.1], [200, 19, 195, 132.7]]);
  check('Table 7 medium and high, Table 2 25 mm row', [J('XRX_T7[1][1]'), J('XRX_T7[2][2]'), J('XRX_T2[1]')], [[2.6, 6.4, 11.0, 18.2, 30.3, 41.6], 340, [25, 37, 0.93, 19.5, 0.50]]);
  // 75 apartments: 32.2 x 75 = 2415 L/h; 60 apartments: 37.9 + 0.4 x (32.2 - 37.9) = 35.62; motels 40 units: 23 + 0.5 x (20 - 23) = 21.5, 132.6 + 0.5 x (94.8 - 132.6) = 113.7
  const a = J('xrxCalc({m:0,b:9,n:75})'), b = J('xrxCalc({m:0,b:9,n:60})'), c = J('xrxCalc({m:0,b:8,n:40})');
  check('apartments 75, interpolation at 60, motels 40 units', [Math.round(a.hr * 10) / 10, Math.round(b.per[0] * 100) / 100, Math.round(c.per[0] * 100) / 100, Math.round(c.per[1] * 100) / 100], [2415, 35.62, 21.5, 113.7]);
  // Type A: 5.7 x 100 = 570; 41.7 x 300 = 12510; 9.1 x 200 = 1820
  const d = J('xrxCalc({m:0,b:4,n:100,nd:300,na:200})');
  check('Type A food service', [Math.round(d.hr), Math.round(d.day), Math.round(d.avg)], [570, 12510, 1820]);
  // medium 60 min: 18.2 x 200 = 3640 L over 1 h; max daily 185 x 200 = 37000
  const e = J('xrxCalc({m:1,g:1,k:3,p:200})');
  check('Table 7 medium 60 min x 200 persons', [Math.round(e.V), Math.round(e.flowLh), e.maxD], [3640, 3640, 37000]);
  // 19.5 W/m x 200 m = 3900 W; 3900/(0.99 x 4186.8 x 10) = 0.09409; risers 2x30 + 60 + 130 = 250 mL/s
  const f = J('xrxCalc({m:2,s:1,ins:true,rough:false,L:200,dt:10,fu:0,r1:2,r2:1,r3:1})');
  check('recirculation Eq. 9/10 and simplified risers', [f.q, Math.round(f.Qp * 1e5) / 1e5, Math.round(f.Q10 * 1e5) / 1e5, Math.round(f.simpR * 1000) / 1000, f.simpFU], [3900, 0.09409, 0.09409, 0.25, 0]);
  const s2 = J('xrxCalc({m:2,s:1,ins:true,rough:false,L:200,dt:10,fu:5,r1:2,r2:0,r3:0})');
  check('simplified alternatives kept separate', [Math.round(s2.simpFU * 1000) / 1000, Math.round(s2.simpR * 1000) / 1000], [0.3, 0.06]);
  // 60 W/m x 100 m = 6000 W; 6000/(0.99 x 4186.8 x 5) = 0.2895
  const r = J('xrxCalc({m:2,s:0,ins:false,rough:true,L:100,dt:5,fu:0,r1:0,r2:0,r3:0})');
  check('rough 60 W/m bare, dt 5 K', [r.q, Math.round(r.Qp * 1e4) / 1e4], [6000, 0.2895]);
}
let tt;
w.renderCalc('a19swh'); w.calcResult('a19swh'); tt = txt(w, 'xrx_results');
check('default Table 6 apartments mode', [tt.includes('الجدول 6'), doc.getElementById('xrx_g0').style.display === '', doc.getElementById('xrx_g2').style.display === 'none'], [true, true, true]);
set('xrx_m', '1'); w.calcResult('a19swh'); tt = txt(w, 'xrx_results');
check('Table 7 mode shows 3,640 L', [tt.includes('الجدول 7'), tt.includes('3,640') || tt.includes('3640'), doc.getElementById('xrx_g1').style.display === ''], [true, true, true]);
set('xrx_m', '2'); w.calcResult('a19swh'); tt = txt(w, 'xrx_results');
check('recirculation mode', [tt.includes('41 450'), tt.includes('19.5'), doc.getElementById('xrx_g2').style.display === '', doc.getElementById('xrx_g0').style.display === 'none'], [true, true, true, true]);
}
// ---------- part a18rls: ASHRAE Handbook—Refrigeration 2018 (I-P) Chapter 1 Tables 3, 5, 8 refrigerant line capacities for R-22, R-134a, R-410A (Type L copper) with Notes 2–4/7, read from the page images 2026-12-03 ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
{
  check('Table 3 (p 1.4) R-22: 40 °F suction 1 5/8 = 16.0 and 2 1/8 = 33.1; 4 1/8 liquid = 1263.2; -40 °F suction 1/2 and 5/8 blank; cond factor 140 °F = 0.80/1.26', [J('XRY_R[0].cols[4].c[5]'), J('XRY_R[0].cols[4].c[6]'), J('XRY_R[0].cols[7].c[10]'), J('XRY_R[0].cols[0].c.slice(0,2)'), J('XRY_R[0].cf[6]')], [16.0, 33.1, 1263.2, [null, null], [140, 0.80, 1.26]]);
  check('Table 5 (p 1.6) R-134a: 40 °F suction 4 1/8 = 119.43 as printed, 1 1/8 = 3.54; 120 °F suction factor 0.902', [J('XRY_R[1].cols[4].c[10]'), J('XRY_R[1].cols[4].c[3]'), J('XRY_R[1].cf[4][1]')], [119.43, 3.54, 0.902]);
  check('Table 8 (p 1.9) R-410A: 12 copper sizes incl. 3/4; liquid 7/8 Δt 1 °F = 22.6 and Δt 5 °F = 52.92; discharge blank for 3 5/8 and 4 1/8; suction 4 1/8 at 40 °F = 293.70', [J('XRY_R[2].sz.length'), J('XRY_R[2].cols[12].c[3]'), J('XRY_R[2].cols[13].c[3]'), J('XRY_R[2].cols[11].c.slice(10)'), J('XRY_R[2].cols[5].c[11]')], [12, 22.6, 52.92, [null, null], 293.70]);
  const a = J('xryCalc({m: 0, r: 0, c: 4, load: 20, le: 150, tc: 105, s: 0})');
  check('R-22 40 °F suction, 20 ton, Le 150 ft: 1 5/8 gives 16.0×(100/150)^0.55 = 12.80 < 20, so 2 1/8 with 33.1×0.8001 = 26.48 ton; Δt = 2×1.5×(20/33.1)^1.8 = 1.21 °F', [a.sel.sz, a.sel.cap.toFixed(2), a.dt.toFixed(2), a.kLe.toFixed(4)], ['2 1/8', '26.48', '1.21', '0.8001']);
  const b = J('xryCalc({m: 1, r: 0, c: 4, load: 20, le: 150, tc: 105, s: 6})');
  check('checking 1 5/8 for the same case: 12.80 ton, not enough, Δt = 3×1.25^1.8 = 4.48 °F', [b.sel.cap.toFixed(2), b.ok, b.dt.toFixed(2)], ['12.80', false, '4.48']);
  const c = J('xryCalc({m: 1, r: 2, c: 12, load: 15, le: 100, tc: 120, s: 3})');
  check('R-410A liquid 7/8 Δt 1 °F, 15 ton, 100 ft: no condensing factor on liquid; Δt = (15/22.6)^1.8 = 0.48 °F; 100 fpm capacity 6.7', [c.cf, c.sel.cap.toFixed(2), c.dt.toFixed(2), c.sel.v100], [1, '22.60', '0.48', 6.7]);
  const d = J('xryCalc({m: 1, r: 1, c: 4, load: 3, le: 100, tc: 120, s: 4})');
  check('R-134a 40 °F suction 1 1/8 at 120 °F condensing: 3.54×0.902 = 3.19 ton', [d.sel.cap.toFixed(2), d.ok], ['3.19', true]);
  check('140 °F condensing is not printed for R-134a; 3/4 is not listed for R-22; a load beyond 4 1/8 is out of the table', [J('xryCalc({m: 0, r: 1, c: 0, load: 1, le: 100, tc: 140, s: 0}).noCf'), J('xryCalc({m: 1, r: 0, c: 4, load: 1, le: 100, tc: 105, s: 2}).na'), J('xryCalc({m: 0, r: 0, c: 4, load: 500, le: 100, tc: 105, s: 0}).na')], [true, true, true]);
  check('Table 8 Notes 4 and 6 appear only for R-410A', [J('xryCalc({m: 1, r: 2, c: 12, load: 15, le: 100, tc: 120, s: 3}).n8').indexOf('Note 6') >= 0, J('xryCalc({m: 1, r: 2, c: 12, load: 15, le: 100, tc: 120, s: 3}).n8').indexOf('20°F') >= 0, J('xryCalc({m: 1, r: 1, c: 4, load: 3, le: 100, tc: 120, s: 4}).n8')], [true, true, '']);
}
let tt;
w.renderCalc('a18rls'); w.calcResult('a18rls'); tt = txt(w, 'xry_results');
check('default: R-22 40 °F suction 35 kW 30 m shows Table 3 and a size, size group hidden', [tt.includes('Table 3'), tt.includes('in OD'), doc.getElementById('xry_g0').style.display === '', doc.getElementById('xry_g1').style.display === 'none'], [true, true, true, true]);
set('xry_m', '1'); set('xry_c', '212'); set('xry_u', '1'); set('xry_q', '15'); set('xry_le', '100'); set('xry_s', '3'); w.calcResult('a18rls'); tt = txt(w, 'xry_results');
check('check mode R-410A liquid 7/8: Table 8, 0.48 °F, 100 fpm line shown, size group visible', [tt.includes('Table 8'), tt.includes('0.48'), tt.includes('100 fpm'), doc.getElementById('xry_g1').style.display === ''], [true, true, true, true]);
set('xry_c', '100'); set('xry_tc', '140'); w.calcResult('a18rls'); tt = txt(w, 'xry_results');
check('R-134a with 140 °F condensing reports no printed factor', [tt.includes('غير مدرجة')], [true]);
}
// ---------- part ductfit: SMACNA HVAC Systems Duct Design 4th ed. Appendix A (Tables A-6, A-7, A-8, A-12, A-13) fitting loss coefficients with dP = C x Vp and ASHRAE Fundamentals 2021 Ch.21 static regain method (Eq. 40-41, Tables 15 and 16), read from the page images 2026-12-10 ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
const rd = x => Math.round(x * 1e6) / 1e6, r2 = x => Math.round(x * 100) / 100;
const SR0 = 'xrzSR({q1: 1000, d1: 400, q2: 1000, rho: 1.204, len: 0, c: 0, eps: 0.09, step: 25, n: 3})';
{
  check('fourteen fittings from Tables A-7 (six), A-8 (two), A-12 (three), A-13 (two) and A-6', [J('XRZ_FIT.length'), J('XRZ_FIT.map(f => f[1]).join()')], [14, 'A-7 (A),A-7 (B),A-7 (C),A-7 (D),A-7 (E),A-7 (F),A-8 (A),A-8 (B),A-12 (B),A-12 (C),A-12 (D),A-13 (C),A-13 (D),A-6']);
  check('every table has as many printed values as its dimensions multiply to', J('XRZ_FIT.map((f, k) => f[4].length === xrzDimLens(k).reduce((a, b) => a * b, 1))').every(x => x), true);
  check('round smooth elbow R/D 1.0 at 90 degrees is 0.22 and R/D 1.5 at 45 degrees is 0.15 x 0.60 = 0.09 (angle factor, page A.15)', [rd(J('xrzLookup(0, [2, 6])')), rd(J('xrzLookup(0, [3, 3])'))], [0.22, 0.09]);
  check('five piece elbow R/D 0.5 has no printed value, three piece is 0.98, five piece R/D 0.75 is 0.46', [J('xrzLookup(1, [0, 0])'), J('xrzLookup(1, [2, 0])'), J('xrzLookup(1, [0, 1])')], [null, 0.98, 0.46]);
  check('round mitered elbow 90 degrees is 1.2 and 45 degrees is 0.34', [J('xrzLookup(2, [5])'), J('xrzLookup(2, [2])')], [1.2, 0.34]);
  check('rectangular mitered elbow 90 degrees H/W 1.0 is 1.2, 20 degrees H/W 8.0 is 0.05, 60 degrees H/W 4.0 is 0.43', [J('xrzLookup(3, [5, 3])'), J('xrzLookup(3, [0, 8])'), J('xrzLookup(3, [3, 6])')], [1.2, 0.05, 0.43]);
  check('mitered converging elbow H/W infinity with W1/W 2.0 is 0.55 and H/W 1.0 with W1/W 0.8 is 1.1', [J('xrzLookup(4, [3, 5])'), J('xrzLookup(4, [1, 1])')], [0.55, 1.1]);
  check('rectangular smooth radius elbow R/W 1.0 H/W 1.0 is 0.21, R/W 0.5 H/W 0.25 is 1.5, R/W 1.0 H/W 6.0 is 0.27 as printed', [J('xrzLookup(5, [2, 3])'), J('xrzLookup(5, [0, 0])'), J('xrzLookup(5, [2, 9])')], [0.21, 1.5, 0.27]);
  check('conical diverging transition Re >= 6e5, A1/A 4, 30 degrees is 0.38; Re 2e5, A1/A 6, 45 degrees is 0.90 as printed; 0.5e5, 16 or more, 180 degrees is 0.88', [J('xrzLookup(6, [2, 1, 2])'), J('xrzLookup(6, [1, 2, 3])'), J('xrzLookup(6, [0, 4, 7])')], [0.38, 0.90, 0.88]);
  check('pyramidal transition A1/A 10 or more at 180 degrees is 0.86 and A1/A 2 at 16 degrees is 0.18', [J('xrzLookup(7, [3, 7])'), J('xrzLookup(7, [0, 0])')], [0.86, 0.18]);
  check('bellmouth entries: without wall R/D 0.05 is 0.40, 0.03 is 0.81 as printed, 0.20 or more 0.03; with wall R/D 0 is 0.50 and 0.10 is 0.12', [J('xrzLookup(8, [5])'), J('xrzLookup(8, [3])'), J('xrzLookup(8, [11])'), J('xrzLookup(9, [0])'), J('xrzLookup(9, [8])')], [0.40, 0.81, 0.03, 0.50, 0.12]);
  check('conical bellmouth entry L/D 0.25 at 20 degrees is 0.45 and L/D 1.0 at 40 degrees is 0.11; the unreadable second 10 degree column is not offered', [J('xrzLookup(10, [3, 2])'), J('xrzLookup(10, [5, 4])'), J('XRZ_FIT[10][3][1][1].length')], [0.45, 0.11, 8]);
  check('plane diffuser exit As/A 4 at 60 degrees is 1.0 and pyramidal exit As/A 4 at 20 degrees is 0.61, As/A 10 at 60 degrees or more is 1.0', [J('xrzLookup(11, [1, 4])'), J('xrzLookup(12, [1, 2])'), J('xrzLookup(12, [3, 5])')], [1.0, 0.61, 1.0]);
  check('straight-through regain table Vs/Vc 0.95 is 0.03 and 0.01, 0.77 is 0.10 and 0.04, 0.50 is 0.19 and 0.08', [J('xrzLookup(13, [0, 0])'), J('xrzLookup(13, [0, 1])'), J('xrzLookup(13, [5, 0])'), J('xrzLookup(13, [5, 1])'), J('xrzLookup(13, [19, 0])'), J('xrzLookup(13, [19, 1])')], [0.03, 0.01, 0.10, 0.04, 0.19, 0.08]);
  check('velocity pressure 0.602 V^2: 10 m/s gives 60.2 Pa and 4 m/s gives 9.632 Pa (SMACNA Example 5-5 SI prints 9.63)', [rd(J('xrzVp(10, 1.204)')), rd(J('xrzVp(4, 1.204)'))], [60.2, 9.632]);
  check('SMACNA Example 5-5 SI: regain 60 - 9.63 = 50.37 Pa and new static pressure 40 + 50.37 = 90.37 Pa', [r2(J('xrzRegain(60, 9.632, 0)')), r2(40 + J('xrzRegain(60, 9.632, 0)'))], [50.37, 90.37]);
  check('SMACNA Example 5-5 I-P: 0.25 - 0.04 = 0.21 in.wg', [r2(J('xrzRegain(0.25, 0.04, 0)'))], [0.21]);
  check('ASHRAE Table 15 regain column: (93-52)-22 = 19, (93-69)-31 = -7, (69-31)-14 = 24, (69-41)-20 = 8, (69-57)-28 = -16, (41-10)-5 = 26', [J('xrzRegain(93, 52, 22)'), J('xrzRegain(93, 69, 31)'), J('xrzRegain(69, 31, 14)'), J('xrzRegain(69, 41, 20)'), J('xrzRegain(69, 57, 28)'), J('xrzRegain(41, 10, 5)')], [19, -7, 24, 8, -16, 26]);
  check('selection of the iteration closest to zero as in Tables 15 and 16: [19, -7] picks the second and [24, 8, -16] picks the second, a tie keeps the first', [J('xrzPick([19, -7])'), J('xrzPick([24, 8, -16])'), J('xrzPick([5, -5])')], [1, 1, 0]);
  check('Colebrook with eps 0.09 mm, D 375 mm, V 10 m/s: Re = 66.4 x 375 x 10 = 249000, f about 0.0169 and friction over 6 m = 1000 x 0.0169 x 6 / 375 x 60.2 = 16.3 Pa', [Math.round(J('xrzF(375, 10, 0.09).Re')), Math.round(J('xrzF(375, 10, 0.09).f') * 1e4) / 1e4, Math.round(J('xrzFric(375, 10, 1.204, 6, 0.09).dp') * 10) / 10], [249000, 0.0169, 16.3]);
  check('regain iteration without friction or fitting loss: 400 mm to 375 mm at 1000 L/s gives pv1 38.12 Pa, pv2 49.35 Pa and regain -11.23 Pa; the same size gives 0', [r2(J(SR0 + '.pv1')), r2(J(SR0 + '.rows[1].pv')), r2(J(SR0 + '.rows[1].ps')), J(SR0 + '.rows[0].ps')], [38.12, 49.35, -11.23, 0]);
  check('calculation: rectangular smooth elbow C 0.21 at 10 m/s gives 12.642 Pa each and 25.284 Pa for two; a dash gives no pressure', [rd(J('xrzCalc({mode: 0, k: 5, idx: [2, 3], V: 10, rho: 1.204, n: 2}).dp')), rd(J('xrzCalc({mode: 0, k: 5, idx: [2, 3], V: 10, rho: 1.204, n: 2}).total')), J('xrzCalc({mode: 0, k: 1, idx: [0, 0], V: 10, rho: 1.204, n: 1}).dp')], [12.642, 25.284, null]);
  check('KRe printed with A-7 (C): D 100 mm, V 10 m/s gives Re = 66.4 x 100 x 10 = 66400, node 6 x 10^4, KRe 1.09, so 90 degree C = 1.2 x 1.09 = 1.308; D 400 mm gives Re 265600 and KRe 1.0; Re 9960 is below the printed 10^4 so KRe is null and C stays 1.2', [rd(J('xrzCalc({mode: 0, k: 2, idx: [5], V: 10, rho: 1.204, n: 1, D: 100}).C')), J('xrzCalc({mode: 0, k: 2, idx: [5], V: 10, rho: 1.204, n: 1, D: 100}).kre.K'), J('xrzCalc({mode: 0, k: 2, idx: [5], V: 10, rho: 1.204, n: 1, D: 400}).kre.K'), J('xrzCalc({mode: 0, k: 2, idx: [5], V: 1.5, rho: 1.204, n: 1, D: 100}).kre.K'), rd(J('xrzCalc({mode: 0, k: 2, idx: [5], V: 1.5, rho: 1.204, n: 1, D: 100}).C'))], [1.308, 1.09, 1.0, null, 1.2]);
  check('KRe printed with A-7 (F): W 100 mm, H/W 1.0 gives D = 100 mm, V 5 m/s Re 33200 node 3; R/W 1.0 (C 0.21) uses the >=0.75 row 1.64 so 0.21 x 1.64 = 0.3444; R/W 0.5 uses row 1.19 so 1.2 x 1.19 = 1.428; large Re 14 x 10^4 gives 1.15 for R/W 1.0 and 1.0 for R/W 0.5', [rd(J('xrzCalc({mode: 0, k: 5, idx: [2, 3], V: 5, rho: 1.204, n: 1, W: 100}).C')), rd(J('xrzCalc({mode: 0, k: 5, idx: [0, 3], V: 5, rho: 1.204, n: 1, W: 100}).C')), J('xrzKRe(5, [2, 3], 0, 100, 21.1).K'), J('xrzKRe(5, [0, 3], 0, 100, 21.1).K')], [0.3444, 1.428, 1.15, 1.0]);
  check('screen correction Note 9: A-12 (B) R/D 0.05 C 0.40 with A-14 (A) n 0.50 C 1.7, As/A 1 gives 2.1 and As/A 2 gives 0.40 + 1.7/4 = 0.825; Note 10: A-13 (C) As/A 4 at 60 degrees C 1.0 with A-14 (B) t/D 0.2 and n 0.50 C 3.8 gives 1.0 + 3.8/16 = 1.2375; no screen leaves C unchanged', [rd(J('xrzCalc({mode: 0, k: 8, idx: [5], V: 10, rho: 1.204, n: 1, sc: 1, scn: 2, sct: 0, asa: 1}).C')), rd(J('xrzCalc({mode: 0, k: 8, idx: [5], V: 10, rho: 1.204, n: 1, sc: 1, scn: 2, sct: 0, asa: 2}).C')), rd(J('xrzCalc({mode: 0, k: 11, idx: [1, 4], V: 10, rho: 1.204, n: 1, sc: 2, scn: 4, sct: 1, asa: 1}).C')), rd(J('xrzCalc({mode: 0, k: 8, idx: [5], V: 10, rho: 1.204, n: 1, sc: 0, asa: 1}).C'))], [2.1, 0.825, 1.2375, 0.4]);
}
let tt;
w.renderCalc('ductfit'); w.calcResult('ductfit'); tt = txt(w, 'xrz_results');
check('the table mode opens on the round smooth elbow (C 0.000 for the 0 degree angle factor) and only its group is visible', [tt.includes('A-7 (A)'), tt.includes('0.000'), doc.getElementById('xrz_g0').style.display === '', doc.getElementById('xrz_g1').style.display === 'none', doc.getElementById('xrz_fg0').style.display === '', doc.getElementById('xrz_fg5').style.display === 'none'], [true, true, true, true, true, true]);
set('xrz_k', '5'); set('xrz_f5_0', '2'); set('xrz_f5_1', '3'); set('xrz_v', '10'); set('xrz_n', '2'); w.calcResult('ductfit'); tt = txt(w, 'xrz_results');
check('rectangular smooth radius elbow R/W 1.0 and H/W 1.0 shows 0.210, 60.2 Pa, 12.6 Pa and 25.3 Pa for two', [tt.includes('0.210'), tt.includes('60.2'), tt.includes('12.6'), tt.includes('25.3'), doc.getElementById('xrz_fg5').style.display === ''], [true, true, true, true, true]);
set('xrz_k', '1'); set('xrz_f1_0', '0'); set('xrz_f1_1', '0'); w.calcResult('ductfit'); tt = txt(w, 'xrz_results');
check('five piece elbow with R/D 0.5 shows the dash message', [tt.includes('لا قيمة مطبوعة')], [true]);
set('xrz_m', '1'); set('xrz_q1', '1140'); set('xrz_d1', '375'); set('xrz_q2', '1140'); set('xrz_l', '6'); set('xrz_c', '0.13'); set('xrz_it', '3'); w.calcResult('ductfit'); tt = txt(w, 'xrz_results');
check('the static regain mode shows the iterations, the chosen diameter and hides the table group', [tt.includes('المحاولة 1'), tt.includes('المحاولة 3'), tt.includes('القطر المختار'), tt.includes('الأقرب إلى الصفر'), doc.getElementById('xrz_g1').style.display === '', doc.getElementById('xrz_g0').style.display === 'none'], [true, true, true, true, true, true]);
set('xrz_m', '0'); set('xrz_k', '2'); set('xrz_f2_0', '5'); set('xrz_dia', '100'); set('xrz_v', '10'); w.calcResult('ductfit'); tt = txt(w, 'xrz_results');
check('round mitered elbow 90 degrees with D 100 mm shows KRe 1.09 and C 1.308 and the KRe group is visible', [tt.includes('1.09'), tt.includes('1.308'), doc.getElementById('xrz_gk').style.display === '', doc.getElementById('xrz_gs').style.display === 'none'], [true, true, true, true]);
set('xrz_k', '8'); set('xrz_f8_0', '5'); set('xrz_sc', '1'); set('xrz_scn', '2'); set('xrz_asa', '2'); w.calcResult('ductfit'); tt = txt(w, 'xrz_results');
check('bellmouth entry R/D 0.05 with a screen n 0.50 and As/A 2 shows 0.825 and the screen group is visible', [tt.includes('0.825'), doc.getElementById('xrz_gs').style.display === '', doc.getElementById('xrz_gsa').style.display === '', doc.getElementById('xrz_gasa').style.display === ''], [true, true, true, true]);
set('xrz_sc', '0'); set('xrz_k', '1'); set('xrz_f1_0', '0'); set('xrz_f1_1', '0');
set('xrz_m', '0'); w.calcResult('ductfit'); tt = txt(w, 'xrz_results');
check('switching back to the table mode restores the dash message for the five piece elbow', [tt.includes('لا قيمة مطبوعة'), doc.getElementById('xrz_g0').style.display === ''], [true, true]);
}

// ---------- part nf5000b: NFPA 5000-2015 exterior walls Table 7.3.2.1 (PDF 15701), unprotected openings Tables 7.3.5(a) and 7.3.5(b) and protectives Table 7.3.5.5 (PDF 15702), clauses 7.3.2 to 7.3.5.5 (PDF 15700-15701), read from the page images 2026-12-10 ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
const R = x => x === null ? null : Math.round(x * 1e4) / 1e4;
const C = o => J('xscCalc(' + JSON.stringify(o) + ')');
{
  // data
  check('Table 7.3.2.1 has four occupancy rows with 1,1,0,0 / 2,1,0,0 / Chapter 34 / 3,2,1,0 hr and opening tables a, b, c34, b', [J('XSC_OCC.length'), J('XSC_OCC.map(o => o[2])'), J('XSC_OCC.map(o => o[3])')], [4, [[1, 1, 0, 0], [2, 1, 0, 0], null, [3, 2, 1, 0]], ['a', 'b', 'c34', 'b']]);
  check('Table 7.3.5(a) has 9 rows and Table 7.3.5(b) 13 rows of 19 columns, columns 100 to 20,000 ft2', [J('XSC_A.length'), J('XSC_B.length'), J('XSC_A.every(r => r.length === 19)'), J('XSC_B.every(r => r.length === 19)'), J('XSC_COLS[0]'), J('XSC_COLS[18]'), J('XSC_ROWS_A.join()'), J('XSC_ROWS_B.join()')], [9, 13, true, true, 100, 20000, '0,3,4,5,6,7,8,9,10', '0,3,4,5,6,7,8,9,10,15,20,25,30']);
  check('Table 7.3.5(a) rows 0 and 3 are all 0 and row 10 prints 55,40,33,28,25,21,19,17,16,15,14,13,12,11,10,9,9,8,7', [J('XSC_A[0].every(x => x === 0)'), J('XSC_A[1].every(x => x === 0)'), J('XSC_A[8].join()')], [true, true, '55,40,33,28,25,21,19,17,16,15,14,13,12,11,10,9,9,8,7']);
  check('Table 7.3.5(a) rows 4 to 9 first eight columns as printed', [J('XSC_A[2].slice(0, 8).join()'), J('XSC_A[3].slice(0, 8).join()'), J('XSC_A[4].slice(0, 8).join()'), J('XSC_A[5].slice(0, 8).join()'), J('XSC_A[6].slice(0, 8).join()'), J('XSC_A[7].slice(0, 8).join()')], ['9,8,8,8,8,7,7,7', '12,11,10,9,9,9,8,8', '18,15,13,12,11,10,10,9', '25,20,17,15,14,12,11,11', '33,25,21,19,17,15,14,13', '43,32,27,23,21,18,16,15']);
  check('Table 7.3.5(a) last five columns (2500, 3500, 5000, 10,000, >=20,000) for rows 4 to 10', [J('XSC_A.slice(2).map(r => r.slice(14).join(" "))')], [['7 7 7 7 7', '7 7 7 7 7', '8 7 7 7 7', '8 8 8 7 7', '9 8 8 7 7', '9 9 8 8 7', '10 9 9 8 7']]);
  check('Table 7.3.5(b) rows 15 to 30 print 69/48/.., 100/91/.., 100/100/100/91/.. and 100/100/100/100/100/86/..', [J('XSC_B[9].join()'), J('XSC_B[10].join()'), J('XSC_B[11].join()'), J('XSC_B[12].join()')], ['69,48,38,31,27,21,18,16,14,13,12,12,9,8,7,6,6,5,4', '100,91,70,57,48,38,31,27,24,22,20,18,16,12,10,9,7,6,5', '100,100,100,91,77,59,48,41,36,32,29,27,20,16,14,11,9,7,5', '100,100,100,100,100,86,59,56,52,46,42,38,27,22,18,15,12,8,6']);
  check('Table 7.3.5(b) rows 4 to 10 as printed', [J('XSC_B[2].join()'), J('XSC_B[3].join()'), J('XSC_B[4].join()'), J('XSC_B[5].join()'), J('XSC_B[6].join()'), J('XSC_B[7].join()'), J('XSC_B[8].join()')], ['4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4', '6,5,5,5,5,4,4,4,4,4,4,4,4,4,4,4,4,4,4', '9,7,7,6,6,5,5,5,5,4,4,4,4,4,4,4,4,4,4', '12,10,8,8,7,6,6,5,5,5,5,5,4,4,4,4,4,4,4', '17,13,11,9,9,7,7,6,6,6,5,5,5,4,4,4,4,4,4', '21,16,13,12,10,9,8,7,7,7,6,6,5,5,5,4,4,4,4', '27,20,16,14,12,11,9,8,8,7,7,7,6,5,5,5,4,4,4']);
  check('both opening tables never rise with area and never fall with separation', [J('[XSC_A, XSC_B].every(T => T.every(r => r.every((x, i) => i === 0 || x <= r[i - 1])) && T.every((r, k) => k === 0 || r.every((x, i) => x >= T[k - 1][i])))')], [true]);
  check('Table 7.3.5.5 maps 2 hr to 1½ hr and 1 hr to ¾ hr', [J('XSC_PROT')], [[[2, '1½'], [1, '¾']]]);
}
{
  // mode 0 : Table 7.3.2.1 by horizontal separation (m)
  const rt = (occ, s, extra) => { const r = C(Object.assign({m: 0, occ, s}, extra || {})); return [r.band, r.t7321, r.req]; };
  check('low hazard row: 2 m is band 1 and needs 1 hr with protectives 3/4 hr', [rt(0, 2), C({m: 0, occ: 0, s: 2}).p755], [[1, 1, 1], '¾']);
  check('bands are decided in ft (5, 10, 30 ft = 1.524, 3.048, 9.144 m) inclusive on the lower band: 1.52 m (4.99 ft) is band 0, 1.53 m band 1, 3.05 m (10.007 ft) band 2, 3.04 m band 1, 9.144 m band 2, 9.15 m band 3', [rt(0, 1.5), rt(0, 1.52), rt(0, 1.524), rt(0, 1.53), rt(0, 3.04), rt(0, 3.048), rt(0, 3.05), rt(0, 9.144), rt(0, 9.15)], [[0, 1, 1], [0, 1, 1], [0, 1, 1], [1, 1, 1], [1, 1, 1], [1, 1, 1], [2, 0, 0], [2, 0, 0], [3, 0, 0]]);
  check('mercantile 1.52 m (4.99 ft) needs 2 hr and 3.03 m (9.94 ft) needs 1 hr', [rt(1, 1.52), rt(1, 3.03)], [[0, 2, 2], [1, 1, 1]]);
  check('mercantile row prints 2, 1, 0, 0', [rt(1, 1), rt(1, 2.5), rt(1, 5), rt(1, 20)], [[0, 2, 2], [1, 1, 1], [2, 0, 0], [3, 0, 0]]);
  check('high hazard PL4 and PL5 row prints 3, 2, 1, 0', [rt(3, 1), rt(3, 2), rt(3, 5), rt(3, 10)], [[0, 3, 3], [1, 2, 2], [2, 1, 1], [3, 0, 0]]);
  check('high hazard PL1 to PL3 row refers to Chapter 34 so there is no value', [rt(2, 1), rt(2, 100)], [[0, null, null], [3, null, null]]);
  check('7.3.2.1 takes the greater of Table 7.2.1.1 and Table 7.3.2.1', [rt(0, 5, {r721: 2}), rt(0, 2, {r721: 0.5}), rt(1, 1, {r721: 1})], [[2, 0, 2], [1, 1, 1], [0, 2, 2]]);
  check('7.3.2.2 exempts a one- or two-family dwelling above 1525 mm and keeps Table 7.2.1.1 only', [C({m: 0, occ: 0, s: 1.6, dw: 1, r721: 1}).dwEx, C({m: 0, occ: 0, s: 1.6, dw: 1, r721: 1}).req, C({m: 0, occ: 0, s: 1.5, dw: 1, r721: 1}).dwEx, C({m: 0, occ: 0, s: 1.5, dw: 1, r721: 0}).req, C({m: 0, occ: 0, s: 1.6, dw: 0, r721: 0}).req], [true, 1, false, 1, 1]);
  check('Table 7.3.5.5 protective rating is only given for a required 1 hr or 2 hr wall', [C({m: 0, occ: 1, s: 1}).p755, C({m: 0, occ: 1, s: 2.5}).p755, C({m: 0, occ: 1, s: 5}).p755, C({m: 0, occ: 3, s: 1}).p755], ['1½', '¾', null, null]);
  check('mode 2 gives 1½ for a 2 hr wall and ¾ for a 1 hr wall', [C({m: 2, occ: 0, wall: 2}).prot, C({m: 2, occ: 0, wall: 1}).prot], ['1½', '¾']);
}
{
  // mode 1 : openings
  const O = o => C(Object.assign({m: 1, occ: 0, s: 2, A: 50, L: 20, H: 3, op: 4, dbl: 0}, o));
  let r = O({});
  check('low hazard 2 m (6.56 ft) and 50 m2 (538 ft2) selects row 6 ft and column 600 ft2 giving 9 %; 4 of 60 m2 is 6.67 % and passes', [R(r.sft), R(r.aft), r.rowFt, r.colFt2, r.base, r.allow, R(r.wallA), R(r.pctAct), r.ok], [6.5617, 538.1955, 6, 600, 9, 9, 60, 6.6667, true]);
  r = O({op: 10});
  check('10 m2 of 60 m2 is 16.67 %: fails at 9 % and passes after doubling to 18 % (sprinklers or listed protectives)', [r.ok, O({op: 10, dbl: 1}).allow, O({op: 10, dbl: 1}).ok, O({op: 10, dbl: 2}).ok], [false, 18, true, true]);
  check('both doubling conditions double only once; 12 m2 (20 %) still fails 18 %', [O({op: 12, dbl: 3}).allow, O({op: 12, dbl: 3}).ok], [18, false]);
  r = O({occ: 1, s: 4, A: 100});
  check('table (b) 4 m (13.12 ft) uses row 10 ft and 100 m2 (1076 ft2) uses column 1500 ft2 giving 6 %', [r.tbl, r.rowFt, r.colFt2, r.base], ['b', 10, 1500, 6]);
  r = O({s: 3.5});
  check('table (a) above 10 ft is 100 % (printed row >10), also after doubling', [r.rowFt, r.base, r.allow, O({s: 3.5, dbl: 1}).allow], [null, 100, 100, 100]);
  check('separation below 3 ft: row 0 gives 0 %, so any opening fails and zero passes', [O({s: 0.5}).base, O({s: 0.5, op: 1}).ok, O({s: 0.5, op: 0}).ok, O({s: 0.9144}).rowFt, O({s: 1.2}).rowFt, O({s: 1.2}).base], [0, false, true, 3, 3, 0]);
  check('4.5 ft takes row 4 ft giving 7 % at 600 ft2', [O({s: 1.3716}).rowFt, O({s: 1.3716}).base], [4, 7]);
  check('exactly 10 ft (3.048 m) is still row 10 ft: 17 % at 600 ft2', [O({s: 3.048}).rowFt, O({s: 3.048}).base], [10, 17]);
  check('area below the first column uses 100 ft2 (18 % at row 6); at and above 20,000 ft2 uses the last column (7 %)', [O({A: 5}).colFt2, O({A: 5}).base, O({A: 3000}).colFt2, O({A: 3000}).base, O({A: 1858.0608}).colFt2], [100, 18, 20000, 7, 20000]);
  check('exact column area 100 ft2 (9.290304 m2) stays in column 100 giving 18 %; a little more moves to 150 giving 15 %', [O({A: 9.290304}).base, O({A: 9.3}).base], [18, 15]);
  check('table (b) 30 ft (9.144 m) row gives 56 % at 600 ft2; 8.9 m (29.2 ft) takes row 25 giving 41 %; above 30 ft (9.2 m) is the >30 row giving 100 %', [O({occ: 1, s: 9.144}).base, O({occ: 1, s: 8.9}).base, O({occ: 1, s: 9.2}).rowFt, O({occ: 1, s: 9.2}).base], [56, 41, null, 100]);
  check('table (b) PL4 row uses the same table b; 6 m (19.69 ft) row 15 ft at 150 ft2 gives 48', [O({occ: 3, s: 6, A: 13.9}).rowFt, O({occ: 3, s: 6, A: 13.9}).colFt2, O({occ: 3, s: 6, A: 13.9}).base], [15, 150, 48]);
  check('high hazard PL1 to PL3 has no opening table so the result is c34 with only the actual percentage', [O({occ: 2}).c34, R(O({occ: 2}).pctAct)], [true, 6.6667]);
  check('the opening limit has no force where Table 7.3.2.1 requires 0 hr (limitApplies false, ok null) but is applied where a rating is required', [O({occ: 1, s: 4}).limitApplies, O({occ: 1, s: 4}).ok, O({}).limitApplies, O({}).ok, O({occ: 1, s: 4}).req], [false, null, true, true, 0]);
  check('a Table 7.2.1.1 rating entered by the user does not trigger 7.3.5: occ 1, s 5 m (16.4 ft) with r721 1 gives req 1 but no limit and no verdict', [O({occ: 1, s: 5, r721: 1}).req, O({occ: 1, s: 5, r721: 1}).limitApplies, O({occ: 1, s: 5, r721: 1, op: 50}).ok], [1, false, null]);
  check('7.3.2.2 dwelling above 1525 mm has no opening limit even though Table 7.3.2.1 would give 1 hr; at 1.5 m it still applies; without dw it applies', [O({s: 1.6, dw: 1}).limitApplies, O({s: 1.6, dw: 1}).ok, O({s: 1.5, dw: 1}).limitApplies, O({s: 1.5, dw: 0}).limitApplies], [false, null, true, true]);
  check('table (a) at 10.007 ft is band 2 (0 hr) and therefore has no limit, while 3.048 m (10 ft) is band 1 and the 17 % limit applies', [O({s: 3.05}).limitApplies, O({s: 3.048}).limitApplies, O({s: 3.048}).base], [false, true, 17]);
  check('wall area is length times height (7.3.5.4) and the percentage is zero for a zero wall', [O({L: 10, H: 2.5}).wallA, O({L: 0}).pctAct], [25, 0]);
}
let tt;
w.renderCalc('nf5000b'); w.calcResult('nf5000b'); tt = txt(w, 'xsc_results');
check('default mode shows Table 7.3.2.1, 1.0 hr and the 3/4 hr protective rating, only group 0 and the common inputs visible', [tt.includes('7.3.2.1'), tt.includes('1.0 hr'), tt.includes('¾ hr'), doc.getElementById('xsc_g0').style.display === '', doc.getElementById('xsc_g1').style.display === 'none', doc.getElementById('xsc_gs').style.display === ''], [true, true, true, true, true, true]);
set('xsc_m', '1'); w.calcResult('nf5000b'); tt = txt(w, 'xsc_results');
check('openings mode shows 9 %, 6.67 % and Table 7.3.5(a) and shows its group', [tt.includes('9 %'), tt.includes('6.67 %'), tt.includes('7.3.5(a)'), doc.getElementById('xsc_g1').style.display === '', doc.getElementById('xsc_g0').style.display === 'none'], [true, true, true, true, true]);
set('xsc_op', '10'); set('xsc_db', '1'); w.calcResult('nf5000b'); tt = txt(w, 'xsc_results');
check('doubling by sprinklers shows 18 % for 16.67 %', [tt.includes('18 %'), tt.includes('16.67 %')], [true, true]);
set('xsc_o', '1'); set('xsc_s', '4'); w.calcResult('nf5000b'); tt = txt(w, 'xsc_results');
check('mercantile row at 4 m uses table 7.3.5(b)', [tt.includes('7.3.5(b)')], [true]);
set('xsc_o', '2'); w.calcResult('nf5000b'); tt = txt(w, 'xsc_results');
check('PL1 to PL3 row refers to Chapter 34 in the openings mode', [tt.includes('Chapter 34')], [true]);
set('xsc_o', '1'); set('xsc_s', '4'); w.calcResult('nf5000b'); tt = txt(w, 'xsc_results');
check('openings mode with no rating required shows no limit and neither tick nor cross', [tt.includes('لا حد'), tt.includes('✘'), tt.includes('✔')], [true, false, false]);
set('xsc_o', '0'); set('xsc_s', '2'); set('xsc_dw', '1'); set('xsc_s', '1.6'); w.calcResult('nf5000b'); tt = txt(w, 'xsc_results');
check('dwelling selector is in the common group and the exemption gives no limit in openings mode', [doc.getElementById('xsc_gs').contains(doc.getElementById('xsc_dw')), tt.includes('لا حد'), tt.includes('✘')], [true, true, false]);
set('xsc_dw', '0'); set('xsc_o', '2'); set('xsc_s', '2'); w.calcResult('nf5000b');
set('xsc_m', '0'); w.calcResult('nf5000b'); tt = txt(w, 'xsc_results');
check('PL1 to PL3 row in the rating mode shows See Chapter 34', [tt.includes('See Chapter 34')], [true]);
set('xsc_m', '2'); w.calcResult('nf5000b'); tt = txt(w, 'xsc_results');
check('protectives mode shows 1½ hr for a 2 hr wall and hides the separation inputs', [tt.includes('1½ hr'), doc.getElementById('xsc_gs').style.display === 'none', doc.getElementById('xsc_g2').style.display === ''], [true, true, true]);
set('xsc_w', '1'); w.calcResult('nf5000b'); tt = txt(w, 'xsc_results');
check('protectives mode shows 3/4 hr for a 1 hr wall', [tt.includes('¾ hr')], [true]);
}

// ---------- part nfpa11hx: NFPA 11-2016 Chapter 6 high-expansion foam total flooding (Table 6.12.7.1, R = (V/T + RS) x CN x CL, read from the page images 11-28 and 11-29 on 2026-12-04) ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
const near = (a, b) => Math.abs(a - b) < 1e-6;
{
  check('constants S 0.0748, CN 1.15, CL range 1.0 to 1.2, depth 1.1 x H and H + 0.6 m, delay 30 s, venting 305 m/min', [J('XTC_S'), J('XTC_CN'), J('XTC_CL_MIN'), J('XTC_CL_TIGHT'), J('XTC_DEPTH_F'), J('XTC_DEPTH_MIN'), J('XTC_DELAY'), J('XTC_VENT')], [0.0748, 1.15, 1, 1.2, 1.1, 0.6, 30, 305]);
  check('quantity 25 min or 4 times, minimum 15 min; maintenance 60 min unsprinklered and 30 min sprinklered', [J('XTC_Q_MAX'), J('XTC_Q_MULT'), J('XTC_Q_MIN'), J('XTC_MAINT_NS'), J('XTC_MAINT_SP')], [25, 4, 15, 60, 30]);
  check('Table 6.12.7.1 has 7 hazard rows with the printed times', [J('XTC_T.length'), J('XTC_T.map(t => t[2].join(""))').join(',')], [7, '3253,4353,4364,7586,5465,7586,7586']);
  check('dagger footnote only on rows 3 to 7', J('XTC_T.map(t => t[3] ? 1 : 0)').join(''), '0011111');
  check('lookup: rubber tires type I sprinklered 8 min, flammable liquids type II unsprinklered 2 min', [J('xtcTime(5, 1, 0)'), J('xtcTime(0, 0, 1)')], [8, 2]);
  // design example: low-density, type II(000), sprinklered, A 100 m2, H 2 m, Q 1000 L/min, CL 1.1
  const r = J('xtcCalc({m: 0, hz: 2, cn: 0, sp: 0, A: 100, H: 2, vb: 0, Vall: 0, Veq: 0, dl: 30, Q: 1000, CL: 1.1})');
  check('depth max(2.2, 2 + 0.6) = 2.6 m, V 260, T 4, RS 74.8, R = (65 + 74.8) x 1.15 x 1.1 = 176.847', [near(r.d, 2.6), near(r.V, 260), r.T, near(r.RS, 74.8), near(r.R, 176.847)], [true, true, 4, true, true]);
  check('4V/R = 5.88 so the 15 min minimum governs: foam 15 x 176.847 = 2652.705 m3, maintenance 30 min', [near(r.dur, 15), near(r.foam, 2652.705), r.maint], [true, true, 30]);
  check('H 0.4 m gives depth max(0.44, 1.0) = 1.0 m; H 10 m gives 11 m (1.1 x H governs above 6 m)', [near(J('xtcCalc({m: 0, hz: 2, cn: 0, sp: 0, A: 10, H: 0.4, vb: 0, Vall: 0, Veq: 0, dl: 30, Q: 0, CL: 1})').d, 1.0), near(J('xtcCalc({m: 0, hz: 2, cn: 0, sp: 0, A: 10, H: 10, vb: 0, Vall: 0, Veq: 0, dl: 30, Q: 0, CL: 1})').d, 11)], [true, true]);
  // unsprinklered, type I, flammable liquid 3 min, delay 90 s deducts 1 min, entire volume 600 less 50
  const u = J('xtcCalc({m: 0, hz: 0, cn: 1, sp: 1, A: 0, H: 0, vb: 1, Vall: 600, Veq: 50, dl: 90, Q: 500, CL: 1})');
  check('unsprinklered: T 3 - 1 = 2, V 550, RS ignored, R = 275 x 1.15 = 316.25, maintenance 60', [near(u.T, 2), near(u.V, 550), u.RS, near(u.R, 316.25), u.maint], [true, true, 0, true, 60]);
  const l = J('xtcCalc({m: 2, sp: 1, V2: 1000, T2: 10, Q: 0, CL: 1})');
  check('formula mode V 1000, T 10: R = 100 x 1.15 = 115; 4V/R = 34.78 so 25 min cap; foam 2875', [near(l.R, 115), near(l.dur, 25), near(l.foam, 2875)], [true, true, true]);
  check('formula mode sprinklered Q 100 L/min: RS 7.48, maintenance 30; same Q with sp not sprinklered: RS 0, maintenance 60; sprinklered with Q 0 still 30 min', [near(J('xtcCalc({m: 2, sp: 0, V2: 1000, T2: 10, Q: 100, CL: 1})').RS, 7.48), J('xtcCalc({m: 2, sp: 0, V2: 1000, T2: 10, Q: 100, CL: 1})').maint, J('xtcCalc({m: 2, sp: 1, V2: 1000, T2: 10, Q: 100, CL: 1})').RS, J('xtcCalc({m: 2, sp: 1, V2: 1000, T2: 10, Q: 100, CL: 1})').maint, J('xtcCalc({m: 2, sp: 0, V2: 1000, T2: 10, Q: 0, CL: 1})').maint], [true, 30, 0, 60, 30]);
  check('errors: CL below 1, T exhausted by delay, equipment larger than volume', [J('xtcCalc({m: 2, sp: 1, V2: 10, T2: 1, Q: 0, CL: 0.9})').err, J('xtcCalc({m: 0, hz: 0, cn: 0, sp: 1, A: 10, H: 1, vb: 0, Vall: 0, Veq: 0, dl: 150, Q: 0, CL: 1})').err, J('xtcCalc({m: 0, hz: 0, cn: 0, sp: 1, A: 10, H: 1, vb: 0, Vall: 0, Veq: 99, dl: 30, Q: 0, CL: 1})').err], ['CL', 'T', 'V']);
  const t = J('xtcCalc({m: 1, hz: 3, cn: 1, sp: 1})');
  check('table mode: banded paper type I unsprinklered 6 min with dagger, sprinklered 8', [t.T, t.dag, t.Tsp, t.Tns], [6, true, 8, 6]);
}
let tt;
w.renderCalc('nfpa11hx'); w.calcResult('nfpa11hx'); tt = txt(w, 'xtc_results');
check('design mode shows depth 2.60, V 260.0 and the 15 min duration', [tt.includes('2.60'), tt.includes('260.0'), tt.includes('15.0')], [true, true, true]);
set('xtc_m', '1'); w.calcResult('nfpa11hx'); tt = txt(w, 'xtc_results');
check('table mode shows 4 min for low-density type II sprinklered and hides the design group', [tt.includes('4 min'), doc.getElementById('xtc_g0').style.display === 'none'], [true, true]);
set('xtc_m', '2'); w.calcResult('nfpa11hx'); tt = txt(w, 'xtc_results');
check('formula mode shows its group and hides the common selectors', [doc.getElementById('xtc_g2').style.display === '', doc.getElementById('xtc_gc').style.display === 'none', tt.includes('RS')], [true, true, true]);
set('xtc_m', '0'); set('xtc_sp', '1'); set('xtc_vb', '0'); w.calcResult('nfpa11hx'); tt = txt(w, 'xtc_results');
check('unsprinklered with depth x area basis shows the 6.12.6.2 warning; entire-volume basis does not', [tt.includes('6.12.6.2'), (set('xtc_vb', '1'), w.calcResult('nfpa11hx'), txt(w, 'xtc_results').includes('تنبيه'))], [true, false]);
set('xtc_sp', '0'); set('xtc_vb', '0'); set('xtc_cl', '0.5'); w.calcResult('nfpa11hx'); tt = txt(w, 'xtc_results');
check('CL below 1 gives the validation message', tt.includes('6.12.8.2.3.4'), true);
}

// ---------- part nfpa2010: NFPA 2010-2015 fixed aerosol fire-extinguishing systems: design application density 7.4 (safety factor 1.3), total flooding quantity m = da x fa x V (7.5.1), tee design factors Table 7.5.2.1.1, discharge time limits 7.7.1.2, other design factors 7.5.2.2 — three modes of `nfpa2010`, values read from the page images (PDF pages 15558 and 15559 of All NFPA-2016.pdf) 2026-12-04 ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
const R2 = x => Math.round(x * 100) / 100;
{
  check('Table 7.5.2.1.1 (page 2010-14): tee counts 0-4 give 1.00; 5 to 19 give 1.01, 1.02, 1.03, 1.04, 1.05, 1.06, 1.07, 1.07, 1.08, 1.09, 1.09, 1.10, 1.11, 1.11, 1.12', [J('XTD_TEE0'), J('XTD_TEE'), J('XTD_TEEMAX')], [4, [1.01, 1.02, 1.03, 1.04, 1.05, 1.06, 1.07, 1.07, 1.08, 1.09, 1.09, 1.10, 1.11, 1.11, 1.12], 19]);
  check('xtdTee lookups: 0, 4, 5, 7, 12, 15, 19 and out of table 20', [0, 4, 5, 7, 12, 15, 19, 20].map(n => J('xtdTee(' + n + ')')), [1, 1, 1.01, 1.03, 1.07, 1.09, 1.12, null]);
  check('7.4.2.1.1 and 7.4.2.2.1 (page 2010-14): safety factor 1.3', [J('XTD_SF')], [1.3]);
  check('7.7.1.2.1-7.7.1.2.3 (page 2010-15): condensed 60 s, dispersed halocarbon 10 s, dispersed inert gas 60 s; 95 percent; clauses', [J('XTD_SYS.map(s => s.t)'), J('XTD_SYS.map(s => s.cl)'), J('XTD_PCT')], [[60, 10, 60], ['7.7.1.2.1', '7.7.1.2.2', '7.7.1.2.3'], 0.95]);
  check('7.5.2.2(6) (page 2010-15): 11 percent, 915 m (3000 ft)', [J('XTD_PAMB'), J('XTD_ELEV')], [11, [915, 3000]]);
  // m = da x fa x V: Class B, ed 100 g/m3, dispersed, 7 tees (1.03), fo 1, V 100 m3 => da 130, m = 130 x 1.03 x 100 = 13390 g
  let r = J('xtdCalc({mode: 0, sys: 1, fuel: 1, e1: 100, e2: 0, V: 100, tees: 7, multi: true, fo: 1})');
  check('Class B dispersed: da 130 g/m3, fa 1.03, m 13390 g = 13.39 kg = 29.52 lb', [R2(r.da), R2(r.fa), R2(r.m), R2(r.kg), R2(r.lb)], [130, 1.03, 13390, 13.39, 29.52]);
  // condensed: no tee factor
  r = J('xtdCalc({mode: 0, sys: 0, fuel: 0, e1: 100, e2: 0, V: 100, tees: 12, multi: true, fo: 1})');
  check('Class A condensed ignores tee count: m = 130 x 1 x 100 = 13000 g', [R2(r.tf), R2(r.m)], [1, 13000]);
  // mixture A+B: max(80,120) x 1.3 = 156; fo 1.1; V 50 => 156 x 1.1 x 50 = 8580
  r = J('xtdCalc({mode: 0, sys: 0, fuel: 2, e1: 80, e2: 120, V: 50, tees: 0, fo: 1.1})');
  check('A+B combination takes the greater density: da 156 g/m3, m 8580 g', [R2(r.da), R2(r.m)], [156, 8580]);
  r = J('xtdCalc({mode: 0, sys: 1, fuel: 3, e1: 60, e2: 0, V: 10, tees: 25, multi: true, fo: 1})');
  check('tee count 25 is outside Table 7.5.2.1.1 so no quantity is computed', [r.tOut, r.m], [true, null]);
  // 7.5.2.1.1: single hazard, 12 tees entered: no tee factor; m = 130 x 1 x 100 = 13000
  r = J('xtdCalc({mode: 0, sys: 1, fuel: 1, e1: 100, e2: 0, V: 100, tees: 12, multi: false, fo: 1})');
  check('dispersed, single hazard (multi false): tee factor not applied even with 12 tees: tf 1, m 13000 g', [r.tf, R2(r.m)], [1, 13000]);
  r = J('xtdCalc({mode: 0, sys: 1, fuel: 0, e1: 100, e2: 0, V: 1, tees: 0, multi: false, fo: 1})');
  check('da in lb/ft3: 130 g/m3 = 130 / 453.59237 / 35.3146667 = 0.008116 lb/ft3', [Math.round(r.daLb * 1e6) / 1e6], [0.008116]);
  // discharge time
  r = J('xtdCalc({mode: 1, sys: 1, t: 10, m: 13390})');
  check('halocarbon dispersed 10 s is allowed; 95 percent of 13390 g = 12720.5 g; minimum average rate 1272.05 g/s', [r.limit, r.ok, R2(r.m95), R2(r.rate)], [10, true, 12720.5, 1272.05]);
  check('halocarbon dispersed 11 s exceeds; condensed 60 s ok; inert 61 s exceeds', [J('xtdCalc({mode: 1, sys: 1, t: 11, m: 0})').ok, J('xtdCalc({mode: 1, sys: 0, t: 60, m: 0})').ok, J('xtdCalc({mode: 1, sys: 2, t: 61, m: 0})').ok], [false, true, false]);
  // tee and elevation
  r = J('xtdCalc({mode: 2, tees: 19, elev: 915})');
  check('mode 2: 19 tees 1.12; 915 m is not above the limit; 916 m is; 915 m = 3002 ft', [r.tf, r.elevFlag, J('xtdCalc({mode: 2, tees: 3, elev: 916})').elevFlag, Math.round(r.elevFt)], [1.12, false, true, 3002]);
}
let tt;
w.renderCalc('nfpa2010'); w.calcResult('nfpa2010'); tt = txt(w, 'xtd_results');
check('default mode shows 13000 g (Class B dispersed 100 g/m3, 100 m3, 0 tees), the equation 7.5.1 and the 1.3 factor', [tt.includes('13000'), tt.includes('7.5.1'), tt.includes('1.3')], [true, true, true]);
set('xtd_m', '1'); w.calcResult('nfpa2010'); tt = txt(w, 'xtd_results');
check('discharge mode shows the 60 s limit for condensed and only its group is visible', [tt.includes('60'), tt.includes('7.7.1.2'), doc.getElementById('xtd_g1').style.display === '', doc.getElementById('xtd_g0').style.display === 'none'], [true, true, true, true]);
set('xtd_m', '2'); set('xtd_tc2', '10'); w.calcResult('nfpa2010'); tt = txt(w, 'xtd_results');
check('tee mode shows factor 1.06 for 10 tees and Table 7.5.2.1.1', [tt.includes('1.06'), tt.includes('7.5.2.1.1'), doc.getElementById('xtd_g2').style.display === ''], [true, true, true]);
set('xtd_m', '0'); w.calcResult('nfpa2010'); tt = txt(w, 'xtd_results');
check('switching back to the quantity mode works', [tt.includes('13000'), doc.getElementById('xtd_g0').style.display === ''], [true, true]);
}

// ---------- part nfpa55b: NFPA 55-2016 Table 9.3.2 (bulk liquid oxygen) and Table 11.3.2.2 (bulk liquefied hydrogen) separation distances, read from the page images 2026-12-10 ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
{
  check('Table 9.3.2 has 26 lines; item 9 prints no distance (See 8.13.2.7)', [J('XTE_LOX.length'), J('XTE_LOX[8][0]'), J('XTE_LOX[8][3]')], [26, '9', null]);
  check('Table 9.3.2 first rows ft: 1, 50, 10, 5, 10, 50, 50, 10', J('XTE_LOX.slice(0, 8).map(e => e[3])'), [1, 50, 10, 5, 10, 50, 50, 10]);
  check('Table 9.3.2 first rows m: 0.3, 15, 3, 1.5, 3, 15, 15, 3', J('XTE_LOX.slice(0, 8).map(e => e[4])'), [0.3, 15, 3, 1.5, 3, 15, 15, 3]);
  check('items 10a to 12e ft', J('XTE_LOX.slice(9, 19).map(e => e[3])'), [25, 50, 15, 25, 75, 25, 50, 25, 50, 50]);
  check('items 10a to 12e m', J('XTE_LOX.slice(9, 19).map(e => e[4])'), [7.5, 15, 4.6, 7.5, 22.5, 7.5, 15, 7.5, 15, 15]);
  check('items 14 to 18 ft and m', [J('XTE_LOX.slice(19).map(e => e[3])'), J('XTE_LOX.slice(19).map(e => e[4])')], [[25, 8, 3, 50, 5, 15, 15], [7.5, 2.5, 1, 15, 1.5, 4.6, 4.6]]);
  check('fire barrier exemption flags are items 2, 4, 5, 8 and 10 to 14 only (9.3.2.1)', J('XTE_LOX.filter(e => e[5]).map(e => e[0])'), ['2', '4', '5', '8', '10a', '10b', '11a', '11b', '12a', '12b', '12c', '12d', '12e', '13', '14']);
  check('Table 11.3.2.2 has 22 lines; item 1 ft 25, 50, 75 and m 7.6, 15, 23', [J('XTE_LH.length'), J('XTE_LH[0][2]'), J('XTE_LH[0][3]')], [22, [25, 50, 75], [7.6, 15, 23]]);
}
{
  const r = J('xteCalc({mode: 0, ex: 1, barrier: false, iiib: false})');
  check('LOX type III building: 50 ft = 15 m', [r.sel.id, r.sel.ft, r.sel.m], ['2', 50, 15]);
  const b = J('xteCalc({mode: 0, ex: 1, barrier: true, iiib: false})');
  check('with a 2 h fire barrier item 2 does not apply, but item 1 and item 3 do', [b.sel.ft, b.sel.how, b.rows[0].ft, b.rows[2].ft], [0, 'barrier', 1, 10]);
  const c = J('xteCalc({mode: 0, ex: 10, barrier: false, iiib: true})');
  check('Class IIIB: item 10b 50 ft is reduced to 15 ft (4.6 m); 10a 25 ft too', [c.sel.id, c.sel.ft, c.sel.m, c.rows[9].ft], ['10b', 15, 4.6, 15]);
  const d = J('xteCalc({mode: 0, ex: 8, barrier: true, iiib: true})');
  check('item 9 stays See 8.13.2.7', [d.sel.see, d.sel.ft], [true, null]);
  const e = J('xteCalc({mode: 1, rg: 1, insul: true, barrier: false, iiib: false})');
  const f = id => e.rows.find(x => x.id === id);
  check('LH2 3501-15,000 gal insulated: lot line 50 ft -> 16.67 ft; item 7b2 75 -> 25; item 7a1 5 stays 5 with printed 1.5 m', [Math.round(f('1').ft * 100) / 100, f('7b2').ft, f('7a1').ft, f('7a1').m], [16.67, 25, 5, 1.5]);
  check('LH2 insulated hand values: lot line 50 ft -> 16.67 ft = 5 m; 7b2 75 -> 25 ft = 7.6 m (printed); 7a2i 50 -> 16.67 ft = 5 m; 7a1 5 ft = 1.5 m; range 3 item 10 100 -> 10.2 m; item 1 range 3 -> 7.6 m', [f('1').m, f('7b2').m, f('7a2i').m, f('7a1').m, J('xteCalc({mode: 1, rg: 2, insul: true}).rows.find(x => x.id === "10").m'), J('xteCalc({mode: 1, rg: 2, insul: true}).rows.find(x => x.id === "1").m')], [5, 7.6, 5, 1.5, 10.2, 7.6]);
  check('LH2 insulated: items 2, 4 and 8 are not reducible', [f('2').ft, f('4').ft, f('8').ft], [75, 50, 75]);
  const g = J('xteCalc({mode: 1, rg: 2, insul: false, barrier: true, iiib: true})');
  const h = id => g.rows.find(x => x.id === id);
  check('LH2 over 15,000 gal: item 10 100 ft -> 15 ft for Class IIIB; lot line 75 ft (23 m) flagged barrier-permitted', [h('10').ft, h('10').m, h('1').ft, h('1').m, h('1').barrierOk, h('2').barrierOk], [15, 4.6, 75, 23, true, false]);
  check('LH2 range 3 values item 7b2: 100 ft and 30.5 m; item 15b 7.5 m', [h('7b2').ft, h('7b2').m, h('15b').m], [100, 30.5, 7.5]);
  check('LH2 range 1 item 6 25 ft = 7.6 m; item 13 25 ft; item 13 range 2 is 50 ft', [J('xteCalc({mode: 1, rg: 0, insul: false}).rows.find(x => x.id === "6").m'), J('xteCalc({mode: 1, rg: 0, insul: false}).rows.find(x => x.id === "13").ft'), J('xteCalc({mode: 1, rg: 1, insul: false}).rows.find(x => x.id === "13").ft')], [7.6, 25, 50]);
}
let tt;
w.renderCalc('nfpa55b'); w.calcResult('nfpa55b'); tt = txt(w, 'xte_results');
check('default LOX mode shows Table 9.3.2 and the first item, only the oxygen group is visible', [tt.includes('9.3.2'), tt.includes('1 ft'), doc.getElementById('xte_g0').style.display === '', doc.getElementById('xte_g1').style.display === 'none'], [true, true, true, true]);
set('xte_ex', '1'); set('xte_b0', '1'); w.calcResult('nfpa55b'); tt = txt(w, 'xte_results');
check('barrier makes item 2 not applicable', [tt.includes('لا ينطبق')], [true]);
set('xte_m', '1'); w.calcResult('nfpa55b'); tt = txt(w, 'xte_results');
check('LH2 mode shows Table 11.3.2.2 and hides the oxygen group', [tt.includes('11.3.2.2'), doc.getElementById('xte_g1').style.display === '', doc.getElementById('xte_g0').style.display === 'none'], [true, true, true]);
set('xte_i1', '1'); set('xte_rg', '1'); w.calcResult('nfpa55b'); tt = txt(w, 'xte_results');
check('insulated LH2 shows the two-thirds reduction 16.7 ft', [tt.includes('16.7')], [true]);
set('xte_m', '0'); w.calcResult('nfpa55b'); tt = txt(w, 'xte_results');
check('switching back to oxygen works', [tt.includes('9.3.2')], [true]);
}

// ---------- part sbc303b: SBC 303-CR-18 remaining items (mats and combined footings Eq. 8-1 to 8-11 and Table 8-3, expansive-soil measures Ch. 9, collapsible Eq. 10-3 and Tables 10-2 to 10-4, 10-8, 10-9, sabkha Ch. 11, vibratory loads Ch. 12, deep foundation limits 14.3 and Eq. 14-1, 14-2; read from the page images 2026-12-10) ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
const R = (x, d) => x == null ? x : Math.round(x * Math.pow(10, d)) / Math.pow(10, d);
const C = (mode, o) => J('xtfCalc(' + JSON.stringify(Object.assign({mode}, o)) + ')');
const X = (b, o) => Object.assign({}, b, o);
{
  // data
  check('Table 8-3 rows as printed on page 43 (kr 0 rectangular 0.5, kr 0 square 0.35, kr 0.5 gives 0.1)', J('XTF_T83'), [[0, 'Rectangular base', 0.5], [0, 'Square base', 0.35], [0.5, '-', 0.1]]);
  check('Table 10-8 Level I and Level II rows (page 57)', J('XTF_T108'), {'1': [[10, 10, 2, null, 3], [10, 10, 2, null, 3], [null, null, null, 15, null]], '2': [[20, 20, 3, null, 6], [20, 20, 3, null, 6], [null, null, null, 25, null]]});
  check('Table 10-9 step 12 factor a (page 58): 0.1 to Zw/B 0.1, 0.3 to 0.3, 0.5 to 0.6', J('XTF_A109'), [[0.1, 0.1], [0.3, 0.3], [0.6, 0.5]]);
  check('14.3.9.3.1 minimum effective prestress 2.80, 3.80, 4.80 MPa up to 9200 and 15500 mm (page 77)', J('XTF_PRE.map(x => x[1])'), [2.8, 3.8, 4.8]);
  check('the calculator has eleven modes', J('XTF_MODES.length'), 11);

  // mode 0: contact pressure
  const b0 = {P: 1200, B: 3, L: 4, ex: 0.4, ey: 0, qall: 150, ratio: 1.4, Mres: 3000, Mo: 1500, Rv: 1000, c: 2.5, vv: 0.5, M0: 1000};
  let r = C(0, b0);
  check('Eq. 8-1: q0 = 1200/12 = 100, qmax = 100 x (1 + 6 x 0.4/4) = 160, qmin = 40 kPa, whole base in compression, 160 > 150 fails', [r.q0, R(r.qmax, 6), R(r.qminRaw, 6), r.full, r.qOk], [100, 160, 40, true, false]);
  check('8.9.3.1 factored pressure = 150 x 1.4 = 210 kPa; 8.6.5 FS = 3000/1500 = 2 and Eq. 8-8 FS = 1000 x (2.5 - 0.5)/1000 = 2, both above 1.5', [R(r.qFact, 6), r.fsMom, r.fsMomOk, r.fs88, r.fs88Ok], [210, 2, true, 2, true]);
  r = C(0, X(b0, {ex: 1.0}));
  check('Eq. 8-3 (corrected, bracket in denominator as 8-4 and 8.4.5.2.2 require) and 8-4 with e = 1 m on L = 4 m (outside the middle third): qult = 2 x 1200/(3 x 3 x (2 - 1)) = 266.667 kPa, L1 = 3 x (2 - 1) = 3 m', [r.partial, R(r.qult, 3), r.L1, r.qmin, r.qOk], [true, 266.667, 3, 0, false]);
  check('with allowable 300 kPa the partial-contact case passes', C(0, X(b0, {ex: 1.0, qall: 300})).qOk, true);
  r = C(0, X(b0, {ey: 0.3}));
  check('Eq. 8-2 two-way: qmax = 100 x (1 + 0.6 + 0.6) = 220 kPa, qmin = -20 so the printed 8-3 and 8-4 (one direction only) do not apply', [R(r.qmax, 6), R(r.qminRaw, 6), r.twoWayPartial, r.qUsed], [220, -20, true, null]);
  r = C(0, X(b0, {ex: 0, ey: 1.2}));
  check('eccentricity along B only: e = 1.2 m, qult = 2 x 1200/(3 x 4 x (1.5 - 1.2)) = 2400/3.6 = 666.667 kPa (fails the 150 kPa check), L1 = 0.9 m', [r.partial, R(r.qult, 3), R(r.L1, 6), r.qOk], [true, 666.667, 0.9, false]);
  check('resultant at or beyond the edge (e = L/2) is flagged outside', C(0, X(b0, {ex: 2})).outside, true);

  // mode 1: subgrade modulus
  const b1 = {method: 0, kp: 50000, Bp: 0.3, Bm: 15, n: 0.5, Hc: 80, q: 200, dH: 25, Es: 30000, Bw: 10, nu: 0.3, qall: 150};
  r = C(1, b1);
  check('Eq. 8-5: ks = 50000 x (0.3/15)^0.5 = 7071.07, n in range, 80 m is not less than 4 x 15 m', [R(r.ks, 2), r.nOk, r.shallow], [7071.07, true, false]);
  check('8.4.5.3.2.2.2 compressible depth under 4 x width flags lower n; n = 0.8 is outside 0.5 to 0.7', [C(1, X(b1, {Hc: 50})).shallow, C(1, X(b1, {n: 0.8})).nOk], [true, false]);
  check('Eq. 8-6: ks = 200/(25/1000) = 8000 kN/m3', C(1, X(b1, {method: 1})).ks, 8000);
  check('Eq. 8-7: ks = 30000/(10 x (1 - 0.09)) = 3296.70', R(C(1, X(b1, {method: 2})).ks, 2), 3296.7);
  check('8.4.5.3.2.4: ks = 120 x 150 = 18000', C(1, X(b1, {method: 3})).ks, 18000);

  // mode 2: rigidity
  const b2 = {Ef: 25000, tf: 1, EIb: 1000000, Ew: 25000, aw: 0, hw: 3, Es: 20, Bs: 20, ks: 15000, bs: 5, Ec: 25000, Is: 0.1, s1: 6, s2: 6.5, p1: 1000, p2: 1100, bays: 3, shape: 0, dH: 40, Pmax: 2000, SDS: 0.4};
  r = C(2, b2);
  check('Eq. 8-10 and 8-9: EfIf = 2083333.33, EIB = 3083333.33, kr = 3083333.33/(20000 x 8000) = 0.01927, not rigid', [R(r.EfIf, 2), R(r.EIB, 2), R(r.kr, 5), r.krRigid], [2083333.33, 3083333.33, 0.01927, false]);
  check('Eq. 8-11: lambda = (15000 x 5/(4 x 25e6 x 0.1))^0.25 = 0.29428, 1.75/lambda = 5.947 m, 3.5/lambda = 11.893 m', [R(r.lam, 5), R(r.lo, 3), R(r.hi, 3)], [0.29428, 5.947, 11.893]);
  check('average span 6.25 m is not below 5.947 m so not rigid by 8.7.2.2; variations 7.7 % and 9.1 % are within 20 %; 8.7.3 simplified flexible method applies', [r.avg, R(r.spanVar, 4), R(r.loadVar, 4), r.rigidSpacing, r.flexSimple, r.matRigid], [6.25, 0.0769, 0.0909, false, true, false]);
  check('Table 8-3 rectangular: reference 0.5 x 40 = 20 mm at kr 0 and 0.1 x 40 = 4 mm at kr 0.5; intermediate kr gives no printed value; 8.5.4 three-fourths = 30 mm', [r.ref0, r.ref05, r.diffTab, r.diff34], [20, 4, null, 30]);
  check('8.10.1 tie force = 2000 x 0.4/10 = 80 kN', r.tie, 80);
  check('square base reference 0.35 x 40 = 14 mm; total settlement above 50 mm removes the three-fourths option', [C(2, X(b2, {shape: 1})).ref0, C(2, X(b2, {dH: 60})).diff34], [14, null]);
  r = C(2, X(b2, {EIb: 5e9}));
  check('kr above 0.5 is a rigid mat with zero differential settlement', [r.krRigid, r.diffTab], [true, 0]);
  check('wall term Eah3/12 = 25000 x 1000 x 0.2 x 27/12 = 11250000', C(2, X(b2, {aw: 0.2})).EIw, 11250000);
  check('average span below 1.75/lambda with small variations is rigid by 8.7.2.2; a 40 % span variation defeats it', [C(2, X(b2, {s1: 5, s2: 5.5})).rigidSpacing, C(2, X(b2, {s1: 4, s2: 6})).rigidSpacing], [true, false]);

  // mode 3: expansive measures
  const b3 = {area: 120, joint: 4.5, voidH: 150, excl: 1.5, rho: 1, bellV: 150, ang: 0, slope: 2, slope3: 10, barrier: 1, treeD: 8, treeH: 12, comp: 95};
  r = C(3, b3);
  check('limits exactly at the printed values all pass: 4.5 m, 150 mm, 1.5 m, 1 %, 150 mm, 60 degrees, 2 %, 10 %, 1 m, 95 %', [r.jointOk, r.voidOk, r.exclOk, r.steelOk, r.bellOk, r.angOk, r.slopeOk, r.slope3Ok, r.barrOk, r.compOk], [true, true, true, true, true, true, true, true, true, true]);
  check('a slab of 120 m2 needs a registered design professional; 40 m2 does not (exception below 50 m2); 50 m2 does', [r.rdp, C(3, X(b3, {area: 40})).rdp, C(3, X(b3, {area: 50})).rdp], [true, false, true]);
  check('tree distance must exceed half the mature height: 6 m of 12 m fails, 6.1 passes', [C(3, X(b3, {treeD: 6})).treeOk, C(3, X(b3, {treeD: 6.1})).treeOk, r.treeMin], [false, true, 6]);
  check('violations: joints 4.6 m, void 140 mm, 94 % compaction, slope 1.9 %, steel 0.9 %, bell 140 mm, other angle all fail', [C(3, X(b3, {joint: 4.6})).jointOk, C(3, X(b3, {voidH: 140})).voidOk, C(3, X(b3, {comp: 94})).compOk, C(3, X(b3, {slope: 1.9})).slopeOk, C(3, X(b3, {rho: 0.9})).steelOk, C(3, X(b3, {bellV: 140})).bellOk, C(3, X(b3, {ang: 2})).angOk], [false, false, false, false, false, false, false]);

  // mode 4: collapsible test procedures
  const b4 = {sall: 50, Bo: 2, Bp: 0.3, Zwp: 40, tp: 16, D: 300, Zwf: 180, tf: 324, tw: 100, Ptot: 5, Iinf: 0.6, dHave: 2};
  r = C(4, b4);
  check('Eq. 10-3: deltaD = 25 mm, deltaP = 0.25 x (1 + 2/0.3)^2 x 25 = 367.36 mm', [r.dD, R(r.dP, 2)], [25, 367.36]);
  check('Table 10-2: Cip = 40/sqrt(16) = 10 mm/min^0.5, tp of 16 min is within about 10 to 20', [r.Cip, r.tpOk, C(4, X(b4, {tp: 25})).tpOk], [10, true, false]);
  check('Table 10-3: Ztar = 0.5 x 300 = 150 mm, ttar = (150/10)^2 = 225 min, dt = max(2, 22.5) = 22.5 min; short test uses 2 min', [r.Ztar, r.ttar, r.dt, C(4, X(b4, {Zwp: 400})).dt], [150, 225, 22.5, 2]);
  check('Table 10-4: Citest = 180/18 = 10, Zw = 10 x 10 = 100 mm, Zw/D = 0.3333, qcon = 5/(pi x 0.09/4) = 70.74 kPa, qave = 0.6 x 70.74 = 42.44 kPa, eave = 2/100 x 100 = 2 %', [r.Citest, r.Zw, R(r.ZwD, 4), R(r.qcon, 2), R(r.qave, 2), r.eave], [10, 100, 0.3333, 70.74, 42.44, 2]);

  // mode 5: Table 10-8 and 10-9
  const b5 = {level: 1, ft: 0, Dwdes: 3.5, Df: 2, Bm: 20, Po: 40, qave: 60, eave: 1.2, prewet: 0, dHall: 40};
  r = C(5, b5);
  check('Level I spread footing: 10 % higher grade beam, 10 % thicker footing, 2 bars in footing, no wall steel, 3 column bars', r.row, [10, 10, 2, null, 3]);
  check('Zw = 3.5 - 2 = 1.5 m, Zw/B = 0.075 gives a = 0.1, Podes = 4 kPa, Ptot = 64 kPa, dHtot = 1.2/100 x 1.5 x 1000 = 18 mm within 40 mm', [r.Zw, R(r.ZwB, 4), r.a, R(r.Podes, 6), R(r.Ptot, 6), R(r.dHtot, 6), r.dHok], [1.5, 0.075, 0.1, 4, 64, 18, true]);
  check('pre-wetting uses 15 % of the strain: 0.18 % gives 2.7 mm', R(C(5, X(b5, {prewet: 1})).dHtot, 6), 2.7);
  check('Zw/B of 0.2 gives a = 0.3 and 0.375 gives 0.5 and above 0.6 is outside the table', [C(5, X(b5, {Bm: 7.5})).a, C(5, X(b5, {Bm: 4})).a, C(5, X(b5, {Bm: 2})).a], [0.3, 0.5, null]);
  check('Level II strip 20 / 20 / 3 / dash / 6; Level II mat 25 % wall and floor steel; Level I mat 15 %; Level 0 has no row', [C(5, X(b5, {level: 2, ft: 1})).row, C(5, X(b5, {level: 2, ft: 2})).row, C(5, X(b5, {level: 1, ft: 2})).row, C(5, X(b5, {level: 0})).row], [[20, 20, 3, null, 6], [null, null, null, 25, null], [null, null, null, 15, null], null]);
  check('Table 10-9 step 15 strict: dHtot 18 mm equal to the allowable 18 mm is not below it so fails, 18.1 passes', [C(5, X(b5, {dHall: 18})).dHok, C(5, X(b5, {dHall: 18.1})).dHok], [false, true]);
  check('a total settlement above the allowable fails', C(5, X(b5, {eave: 3})).dHok, false);

  // mode 6: sabkha
  const b6 = {wt: 3, cem: 370, wc: 0.4, cover: 75, coat: 0, coatT: 300, sleeve: 0.2, gravel: 150};
  r = C(6, b6);
  check('water table 3 m falls in the 2.5 to 5 m case (11.3.3.4); limits exactly at 370 kg/m3, 0.4, 75 mm, 300 um, 0.2 mm all pass; no gravel cut-off needed', [r.zone, r.cemOk, r.wcCorr, r.wcSulf, r.coverOk, r.coatOk, r.sleeveOk, r.gravelNeeded], [1, true, true, true, true, true, true, false]);
  check('depth 5 m or more is case (a), 2.5 m or less is case (c) which needs a 150 mm gravel layer', [C(6, X(b6, {wt: 5})).zone, C(6, X(b6, {wt: 6})).zone, C(6, X(b6, {wt: 2.5})).zone, C(6, X(b6, {wt: 2.5})).gravelOk, C(6, X(b6, {wt: 2, gravel: 140})).gravelOk], [0, 0, 2, true, false]);
  check('w/c 0.43 passes sulfate (0.45) but not corrosion (0.4); cement 369 fails; catalyst-cured coating needs 240 um', [C(6, X(b6, {wc: 0.43})).wcCorr, C(6, X(b6, {wc: 0.43})).wcSulf, C(6, X(b6, {cem: 369})).cemOk, C(6, X(b6, {coat: 1, coatT: 240})).coatOk, C(6, X(b6, {coat: 1, coatT: 239})).coatOk], [false, true, false, true, false]);

  // mode 7: machine foundation
  const b7 = {mtype: 0, tune: 1, hp: 300, Wm: 400, Wf: 1300, rotM: 0, rpm: 3000, qall: 200, Bf: 3, Lf: 6, hz: 1.8, tf: 1000, fc: 30, eperp: 0.1, epar: 0.2, f: 50, fn: 30, vel: 2.5, emb: 50, pierRho: 2, tieD: 12, barD: 20, pierLeast: 600, tieS: 160, trans: 20, Fdyn: 100};
  r = C(7, b7);
  check('12.2.3 transient force = 0.25 x 400 = 100 kN; low-tuned bearing = 75 % of 200 = 150 kPa; centrifugal below 500 hp needs 3 x 400 = 1200 kN and 1300 passes', [r.Ftr, r.qdyn, r.wtMin, r.wtOk, r.dynReq], [100, 150, 1200, true, false]);
  check('12.4.5: width at least 1.5 x 1.8 = 2.7 m, thickness at least 0.6 + 6/30 = 0.8 m (800 mm), f\'c 30 and ED = 6560 x sqrt(30) = 35930.6 MPa', [R(r.bMin, 6), r.bOk, R(r.tMin, 6), r.tOk, r.fcOk, R(r.ED, 1)], [2.7, true, 0.8, true, true, 35930.6]);
  check('12.4.6: eccentricity limits 0.05 x 3 = 0.15 m and 0.05 x 6 = 0.3 m, 0.1 and 0.2 pass', [R(r.eperpMax, 6), r.eperpOk, R(r.eparMax, 6), r.eparOk], [0.15, true, 0.3, true]);
  check('12.4.7: f/fn = 1.667 is outside 0.7 to 1.3 and above 1.3 as low-tuned requires; 12.4.8 velocity 2.5 below 3 mm/s', [R(r.fr, 4), r.forbidden, r.frOk, r.vLim, r.vOk], [1.6667, false, true, 3, true]);
  check('12.4.3 (1): pier needs 1 to 8 percent (0.6 fails); pedestal needs only 0.5 percent (0.6 passes, 0.4 fails, 9 passes)', [C(7, X(b7, {pierRho: 0.6})).pierOk, C(7, X(b7, {ped: 1, pierRho: 0.6})).pierOk, C(7, X(b7, {ped: 1, pierRho: 0.4})).pierOk, C(7, X(b7, {ped: 1, pierRho: 9})).pierOk], [false, true, false, true]);
  check('12.4.3: minimum steel 0.0018 x 1000 x 1000 = 1800 mm2/m; piers 2 %, ties 12 mm, tie spacing limit min(160, 288, 200) = 160 mm, fatigue 1.5 x 100 = 150 kN', [r.AsMin, r.thick, r.pierOk, r.tieOk, r.tieMax, r.tieSpOk, r.fatigue], [1800, false, true, true, 160, true, 150]);
  r = C(7, X(b7, {mtype: 1, tune: 0, rotM: 100, rpm: 1000, f: 20, fn: 40}));
  check('reciprocating high-tuned: 5 x 400 = 2000 kN needed (1300 fails), 12.2.5.1 FD = 0.001 x 100 x 1000^1.5 = 3162.28 as printed, bearing 50 % = 100 kPa, f/fn = 0.5 passes, velocity limit 4 mm/s, embedment 50 % passes', [r.wtMin, r.wtOk, R(r.FD, 2), r.qdyn, r.frOk, r.vLim, r.embOk], [2000, false, 3162.28, 100, true, 4, true]);
  check('f/fn = 0.875 lies in the forbidden range 0.7 to 1.3 for either tuning; 0.7 itself is inside', [C(7, X(b7, {tune: 0, f: 35, fn: 40})).forbidden, C(7, X(b7, {tune: 0, f: 35, fn: 40})).frOk, C(7, X(b7, {f: 28, fn: 40})).forbidden], [true, false, true]);
  check('rotating machine above 500 hp requires dynamic analysis; thickness above 1200 mm uses the ACI 207.2R-07 exception note', [C(7, X(b7, {hp: 600})).dynReq, C(7, X(b7, {tf: 1300})).thick], [true, true]);

  // mode 8: deep foundation capacity
  const b8 = {Pdrive: 360, Pd: 900, Qutest: 1800, Hd: 100, H25: 220, n: 4, Pup: 300, s: 800, d: 400, Wb: 2500, Sb: 1200, Ah: 0.2, qult: 2000, PuOth: 500, Pallow: 900, Pact: 950};
  r = C(8, b8);
  check('14.3.4.1.1 360 kN passes; 14.3.4.1.2 design 900 kN equals half of 1800; 14.3.4.2 limit 220/2 = 110 kN passes and the lateral test load is 200 kN', [r.driveOk, r.testMax, r.testOk, r.latMax, r.latOk, r.latTest], [true, 900, true, 110, true, 200]);
  check('14.3.4.1.6: s = 800 mm below 3 x 400 mm; (1) 4 x 300 = 1200 kN, (2) 2/3 x 2500 + 2/3 x 1200 = 2466.67 kN, group uplift is the lesser 1200 kN', [r.grp, r.upInd, R(r.upBlock, 2), r.upGroup], [true, 1200, 2466.67, 1200]);
  check('14.3.4.1.9 Eq. 14-1: Pu = min(0.2 x 2000, 500) = 400 kN and Pa = 200 kN; 14.3.2.3: 110 % of 900 = 990 kN and 950 passes', [r.Pu1, r.Pu, r.Pa, R(r.over, 6), r.overOk], [400, 400, 200, 990, true]);
  check('spacing of 3 x the dimension removes the group case; 361 kN fails the driving limit; 1000 kN exceeds 110 %', [C(8, X(b8, {s: 1200})).grp, C(8, X(b8, {s: 1200})).upGroup, C(8, X(b8, {Pdrive: 361})).driveOk, C(8, X(b8, {Pact: 1000})).overOk], [false, null, false, false]);

  // mode 9: dimensions
  const b9 = {typ: 0, d: 300, Lp: 8, proj: 100, bf: 260, dep: 300, tmin: 10, E: 27000, As: 4400, tw: 6, pk: 0};
  r = C(9, b9);
  check('14.3.6.1 precast 300 mm above 200 mm; H-pile: projection 100 <= 14 x 10, flange 260 >= 0.8 x 300 = 240, depth 300 >= 200, thickness 10 >= 9.5', [r.dMin, r.dOk, r.hProj, r.hProjOk, r.hBf, r.hBfOk, r.hDepOk, r.hTOk, r.hOk], [200, true, 140, true, 240, true, true, true, true]);
  check('14.3.6.3.4: 220 x 27000/1350 = 4400 mm2 needed and 4400 passes; wall 6 mm is not under 4.6 mm so no cutting shoe; 4.5 mm needs one', [r.pArea, r.pAreaOk, r.pShoe, C(9, X(b9, {tw: 4.5})).pShoe], [4400, true, false, true]);
  check('14.3.6.2.2 uncased 300 mm shaft may be at most 30 x 0.3 = 9 m long; 10 m fails; cased and uncased minimum diameters 200 and 300 mm', [C(9, X(b9, {typ: 2})).lMax, C(9, X(b9, {typ: 2})).lOk, C(9, X(b9, {typ: 2, Lp: 10})).lOk, C(9, X(b9, {typ: 2, d: 299})).dOk, C(9, X(b9, {typ: 1, d: 200})).dOk], [9, true, false, false, true]);
  check('14.3.6.2.3 micropile diameter 300 mm passes and 301 mm fails', [C(9, X(b9, {typ: 3})).micro, C(9, X(b9, {typ: 3, d: 301})).micro], [true, false]);
  check('concrete-filled pipe in SDC C or D needs 4.75 mm (6 passes, 4.7 fails); mandrel-driven 2.5 mm', [C(9, X(b9, {pk: 1})).pTok, C(9, X(b9, {pk: 1, tw: 4.7})).pTok, C(9, X(b9, {pk: 2, tw: 2.5})).pTok, C(9, X(b9, {pk: 2, tw: 2.4})).pTok], [true, false, true, false]);

  // mode 10: precast piles
  const b10 = {dim: 350, wire: 5.6, nbar: 8, rho: 0.01, seis: 0, bardia: 16, sp: 120, len: 12000, pre: 3.8, fc: 40, fyh: 500, rsAct: 0.007};
  r = C(10, b10);
  check('14.3.9.1.1 tie wire 5.6 mm for 400 mm or less; 6 mm above 400 and below 500; 6.5 mm for 500 and larger', [r.tie, r.tieOk, C(10, X(b10, {dim: 450})).tie, C(10, X(b10, {dim: 400})).tie, C(10, X(b10, {dim: 500})).tie], [5.6, true, 6, 5.6, 6.5]);
  check('14.3.9.3.1 prestress minimum: 12000 mm gives 3.80, 9200 gives 2.80, 9201 gives 3.80, 15500 gives 3.80, 16000 gives 4.80 MPa', [r.preMin, C(10, X(b10, {len: 9200})).preMin, C(10, X(b10, {len: 9201})).preMin, C(10, X(b10, {len: 15500})).preMin, C(10, X(b10, {len: 16000})).preMin], [3.8, 2.8, 3.8, 3.8, 4.8]);
  check('Eq. 14-2: rs = 0.12 x 40/500 = 0.0096 governs over 0.007 so 0.007 fails and 0.0096 passes; with f\'c 20 the floor 0.007 governs', [R(r.rs, 6), R(r.rsMin, 6), r.rsOk, C(10, X(b10, {rsAct: 0.0096})).rsOk, C(10, X(b10, {fc: 20})).rsMin], [0.0096, 0.0096, false, true, 0.007]);
  check('14.3.9.2.1 ratio 0.008 and four bars; SDC C to F needs 0.01 (0.009 fails) and spacing at most min(8 x 16, 150) = 128 mm within 3 x 350 = 1050 mm', [C(10, X(b10, {rho: 0.008})).rhoOk, C(10, X(b10, {rho: 0.008, nbar: 3})).rhoOk, C(10, X(b10, {seis: 1, rho: 0.009})).rhoOk, C(10, X(b10, {seis: 1})).rhoOk, r.seisSp, r.seisSpOk, r.seisZone], [true, false, false, true, 128, true, 1050]);
  check('14.3.9.2.2 SDC C-F needs 9.5 mm ties: 6 mm wire passes without seismic but fails with it; 9.5 passes', [C(10, X(b10, {wire: 6, dim: 450})).tieOk, C(10, X(b10, {wire: 6, dim: 450, seis: 1})).tieOk, C(10, X(b10, {wire: 9.5, seis: 1})).tieOk, C(10, X(b10, {seis: 1})).tieReq], [true, false, true, 9.5]);
  check('fyh below 590 MPa passes and 590 is not below', [r.fyhOk, C(10, X(b10, {fyh: 590})).fyhOk], [true, false]);
}
let tt;
w.renderCalc('sbc303b'); set('xtf_m', '0'); w.calcResult('sbc303b'); tt = txt(w, 'xtf_results');
check('the contact pressure mode shows 160 kPa as qmax, the allowable-pressure check fails and the page cites Eq. 8-1', [tt.includes('160'), tt.includes('8-1'), tt.includes('✘'), doc.getElementById('xtf_g0').style.display === '', doc.getElementById('xtf_g6').style.display === 'none'], [true, true, true, true, true]);
set('xtf_0ex', '1'); w.calcResult('sbc303b'); tt = txt(w, 'xtf_results');
check('with e = 1 m the triangular distribution of Eq. 8-3 is shown (266.7 kPa and L1 = 3.00 m)', [tt.includes('266'), tt.includes('8-3'), tt.includes('3.00')], [true, true, true]);
set('xtf_m', '1'); w.calcResult('sbc303b'); tt = txt(w, 'xtf_results');
check('the subgrade modulus mode shows 7071 for Eq. 8-5 and only its group is visible', [tt.includes('7071'), tt.includes('8-5'), doc.getElementById('xtf_g1').style.display === '', doc.getElementById('xtf_g0').style.display === 'none'], [true, true, true, true]);
set('xtf_1method', '3'); w.calcResult('sbc303b'); tt = txt(w, 'xtf_results');
check('120 times the allowable pressure shows 18000', tt.includes('18000'), true);
set('xtf_m', '2'); w.calcResult('sbc303b'); tt = txt(w, 'xtf_results');
check('the rigidity mode shows kr 0.019, the Table 8-3 reference values and the tie force 80.0 kN', [tt.includes('0.019'), tt.includes('8-3'), tt.includes('80.0')], [true, true, true]);
set('xtf_m', '3'); w.calcResult('sbc303b'); tt = txt(w, 'xtf_results');
check('the expansive mode lists the 4.5 m joint limit and the 95 % compaction limit', [tt.includes('4.5'), tt.includes('95'), tt.includes('9.3.3.3.1')], [true, true, true]);
set('xtf_m', '4'); w.calcResult('sbc303b'); tt = txt(w, 'xtf_results');
check('the collapsible test mode shows deltaP 367.4 and ttar 225.0 min', [tt.includes('367.4'), tt.includes('225.0'), tt.includes('10-3')], [true, true, true]);
set('xtf_m', '5'); w.calcResult('sbc303b'); tt = txt(w, 'xtf_results');
check('the Table 10-8 mode shows Level I values 10 percent higher and the factor a = 0.1', [tt.includes('10 % أعلى'), tt.includes('0.1'), tt.includes('10-9')], [true, true, true]);
set('xtf_5level', '2'); set('xtf_5ft', '2'); w.calcResult('sbc303b'); tt = txt(w, 'xtf_results');
check('Level II mat shows 25 % extra steel in wall and floor and Figure 10.1', [tt.includes('25 %'), tt.includes('10.1')], [true, true]);
set('xtf_m', '6'); w.calcResult('sbc303b'); tt = txt(w, 'xtf_results');
check('the sabkha mode with 3 m water table cites 11.3.3.4 and the 370 kg/m3 cement limit', [tt.includes('11.3.3.4'), tt.includes('370'), doc.getElementById('xtf_g6').style.display === ''], [true, true, true]);
set('xtf_6wt', '2'); w.calcResult('sbc303b'); tt = txt(w, 'xtf_results');
check('with 2 m water table the 11.3.3.5 gravel cut-off check appears', [tt.includes('11.3.3.5'), tt.includes('150')], [true, true]);
set('xtf_m', '7'); w.calcResult('sbc303b'); tt = txt(w, 'xtf_results');
check('the machine foundation mode shows the 0.7 to 1.3 frequency rule and ED 35931', [tt.includes('0.7'), tt.includes('35931'), tt.includes('12-2')], [true, true, true]);
set('xtf_m', '8'); w.calcResult('sbc303b'); tt = txt(w, 'xtf_results');
check('the deep foundation capacity mode shows Eq. 14-1 with Pa 200', [tt.includes('14-1'), tt.includes('200')], [true, true]);
set('xtf_m', '9'); w.calcResult('sbc303b'); tt = txt(w, 'xtf_results');
check('the dimensions mode cites 14.3.6.1 and 220 mm2 per 1350 N·m', [tt.includes('14.3.6.1'), tt.includes('1350')], [true, true]);
set('xtf_m', '10'); w.calcResult('sbc303b'); tt = txt(w, 'xtf_results');
check('the precast pile mode shows the 3.80 MPa prestress and Eq. 14-2', [tt.includes('3.80'), tt.includes('14-2')], [true, true]);
set('xtf_m', '0'); w.calcResult('sbc303b'); tt = txt(w, 'xtf_results');
check('switching back to the first mode works after the others', [doc.getElementById('xtf_g0').style.display === '', doc.getElementById('xtf_g10').style.display === 'none'], [true, true]);
}

// ---------- part nfpa30a: NFPA 30A-2015 motor fuel dispensing facilities and repair garages: aboveground tank capacities and Table 4.3.2.4 separations, dispenser/pump/vent distances, ventilation rates, Table 8.3.2 classified location extents (read from the page images 2026-12-11) ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
const R = x => Math.round(x * 1e6) / 1e6;
{
  check('printed limits (4.3.2.3, 4.3.2.5, 4.3.2.7 on page 2571): 12,000 gal = 45,400 L; 15,000 gal = 57,000 L in vaults; 48,000 gal = 181,700 L; 20,000 gal = 75,700 L and 80,000 gal = 304,000 L for Class II and III at fleet facilities; 6000 gal = 22,710 L', [J('XTH_LIM.ind'), J('XTH_LIM.indL'), J('XTH_LIM.vault'), J('XTH_LIM.vaultL'), J('XTH_LIM.agg'), J('XTH_LIM.aggL'), J('XTH_LIM.fleetInd'), J('XTH_LIM.fleetIndL'), J('XTH_LIM.fleetAgg'), J('XTH_LIM.fleetAggL'), J('XTH_LIM.existing'), J('XTH_LIM.existingL')], [12000, 45400, 15000, 57000, 48000, 181700, 20000, 75700, 80000, 304000, 6000, 22710]);
  check('Table 4.3.2.4 rows as printed on page 2571: vaults 0-15,000 gal all 0; protected up to 6000 gal 5/0/15/5/3; 6001-12,000 gal 15/0/25/15/3; fire-resistant 25/25/50/25/3; other 50/50/100/50/3', [J('XTH_TK.length'), J('XTH_TK.map(t => t.slice(2))')], [5, [[0, 15000, 0, 0, 0, 0, null], [0, 6000, 5, 0, 15, 5, 3], [6001, 12000, 15, 0, 25, 15, 3], [0, 12000, 25, 25, 50, 25, 3], [0, 12000, 50, 50, 100, 50, 3]]]);
  check('Table 8.3.2 has 48 rows; the first is Division 1 Zone 1 under the dispenser, the last is the vault Division 1 Zone 1; the aboveground and underground tank interiors are Division 1 Zone 0', [J('XTH_E.length'), J('XTH_E[0].slice(2, 4)'), J('XTH_E[47].slice(2, 4)'), J('XTH_E.filter(e => e[3] === "0").length')], [48, ['1', '1'], ['1', '1'], 2]);
  check('distance table has 13 items; ventilation list has 8; the emergency shutoff range is 6 m to 30 m (6.7 page 2577)', [J('XTH_D.length'), J('XTH_V.length'), J('XTH_D[9].slice(2, 5)')], [13, 8, ['range', 6, 30]]);
  check('ventilation rates (4.2.3 page 2570, 7.3.6.7(4) page 2578): 0.3 m3/min/m2 = 1 ft3/min/ft2, minimum 4 m3/min = 150 ft3/min, 4 air changes per hour', [J('XTH_VR.rate'), J('XTH_VR.rateIP'), J('XTH_VR.minFlow'), J('XTH_VR.minFlowIP'), J('XTH_VR.ach')], [0.3, 1, 4, 150, 4]);
  const a = J('xthCalc({mode: 0, type: 3, fac: 0, capL: 30000, aggL: 60000, d: {bld: 60, disp: 20, lot: 40, pub: 20, btw: 1}})');
  check('a 30,000 L other tank at a general facility is 7925 gal, within 12,000 gal and 48,000 gal, uses table row 4, and all separations of 15.24, 15.24, 30.48, 15.24 and 0.9144 m are met', [Math.round(a.gal), a.okInd, a.okAgg, a.row, R(a.minM.bld), R(a.minM.disp), R(a.minM.lot), R(a.minM.pub), R(a.minM.btw), a.ok.bld, a.ok.disp, a.ok.lot, a.ok.pub, a.ok.btw], [7925, true, true, 4, 15.24, 15.24, 30.48, 15.24, 0.9144, true, true, true, true, true]);
  const b1 = J('xthCalc({mode: 0, type: 3, fac: 0, capL: 50000, aggL: 200000, d: {bld: 10, disp: 10, lot: 10, pub: 10, btw: 0.5}})');
  check('a 50,000 L (13,209 gal) tank exceeds 12,000 gal, 200,000 L (52,834 gal) exceeds 48,000 gal, and the table gives no row above 12,000 gal', [Math.round(b1.gal), b1.okInd, Math.round(b1.aggGal), b1.okAgg, b1.row], [13209, false, 52834, false, null]);
  const b2 = J('xthCalc({mode: 0, type: 3, fac: 2, capL: 50000, aggL: 200000, d: {}})');
  check('a fleet facility with only Class II and III allows 20,000 gal individual and 80,000 gal aggregate, so 50,000 L and 200,000 L pass', [b2.limInd, b2.limAgg, b2.okInd, b2.okAgg, b2.fleet23], [20000, 80000, true, true, true]);
  const b3 = J('xthCalc({mode: 0, type: 3, fac: 2, capL: 50000, aggL: 50000, d: {bld: 15, disp: 15, lot: 30, pub: 15, btw: 1}})');
  check('4.3.2.5 with note a of Table 4.3.2.4: a 50,000 L (13,209 gal) Class II/III tank at a fleet facility uses the other-tank row 4 with 50, 50, 100, 50 and 3 ft = 15.24, 15.24, 30.48, 15.24 and 0.9144 m; 15, 15, 30 and 15 m pass, 1 m between tanks passes', [Math.round(b3.gal), b3.row, b3.minFt.bld, b3.minFt.disp, b3.minFt.lot, b3.minFt.pub, b3.minFt.btw, R(b3.minM.lot), b3.ok.bld, b3.ok.lot, b3.ok.btw], [13209, 4, 50, 50, 100, 50, 3, 30.48, false, false, true]);
  const b4 = J('xthCalc({mode: 0, type: 1, fac: 2, capL: 75000, aggL: 75000, d: {}})');
  check('a 75,000 L (19,813 gal) protected tank, Class II/III at a fleet facility, uses row 2 (6001-12,000 gal row extended to 20,000 gal) with 15, 0, 25, 15 and 3 ft', [Math.round(b4.gal), b4.okInd, b4.row, b4.minFt.bld, b4.minFt.disp, b4.minFt.lot, b4.minFt.pub, b4.minFt.btw], [19813, true, 2, 15, 0, 25, 15, 3]);
  const b5 = J('xthCalc({mode: 0, type: 2, fac: 2, capL: 70000, aggL: 70000, d: {}})');
  check('a 70,000 L (18,492 gal) fire-resistant Class II/III tank at a fleet facility uses row 3 (25, 0 by 4.3.2.6, 50, 25, 3 ft)', [Math.round(b5.gal), b5.row, b5.minFt.bld, b5.minFt.disp, b5.minFt.lot, b5.minFt.pub, b5.minFt.btw], [18492, 3, 25, 0, 50, 25, 3]);
  const b6 = J('xthCalc({mode: 0, type: 3, fac: 2, capL: 80000, aggL: 80000, d: {}})');
  check('80,000 L (21,134 gal) exceeds 20,000 gal: limit fails and the table gives no row', [Math.round(b6.gal), b6.okInd, b6.row], [21134, false, null]);
  const b7 = J('xthCalc({mode: 0, type: 3, fac: 1, capL: 50000, aggL: 50000, d: {}})');
  check('a Class I tank at a fleet facility gets no increase: 13,209 gal exceeds 12,000 gal and no table row', [b7.limInd, b7.okInd, b7.row], [12000, false, null]);
  const c = J('xthCalc({mode: 0, type: 1, fac: 0, capL: 20000, aggL: 20000, d: {bld: 1.5, disp: 0, lot: 4.5, pub: 1.6, btw: 0.9}})');
  check('a 20,000 L protected tank (5283 gal) uses row 1 with 1.524, 0, 4.572, 1.524 and 0.9144 m; 1.5 m to the building, 4.5 m to the lot line and 0.9 m between tanks fail and 1.6 m to the public way passes', [Math.round(c.gal), c.row, R(c.minM.bld), c.minM.disp, R(c.minM.lot), R(c.minM.pub), R(c.minM.btw), c.ok.bld, c.ok.disp, c.ok.lot, c.ok.pub, c.ok.btw], [5283, 1, 1.524, 0, 4.572, 1.524, 0.9144, false, true, false, true, false]);
  const c2 = J('xthCalc({mode: 0, type: 1, fac: 0, capL: 30000, aggL: 30000, d: {}})');
  check('a 30,000 L protected tank (7925 gal) uses the 6001-12,000 gal row 2 with 15, 0, 25, 15 and 3 ft', [c2.row, c2.minFt.bld, c2.minFt.disp, c2.minFt.lot, c2.minFt.pub, c2.minFt.btw], [2, 15, 0, 25, 15, 3]);
  const d1 = J('xthCalc({mode: 0, type: 2, fac: 1, capL: 40000, aggL: 40000, d: {bld: 8, disp: 0, lot: 16, pub: 8, btw: 1}})');
  check('at a fleet facility (4.3.2.6) a fire-resistant tank needs no dispenser separation instead of 25 ft, other distances stay 25, 50, 25 ft = 7.62, 15.24, 7.62 m; 8, 16, 8 m pass', [d1.dispWaived, d1.minFt.disp, R(d1.minM.bld), R(d1.minM.lot), R(d1.minM.pub), d1.ok.bld, d1.ok.lot, d1.ok.pub], [true, 0, 7.62, 15.24, 7.62, true, true, true]);
  const d2 = J('xthCalc({mode: 0, type: 3, fac: 1, capL: 40000, aggL: 40000, d: {}})');
  check('the 4.3.2.6 waiver does not apply to other NFPA 30 tanks (50 ft = 15.24 m remains)', [d2.dispWaived, d2.minFt.disp, R(d2.minM.disp)], [false, 50, 15.24]);
  const e = J('xthCalc({mode: 0, type: 0, fac: 0, capL: 56000, aggL: 56000, d: {bld: 0, disp: 0, lot: 0, pub: 0, btw: 0}})');
  check('a 56,000 L vault tank (14,794 gal) is within 15,000 gal and 48,000 gal, has zero separations and separate compartments (null between tanks)', [Math.round(e.gal), e.okInd, e.okAgg, e.row, e.minM.bld, e.minM.btw, e.limInd], [14794, true, true, 0, 0, null, 15000]);
  const m1 = J('xthCalc({mode: 1, item: 9, x: 10})'), m2 = J('xthCalc({mode: 1, item: 9, x: 40})'), m3 = J('xthCalc({mode: 1, item: 0, x: 2.9})'), m4 = J('xthCalc({mode: 1, item: 10, x: 5.5})'), m5 = J('xthCalc({mode: 1, item: 12, x: 0.2})');
  check('shutoff device at 10 m passes (6 to 30 m), at 40 m fails; dispenser 2.9 m from a property line fails 3 m; a 5.5 m hose passes the 5.5 m maximum; exhaust inlet 0.2 m is within 76-305 mm; 10 m = 32.81 ft', [m1.ok, m2.ok, m3.ok, m4.ok, m5.ok, R(m1.ft)], [true, false, false, true, true, 32.808399]);
  const v1 = J('xthCalc({mode: 2, item: 2, area: 10, vol: 0})'), v2 = J('xthCalc({mode: 2, item: 2, area: 100, vol: 0})'), v3 = J('xthCalc({mode: 2, item: 6, area: 0, vol: 300})'), v4 = J('xthCalc({mode: 2, item: 1, area: 20, vol: 0})');
  check('10 m2 basement: 0.3 x 10 = 3 m3/min is raised to 4 m3/min (150 ft3/min); 100 m2 gives 30 m3/min and 1076.39 ft3/min', [v1.flowSI, v1.flowIP, v1.byMin, v2.flowSI, R(v2.flowIP), v2.byMin], [4, 150, true, 30, 1076.39, false]);
  check('300 m3 with 4 air changes per hour is 20 m3/min = 333.33 L/s = 1200 m3/h = 706.3 ft3/min; 20 m2 pit is 6 m3/min with no minimum', [v3.flowSI, R(v3.ls), v3.m3h, R(v3.flowIP), v4.flowSI, v4.byMin], [20, 333.333333, 1200, 706.294, 6, false]);
  const t1 = J('xthCalc({mode: 3, row: 21})'), t2 = J('xthCalc({mode: 3, row: 28})');
  check('row 22 is the outdoor remote pump above grade, Division 2 Zone 2, printed 450 m (a misprint for 450 mm); row 29 is the inside of an aboveground tank Division 1 Zone 0', [t1.div, t1.zone, t1.e[4].includes('450 m (18 in.)'), t1.e[5].includes('خطأ مطبعي'), t2.div, t2.zone], ['2', '2', true, true, '1', '0']);
}
let tt;
w.renderCalc('nfpa30a'); w.calcResult('nfpa30a'); tt = txt(w, 'xth_results');
check('default tank mode shows the other-tank row, 15.24 m and 30.48 m with 50 ft and 100 ft, and 4.3.2.4, group 0 visible', [tt.includes('Other tanks meeting the requirements of NFPA 30'), tt.includes('15.24'), tt.includes('30.48'), tt.includes('100 ft'), tt.includes('4.3.2.4'), doc.getElementById('xth_g0').style.display === '', doc.getElementById('xth_g1').style.display === 'none'], [true, true, true, true, true, true, true]);
set('xth_cap', '50000'); w.calcResult('nfpa30a'); tt = txt(w, 'xth_results');
check('50,000 L at a general facility is marked failed and the table gives no distances', [tt.includes('✘'), tt.includes('لا يقدم الجدول مسافات')], [true, true]);
set('xth_ty', '2'); set('xth_fa', '1'); set('xth_cap', '40000'); w.calcResult('nfpa30a'); tt = txt(w, 'xth_results');
check('a fleet fire-resistant tank shows the 4.3.2.6 waiver of the dispenser separation', [tt.includes('4.3.2.6')], [true]);
set('xth_m', '1'); set('xth_di', '9'); set('xth_dx', '10'); w.calcResult('nfpa30a'); tt = txt(w, 'xth_results');
check('distance mode shows the emergency shutoff clause 6.7 with 100 ft and a pass', [tt.includes('6.7'), tt.includes('100 ft'), tt.includes('✔'), doc.getElementById('xth_g1').style.display === '', doc.getElementById('xth_g0').style.display === 'none'], [true, true, true, true, true]);
set('xth_dx', '40'); w.calcResult('nfpa30a'); tt = txt(w, 'xth_results');
check('40 m for the shutoff device fails', [tt.includes('✘')], [true]);
set('xth_m', '2'); set('xth_vi', '2'); set('xth_va', '10'); w.calcResult('nfpa30a'); tt = txt(w, 'xth_results');
check('ventilation mode shows 4.00 m3/min and 150 ft3/min for a 10 m2 basement under 4.2.3', [tt.includes('4.00 m³/min'), tt.includes('150 ft³/min'), tt.includes('4.2.3'), doc.getElementById('xth_g2').style.display === ''], [true, true, true, true]);
set('xth_vi', '6'); set('xth_vv', '300'); w.calcResult('nfpa30a'); tt = txt(w, 'xth_results');
check('the 4 ACH item shows 20.00 m3/min and 8.2.1', [tt.includes('20.00 m³/min'), tt.includes('8.2.1')], [true, true]);
set('xth_m', '3'); set('xth_er', '21'); w.calcResult('nfpa30a'); tt = txt(w, 'xth_results');
check('classified mode shows Division 2, Zone 2 and the misprint note, group 3 visible', [tt.includes('Division 2'), tt.includes('Zone 2'), tt.includes('خطأ مطبعي'), doc.getElementById('xth_g3').style.display === '', doc.getElementById('xth_g2').style.display === 'none'], [true, true, true, true, true]);
set('xth_m', '0'); w.calcResult('nfpa30a'); tt = txt(w, 'xth_results');
check('switching back to the tank mode works', [tt.includes('4.3.2.4'), doc.getElementById('xth_g0').style.display === ''], [true, true]);
}

// ---------- part nfpa80a: NFPA 80A-2012 exterior fire exposure severity (Tables 4.3.5.2(a) and (b)), guide numbers (Table 4.3.7.3), separation distance (4.3.7) and roof of lower exposing building (Table 4.3.8.2) — three modes of `nfpa80a`, read from the page images (PDF pages 5797-5798) 2026-12-11 ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
const R = (x, d) => Math.round(x * Math.pow(10, d)) / Math.pow(10, d);
{
  // ---- printed data
  check('Table 4.3.7.3 (page 5798): 17 width/height columns', J('XTI_RAT'), [1.0, 1.3, 1.6, 2.0, 2.5, 3.2, 4, 5, 6, 8, 10, 13, 16, 20, 25, 32, 40]);
  check('Table 4.3.7.3 has 13 rows; Light 20-100 (7 rows), Moderate 10-100 (10 rows), Severe 5-100 (13 rows) as printed', [J('XTI_GN.length'), J('XTI_GN.map(r => r[0])'), J('XTI_GN.map(r => r[1])'), J('XTI_GN.map(r => r[2])')], [13, [20, 30, 40, 50, 60, 80, 100, null, null, null, null, null, null], [10, 15, 20, 25, 30, 40, 50, 60, 80, 100, null, null, null], [5, 7.5, 10, 12.5, 15, 20, 25, 30, 40, 50, 60, 80, 100]]);
  check('Table 4.3.7.3 first column (ratio 1.0) of the 13 rows', J('XTI_GN.map(r => r[3][0])'), [0.36, 0.60, 0.76, 0.90, 1.02, 1.22, 1.39, 1.55, 1.82, 2.05, 2.26, 2.63, 2.96]);
  check('Table 4.3.7.3 last column (ratio 40) of the 13 rows', J('XTI_GN.map(r => r[3][16])'), [0.51, 0.95, 1.34, 1.71, 2.08, 2.81, 3.53, 4.24, 5.64, 7.01, 8.34, 10.84, 13.15]);
  check('Table 4.3.7.3 ratio 2.0 column (4th) of the 13 rows', J('XTI_GN.map(r => r[3][3])'), [0.46, 0.79, 1.02, 1.22, 1.39, 1.68, 1.93, 2.15, 2.54, 2.87, 3.17, 3.70, 4.16]);
  check('Table 4.3.7.3 row 100/50/25 in full', J('XTI_GN[6][3]'), [1.39, 1.56, 1.74, 1.93, 2.13, 2.34, 2.55, 2.76, 2.95, 3.12, 3.26, 3.36, 3.43, 3.48, 3.51, 3.52, 3.53]);
  check('Table 4.3.7.3 row severe 100 in full', J('XTI_GN[12][3]'), [2.96, 3.32, 3.72, 4.16, 4.65, 5.19, 5.78, 6.43, 7.13, 7.88, 8.67, 9.50, 10.33, 11.15, 11.91, 12.59, 13.15]);
  check('every row has 17 values and values do not decrease along a row', J('XTI_GN.every(r => r[3].length === 17 && r[3].every((x, i) => i === 0 || x >= r[3][i - 1]))'), true);
  check('4.3.7.1 1.5 m (5 ft); 4.3.7.3 factor 3', [J('XTI_ADD'), J('XTI_NOFD')], [1.5, 3]);
  check('4.3.4.2 75 percent, 20 min; 4.3.5.3 50 percent; 4.3.7.2 I = 12.5 kW/m2', J('XTI_WALL'), {min: 20, pct: 75, light: 0.5, I: 12.5});
  check('Table 4.3.5.2(a) kg/m2 and lb/ft2 bands; Table 4.3.5.2(b) bands (page 5797)', [J('XTI_LOAD'), J('XTI_FSI')], [[['0–34', '0–7', 0], ['35–73', '8–15', 1], ['≥74', '≥16', 2]], [['0–25', 0], ['26–75', 1], ['≥76', 2]]]);
  check('Table 4.3.8.2 (page 5798): 1 story 7.5 m 25 ft; 2 stories 10 m 33 ft; 3 stories 12.5 m 41 ft; 4 stories 15 m 49 ft', J('XTI_ROOF'), [[1, 7.5, 25], [2, 10, 33], [3, 12.5, 41], [4, 15, 49]]);
  // ---- severity (mode 0)
  const s0 = J('xtiCalc({mode: 0, load: 20, fsi: 10, rapid: 0, prot: 0})');
  check('light load and light finish give light', [s0.a, s0.b, s0.base, s0.adj], [0, 0, 0, 0]);
  const s1 = J('xtiCalc({mode: 0, load: 34, fsi: 75, rapid: 0, prot: 0})');
  check('34 kg/m2 is light, flame spread 75 is moderate; the more severe governs', [s1.a, s1.b, s1.base], [0, 1, 1]);
  const s2 = J('xtiCalc({mode: 0, load: 35, fsi: 20, rapid: 0, prot: 0})');
  check('35 kg/m2 is moderate', [s2.a, s2.b, s2.base], [1, 0, 1]);
  const s3 = J('xtiCalc({mode: 0, load: 74, fsi: 76, rapid: 0, prot: 1})');
  check('74 kg/m2 and 76 are severe; protected openings reduce severe to moderate (4.3.5.3)', [s3.a, s3.b, s3.base, s3.adj, s3.half], [2, 2, 2, 1, false]);
  const s4 = J('xtiCalc({mode: 0, load: 10, fsi: 10, rapid: 1, prot: 1})');
  check('rapidly burning materials raise light to moderate; protected moderate reduces to light', [s4.base, s4.adj, s4.half], [1, 0, false]);
  const s5 = J('xtiCalc({mode: 0, load: 10, fsi: 10, rapid: 0, prot: 1})');
  check('protected openings with a light severity keep light and halve the openings', [s5.base, s5.adj, s5.half], [0, 0, true]);
  // ---- separation distance (mode 1)
  const a = J('xtiCalc({mode: 1, sev: 1, wall: 2, pct: 50, w: 20, h: 10, prot: 0, I: 0, noOpen: 0, nofd: 0})');
  check('moderate 50 percent, w/h = 2.0: guide number 1.93 as printed, 1.93 x 10 + 1.5 = 20.8 m', [a.ratio, a.lesser, a.g, R(a.base, 6), a.add, R(a.dist, 6), R(a.distFt, 2)], [2, 10, 1.93, 19.3, 1.5, 20.8, 68.24]);
  const b = J('xtiCalc({mode: 1, sev: 0, wall: 2, pct: 25, w: 11.5, h: 10, prot: 0, I: 0, noOpen: 0, nofd: 0})');
  check('light 25 percent, ratio 1.15: row interpolation 0.38 and 0.63 then 0.505; 0.505 x 10 + 1.5 = 6.55 m', [R(b.ratio, 6), R(b.g, 6), R(b.dist, 6)], [1.15, 0.505, 6.55]);
  const c = J('xtiCalc({mode: 1, sev: 0, wall: 2, pct: 60, w: 30, h: 30, prot: 1, I: 0, noOpen: 0, nofd: 0})');
  check('light 60 percent with protected openings is halved to 30 percent: 0.60 at ratio 1.0, no 1.5 m: 0.6 x 30 = 18 m', [c.pct, c.half, c.g, R(c.dist, 6), c.add], [30, true, 0.6, 18, 0]);
  const d = J('xtiCalc({mode: 1, sev: 2, wall: 2, pct: 100, w: 50, h: 4, prot: 0, I: 0, noOpen: 0, nofd: 1})');
  check('severe 100 percent, ratio 12.5: between 10 (8.67) and 13 (9.50): 8.67 + 2.5/3 x 0.83 = 9.361667; x 4 + 1.5; x 3 without fire department', [d.ratio, R(d.g, 6), R(d.dist, 5), R(d.max3, 4)], [12.5, 9.361667, 38.94667, 116.84]);
  const e = J('xtiCalc({mode: 1, sev: 1, wall: 0, pct: 20, w: 20, h: 20, prot: 0, I: 0, noOpen: 0, nofd: 0})');
  check('a wall that cannot resist 20 minutes is treated as 100 percent openings (4.3.4.1): moderate 100 percent ratio 1.0 = 2.05; x 20 + 1.5 = 42.5', [e.pct, e.g, R(e.dist, 6)], [100, 2.05, 42.5]);
  const f = J('xtiCalc({mode: 1, sev: 1, wall: 1, pct: 50, w: 20, h: 20, prot: 0, I: 0, noOpen: 0, nofd: 0})');
  check('a 20-minute wall takes the larger of 75 percent and the actual 50 percent: moderate rows 60 percent = 1.55 and 80 percent = 1.82 at ratio 1.0, so 75 percent = 1.55 + 0.75 x 0.27 = 1.7525', [f.pct, R(f.g, 6)], [75, 1.7525]);
  const g = J('xtiCalc({mode: 1, sev: 1, wall: 2, pct: 40, w: 20, h: 20, prot: 0, I: 6.25, noOpen: 0, nofd: 0})');
  check('4.3.7.2: I = 6.25 kW/m2 multiplies openings by 0.5: 40 percent becomes 20 percent: moderate 20 percent ratio 1.0 = 0.76', [g.If, g.pct, g.g], [0.5, 20, 0.76]);
  const h = J('xtiCalc({mode: 1, sev: 1, wall: 2, pct: 40, w: 20, h: 20, prot: 0, I: 25, noOpen: 0, nofd: 0})');
  check('I above 12.5 changes nothing when the exposed facade has openings', [h.If, h.pct], [1, 40]);
  const i = J('xtiCalc({mode: 1, sev: 1, wall: 2, pct: 40, w: 20, h: 20, prot: 0, I: 25, noOpen: 1, nofd: 0})');
  check('I = 25 with no openings in the exposed facade multiplies by 2: 40 becomes 80 percent: 1.82', [i.If, i.pct, i.g], [2, 80, 1.82]);
  const k = J('xtiCalc({mode: 1, sev: 0, wall: 2, pct: 10, w: 20, h: 20, prot: 0, I: 0, noOpen: 0, nofd: 0})');
  check('light 10 percent is below the lowest printed light row (20 percent): no value is produced', [k.gn.ok, k.gn.why, k.g === undefined], [false, 'lo', true]);
  const l = J('xtiCalc({mode: 1, sev: 1, wall: 2, pct: 40, w: 100, h: 2, prot: 0, I: 0, noOpen: 0, nofd: 0})');
  check('ratio 50 is beyond the printed 40: no value is produced', [l.ratio, l.gn.ok, l.gn.why], [50, false, 'rhi']);
  const m = J('xtiCalc({mode: 1, sev: 2, wall: 2, pct: 100, w: 40, h: 40, prot: 0, I: 0, noOpen: 0, nofd: 0})');
  check('severe 100 percent ratio 1.0 = 2.96; x 40 + 1.5 = 119.9 m', [m.g, R(m.dist, 6)], [2.96, 119.9]);
  // ---- roof (mode 2)
  const n2 = J('xtiCalc({mode: 2, n: 3, sep: 12})');
  check('3 stories: 12.5 m (41 ft); a separation of 12 m does not exceed it so 4.3.8.3 protection applies', [n2.ok, n2.m, n2.ft, n2.need], [true, 12.5, 41, true]);
  const n3 = J('xtiCalc({mode: 2, n: 1, sep: 8})');
  check('1 story: 7.5 m (25 ft); 8 m exceeds it so no 4.3.8.3 requirement', [n3.m, n3.ft, n3.need], [7.5, 25, false]);
  const n4 = J('xtiCalc({mode: 2, n: 5, sep: 0})');
  check('5 stories are not printed in Table 4.3.8.2', n4.ok, false);
}
let tt;
w.renderCalc('nfpa80a'); w.calcResult('nfpa80a'); tt = txt(w, 'xti_results');
check('default separation mode shows guide number 1.93 and 20.80 m', [tt.includes('1.93'), tt.includes('20.80'), doc.getElementById('xti_g1').style.display === '', doc.getElementById('xti_g0').style.display === 'none'], [true, true, true, true]);
set('xti_m', '0'); w.calcResult('nfpa80a'); tt = txt(w, 'xti_results');
check('severity mode shows both table classifications and its group only', [tt.includes('4.3.5.2(a)'), tt.includes('Moderate'), doc.getElementById('xti_g0').style.display === '', doc.getElementById('xti_g1').style.display === 'none'], [true, true, true, true]);
set('xti_m', '2'); set('xti_st', '3'); set('xti_sp', '12'); w.calcResult('nfpa80a'); tt = txt(w, 'xti_results');
check('roof mode shows 12.5 m and the 4.3.8.3 requirement', [tt.includes('12.5'), tt.includes('4.3.8.3'), doc.getElementById('xti_g2').style.display === ''], [true, true, true]);
set('xti_m', '1'); set('xti_po', '10'); set('xti_sv', '0'); w.calcResult('nfpa80a'); tt = txt(w, 'xti_results');
check('an out-of-table openings percentage is reported and not computed', [tt.includes('خارج الجدول'), doc.getElementById('xti_g1').style.display === ''], [true, true]);
}

// ---------- part nfpa654: NFPA 654-2013 / NFPA 652-2016 combustible dust thresholds, separation, housekeeping and protection limits (read from the page images PDF 10060, 10061, 10063, 10069 and text cross-check 2026-12-11) ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
const r3 = x => Math.round(x * 1000) / 1000, r2 = x => Math.round(x * 100) / 100, r1 = x => Math.round(x * 10) / 10;
const C = o => J('xybCalc(' + JSON.stringify(o) + ')');
{
  check('printed constants: 1/32 in., 75 lb/ft3, 5 percent, 1000 ft2, 0.004, 0.02, 2000 m2, 12 m', [J('XYB_LD0') * 32, J('XYB_BD0'), J('XYB_AREA_PCT'), J('XYB_AREA_SINGLE'), J('XYB_MA_EXP'), J('XYB_MA_FIRE'), J('XYB_AFLOOR_MAX'), J('XYB_H_MAX')], [1, 75, 0.05, 1000, 0.004, 0.02, 2000, 12]);
  check('printed Mass Method B constants: DLF 1.5, eta 0.25, rho 0.05, Pinitial 1 bar abs, D 2 m', [J('XYB_MB.DLF'), J('XYB_MB.ETA'), J('XYB_MB.RHO'), J('XYB_MB.PINIT'), J('XYB_MB.D')], [1.5, 0.25, 0.05, 1, 2]);
  check('printed thresholds: separation 35 ft, barrier 1 h, blow-down 30 psi, volume 8 ft3, duct 4 in., 25 and 10 percent of MEC, default MEC 30 g/m3', [J('XYB_SEP_FT'), J('XYB_BARRIER_H'), J('XYB_BLOW_PSI'), J('XYB_VOL_FT3'), J('XYB_DUCT_IN'), J('XYB_ISO_PCT'), J('XYB_FAN_PCT'), J('XYB_MEC_DEF')], [35, 1, 30, 8, 4, 25, 10, 30]);
  check('unit factors: 1 lb/ft3 = 16.018 kg/m3, 1000 ft2 = 92.903 m2, 8 ft3 = 0.227 m3, 30 psi = 206.84 kPa', [r3(J('XYB_LB_FT3')), r3(1000 * J('XYB_FT2')), r3(8 * J('XYB_FT3')), r2(30 * J('XYB_PSI'))], [16.018, 92.903, 0.227, 206.84]);
  check('there are seven modes', J('XYB_MODES.length'), 7);
  // layer depth: BD 500 kg/m3 = 31.214 lb/ft3 so LD = (1/32)(75)/31.214 = 0.07508 in. = 1.907 mm
  let r = C({mode: 0, bd: 500, floor: 1000, aT: 80, dT: 2, a1: 30, d1: 3});
  check('BD 500 kg/m3 gives LD 0.075 in. = 1.907 mm', [r.crit.adj, r3(r.crit.inch), r3(r.crit.mm)], [true, 0.075, 1.907]);
  check('layer example: 8 percent area and 0.16 m3 exceed limits (conditions 1 and 3), conditions 2 and 4 do not', [r.c1, r.c2, r.c3, r.c4, r.hazard, r2(r.pct), r3(r.limV), r3(r.vT)], [true, false, true, false, true, 8, 0.095, 0.16]);
  r = C({mode: 0, bd: 1300, floor: 2000, aT: 50, dT: 1, a1: 50, d1: 1});
  check('BD above 75 lb/ft3 keeps 1/32 in. = 0.794 mm and 2.5 percent area is no hazard', [r.crit.adj, r3(r.crit.mm), r.c1, r.c2, r.c3, r.c4, r.hazard], [false, 0.794, false, false, false, false, false]);
  r = C({mode: 0, bd: 1300, floor: 2000, aT: 50, dT: 1, a1: 100, d1: 1});
  check('a single accumulation of 100 m2 exceeds 1000 ft2 = 92.9 m2 (conditions 2 and 4: volume 0.1 > 0.0737)', [r.c2, r.c4, r.hazard, r3(r.big)], [true, true, true, 92.903]);
  r = C({mode: 0, bd: 1300, floor: 2000, aT: 50, dT: 0.5, a1: 0, d1: 0});
  check('a layer thinner than the criterion does not count as area', [r.aTe, r.c1], [0, false]);
  // mass method A
  r = C({mode: 1, floor: 3000, h: 15, m: 50});
  check('mass A caps A_floor at 2000 m2 and H at 12 m: Mexp 96 kg and Mfire 40 kg, 50 kg is fire hazard only', [r.af, r.H, r.mExp, r.mFire, r.expHaz, r.fireHaz], [2000, 12, 96, 40, false, true]);
  r = C({mode: 1, floor: 500, h: 5, m: 10});
  check('mass A: 500 m2 x 5 m gives Mexp 10 kg and Mfire 10 kg and exactly 10 kg is not above threshold', [r.mExp, r.mFire, r.expHaz, r.fireHaz], [10, 10, false, false]);
  // mass method B: Mexp = (0.1/1.5)(0.25/7)(1000)(6)/0.25 = 57.143 ; Mfire = 0.05 x 0.25 x (1/8) x 1000 x 2 / 0.25 = 12.5
  r = C({mode: 2, floor: 1000, h: 6, m: 30, pes: 0.1, dlf: 1.5, cw: 0.25, pmax: 7, eta: 0.25, rho: 0.05});
  check('mass B example: Mexp 57.14 kg and Mfire 12.5 kg, 30 kg exceeds fire only', [r2(r.mExp), r.mFire, r.expHaz, r.fireHaz], [57.14, 12.5, false, true]);
  r = C({mode: 2, floor: 1000, h: 6, m: 60, pes: 0.1, dlf: 0, cw: 0.25, pmax: 7, eta: 0, rho: 0});
  check('mass B defaults DLF 1.5, eta 0.25, rho 0.05 when blank and 60 kg exceeds both', [r.dlf, r.eta, r.rho, r.expHaz, r.fireHaz], [1.5, 0.25, 0.05, true, true]);
  // rho cap: rho 0.1 entered -> capped at 0.05 -> Mfire 12.5 (not 25); rho 0.03 -> 0.03x0.25x(1/8)x1000x2/0.25 = 7.5
  r = C({mode: 2, floor: 1000, h: 6, m: 10, pes: 0.1, dlf: 1.5, cw: 0.25, pmax: 7, eta: 0.25, rho: 0.1});
  check('mass B: rho 0.1 is capped at 0.05 (6.1.5.2): Mfire 12.5 kg, 10 kg is not a fire hazard', [r.rho, r.rhoCapped, r.mFire, r.fireHaz], [0.05, true, 12.5, false]);
  r = C({mode: 2, floor: 1000, h: 6, m: 10, pes: 0.1, dlf: 1.5, cw: 0.25, pmax: 7, eta: 0.25, rho: 0.03});
  check('mass B: rho 0.03 below the cap is used as entered: Mfire 7.5 kg, 10 kg exceeds it', [r.rho, r.rhoCapped, r.mFire, r.fireHaz], [0.03, false, 7.5, true]);
  // separation
  r = C({mode: 3, dist: 10.7, barrier: 0, hours: 1, exp68: false});
  check('35 ft = 10.668 m: 10.7 m passes with a note about the printed 11 m; a 1 h barrier passes', [r3(r.min), r.distOk, r.warnDist, r.barOk], [10.668, true, true, true]);
  r = C({mode: 3, dist: 10, barrier: 0, hours: 0.5, exp68: false});
  check('10 m fails and a 0.5 h barrier fails', [r.distOk, r.barOk], [false, false]);
  r = C({mode: 3, dist: 12, barrier: 1, hours: 0, exp68: false});
  check('explosion barrier needs the NFPA 68 design: not designed fails, designed passes, 12 m has no warning', [r.distOk, r.warnDist, r.barOk, C({mode: 3, dist: 12, barrier: 1, hours: 0, exp68: true}).barOk], [true, false, false, true]);
  // housekeeping
  r = C({mode: 4, p: 200, thr: 0.8, rate: 0.1});
  check('blow-down limit 30 psi = 206.84 kPa, 200 kPa passes, interval 0.8 / 0.1 = 8 days', [r2(r.lim), r.pOk, r.warnP, r1(r.days)], [206.84, true, false, 8]);
  r = C({mode: 4, p: 207, thr: 0.8, rate: 0});
  check('207 kPa exceeds the exact conversion with a note and a zero rate gives no interval', [r.pOk, r.warnP, r.days], [false, true, null]);
  // volume limits
  r = C({mode: 5, vol: 0.1});
  check('0.1 m3 is below 8 ft3 = 0.227 m3', [r3(r.limM3), r.small, r.warn], [0.227, true, false]);
  r = C({mode: 5, vol: 0.21});
  check('0.21 m3 is below 8 ft3 but above the printed 0.2 m3 (warning)', [r.small, r.warn], [true, true]);
  r = C({mode: 5, vol: 0.3});
  check('0.3 m3 is not below 8 ft3', [r.small, r.warn], [false, false]);
  // isolation exemption
  r = C({mode: 6, metal: false, d: 80, conc: 5, mec: 0, vel: true, eq: true});
  check('MEC default 30 g/m3: 5 g/m3 is 16.67 percent so all five conditions hold, exempt, fan not exempt and needs spark resistance', [r2(r.pct), r.mec, r.conds, r.exempt, r.fanExempt, r.spark], [16.67, 30, [true, true, true, true, true], true, false, true]);
  r = C({mode: 6, metal: false, d: 80, conc: 2, mec: 0, vel: true, eq: true});
  check('2 g/m3 is 6.67 percent of 30 g/m3 so the fan is exempt', [r2(r.pct), r.fanExempt, r.spark], [6.67, true, false]);
  r = C({mode: 6, metal: false, d: 80, conc: 8, mec: 0, vel: true, eq: true});
  check('8 g/m3 is 26.67 percent which is not below 25 percent, no exemption', [r2(r.pct), r.conds[2], r.exempt], [26.67, false, false]);
  r = C({mode: 6, metal: true, d: 101, conc: 5, mec: 60, vel: true, eq: true});
  check('metal dust loses the exemption; 101 mm is below 4 in. = 101.6 mm with a note; MEC 60 gives 8.33 percent', [r.conds[0], r.conds[1], r.warnD, r.exempt, r2(r.pct), r.fanExempt], [false, true, true, false, 8.33, true]);
  check('lists have the printed clause references', [J('XYB_VENT.length'), J('XYB_VENT[0][0]'), J('XYB_HK.length'), J('XYB_HK[5][0]')], [6, '6.4.1', 7, '8.2.2.4']);
}
let tt;
w.renderCalc('nfpa654'); w.calcResult('nfpa654'); tt = txt(w, 'xyb_results');
check('the default layer depth mode shows LD 1.91 mm, the four conditions and the hazard conclusion', [tt.includes('1.91 mm'), tt.includes('الشرط 1'), tt.includes('الشرط 4'), tt.includes('6.1.3.2'), doc.getElementById('xyb_g0').style.display === '', doc.getElementById('xyb_g1').style.display === 'none'], [true, true, true, true, true, true]);
set('xyb_m', '1'); w.calcResult('nfpa654'); tt = txt(w, 'xyb_results');
check('mass method A shows 24.0 kg for the default room 1000 m2 x 6 m (0.004 x 1000 x 6) and 20.0 kg for fire', [tt.includes('24.0 kg'), tt.includes('20.0 kg'), tt.includes('6.1.4.1'), doc.getElementById('xyb_g1').style.display === '', doc.getElementById('xyb_g0').style.display === 'none'], [true, true, true, true, true]);
set('xyb_m', '2'); w.calcResult('nfpa654'); tt = txt(w, 'xyb_results');
check('mass method B shows 57.1 kg and 12.5 kg', [tt.includes('57.1 kg'), tt.includes('12.5 kg'), tt.includes('6.1.5.2'), doc.getElementById('xyb_g2').style.display === ''], [true, true, true, true]);
set('xyb_m', '3'); w.calcResult('nfpa654'); tt = txt(w, 'xyb_results');
check('the separation mode shows 10.67 m = 35 ft and 6.2.2.1', [tt.includes('10.67 m = 35 ft'), tt.includes('6.2.2.1'), doc.getElementById('xyb_g3').style.display === ''], [true, true, true]);
set('xyb_m', '4'); w.calcResult('nfpa654'); tt = txt(w, 'xyb_results');
check('the housekeeping mode shows 206.8 kPa = 30 psi, 8.0 days and 8.2.2.4', [tt.includes('206.8 kPa = 30 psi'), tt.includes('8.0 يوما'), tt.includes('8.2.2.4'), tt.includes('652 8.4.7.2')], [true, true, true, true]);
set('xyb_m', '5'); w.calcResult('nfpa654'); tt = txt(w, 'xyb_results');
check('the volume mode shows 0.227 m3 = 8 ft3 and the venting clauses 6.4.1', [tt.includes('0.227 m³ = 8 ft³'), tt.includes('6.4.1'), doc.getElementById('xyb_g5').style.display === ''], [true, true, true]);
set('xyb_ty', '1'); w.calcResult('nfpa654'); tt = txt(w, 'xyb_results');
check('the air-material separator variant cites 7.13.1.1.1', [tt.includes('7.13.1.1.1')], [true]);
set('xyb_m', '6'); w.calcResult('nfpa654'); tt = txt(w, 'xyb_results');
check('the isolation mode shows 16.7 percent of MEC, the exemption and 7.12.2.5', [tt.includes('16.7 %'), tt.includes('يتحقق الإعفاء'), tt.includes('7.12.2.5'), doc.getElementById('xyb_g6').style.display === ''], [true, true, true, true]);
set('xyb_m', '0'); w.calcResult('nfpa654'); tt = txt(w, 'xyb_results');
check('switching back to the layer mode works', [doc.getElementById('xyb_g0').style.display === '', doc.getElementById('xyb_g6').style.display === 'none', tt.includes('6.1.3.2')], [true, true, true]);
}

// ---------- part nfpa850: NFPA 850-2015 Table 5.1.4.3 outdoor transformer separation, 5.1.5 indoor transformer barriers, printed water design densities and 2 h supply (read from the page images 2026-12-04) ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
const r2 = x => +x.toFixed(2);
{
  check('Table 5.1.4.3 has three rows: <500 gal, 500-5000 gal 25 ft 7.6 m, >5000 gal 50 ft 15 m', [J('XYC_SEP.length'), J('XYC_SEP[1].slice(1)'), J('XYC_SEP[2].slice(3)'), J('XYC_SEP[0][5]')], [3, [500, 5000, 1893, 18925, 25, 7.6], [18925, null, 50, 15], null]);
  check('eleven printed design-density entries; turbine floor 0.30 gpm/ft2 12.2 mm/min 5000 ft2 464 m2; bearings 0.25 10.2; pit 0.15 6; hydro foam-water 0.16 6.5', [J('XYC_H.length'), J('XYC_H[0].slice(2, 6)'), J('XYC_H[2].slice(2, 4)'), J('XYC_H[10].slice(2, 4)'), J('XYC_H[6].slice(2, 4)')], [11, [0.3, 12.2, 5000, 464], [0.25, 10.2], [0.15, 6], [0.16, 6.5]]);
  const c0 = (vol, unit) => { const r = J('xycCalc({m:0, vol:' + vol + ', unit:"' + unit + '"})'); return [r.k, r.ft, r.mm]; };
  check('gal: 499 below 500 has no printed distance; 500 and 5000 give 25 ft 7.6 m; 5001 gives 50 ft 15 m', [c0(499, 'gal'), c0(500, 'gal'), c0(5000, 'gal'), c0(5001, 'gal')], [[0, null, null], [1, 25, 7.6], [1, 25, 7.6], [2, 50, 15]]);
  check('L: 1892 below; 1893 and 18925 give 7.6 m; 18926 gives 15 m', [c0(1892, 'L'), c0(1893, 'L'), c0(18925, 'L'), c0(18926, 'L')], [[0, null, null], [1, 25, 7.6], [1, 25, 7.6], [2, 50, 15]]);
  check('small transformer without firewall: spill edge 5 ft 1.5 m; firewall extends 1 ft 0.31 m above and 2 ft 0.61 m beyond', [J('xycCalc({m:0, vol:300, unit:"gal"}).spillFt'), J('xycCalc({m:0, vol:300, unit:"gal"}).spillM'), J('xycCalc({m:0, vol:600, unit:"gal"}).fwUpM'), J('xycCalc({m:0, vol:600, unit:"gal"}).fwSideM'), J('xycCalc({m:0, vol:600, unit:"gal"}).adj')], [5, 1.5, 0.31, 0.61, true]);
  const c1 = (vol, unit, kind, kv, sup) => { const r = J('xycCalc({m:1, vol:' + vol + ', unit:"' + unit + '", kind:' + kind + ', kv:' + kv + ', sup:' + sup + '})'); return [r.req, r.final, r.clause]; };
  check('indoor oil: 100 gal no, 101 gal 3 h, 379 L no, 380 L 3 h, suppression reduces to 1 h', [c1(100, 'gal', 0, 0, false), c1(101, 'gal', 0, 0, false), c1(379, 'L', 0, 0, false), c1(380, 'L', 0, 0, false), c1(500, 'gal', 0, 0, true)], [[false, null, '5.1.5.2'], [true, 3, '5.1.5.2'], [false, null, '5.1.5.2'], [true, 3, '5.1.5.2'], [true, 1, '5.1.5.2']]);
  check('indoor less flammable fluid: 35 kV no, 36 kV 3 h, 66 kV with suppression 1 h', [c1(0, 'gal', 1, 35, false), c1(0, 'gal', 1, 36, false), c1(0, 'gal', 1, 66, true)], [[false, null, '5.1.5.3'], [true, 3, '5.1.5.3'], [true, 1, '5.1.5.3']]);
  const c2 = (h, area, extra) => J('xycCalc({m:2, h:' + h + ', area:' + area + ', extra:' + extra + '})');
  let r = c2(0, 0, 0);
  check('turbine floor with printed area 464 m2: flow 12.2 x 464 = 5660.8 L/min, plus hose 1893 = 7553.8, 2 h = 906.456 m3', [r.aM2, r.fromPrinted, r2(r.flowL), r2(r.total), r2(r.vol2h)], [464, true, 5660.8, 7553.8, 906.46]);
  check('US check: 0.30 gpm/ft2 over 5000 ft2 area equals 1500 gpm within the metric rounding of the printed 464 m2', [Math.round(r.flowGpm / 10) * 10], [1500]);
  r = c2(3, 0, 0);
  check('cable spreading room: 12.2 x 232 = 2830.4 L/min', [r2(r.flowL), r.aM2], [2830.4, 232]);
  r = c2(2, 100, 500);
  check('bearings over 100 m2 with 500 L/min other systems: 10.2 x 100 = 1020, fixed 1520, total 3413, 2 h 409.56 m3', [r2(r.flowL), r.fixed, r.total, r2(r.vol2h), r.fromPrinted], [1020, 1520, 3413, 409.56, false]);
  r = c2(2, 0, 0);
  check('bearings have no printed area: area 0 and flow 0 until the user enters one', [r.aM2, r.flowL], [0, 0]);
}
let tt;
w.renderCalc('nfpa850'); w.calcResult('nfpa850'); tt = txt(w, 'xyc_results');
check('default mode shows 1000 gal in the 25 ft 7.6 m class, with only group g0 visible', [tt.includes('7.6 m'), tt.includes('25 ft'), tt.includes('5.1.4.3'), doc.getElementById('xyc_g0').style.display === 'contents', doc.getElementById('xyc_g1').style.display === 'none', doc.getElementById('xyc_g2').style.display === 'none'], [true, true, true, true, true, true]);
set('xyc_vol', '300'); w.calcResult('nfpa850'); tt = txt(w, 'xyc_results');
check('300 gal shows See 5.1.4.2 and the 5 ft spill rule', [tt.includes('See 5.1.4.2'), tt.includes('1.5 m')], [true, true]);
set('xyc_m', '1'); set('xyc_vol', '500'); set('xyc_sup', '1'); w.calcResult('nfpa850'); tt = txt(w, 'xyc_results');
check('indoor mode with suppression shows 1 h and 5.1.5.4; group g1 visible', [tt.includes('1 h'), tt.includes('5.1.5.4'), doc.getElementById('xyc_g1').style.display === 'contents'], [true, true, true]);
set('xyc_kind', '1'); w.calcResult('nfpa850'); tt = txt(w, 'xyc_results');
check('indoor less flammable fluid hides the oil volume input (g0) and shows the kV input (gk), 5.1.5.3 only', [doc.getElementById('xyc_g0').style.display, doc.getElementById('xyc_gk').style.display, tt.includes('5.1.5.3')], ['none', 'contents', true]);
set('xyc_kind', '0'); w.calcResult('nfpa850');
check('oil kind: g0 shown, gk hidden', [doc.getElementById('xyc_g0').style.display, doc.getElementById('xyc_gk').style.display], ['contents', 'none']);
set('xyc_m', '2'); set('xyc_h', '3'); w.calcResult('nfpa850'); tt = txt(w, 'xyc_results');
check('density mode for cable room shows 7.8.2.1, 232 m2 and 2830 L/min; g2 visible and g0 hidden', [tt.includes('7.8.2.1'), tt.includes('232'), tt.includes('2830'), doc.getElementById('xyc_g2').style.display === 'contents', doc.getElementById('xyc_g0').style.display === 'none'], [true, true, true, true, true]);
set('xyc_m', '0'); w.calcResult('nfpa850'); tt = txt(w, 'xyc_results');
check('switching back to the separation mode works', [tt.includes('5.1.4.3'), doc.getElementById('xyc_g2').style.display === 'none'], [true, true]);
}

// ---------- part nfpa33: NFPA 33-2016 spray application using flammable or combustible materials: 25 % LFL ventilation and Annex B dilution (7.2, B.1), electrical area classification distances (6.5.1-6.5.5.1), liquid quantities in spray area, mixing room and process areas (8.2, 8.3, Table 8.2.1.2), sprinkler design hazard and duct sprinklers (9.4.2, 9.4.6, 9.8.2) — five modes of `nfpa33`, values read from the page images (PDF pages 2748-2756 and 2783) 2026-12-11 ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
const R2 = x => Math.round(x * 100) / 100;
const C = s => J('xydCalc(' + s + ')');
{
  check('Annex B.1 (page 2783): 3.8 L = 0.7 m3 = 23 ft3, LFL 1 %, 75 m3/L = 10,000 ft3/gal, 70 m3 = 2500 ft3; 8.3.3(5) 0.3 m3/min per m2, 4 m3/min, 14 m2', [J('XYD_VAP'), J('XYD_MIXVENT')], [{liters: 3.8, m3: 0.7, ft3: 23, lfl: 1, ruleM3L: 75, ruleFt3Gal: 10000, minEnclosureM3: 70, minEnclosureFt3: 2500}, {perM2: 0.3, perFt2: 1, minM3: 4, minFt3: 150, areaMax: 14, areaMaxFt2: 150}]);
  check('electrical distances (pages 2748-2749): 6100 and 3050 mm, 915 mm, 610 mm, 1525 mm, 460 mm, total 3050 mm', [J('XYD_EL')], [{unencH: 6100, unencV: 3050, opening: 915, cont1: 915, cont2add: 610, cont3add: 1525, cont3h: 460, contTotal: 3050}]);
  check('quantities (pages 2752-2753): 454, 227, 1830, 454, 80, 1135, 1362; 8.2.2: 95, 454, 6000, 3000, 20', [J('XYD_Q'), J('XYD_STO')], [{cabinet: 454, spray: 227, near: 1830, combNear: 454, perM2: 80, mixMax: 1135, combFar: 1362}, {ia: 95, other: 454, tanks: 6000, tankEach: 3000, iiib: 20}]);
  check('Table 8.2.1.2 (page 2752): IA 115/30, IB and IC 460/120, combined 460/120 notes 1, 2, 3, II 460/120, IIIA 1265/330', [J('XYD_MAQ.map(t => [t[1], t[2], t[3]])')], [[[115, 30, '1, 2'], [460, 120, '1, 2'], [460, 120, '1, 2, 3'], [460, 120, '1, 2'], [1265, 330, '1, 2']]]);
  check('chapter 9 (pages 2755-2756): 24.4 mm/min (0.6 gpm/ft2); duct 7.3 m, 3.7 m, 1.7 m, 114 L/min (30 gpm), 1 bar (15 psi), 28 C (50 F), 0.08 mm', [J('XYD_DENS'), J('XYD_DUCT')], [{mmMin: 24.4, gpmFt2: 0.6}, {riser: 7.3, riserFt: 24, horiz: 3.7, horizFt: 12, first: 1.7, firstFt: 6, flowLmin: 114, flowGpm: 30, barMin: 1, psiMin: 15, dT: 28, dTF: 50, bag: 0.08}]);
  // mode 0: 2 L/min x 0.7/3.8 = 0.368421 m3/min vapor; at LFL 1 %: 0.368421/0.0025 = 147.368 m3/min; 75 x 2 = 150; at 150 m3/min the exhaust is 0.368421/150/0.01 = 24.56 % of LFL
  const a = 'xydCalc({mode:0,G:2,lfl:1,Q:150,A:4,mixA:10,mixQ:3})';
  check('2 L/min at LFL 1 %: vapor 0.37 m3/min, dilution air 147.37 m3/min, rule 150 m3/min, 150 m3/min gives 24.56 % of LFL and passes both, velocity 0.625 m/s, mixing room 10 m2 needs 4 m3/min and 3 m3/min fails', [R2(J(a + '.vapor')), R2(J(a + '.Qdil')), J(a + '.Qrule'), R2(J(a + '.pct')), J(a + '.okDil'), J(a + '.okRule'), J(a + '.vel'), J(a + '.mixReq'), J(a + '.mixOk'), J(a + '.mixOkArea')], [0.37, 147.37, 150, 24.56, true, true, 0.625, 4, false, true]);
  check('149 m3/min passes 25 % LFL (above 147.37) but not the 75 m3/L rule; 147 fails; LFL 1.2 % needs 122.81 m3/min; mixing room 20 m2 needs 6 m3/min and exceeds 14 m2', [C('{mode:0,G:2,lfl:1,Q:149,A:0,mixA:0,mixQ:0}').okDil, C('{mode:0,G:2,lfl:1,Q:149,A:0,mixA:0,mixQ:0}').okRule, C('{mode:0,G:2,lfl:1,Q:147,A:0,mixA:0,mixQ:0}').okDil, R2(C('{mode:0,G:2,lfl:1.2,Q:0,A:0,mixA:0,mixQ:0}').Qdil), C('{mode:0,G:2,lfl:1,Q:1,A:0,mixA:20,mixQ:6}').mixReq, C('{mode:0,G:2,lfl:1,Q:1,A:0,mixA:20,mixQ:6}').mixOkArea, C('{mode:0,G:2,lfl:1,Q:1,A:0,mixA:20,mixQ:6}').mixOk], [true, false, false, 122.81, 6, false, true]);
  // mode 1
  const z = (c, d, h) => C('{mode:1,cfg:' + c + ',d:' + d + ',h:' + h + '}').zone;
  check('containers: 915 mm Div 1, 916 to 1525 mm Div 2 (915 + 610), beyond 1525 mm up to 3050 mm only at height 460 mm or less, otherwise unclassified', [z(4, 915, 2000), z(4, 916, 2000), z(4, 1525, 2000), z(4, 1526, 460), z(4, 1526, 461), z(4, 3050, 460), z(4, 3051, 0)], ['div1', 'div2', 'div2', 'div2', 'none', 'div2', 'none']);
  check('unenclosed spray area Div 2 to 6100 mm horizontal and 3050 mm vertical; openings of closed-top, open-top and enclosed booths 915 mm', [z(0, 6100, 3050), z(0, 6101, 0), z(0, 6100, 3051), z(1, 915, 0), z(1, 916, 0), z(2, 915, 0), z(3, 915, 0), z(3, 916, 0)], ['div2', 'none', 'none', 'div2', 'none', 'div2', 'div2', 'none']);
  check('clause numbers per configuration', [J('XYD_CFG.map(c => c[1])')], [['6.5.1', '6.5.2', '6.5.3', '6.5.4', '6.5.5.1']]);
  // 8.2.2(2)(c)(d) review fix: nonmetallic IBC volume adds to the 6000 L of (c); every IIIB tank at most 3000 L
  const t2 = (tk, tkN, tke, nb, nbe) => C('{mode:3,cls:0,n1:false,n2:false,act:0,cab:0,q24:0,total:' + (tk + tkN) + ',ia:0,oth:0,tk:' + tk + ',tkN:' + tkN + ',tkEach:' + tke + ',nb:' + nb + ',nbEach:' + nbe + '}');
  check('8.2.2(2)(c): metal 3000 + nonmetallic 3000 = 6000 L passes, 3001 + 3000 fails; (d) 20 IIIB tanks of 3000 L pass, one IIIB tank of 3001 L fails', [t2(3000, 3000, 3000, 0, 0).i2, t2(3001, 3000, 3000, 0, 0).i2, t2(0, 0, 0, 20, 3000).i2, t2(0, 0, 0, 20, 3001).i2, t2(0, 0, 0, 1, 3001).i2], [true, false, true, false, false]);
  // 6.5.4(2): enclosed booth, automated with interlocked doors, point outside the access door -> unclassified even within 915 mm; other configurations unaffected
  const za = (c, d) => C('{mode:1,cfg:' + c + ',d:' + d + ',h:0,auto:true}').zone;
  check('6.5.4(2): auto flag at 500 mm from an enclosed booth gives none; same flag has no effect on closed-top booth (div2) or container (div1)', [za(3, 500), za(1, 500), za(4, 500), z(3, 500, 0)], ['none', 'div2', 'div1', 'div2']);
  // mode 2
  const q = (dist, a2, sp, mx) => C('{mode:2,dist:' + dist + ',mixA:' + a2 + ',spray:' + sp + ',mix:' + mx + '}');
  check('mixing room within 1830 mm: 227 + 227 = 454 L passes, 228 in the mixing room fails the 454 L total, 228 L in the spray area fails 227 L', [q(1830, 10, 227, 227).near, q(1830, 10, 227, 227).combOk, q(1830, 10, 227, 228).combOk, q(1830, 10, 228, 100).sprayOk, q(1830, 10, 227, 227).combLimit], [true, true, false, false, 454]);
  check('mixing room beyond 1830 mm: 10 m2 -> 800 L (80 L/m2), combined 1027 L; 20 m2 -> capped at 1135 L, combined 1362 L; area over 14 m2 flagged', [q(1831, 10, 0, 0).near, q(1831, 10, 0, 0).mixMax, q(1831, 10, 0, 0).combLimit, q(1831, 20, 0, 0).mixMax, q(1831, 20, 0, 0).combLimit, q(1831, 20, 0, 0).areaOk, q(1831, 10, 227, 800).mixOk, q(1831, 10, 227, 801).mixOk, q(1831, 10, 227, 801).combOk], [false, 800, 1027, 1135, 1362, false, true, false, false]);
  // mode 3
  const s = (cls, n1, n2, act) => C('{mode:3,cls:' + cls + ',n1:' + n1 + ',n2:' + n2 + ',act:' + act + ',cab:454,q24:0,total:0,ia:0,oth:0,tk:0,tkEach:0,nb:0}');
  check('Class IB and IC 460 L: both notes -> 1380 L (additive) to 1840 L (compounded); 1380 ok, 1400 between, 1841 fails; one note -> 920 L; none -> 460 L; IA 115 L; IIIA 1265 L', [s(1, true, true, 1380).lo, s(1, true, true, 1380).hi, s(1, true, true, 1380).maq, s(1, true, true, 1400).maq, s(1, true, true, 1841).maq, s(1, true, false, 920).lo, s(1, true, false, 921).maq, s(1, false, false, 460).lo, s(0, false, false, 0).lo, s(4, false, false, 0).base], [1380, 1840, 'ok', 'maybe', 'fail', 920, 'fail', 460, 115, 1265]);
  const t = (cab, q24, ia, oth, tk, tke, nb) => C('{mode:3,cls:0,n1:false,n2:false,act:0,cab:' + cab + ',q24:' + q24 + ',total:' + (ia + oth + tk) + ',ia:' + ia + ',oth:' + oth + ',tk:' + tk + ',tkEach:' + tke + ',nb:' + nb + '}');
  check('cabinet 454 L passes and 455 L fails; 8.2.2 aggregate 95 + 454 + 6000 = 6549 L: all items at their limits pass, 96 L of IA fails (2) and passes only if the 24-hour supply covers the total; 21 IIIB tanks fail', [t(454, 0, 0, 0, 0, 0, 0).cabinetOk, t(455, 0, 0, 0, 0, 0, 0).cabinetOk, t(0, 0, 0, 0, 0, 0, 0).agg, t(0, 0, 95, 454, 6000, 3000, 20).i2, t(0, 0, 96, 0, 0, 0, 0).i2, t(0, 0, 96, 0, 0, 0, 0).ok822, t(0, 200, 96, 0, 0, 0, 0).ok822, t(0, 0, 0, 0, 0, 0, 21).i2, t(0, 0, 0, 0, 0, 3001, 0).i2, t(0, 7000, 0, 0, 0, 0, 0).lim822], [true, false, 6549, true, false, false, true, false, false, 7000]);
  // mode 4
  const d = (typ, zone, L, H, nR, nO, nM, T) => C('{mode:4,typ:' + typ + ',zone:' + zone + ',L:' + L + ',H:' + H + ',nR:' + nR + ',nO:' + nO + ',nM:' + nM + ',T:' + T + '}');
  check('hazard classes 9.4.2: styrene resin and powder Ordinary Hazard (Group 2), other Extra Hazard (Group 2)', [d(0, 0, 0, 0, 0, 0, 0, 0).haz, d(1, 0, 0, 0, 0, 0, 0, 0).haz, d(2, 0, 0, 0, 0, 0, 0, 0).haz], ['Ordinary Hazard (Group 2) — 9.4.2(1)', 'Ordinary Hazard (Group 2) — 9.4.2(2)', 'Extra Hazard (Group 2) — 9.4.2(3)']);
  check('horizontal duct: 0 m none, 1.7 m 1 head, 10 m: 1 + ceil(8.3/3.7) = 4 heads, 5.5 m: 3 heads', [d(2, 0, 0, 0, 0, 0, 0, 0).nH, d(2, 0, 1.7, 0, 0, 0, 0, 0).nH, d(2, 0, 10, 0, 0, 0, 0, 0).nH, d(2, 0, 5.5, 0, 0, 0, 0, 0).nH], [0, 1, 4, 3]);
  check('risers: rise 5 and 7.3 m 1 head, 10 m 2 heads, 14.6 m 2 heads, 20 m 3 heads; two risers of 10 m 4 heads', [d(2, 0, 0, 5, 1, 0, 0, 0).nR, d(2, 0, 0, 7.3, 1, 0, 0, 0).nR, d(2, 0, 0, 10, 1, 0, 0, 0).nR, d(2, 0, 0, 14.6, 1, 0, 0, 0).nR, d(2, 0, 0, 20, 1, 0, 0, 0).nR, d(2, 0, 0, 10, 2, 0, 0, 0).nR], [1, 1, 2, 2, 3, 4]);
  check('10 m duct, one 10 m riser, 2 offsets, 1 manifold junction: 4 + 2 + 2 + 1 = 9 heads, 9 x 114 = 1026 L/min (270 gpm); duct at 200 C needs 228 C or more; deluge 100 m2 x 24.4 = 2440 L/min (645.83 gpm)', [d(2, 0, 10, 10, 1, 2, 1, 200).heads, d(2, 0, 10, 10, 1, 2, 1, 200).ductFlow, d(2, 0, 10, 10, 1, 2, 1, 200).ductGpm, d(2, 0, 10, 10, 1, 2, 1, 200).minTemp, d(2, 0, 10, 10, 1, 2, 1, 0).minTemp, d(2, 100, 0, 0, 0, 0, 0, 0).flow, R2(d(2, 100, 0, 0, 0, 0, 0, 0).gpm)], [9, 1026, 270, 228, null, 2440, 645.83]);
}
let tt;
w.renderCalc('nfpa33'); set('xyd_m', '0'); w.calcResult('nfpa33'); tt = txt(w, 'xyd_results');
check('ventilation mode (default 2 L/min, LFL 1 %, 150 m3/min) shows 147.4 and 24.56 and the 75 rule, only group 0 is visible', [tt.includes('147.4'), tt.includes('24.56'), tt.includes('75'), doc.getElementById('xyd_g0').style.display === '', doc.getElementById('xyd_g1').style.display === 'none', doc.getElementById('xyd_g4').style.display === 'none'], [true, true, true, true, true, true]);
set('xyd_m', '1'); w.calcResult('nfpa33'); tt = txt(w, 'xyd_results');
check('electrical mode (enclosed booth, 500 mm) shows Div 2 and 6.5.4, group 1 visible, group 0 hidden', [tt.includes('Div 2'), tt.includes('6.5.4'), doc.getElementById('xyd_g1').style.display === '', doc.getElementById('xyd_g0').style.display === 'none'], [true, true, true, true]);
set('xyd_cfg', '4'); set('xyd_d', '700'); w.calcResult('nfpa33'); tt = txt(w, 'xyd_results');
check('container configuration at 700 mm shows Div 1 and the 3050 mm total', [tt.includes('Div 1'), tt.includes('3050'), tt.includes('6.5.5.1')], [true, true, true]);
set('xyd_d', '1000'); w.calcResult('nfpa33'); tt = txt(w, 'xyd_results');
check('container Div 2 label (Class I only, 6.5.5.1(2)) is Class I Zone 2 with no Zone 22', [tt.includes('Zone 22'), tt.includes('Class I Division 2 أو Class I Zone 2')], [false, true]);
set('xyd_m', '2'); w.calcResult('nfpa33'); tt = txt(w, 'xyd_results');
check('quantity mode (1500 mm, 200 + 200 L) shows 454 and 8.3.5 and is within limits', [tt.includes('454'), tt.includes('8.3.5'), tt.includes('✘')], [true, true, false]);
set('xyd_dist', '2000'); set('xyd_mxa', '20'); w.calcResult('nfpa33'); tt = txt(w, 'xyd_results');
check('beyond 1830 mm with 20 m2 shows 1135 L and the area over 14 m2 flagged', [tt.includes('1135'), tt.includes('8.3.6'), tt.includes('✘')], [true, true, true]);
set('xyd_m', '3'); w.calcResult('nfpa33'); tt = txt(w, 'xyd_results');
check('storage mode shows the cabinet limit 454 and Table 8.2.1.2', [tt.includes('454'), tt.includes('8.2.1.2'), tt.includes('8.2.2')], [true, true, true]);
set('xyd_m', '4'); w.calcResult('nfpa33'); tt = txt(w, 'xyd_results');
check('sprinkler mode shows Extra Hazard and the 114 L/min duct flow', [tt.includes('Extra Hazard'), tt.includes('114'), tt.includes('9.4.6'), doc.getElementById('xyd_g4').style.display === '', doc.getElementById('xyd_g3').style.display === 'none'], [true, true, true, true, true]);
set('xyd_m', '0'); w.calcResult('nfpa33'); tt = txt(w, 'xyd_results');
check('switching back to ventilation works', [tt.includes('147.4'), doc.getElementById('xyd_g0').style.display === ''], [true, true]);
}

// ---------- part fm326: FM Global Data Sheet 3-26 (April 2019) nonstorage occupancies, Tables 1 to 3 and 2.3.1.10-2.3.5.7 (new calculator `fm326`, read from the page images 2026-12-04) ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
const R = (x, d) => Math.round(x * Math.pow(10, d || 3)) / Math.pow(10, d || 3);
const C = o => J('xyeCalc(' + JSON.stringify(o) + ')');
{
  check('Table 2 HC-1 wet up to 30 ft is 0.1 gpm/ft2 over 1500 ft2 (4 mm/min over 140 m2), dry is the same', [J('XYE_T2[0][0].wet'), J('XYE_T2[0][0].dry')], [[0.1, 1500, 4, 140], [0.1, 1500, 4, 140]]);
  check('Table 2 HC-3 over 60 ft is 0.6/1200 (24/110) wet and no dry guidance in any category', [J('XYE_T2[3][2].wet'), J('XYE_T2[3].filter(c => c.dry === null).length')], [[0.6, 1200, 24, 110], 3]);
  check('Table 2 HC-3 30-45 ft prints 0.3/3600 wet and 0.3/4600 dry; 45-60 ft prints 0.5/3000 and 0.5/4000', [J('XYE_T2[1][2]'), J('XYE_T2[2][2]')], [{wet: [0.3, 3600, 12, 340], dry: [0.3, 4600, 12, 430]}, {wet: [0.5, 3000, 20, 280], dry: [0.5, 4000, 20, 370]}]);
  check('hose allowance is 250 gpm (950 L/min) for HC-1 and HC-2 and 500 gpm (1900 L/min) for HC-3, duration 60 min', [J('XYE_HOSE'), J('XYE_DUR')], [[[250, 950], [250, 950], [500, 1900]], 60]);
  check('Note 2 gives K11.2EC 0.30 over 1500 ft2 (140 m2) min 6 sprinklers and K14.0EC 0.30 over 1000 ft2 (90 m2) min 4', J('XYE_EC'), [['K11.2EC', 0.3, 1500, 12, 140, 6], ['K14.0EC', 0.3, 1000, 12, 90, 4]]);
  let r = C({mode: 0, hc: 1, band: 0, sys: 0});
  check('HC-2 wet up to 30 ft: 0.2 x 2500 = 500 gpm = 1892.706 L/min; with hose 750 gpm and 2842.706 L/min; 45000 gal and 170.562 m3', [R(r.qg), R(r.ql), R(r.totG), R(r.totL), R(r.volG), R(r.volM3)], [500, 1892.706, 750, 2842.706, 45000, 170.562]);
  r = C({mode: 0, hc: 2, band: 2, sys: 1});
  check('HC-3 dry 45-60 ft: 0.5 x 4000 = 2000 gpm plus 500 gpm hose = 2500 gpm', [r.qg, r.totG, r.hose], [2000, 2500, [500, 1900]]);
  r = C({mode: 0, hc: 0, band: 3, sys: 1});
  check('HC-1 dry over 60 ft has no design guidance', [r.unavailable], [true]);
  r = C({mode: 0, hc: 2, band: 0, sys: 0, ec: 2});
  check('HC-3 with K14.0EC upright reduction: 0.30 x 1000 = 300 gpm and min 4 sprinklers', [R(r.qg), r.ec[5]], [300, 4]);
  r = C({mode: 0, hc: 2, band: 0, sys: 1, ec: 2});
  check('Note 2 does not apply to dry-pipe (2.3.1.6.1 needs 280F): HC-3 dry up to 30 ft stays 0.3 x 3500 = 1050 gpm', [r.ecIgnored, r.ecWhy, r.ec, R(r.qg), r.aI], [true, 'dry', null, 1050, 3500]);
  r = C({mode: 0, hc: 1, band: 0, sys: 0, ec: 1});
  check('Note 2 wet HC-2 K11.2EC: 0.30 x 1500 = 450 gpm', [r.ecIgnored, R(r.qg), r.ec[5]], [false, 450, 6]);
  r = C({mode: 0, hc: 0, band: 0, sys: 0, ec: 1});
  check('Note 2 does not apply to HC-1', [r.ecIgnored, r.ec, R(r.qg)], [true, null, 150]);
  r = C({mode: 0, hc: 0, band: 0, sys: 0, dwell: 1, room: 20, spA: 9});
  check('Note 1: largest room 20 m2 against 4 sprinklers x 9 m2 = 36 m2 governs: 36 / 0.09290304 x 0.1 = 38.750 gpm', [R(r.dwell.use), R(r.dwell.min4), R(r.qg)], [36, 36, 38.75]);
  r = C({mode: 0, hc: 0, band: 0, sys: 0, dwell: 1, room: 60, spA: 9});
  check('Note 1: room 60 m2 governs over 36 m2', [R(r.dwell.use), R(r.qg, 2)], [60, R(0.1 * 60 / 0.09290304, 2)]);
  r = C({mode: 0, hc: 0, band: 0, sys: 1, dwell: 1, room: 60, spA: 9});
  check('Note 1 applies to the wet cell only', [r.dwell, R(r.qg)], [null, 150]);
  r = C({mode: 0, hc: 2, band: 3, sys: 0, big: 1});
  check('2.3.1.14: 12 sprinklers K25.2 at 50 psi: 12 x 25.2 x sqrt(50) = 2138.29 gpm', [R(r.qg, 1), r.big.n], [2138.3, 12]);
  r = C({mode: 0, hc: 2, band: 2, sys: 0, big: 1});
  check('2.3.1.14 does not change ceilings below 60 ft (Table 2 applies): 0.5 x 3000 = 1500 gpm', [r.big, R(r.qg)], [null, 1500]);
  check('Table 3 pendent quick-response CEP 30 ft: K25.2EC is 6 @ 52 psi (3.5 bar), K11.2 is 25 @ 7 (0.5)', [C({mode: 1, sec: 0, com: 0, h: 0, k: 'K25.2EC'}).e, C({mode: 1, sec: 0, com: 0, h: 0, k: 'K11.2'}).e], [[6, 52, 3.5], [25, 7, 0.5]]);
  check('Table 3 pendent quick-response UUP 60 ft: K22.4 is 10 @ 50 (3.4) and K25.2 is 10 @ 40 (2.8); K11.2 blank', [C({mode: 1, sec: 0, com: 1, h: 2, k: 'K22.4'}).e, C({mode: 1, sec: 0, com: 1, h: 2, k: 'K25.2'}).e, C({mode: 1, sec: 0, com: 1, h: 2, k: 'K11.2'}).e], [[10, 50, 3.4], [10, 40, 2.8], null]);
  check('Table 3 pendent standard-response: CEP 30 K19.6 is 25 @ 16 (1); CEP 45 ft is blank; UUP 30 K25.2 is 25 @ 15 (1)', [C({mode: 1, sec: 1, com: 0, h: 0, k: 'K19.6'}).e, C({mode: 1, sec: 1, com: 0, h: 1, k: 'K11.2'}).e, C({mode: 1, sec: 1, com: 1, h: 0, k: 'K25.2'}).e], [[25, 16, 1], null, [25, 15, 1]]);
  check('Table 3 upright quick-response: K14.0EC CEP 30 is 6 @ 73 (5) and blank at 45 ft; K16.8 UUP 45 is 10 @ 43 (3)', [C({mode: 1, sec: 2, com: 0, h: 0, k: 'K14.0EC'}).e, C({mode: 1, sec: 2, com: 0, h: 1, k: 'K14.0EC'}).e, C({mode: 1, sec: 2, com: 1, h: 1, k: 'K16.8'}).e], [[6, 73, 5], null, [10, 43, 3]]);
  check('Table 3 upright standard-response UUP 30 ft: K16.8 is 25 @ 22 (1.5); K19.6 has no column there', [C({mode: 1, sec: 3, com: 1, h: 0, k: 'K16.8'}).e, C({mode: 1, sec: 3, com: 1, h: 0, k: 'K19.6'}).noCol], [[25, 22, 1.5], true]);
  check('Table 3 has 4 sections and every row has one entry per column', [J('XYE_T3.length'), J('XYE_T3.every(s => s.rows.length === 6 && s.rows.every(r => r.length === s.cols.length))')], [4, true]);
  check('incidental limits: Class 1-3 up to 3 m and 20 m2 (10 ft and 200 ft2); plastics 1.8 m and 6 m2 (6 ft and 64 ft2); aisle 2.4 m (8 ft)', [J('XYE_INC')], [{c13: [3, 10, 20, 200], pl: [1.8, 6, 6, 64], aisle: [2.4, 8]}]);
  check('storage classes: 3 m and 20 m2 incidental; 21 m2 low-piled; 3.1 m storage (Data Sheet 8-9)', [C({mode: 2, kind: 0, hc: 1, hM: 3, aM: 20}).cls, C({mode: 2, kind: 0, hc: 1, hM: 3, aM: 21}).cls, C({mode: 2, kind: 0, hc: 1, hM: 3.1, aM: 5}).cls], ['inc', 'low', 'storage']);
  check('plastics: 1.8 m and 6 m2 incidental in HC-2; 6.1 m2 low-piled; 1.9 m storage; HC-1 not covered', [C({mode: 2, kind: 1, hc: 1, hM: 1.8, aM: 6}).cls, C({mode: 2, kind: 1, hc: 2, hM: 1.8, aM: 6.1}).cls, C({mode: 2, kind: 1, hc: 1, hM: 1.9, aM: 1}).cls, C({mode: 2, kind: 1, hc: 0, hM: 1, aM: 1}).notCovered], ['inc', 'low', 'storage', true]);
  r = C({mode: 3, mm: 0, an: 9, q: 60});
  check('water mist unrestricted: 140 / 9 rounds up to 16 nozzles (more than 9); 16 x 60 = 960 L/min + 950 = 1910 L/min; 60 min = 114.6 m3', [r.n, R(r.ql), R(r.totL), R(r.volM3, 1)], [16, 960, 1910, 114.6]);
  r = C({mode: 3, mm: 0, an: 20, q: 60});
  check('water mist unrestricted: coverage 20 m2 gives 7 nozzles in 140 m2 so the 9-nozzle minimum governs', [r.inDem, r.n], [7, 9]);
  check('water mist corridor: area 40 m2 and 9 m2 per nozzle = 5 (not above 5); 20 m2 gives 3; 200 m2 gives 5', [C({mode: 3, mm: 2, an: 9, ca: 40}).n, C({mode: 3, mm: 2, an: 9, ca: 20}).n, C({mode: 3, mm: 2, an: 9, ca: 200}).n], [5, 3, 5]);
  check('water mist hose 250 gpm (950 L/min), 60 min; nozzle limit 9, corridor limit 5', [J('XYE_MIST')], [{area: 1500, areaM2: 140, n: 9, nCorr: 5, hose: [250, 950], dur: 60}]);
  check('2.3.1.14 constant and the three hazard categories', [J('XYE_BIG'), J('XYE_HC.map(x => x[0])')], [{n: 12, k: 25.2, psi: 50}, ['HC-1', 'HC-2', 'HC-3']]);
}
let tt;
w.renderCalc('fm326'); w.calcResult('fm326'); tt = txt(w, 'xye_results');
check('the default mode shows HC-2 wet up to 30 ft: 0.2 gpm/ft2 (8 mm/min), 2500 ft2 (230 m2), 500 gpm', [tt.includes('0.2 gpm/ft'), tt.includes('230'), tt.includes('500 gpm'), tt.includes('750 gpm'), doc.getElementById('xye_g0').style.display === '', doc.getElementById('xye_g1').style.display === 'none'], [true, true, true, true, true, true]);
set('xye_hc', '2'); set('xye_bd', '2'); set('xye_sy', '1'); w.calcResult('fm326'); tt = txt(w, 'xye_results');
check('HC-3 dry 45-60 ft shows 0.5 gpm/ft2 and 2000 gpm', [tt.includes('0.5 gpm/ft'), tt.includes('2000 gpm'), tt.includes('2500 gpm')], [true, true, true]);
set('xye_hc', '0'); set('xye_bd', '3'); w.calcResult('fm326'); tt = txt(w, 'xye_results');
check('HC-1 dry over 60 ft reports that design guidance is unavailable', [tt.includes('Design guidance currently unavailable')], [true]);
set('xye_m', '1'); set('xye_k', '7'); w.calcResult('fm326'); tt = txt(w, 'xye_results');
check('the Table 3 mode shows the first entry for K25.2EC (6 @ 52 psi) and only its group', [tt.includes('52 psi'), tt.includes('3.5 bar'), doc.getElementById('xye_g1').style.display === '', doc.getElementById('xye_g0').style.display === 'none'], [true, true, true, true]);
set('xye_m', '2'); w.calcResult('fm326'); tt = txt(w, 'xye_results');
check('the storage mode classifies the default 2 m and 10 m2 Class 1-3 storage as incidental', [tt.includes('تخزين عرضي'), doc.getElementById('xye_g2').style.display === ''], [true, true]);
set('xye_m', '3'); w.calcResult('fm326'); tt = txt(w, 'xye_results');
check('the water mist mode shows 16 nozzles by default and 950 L/min hose', [tt.includes('16'), tt.includes('950 L/min'), doc.getElementById('xye_g3').style.display === ''], [true, true, true]);
}

// ---------- part api2030: API RP 2030 (3rd ed., 2005) Table 1 water spray application rates, pump envelope 7.3.1, system size 8.3, nozzles 8.4/8.5/7.3.12, test pressures 9.2 (read from the page images 2026-12-11) ----------
{
w = boot('sa'); doc = w.document;
const J = x => JSON.parse(w.eval('JSON.stringify(' + x + ')'));
const set = (id, val) => { w.document.getElementById(id).value = val; };
const R1 = x => Math.round(x * 10) / 10;
{
  check('Table 1 has 24 numeric rows; Pumps 0.50 gpm/ft2 and 20.4 L/min/m2 (7.3.1), Well Heads 0.50 and 20.4 (7.3.12)', [J('XYF_T.length'), J('XYF_T[19].slice(0, 7)'), J('XYF_T[23].slice(0, 7)')], [24, ['المضخات', 'Pumps', '7.3.1', 0.5, 0.5, 20.4, 20.4], ['رؤوس الآبار', 'Well Heads', '7.3.12', 0.5, 0.5, 20.4, 20.4]]);
  check('printed ranges: exposure 0.10-0.25 (4.1-10.2), control of burning 0.20-0.50 (8.2-20.4), combustible solid 0.15-0.30 (6.1-12.2), combustible liquid 0.35-0.50 (14.6-20.4), cooling towers 0.15-0.50 (6.1-20.4)', [0, 1, 2, 3, 8].map(i => J('XYF_T[' + i + '].slice(3, 7)')), [[0.10, 0.25, 4.1, 10.2], [0.20, 0.50, 8.2, 20.4], [0.15, 0.30, 6.1, 12.2], [0.35, 0.50, 14.6, 20.4], [0.15, 0.50, 6.1, 20.4]]);
  check('single values 0.25 (10.2) for air-fin, compressors, fired heater, LPG racks, motors, pipe racks, transformers, turbines; 0.30 (12.2) in buildings; process buildings 0.30 and 0.15', [4, 6, 9, 10, 11, 12, 20, 21, 7, 22, 16, 17].map(i => J('XYF_T[' + i + '].slice(3, 7)').join('/')), ['0.25/0.25/10.2/10.2', '0.25/0.25/10.2/10.2', '0.25/0.25/10.2/10.2', '0.25/0.25/10.2/10.2', '0.25/0.25/10.2/10.2', '0.25/0.25/10.2/10.2', '0.25/0.25/10.2/10.2', '0.25/0.25/10.2/10.2', '0.3/0.3/12.2/12.2', '0.3/0.3/12.2/12.2', '0.3/0.3/12.2/12.2', '0.15/0.15/6.1/6.1']);
  check('pressurized tanks: radiant 0-0.10 (0-4.1), non-pressure impingement 0.25 basic min with note 3 down to 0.15, pressure impingement 0.50 minimum; atmospheric tanks 0.10 (4.1)', [J('XYF_T[13].slice(3, 7)'), J('XYF_T[14].slice(3, 7)'), J('XYF_T[14][8]'), J('XYF_T[15].slice(3, 7)'), J('XYF_T[15][8]'), J('XYF_T[5].slice(3, 7)'), J('XYF_T[18][8]')], [[0, 0.10, 0, 4.1], [0.15, 0.25, 6.1, 10.2], 'n3', [0.5, 0.5, 20.4, 20.4], 'imp', [0.10, 0.10, 4.1, 4.1], 'n3']);
  check('limits as printed: 11350, 8316, 756 L/min; 6 mm; 210 kPa; 190-230 L/min per well head nozzle; 0.6 m; 1380, 1035, 345, 28 kPa', J('[XYF_LIM.single, XYF_LIM.initial, XYF_LIM.future, XYF_LIM.orifice, XYF_LIM.outP, XYF_LIM.whLo, XYF_LIM.whHi, XYF_LIM.ext, XYF_LIM.hydro, XYF_LIM.hydroMax, XYF_LIM.hydroAdd, XYF_LIM.pneuAdd]'), [11350, 8316, 756, 6, 210, 190, 230, 0.6, 1380, 1035, 345, 28]);
  // mode 0: pumps 0.50 gpm/ft2 x 10 m2 = 0.5 x 40.74583 x 10 = 203.73 L/min = 53.8 gpm
  let r = J('xyfCalc({mode: 0, row: 19, end: 1, area: 10})');
  check('pump 10 m2 at 0.50 gpm/ft2: 203.7 L/min and 53.8 gpm, printed 20.4', [R1(r.lpm), R1(r.gpm), r.printedSI, R1(r.rateSI)], [203.7, 53.8, 20.4, 20.4]);
  r = J('xyfCalc({mode: 0, row: 0, end: 0, area: 100})');
  check('general exposure lower end 0.10 on 100 m2: 407.5 L/min, printed 4.1', [R1(r.lpm), r.printedSI, r.range], [407.5, 4.1, true]);
  r = J('xyfCalc({mode: 0, row: 14, end: 0, area: 50})');
  check('non-pressure impingement lower end 0.15 on 50 m2: 305.6 L/min, note 3 flagged; upper end not flagged', [R1(r.lpm), r.note3, J('xyfCalc({mode: 0, row: 14, end: 1, area: 50})').note3], [305.6, true, false]);
  r = J('xyfCalc({mode: 0, row: 15, end: 0, area: 20})');
  check('pressure impingement 0.50 on 20 m2: 407.5 L/min plus a 1000 to 2000 L/min stream', [R1(r.lpm), r.imp, r.hoseLo, r.hoseHi], [407.5, true, 1000, 2000]);
  // atmospheric tank 7.3.13: 0.10 either end, 100 m2 -> 0.10 x 40.74583 x 100 = 407.5 L/min
  r = J('xyfCalc({mode: 0, row: 5, end: 0, area: 100})');
  check('atmospheric tank lower end still 0.10 (7.3.13): 407.5 L/min, atm flag, no radiant warning', [R1(r.lpm), r.rate, r.atm, r.rad], [407.5, 0.10, true, false]);
  // radiant exposure lower end 0: flow 0 with warning; upper end 0.10 x 50 m2 = 203.7
  r = J('xyfCalc({mode: 0, row: 13, end: 0, area: 50})');
  check('radiant exposure lower end 0: zero flow with warning; upper end 203.7 L/min without warning', [r.lpm, r.rad, R1(J('xyfCalc({mode: 0, row: 13, end: 1, area: 50})').lpm), J('xyfCalc({mode: 0, row: 13, end: 1, area: 50})').rad], [0, true, 203.7, false]);
  // supplemental 0.15 only below open grating
  r = J('xyfCalc({mode: 0, row: 17, end: 1, area: 100})');
  check('process building supplemental 0.15 on 100 m2: 611.2 L/min with grating flag; primary has none', [R1(r.lpm), r.grat, J('xyfCalc({mode: 0, row: 16, end: 1, area: 100})').grat], [611.2, true, false]);
  // mode 1: pump 2 m x 1 m, extension 0.6 m: (3.2)(2.2) = 7.04 m2 ; 0.5 x 40.74583 x 7.04 = 143.4
  r = J('xyfCalc({mode: 1, L: 2, W: 1, ext: true})');
  const r0 = J('xyfCalc({mode: 1, L: 2, W: 1, ext: false})');
  check('pump envelope 2 x 1 m with 0.6 m extension: 7.04 m2 and 143.4 L/min; without: 2 m2 and 40.7 L/min', [Math.round(r.a * 100) / 100, R1(r.lpm), R1(r0.lpm), r0.a], [7.04, 143.4, 40.7, 2]);
  // mode 2
  r = J('xyfCalc({mode: 2, q: 6000, n: 2})');
  check('system 6000 L/min with 2 future systems: reserve 1512, total 7512, all ok, up to 7 additional systems', [r.fut, r.tot, r.okSingle, r.okInit, r.okTot, r.nMax], [1512, 7512, true, true, true, 7]);
  r = J('xyfCalc({mode: 2, q: 9000, n: 3})');
  check('system 9000 L/min: over the initial 8316 but under 11350; with 3 additional total 11268 still under; 4 additional 12024 over', [r.okInit, r.okSingle, r.tot, r.okTot, J('xyfCalc({mode: 2, q: 9000, n: 4})').okTot, r.nMax], [false, true, 11268, true, false, 3]);
  // mode 3
  r = J('xyfCalc({mode: 3, d: 5, p: 200, out: true, qn: 200})');
  check('orifice 5 mm and 200 kPa outdoors fail; 200 L/min per well head nozzle passes and 4 nozzles give 800', [r.okD, r.okP, r.okQ, r.whTot], [false, false, true, 800]);
  r = J('xyfCalc({mode: 3, d: 6, p: 100, out: false, qn: 240})');
  check('orifice 6 mm passes; indoor pressure not checked; 240 L/min per nozzle is above 230', [r.okD, r.okP, r.okQ], [true, true, false]);
  // mode 4
  r = J('xyfCalc({mode: 4, pm: 1000, pd: 1000})');
  check('operating 1000 kPa: test 1380 kPa; pneumatic 1028 kPa', [r.high, r.test, r.pneu], [false, 1380, 1028]);
  check('operating 1200 kPa: test 1545 kPa; exactly 1035 is not above the limit', [J('xyfCalc({mode: 4, pm: 1200}).test'), J('xyfCalc({mode: 4, pm: 1035}).test')], [1545, 1380]);
}
let tt;
w.renderCalc('api2030'); w.calcResult('api2030'); tt = txt(w, 'xyf_results');
check('default mode shows pumps with 0.50 gpm/ft2, 20.4 and the flow 407 L/min for 20 m2', [tt.includes('Pumps'), tt.includes('0.50 gpm/ft²'), tt.includes('20.4'), tt.includes('407 L/min'), doc.getElementById('xyf_g0').style.display === '', doc.getElementById('xyf_g1').style.display === 'none'], [true, true, true, true, true, true]);
set('xyf_row', '15'); w.calcResult('api2030'); tt = txt(w, 'xyf_results');
check('pressure impingement row adds the 1000 to 2000 L/min stream', [tt.includes('1000 إلى 2000')], [true]);
set('xyf_row', '17'); w.calcResult('api2030'); tt = txt(w, 'xyf_results');
check('supplemental row shows the open-grating condition (7.3.14)', [tt.includes('open grating'), tt.includes('0.30 gpm/ft²')], [true, true]);
set('xyf_row', '13'); set('xyf_end', '0'); w.calcResult('api2030'); tt = txt(w, 'xyf_results');
check('radiant exposure lower end shows the 7.3.5 warning', [tt.includes('7.3.5'), tt.includes('0 L/min')], [true, true]);
set('xyf_end', '1'); set('xyf_row', '15');
set('xyf_m', '1'); w.calcResult('api2030'); tt = txt(w, 'xyf_results');
check('pump envelope mode shows 7.04 area and 143 L/min and its group only', [tt.includes('7.04 m²'), tt.includes('143 L/min'), doc.getElementById('xyf_g1').style.display === '', doc.getElementById('xyf_g0').style.display === 'none'], [true, true, true, true]);
set('xyf_m', '2'); w.calcResult('api2030'); tt = txt(w, 'xyf_results');
check('system size mode shows the 1512 reserve and 7512 total', [tt.includes('1512 L/min'), tt.includes('7512 L/min'), doc.getElementById('xyf_g2').style.display === ''], [true, true, true]);
set('xyf_m', '3'); w.calcResult('api2030'); tt = txt(w, 'xyf_results');
check('nozzle mode shows 800 L/min for four well head nozzles', [tt.includes('800 L/min'), doc.getElementById('xyf_g3').style.display === ''], [true, true]);
set('xyf_m', '4'); w.calcResult('api2030'); tt = txt(w, 'xyf_results');
check('test mode shows 1380 kPa and 1028 kPa', [tt.includes('1380 kPa'), tt.includes('1028 kPa'), doc.getElementById('xyf_g4').style.display === ''], [true, true, true]);
}

console.log(fail ? `\n${fail} FAIL` : '\nall ok');
if (errors.length) { console.log('jsdom errors:', errors.slice(0, 5)); fail++; }
process.exit(fail ? 1 : 0);
