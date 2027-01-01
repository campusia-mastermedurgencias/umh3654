/* ══ Retos de los 6 laboratorios de umh3654: se GENERAN y se CORRIGEN por código (lógica pura, sin DOM; se prueba en Node: tests/retos_test.cjs).
   Un reto guarda DATOS, no frases: el enunciado es una referencia a LABS[lab].retos[plantilla] y sus huecos ({0}, {1}…) son números,
   textos {es,en,pt} o plantillas anidadas {t, a}. La interfaz lo traduce al pintar, en el idioma del momento.
   Misma semilla → mismo reto (el profesorado puede reproducir cualquier variante). ══ */

/* semilla a partir de un texto (FNV-1a de 32 bits) */
function hashStr(s) { let h = 0x811c9dc5; for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; }
const elige = (r, a) => a[Math.floor(r() * a.length)];
function mezcla(a, r) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }
/* opción múltiple: la correcta y los distractores, mezclados; devuelve {opc, ok} */
function om(r, buena, malas) { const o = mezcla([buena, ...malas], r); return {opc: o, ok: o.indexOf(buena)}; }
const entre = (r, a, b, paso = 1) => a + Math.floor(r() * (Math.floor((b - a) / paso) + 1)) * paso;

/* formato de números dentro de los retos: cadenas ya con la coma o el punto de cada idioma, para que la interfaz no redondee */
const fx = (x, d = 1) => { const s = Number(x).toFixed(d); return {es: s.replace('.', ','), en: s, pt: s.replace('.', ',')}; };
const nfr = (x, d = 1) => Math.abs(x - Math.round(x)) < 1e-9 ? Math.round(x) : fx(x, d);
const num2 = x => { const s = String(+Number(x).toPrecision(6)); return {es: s.replace('.', ','), en: s, pt: s.replace('.', ',')}; };

/* plantillas de post-test de cada laboratorio (la «pre» es el reto de predicción, siempre el primero) */
const PLANTILLAS = {hsa: ['wfns', 'ottawa', 'afirma'], hic: ['vol', 'ich', 'afirma'], oxigeno: ['ca', 'do', 'cambio', 'afirma'],
  infarto: ['decision', 'afirma'], donante: ['categoria', 'control', 'afirma'], abc: ['valor', 'decision', 'afirma']};
/* tema del programa que trabaja cada plantilla */
const _T = (lab, tema) => Object.fromEntries(['pre', ...PLANTILLAS[lab]].map(p => [p, tema]));
const TEMA_PL = {hsa: _T('hsa', 'S1'), hic: _T('hic', 'H1'), oxigeno: _T('oxigeno', 'M1'), infarto: _T('infarto', 'I1'), donante: _T('donante', 'D1'), abc: _T('abc', 'T1')};

const tpl = (t, ...a) => ({t, a});                        // plantilla anidada: se rellena al pintar
const VF = v => v ? LABS.meta.vf.v : LABS.meta.vf.f;
const lista = (txts, vacio) => txts.length ? {j: txts} : vacio;
const minus = x => ({j: [x]});
function deBanco(r, banco, cats, n = 4) {
  const x = elige(r, banco), otras = mezcla(Object.keys(cats).filter(k => k !== x.k), r).slice(0, n - 1);
  return {tipo: 'om', ...om(r, cats[x.k], otras.map(k => cats[k])), a: [x.txt], solA: [x.txt, cats[x.k]], clave: [cats[x.k]], data: {i: banco.indexOf(x), k: x.k}};
}
const deAfirma = (r, lista) => { const x = elige(r, lista); return {tipo: 'vf', ok: x.v, a: [x.txt], solA: [x.txt, VF(x.v), x.por], clave: [], data: {i: lista.indexOf(x)}}; };
const dePre = (r, ops) => ({tipo: 'om', ...om(r, ops[0], ops.slice(1)), solA: [ops[0]], clave: [ops[0]]});
const deCats = (r, cats, k) => ({tipo: 'om', ...om(r, cats[k], mezcla(Object.keys(cats).filter(x => x !== k), r).slice(0, 3).map(x => cats[x])), solA: [cats[k]], clave: [cats[k]]});
const algunosDe = (r, ks, pmax) => ks.filter(() => r() < pmax);
/* opción múltiple con números enteros cercanos al correcto dentro de [lo, hi] */
function omEntero(r, v, lo, hi) { const otros = mezcla([...Array(hi - lo + 1).keys()].map(i => i + lo).filter(x => x !== v).sort((a, b) => Math.abs(a - v) - Math.abs(b - v)).slice(0, 4), r).slice(0, 3); return om(r, String(v), otros.map(String)); }

/* casos coherentes */
function casoWFNS(r, g) { const gcs = g === 1 ? 15 : g <= 3 ? entre(r, 13, 14) : g === 4 ? entre(r, 7, 12) : entre(r, 3, 6); return {gcs, def: g === 3 || (g >= 4 && r() < 0.5)}; }
function casoICH(r) { return {edad: elige(r, [45, 58, 66, 72, 79, 81, 86]), gcs: elige(r, [3, 4, 6, 9, 11, 13, 14, 15]), vol: elige(r, [8, 15, 22, 28, 31, 40, 55, 70]), ivh: r() < 0.4, infra: r() < 0.25}; }
const txtICH = c => [c.edad, c.gcs, c.vol, c.ivh ? LABS.hic.ivhTxt.si : LABS.hic.ivhTxt.no, c.infra ? LABS.hic.locTxt.si : LABS.hic.locTxt.no];
function casoOxi(r) {
  for (let i = 0; i < 200; i++) {
    const b = {hb: entre(r, 7, 13), sat: entre(r, 82, 95), pao2: entre(r, 6, 12) * 10, gc: entre(r, 3, 6)}, base = do2(b.gc, cao2(b.hb, b.sat, b.pao2));
    const d = {hb: do2(b.gc, cao2(b.hb + 4, b.sat, b.pao2)), sat: do2(b.gc, cao2(b.hb, 98, b.pao2)), pao2: do2(b.gc, cao2(b.hb, b.sat, b.pao2 + 100)), gc: do2(b.gc + 1, cao2(b.hb, b.sat, b.pao2))};
    const orden = Object.keys(d).sort((x, y) => d[y] - d[x]), gan = orden.map(k => d[k] - base);
    if (gan[0] - gan[1] > 15 && gan[2] - gan[3] > 15) return {...b, mayor: orden[0], menor: orden[3]};
  }
  return {hb: 10, sat: 88, pao2: 100, gc: 4, mayor: 'hb', menor: 'pao2'};
}
function casoInfarto(r, k) {
  for (let i = 0; i < 300; i++) { const c = {horas: elige(r, [1, 2, 3, 5, 8, 11, 14, 20, 30]), minICP: elige(r, [45, 60, 90, 110, 120, 130, 150, 180, 240]), isquemia: r() < 0.4}; if (reperfusion(c) === k) return c; }
  return {horas: 2, minICP: 60, isquemia: false};
}
function casoABC(r) { return {penetrante: r() < 0.4, pas: elige(r, [70, 80, 85, 90, 95, 100, 110, 125]), fc: elige(r, [85, 100, 110, 118, 120, 125, 135, 150]), fast: r() < 0.4}; }
const txtABC = c => { const A = LABS.abc; return [c.penetrante ? A.mecanismos.si : A.mecanismos.no, c.pas, c.fc, c.fast ? A.fastTxt.si : A.fastTxt.no]; };

const GEN = {
  hsa: {
    pre: r => dePre(r, LABS.hsa.preOps),
    wfns: r => { const H = LABS.hsa, g = String(entre(r, 1, 5)), c = casoWFNS(r, +g); return {...deCats(r, H.grados, g), a: [tpl(H.wfnsTxt, c.gcs, c.def ? H.defTxt.si : H.defTxt.no)], data: {...c, k: g}}; },
    ottawa: r => { const H = LABS.hsa, m = r() < 0.4 ? [] : algunosDe(r, OTTAWA, 0.25), c = {}; m.forEach(k => { c[k] = true; }); const ok = ottawa(c) === 'estudiar';
      return {tipo: 'vf', ok, a: [tpl(H.ottawaTxt, m.length ? lista(m.map(k => H.criterios[k])) : H.ninguno)], solA: [ok ? H.decisiones.estudiar : H.decisiones.descartar], clave: [], data: {c}}; },
    afirma: r => deAfirma(r, LABS.hsa.afirma)
  },
  hic: {
    pre: r => dePre(r, LABS.hic.preOps),
    vol: r => { const a = entre(r, 2, 8), b = entre(r, 2, 7), c = entre(r, 2, 6), v = abc2(a, b, c); return {tipo: 'num', ok: v, tolAbs: 0.5, unidad: 'mL', a: [tpl(LABS.hic.volTxt, a, b, c)], solA: [a, b, c, num2(v)], numeros: [v], data: {a, b, c}}; },
    ich: r => { const c = casoICH(r), v = ichScore(c); return {tipo: 'om', ...omEntero(r, v, 0, 6), a: [tpl(LABS.hic.casoTxt, ...txtICH(c))], solA: [v], clave: [String(v)], data: c}; },
    afirma: r => deAfirma(r, LABS.hic.afirma)
  },
  oxigeno: {
    pre: r => dePre(r, LABS.oxigeno.preOps),
    ca: r => { const hb = entre(r, 6, 17), sat = entre(r, 80, 100), p = entre(r, 5, 30) * 10, v = redondea(cao2(hb, sat, p), 1); return {tipo: 'num', ok: v, tolAbs: 0.3, unidad: 'mL/dL', a: [tpl(LABS.oxigeno.caTxt, hb, sat, p)], solA: [num2(v)], numeros: [v], data: {hb, sat, p}}; },
    do: r => { const gc = entre(r, 2, 8), ca = entre(r, 80, 210) / 10, v = Math.round(do2(gc, ca)); return {tipo: 'num', ok: v, tolAbs: 5, unidad: 'mL/min', a: [tpl(LABS.oxigeno.doTxt, gc, num2(ca))], solA: [gc, num2(ca), v], numeros: [v], data: {gc, ca}}; },
    cambio: r => { const O = LABS.oxigeno, c = casoOxi(r), mas = r() < 0.5, k = mas ? c.mayor : c.menor; return {...deCats(r, O.cambios, k), a: [tpl(mas ? O.mayorTxt : O.menorTxt, c.hb, c.sat, c.pao2, c.gc)], data: {...c, mas, k}}; },
    afirma: r => deAfirma(r, LABS.oxigeno.afirma)
  },
  infarto: {
    pre: r => dePre(r, LABS.infarto.preOps),
    decision: r => { const I = LABS.infarto, k = elige(r, ['icp', 'fibrinolisis', 'noRutina']), c = casoInfarto(r, k); return {...deCats(r, I.decisiones, reperfusion(c)), a: [tpl(I.casoTxt, c.horas, c.minICP, c.isquemia ? I.isqTxt.si : I.isqTxt.no)], data: {...c, k: reperfusion(c)}}; },
    afirma: r => deAfirma(r, LABS.infarto.afirma)
  },
  donante: {
    pre: r => dePre(r, LABS.donante.preOps),
    categoria: r => { const D = LABS.donante, x = deBanco(r, D.casos, D.categorias); x.a = [tpl(D.casoTxt, x.a[0])]; return x; },
    control: r => { const D = LABS.donante, x = elige(r, D.casos), ok = x.k === 'III'; return {tipo: 'vf', ok, a: [tpl(D.controlTxt, x.txt)], solA: [VF(ok)], clave: [], data: {k: x.k}}; },
    afirma: r => deAfirma(r, LABS.donante.afirma)
  },
  abc: {
    pre: r => dePre(r, LABS.abc.preOps),
    valor: r => { const c = casoABC(r), v = abcScore(c); return {tipo: 'om', ...omEntero(r, v, 0, 4), a: [tpl(LABS.abc.casoTxt, ...txtABC(c))], solA: [v], clave: [String(v)], data: c}; },
    decision: r => { const A = LABS.abc, c = casoABC(r), ok = abcDecision(c) === 'activar'; return {tipo: 'vf', ok, a: [tpl(A.decTxt, ...txtABC(c))], solA: [ok ? A.decisiones.activar : A.decisiones.no], clave: [], data: c}; },
    afirma: r => deAfirma(r, LABS.abc.afirma)
  }
};

/* ── Simulacro con el formato de la guía: n preguntas de 4 opciones, todas distintas y repartidas entre los temas ── */
const PL_EXAMEN = () => Object.keys(PLANTILLAS).flatMap(l => PLANTILLAS[l].map(p => [l, p])).filter(([l, p]) => { const g = nuevoReto(l, p, 1); return g.tipo === 'om' && g.opc.length === 4; });
function generaExamen(seed, n = 40) {
  const r = prng(seed), pls = PL_EXAMEN(), labs = [...new Set(pls.map(x => x[0]))], vistos = new Set(), out = []; let i = 0, fallos = 0;
  while (out.length < n && fallos < 4000) {
    const l = labs[i % labs.length], mias = pls.filter(x => x[0] === l), [, p] = elige(r, mias), q = nuevoReto(l, p, Math.floor(r() * 4294967295)), k = l + p + JSON.stringify(q.a) + (q.a.length ? '' : JSON.stringify(q.opc[q.ok]));
    if (vistos.has(k)) { fallos++; if (fallos % 25 === 0) i++; continue; } vistos.add(k); out.push({lab: l, pl: p, seed: q.seed}); i++;
  }
  return mezcla(out, r);
}

/* reto completo a partir de laboratorio, plantilla y semilla */
function nuevoReto(lab, pl, seed) {
  const s = seed >>> 0, g = GEN[lab][pl](prng(s), s);
  return {id: `${lab}.${pl}#${s}`, lab, pl, seed: s, pre: pl === 'pre', tema: g.tema || TEMA_PL[lab][pl], tipo: g.tipo, a: g.a || [], opc: g.opc, ok: g.ok,
    tolAbs: g.tolAbs, tolRel: g.tolRel, unidad: g.unidad || '', pares: g.pares, orden: g.orden, pistaA: g.pistaA || g.a || [], solA: g.solA || g.a || [],
    clave: g.clave || [], numeros: g.numeros || [], data: g.data || {}};
}
/* corrección: el código decide; devuelve si es correcta y la puntuación con la penalización del programa (para el simulacro) */
function corrige(reto, resp) { const p = puntuaItem(reto, resp); return {ok: p === 1, p}; }

/* siguiente plantilla dentro de un laboratorio: primero las que tocan repaso (Leitner), luego la caja más baja y la más antigua;
   nunca la misma dos veces seguidas (práctica intercalada). Devuelve también el motivo, para enseñarlo. */
function eligePlantilla(lab, cajas, ultima, ahora = Date.now()) {
  const pls = PLANTILLAS[lab], est = pls.map((pl, i) => { const c = cajas[lab + '.' + pl]; return {pl, i, nueva: !c, toca: tocaRepasar(c, ahora), caja: c ? c.caja : 0, ts: c ? c.ts : 0}; });
  const cand = est.filter(e => e.pl !== ultima || pls.length === 1);
  cand.sort((a, b) => (b.toca - a.toca) || (a.caja - b.caja) || (a.ts - b.ts) || (a.i - b.i));
  const e = cand[0]; return {pl: e.pl, motivo: e.nueva ? 'nueva' : e.toca ? 'toca_repaso' : 'menor_caja'};
}
/* repasos pendientes en todos los laboratorios (plantillas ya vistas a las que les toca según su caja) */
const pendientesRepaso = (cajas, ahora = Date.now()) => Object.keys(cajas).filter(k => tocaRepasar(cajas[k], ahora)).sort((a, b) => cajas[a].caja - cajas[b].caja || cajas[a].ts - cajas[b].ts);

/* pre/post por laboratorio: pre = reto de predicción; post = primeros 3 retos de práctica. Solo cuentan los laboratorios con los dos. */
function prePost(labs) {
  const pares = Object.keys(labs || {}).map(k => labs[k]).filter(l => l && l.pre && l.post && l.post.length).map(l => ({pre: l.pre.ok ? 1 : 0, post: media(l.post.slice(0, 3).map(x => x.ok ? 1 : 0))}));
  if (!pares.length) return {n: 0, pre: null, post: null, g: null};
  const pre = media(pares.map(x => x.pre)), post = media(pares.map(x => x.post));
  return {n: pares.length, pre: redondea(pre * 100, 0), post: redondea(post * 100, 0), g: gananciaNorm(pre * 100, post * 100, 100)};
}

/* ── registro exportado y panel del profesorado ── */
const ESQUEMA = 'umh3654-registro';
const DICCIONARIO = [
  ['esquema', 'texto', 'Siempre «umh3654-registro»'], ['version', 'entero', 'Versión del formato'], ['app', 'texto', 'Identificador de la app (umh3654)'],
  ['pid', 'texto', 'Seudónimo aleatorio creado en el navegador; no identifica a la persona'], ['dia', 'fecha', 'Día de la exportación (AAAA-MM-DD), sin hora'], ['idioma', 'texto', 'Idioma de la interfaz (es, en, pt)'],
  ['eventos[].t', 'entero', 'Segundos desde el primer evento registrado'], ['eventos[].v', 'texto', 'Tipo: respuesta, pista, solucion, tutor, explicacion, experimento, examen'],
  ['eventos[].lab', 'texto', 'Laboratorio (hsa, hic, oxigeno, infarto, donante, abc)'], ['eventos[].pl', 'texto', 'Plantilla del reto (pre = predicción)'],
  ['eventos[].tema', 'texto', 'Tema del programa (S1, H1, M1, I1, D1, T1)'], ['eventos[].ok', 'lógico', 'Respuesta correcta (solo en «respuesta»)'], ['eventos[].pre', 'lógico', 'Es el reto de predicción (pre-test)'],
  ['eventos[].ms', 'entero', 'Milisegundos desde que se mostró el reto hasta la respuesta'], ['eventos[].pistas', 'entero', 'Pistas vistas antes de responder'],
  ['eventos[].conf', 'entero', 'Confianza declarada en la predicción (1 = poca, 3 = mucha)'], ['eventos[].conceptos', 'entero', 'Conceptos clave detectados en la explicación (no se exporta el texto salvo que la persona lo marque)'],
  ['eventos[].texto', 'texto', 'Solo si la persona lo autoriza: texto de su explicación'], ['eventos[].nota', 'número', 'Nota del simulacro sobre 10 (solo en «examen»)'], ['eventos[].n', 'entero', 'Preguntas del simulacro'], ['resumen.pre', 'número', '% de acierto en las predicciones (laboratorios con pre y post)'],
  ['resumen.post', 'número', '% de acierto en los 3 primeros retos de práctica de esos laboratorios'], ['resumen.g', 'número', 'Ganancia normalizada de Hake: (post − pre) / (100 − pre)'],
  ['resumen.dominio', 'objeto', 'Probabilidad de dominio (BKT con olvido) por tema al exportar']
];
function validaRegistro(j) { return !!(j && j.esquema === ESQUEMA && Array.isArray(j.eventos) && typeof j.pid === 'string'); }
const pearson = (x, y) => { const n = x.length; if (n < 3) return null; const mx = media(x), my = media(y); let sxy = 0, sx = 0, sy = 0; for (let i = 0; i < n; i++) { sxy += (x[i] - mx) * (y[i] - my); sx += (x[i] - mx) ** 2; sy += (y[i] - my) ** 2; } return sx && sy ? redondea(sxy / Math.sqrt(sx * sy), 2) : null; };
/* agrega los registros de varios estudiantes: dificultad (p) y discriminación (correlación ítem-resto) por plantilla, dominio por tema y propuestas */
function agrega(regs) {
  const ok = regs.filter(validaRegistro), por = {}, est = [];
  ok.forEach(j => { const resp = j.eventos.filter(e => e.v === 'respuesta'), m = {}; resp.forEach(e => { const k = e.lab + '.' + e.pl; (m[k] = m[k] || []).push(e.ok ? 1 : 0); }); est.push({m, todos: resp.map(e => e.ok ? 1 : 0)}); });
  const claves = [...new Set(est.flatMap(e => Object.keys(e.m)))].sort();
  claves.forEach(k => {
    const con = est.filter(e => e.m[k]), it = con.map(e => media(e.m[k])), resto = con.map(e => { const o = Object.keys(e.m).filter(x => x !== k).flatMap(x => e.m[x]); return o.length ? media(o) : null; });
    const v = it.map((x, i) => [x, resto[i]]).filter(x => x[1] !== null);
    por[k] = {n: con.length, intentos: con.reduce((s, e) => s + e.m[k].length, 0), p: con.length ? redondea(media(it), 2) : null, disc: pearson(v.map(x => x[0]), v.map(x => x[1]))};
  });
  const res = ok.map(j => j.resumen || {}), num = a => a.filter(x => typeof x === 'number');
  const dom = {}; ok.forEach(j => Object.entries((j.resumen || {}).dominio || {}).forEach(([t, p]) => (dom[t] = dom[t] || []).push(p)));
  const domM = {}; Object.keys(dom).sort().forEach(t => domM[t] = redondea(media(dom[t]), 2));
  const propuestas = [];
  Object.entries(por).forEach(([k, x]) => {
    if (x.n >= 3 && x.p !== null && x.p < 0.3) propuestas.push({tipo: 'dificil', k, v: x.p});
    if (x.n >= 5 && x.p !== null && x.p > 0.95) propuestas.push({tipo: 'facil', k, v: x.p});
    if (x.n >= 5 && x.disc !== null && x.disc < 0.1) propuestas.push({tipo: 'discrimina', k, v: x.disc});
  });
  Object.entries(domM).forEach(([t, p]) => { if (dom[t].length >= 3 && p < 0.4) propuestas.push({tipo: 'tema', k: t, v: p}); });
  const pre = num(res.map(x => x.pre)), post = num(res.map(x => x.post)), g = num(res.map(x => x.g));
  return {n: ok.length, descartados: regs.length - ok.length, pre: pre.length ? redondea(media(pre), 1) : null, post: post.length ? redondea(media(post), 1) : null,
    g: g.length ? redondea(media(g), 2) : null, nG: g.length, items: por, dominio: domM, propuestas};
}

/* ¿un labs.json cargado por el profesorado tiene la misma forma que el original? (mismas claves y textos en los tres idiomas) */
function validaLabs(nuevo, base = LABS) {
  const errores = [];
  const recorre = (a, b, ruta) => {
    if (errores.length > 20) return;
    if (b && typeof b === 'object' && !Array.isArray(b) && 'es' in b && typeof b.es === 'string') {
      ['es', 'en', 'pt'].forEach(l => { if (!a || typeof a[l] !== 'string' || !a[l].trim()) errores.push(ruta + '.' + l); });
      const hu = s => [...new Set(String(s).match(/\{\d+\}/g) || [])].sort().join();
      if (a && ['es', 'en', 'pt'].some(l => typeof a[l] === 'string' && a[l].trim() && hu(a[l]) !== hu(b.es))) errores.push(ruta + ' {n}'); return;
    }
    if (Array.isArray(b)) { if (!Array.isArray(a) || a.length !== b.length) { errores.push(ruta + '[]'); return; } b.forEach((x, i) => recorre(a[i], x, ruta + '[' + i + ']')); return; }
    if (b && typeof b === 'object') { if (!a || typeof a !== 'object') { errores.push(ruta); return; } Object.keys(b).forEach(k => recorre(a[k], b[k], ruta ? ruta + '.' + k : k)); return; }
    if (typeof a !== typeof b) errores.push(ruta);
  };
  recorre(nuevo, base, ''); return errores;
}

if (typeof module !== 'undefined') module.exports = {hashStr, mezcla, om, casoWFNS, casoICH, casoOxi, casoInfarto, casoABC, generaExamen, PL_EXAMEN, PLANTILLAS, TEMA_PL, GEN, nuevoReto, corrige, eligePlantilla, pendientesRepaso, prePost, ESQUEMA, DICCIONARIO, validaRegistro, agrega, validaLabs, pearson};
