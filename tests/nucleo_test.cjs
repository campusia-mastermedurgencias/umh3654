/* Pruebas del núcleo contra valores conocidos:  node tests/nucleo_test.cjs */
const N = require('../src/nucleo.js'); let f = 0; const ok = (c, m) => { if (!c) f++; console.log(c ? '✓' : '✕', m); };
/* cefalea y hemorragia subaracnoidea */
ok(N.ottawa({}) === 'descartar' && N.ottawa({edad: true}) === 'estudiar' && N.ottawa({flexion: true}) === 'estudiar', 'regla de Ottawa: basta un criterio');
ok(N.wfns(15, false) === 1 && N.wfns(14, false) === 2 && N.wfns(13, true) === 3 && N.wfns(12, false) === 4 && N.wfns(7, true) === 4 && N.wfns(6, false) === 5 && N.wfns(3, true) === 5 && N.wfns(15, true) === 0, 'WFNS: grados I a V y el caso no definido');
/* hemorragia intracerebral */
ok(N.abc2(4, 3, 5) === 30 && N.ichScore({gcs: 10, vol: 35, ivh: true, infra: false, edad: 72}) === 3 && N.ichScore({gcs: 15, vol: 10}) === 0 && N.ichScore({gcs: 3, vol: 40, ivh: true, infra: true, edad: 85}) === 6 && N.ichScore({gcs: 13, vol: 30, edad: 80}) === 2, 'ABC/2 y puntuación ICH de 0 a 6');
/* oxígeno */
ok(Math.abs(N.cao2(15, 98, 95) - 19.983) < 1e-3 && Math.abs(N.cao2(10, 100, 200) - N.cao2(10, 100, 100) - 0.3) < 1e-9 && Math.abs(N.do2(5, 20) - 1000) < 1e-9, 'contenido y transporte de oxígeno');
/* infarto */
const R = o => N.reperfusion({horas: 3, minICP: 90, isquemia: false, ...o});
ok(R({}) === 'icp' && R({minICP: 120}) === 'icp' && R({minICP: 121}) === 'fibrinolisis' && R({horas: 13}) === 'noRutina' && R({horas: 13, isquemia: true, minICP: 200}) === 'icp', 'ESC 2023: 120 minutos y 12 horas');
/* donante */
ok(N.maastricht({muerte: 'hallado', lugar: 'fuera'}) === 'IA' && N.maastricht({muerte: 'pcr', lugar: 'dentro'}) === 'IIB' && N.maastricht({muerte: 'lta', lugar: 'dentro'}) === 'III' && N.maastricht({muerte: 'me', lugar: 'dentro'}) === 'IV', 'Maastricht modificada');
/* ABC */
ok(N.abcScore({penetrante: true, pas: 100, fc: 125, fast: false}) === 2 && N.abcDecision({penetrante: true, pas: 100, fc: 125}) === 'activar' && N.abcScore({pas: 90, fc: 119}) === 1 && N.abcScore({pas: 91, fc: 120, fast: true, penetrante: true}) === 3 && N.abcDecision({pas: 95, fc: 110}) === 'no', 'puntuación ABC con cortes en 90 y 120');
/* comunes */
ok(Math.abs(N.notaExamen([true, true, false, null]).nota - 10 * 1.75 / 4) < 1e-9, 'nota del simulacro: +1, −0,25 y 0');
const ev = N.bkt(0.2, true, 0.25); ok(ev > 0.2 && N.bkt(0.2, false, 0.25) < ev && N.conOlvido(0.9, 14) < 0.9, 'dominio: sube al acertar y baja con el tiempo');
const fi = N.filtraChivatazo('Piensa en la fórmula. La respuesta es 30 mL. ¿Qué harías tú?', [], [30]); ok(fi.quitadas === 1 && !/30/.test(fi.texto), 'el filtro quita la frase que revela la respuesta');
console.log(f ? f + ' FALLOS' : 'Todo correcto'); process.exit(f ? 1 : 0);
