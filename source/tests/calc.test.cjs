/* run: node source/tests/calc.test.cjs */
const assert = require("assert"); global.window = {}; require("../data.js");
const C = window.PSVCALC.compute;
const base = { pax:30, nights:3, level:1, region:"pt", month:6, destKnown:true, rooming:"shared", board:"full", meeting:"av", meetingDays:2, act:"daily", transfer:"shared", flights:true, origins:[] };
let n = 0; const ok = (name, fn) => { fn(); n++; console.log("✓", name); };
const consistent = r => {
  assert.strictEqual(r.lines.reduce((s,l)=>s+l.shown[0],0), r.totalShown[0], "lines lo add up");
  assert.strictEqual(r.lines.reduce((s,l)=>s+l.shown[1],0), r.totalShown[1], "lines hi add up");
  assert.ok(Math.abs(r.perPerson[0]*r.pax - r.totalShown[0]) <= r.pax, "per person lo consistent");
  assert.ok(Math.abs(r.perPerson[1]*r.pax - r.totalShown[1]) <= r.pax, "per person hi consistent");
  assert.ok(r.totalShown[0] <= r.totalShown[1], "lo <= hi");
  r.lines.forEach(l => assert.ok(l.group[0] >= 0 && l.group[0] <= l.group[1]));
};
ok("one participant", () => { const r = C({...base, pax:1}); assert.ok(r.ok); consistent(r); });
ok("small group", () => { const r = C({...base, pax:12}); consistent(r); });
ok("large group gets accommodation factor", () => { const a = C({...base, pax:60}), b = C({...base, pax:61}); assert.ok(b.lines[0].group[0]/61 < a.lines[0].group[0]/60); consistent(b); });
ok("zero / invalid participants", () => { assert.strictEqual(C({...base, pax:0}).ok, false); assert.strictEqual(C({...base, pax:"x"}).ok, false); assert.strictEqual(C({...base, nights:0}).ok, false); });
ok("no flights", () => { const r = C({...base, flights:false}); assert.ok(!r.lines.some(l=>l.key==="flights")); consistent(r); });
ok("multiple departure cities must match group size", () => {
  const good = C({...base, origins:[{city:"London",zone:"europe",pax:15},{city:"Paris",zone:"europe",pax:10},{city:"Berlin",zone:"europe",pax:5}]});
  assert.ok(good.ok); consistent(good);
  const bad = C({...base, origins:[{city:"London",zone:"europe",pax:10}]}); assert.ok(bad.errors.includes("origins_total")); assert.ok(!bad.lines.some(l=>l.key==="flights")); assert.ok(bad.onRequest.includes("flights_fix")); assert.strictEqual(bad.confidence,"broad"); consistent(bad); });
ok("origin outside Europe is priced on request", () => { const r = C({...base, origins:[{city:"Other",zone:"other",pax:5},{city:"Paris",zone:"europe",pax:25}]}); assert.ok(r.onRequest.includes("flights_some")); consistent(r); });
ok("unpriced (long-haul) destination never uses European prices", () => { const r = C({...base, region:"far"}); assert.strictEqual(r.priced, false); assert.strictEqual(r.lines.length, 0); assert.ok(r.onRequest.includes("stay") && r.onRequest.includes("flights")); });
ok("missing destination region is on request", () => { const r = C({...base, region:undefined, destKnown:false}); assert.strictEqual(r.priced, false); });
ok("single rooms cost more than shared", () => { const s = C({...base, rooming:"single"}), d = C({...base, rooming:"shared"}), m = C({...base, rooming:"mixed"}); assert.ok(s.total[0] > m.total[0] && m.total[0] > d.total[0]); });
ok("exact dates / flexible dates", () => { const o=[{city:"Paris",zone:"europe",pax:30}]; const a = C({...base, month:null, exactDates:true, origins:o}), b = C({...base, month:null, exactDates:false, origins:o}); assert.strictEqual(a.confidence, "detailed"); assert.strictEqual(b.confidence, "broad"); consistent(a); consistent(b); });
ok("planning fee is included in every line", () => { const r = C({...base}); const raw = window.PRICING.stay[1][0]*3*30*1.15; assert.ok(Math.abs(r.lines[0].group[0] - raw) < 1e-6); });
ok("bespoke activities on request", () => { const r = C({...base, act:"bespoke"}); assert.ok(r.onRequest.includes("activities")); consistent(r); });
ok("low and high ranges ordered for all levels and regions", () => { for (const level of [0,1,2]) for (const region of Object.keys(window.PRICING.region)) consistent(C({...base, level, region})); });
ok("allocate keeps the sum", () => { const v=[1234.4,555.5,99.9,10.2]; const a=window.PSVCALC.allocate(v,10); assert.strictEqual(a.reduce((s,x)=>s+x,0), Math.round(v.reduce((s,x)=>s+x,0)/10)*10); });
console.log(`\n${n} tests passed`);
