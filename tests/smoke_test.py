"""Prueba de la interfaz de umh3654 con Chromium e IA simulada:  AXE=/ruta/axe.min.js python3 tests/smoke_test.py [carpeta_capturas]"""
import asyncio, json, os, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from forja_test import Harness
ROOT = pathlib.Path(__file__).resolve().parent.parent; CAP = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None
AXE = pathlib.Path(os.environ.get('AXE', '/tmp/ax/node_modules/axe-core/axe.min.js')); LABS = ['hsa', 'hic', 'oxigeno', 'infarto', 'donante', 'abc']; ok = True
def check(n, c, x=''):
    global ok; ok &= bool(c); print('✓' if c else '✕', n, x if not c else '')
FUGA = ''
EXPL = {'hsa': 'Se aplica al paciente alerta con cefalea que llega al máximo en una hora; basta un criterio; la WFNS usa el Glasgow y el déficit focal, con cortes en 13, 12 y 6.', 'hic': 'El volumen es ABC partido por 2; 30 ml suma uno; el Glasgow suma 2 o 1; intraventricular, infratentorial y 80 años suman uno.', 'oxigeno': 'El contenido es 1,34 por hemoglobina por saturación más 0,003 por PaO2, que es poco disuelto; el transporte es gasto por contenido por 10; la anemia lo baja.', 'infarto': 'Angioplastia si se hace en 120 minutos; si no, fibrinólisis en 10 min; pasadas 12 horas solo si hay isquemia persistente.', 'donante': 'Las categorías I y II son no controladas; la III es tras la limitación del tratamiento; A fuera y B dentro del hospital; 5 min sin tocar.', 'abc': 'Suma penetrante, PAS de 90 o menos, FC de 120 o más y FAST; con 2 o más hay que activar; no necesita analítica; y hay que controlar la hemorragia.'}
async def reply(prov, system, user, info): return ('t', 'Piensa en qué protege cada elemento del diseño. ' + FUGA + ' ¿Qué harías primero?')
async def axe(p, donde):
    await p.wait_for_timeout(600)                                         # fin de la transición de entrada
    if not AXE.exists(): return print('  (sin axe-core: accesibilidad no comprobada)')
    if not await p.evaluate("typeof axe!=='undefined'"): await p.evaluate(AXE.read_text())
    v = await p.evaluate("axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}).then(r=>r.violations.map(v=>v.id+': '+v.nodes.slice(0,3).map(n=>n.target.join(' ')+' '+(n.any[0]?.message||'')).join(' | ')))")
    check('accesibilidad AA: ' + donde, not v, '\n     ' + '\n     '.join(v))
async def main():
    global FUGA
    async with Harness(ROOT/'index.html', reply) as h:
        p = h.page; cap = lambda n: h.shot(str(CAP/(n + '.png'))) if CAP else asyncio.sleep(0)
        if CAP: CAP.mkdir(parents=True, exist_ok=True)
        check('CSP bloquea otros orígenes', await h.csp_bloquea()); check('español por defecto', await p.evaluate('LANG') == 'es'); check('no faltan traducciones', await h.faltan_traducciones() == [], str(await h.faltan_traducciones()))
        check('diez autores, cinco con ORCID enlazado', await p.locator('.fa-autor').count() == 10 and await p.locator('.fa-autor a.fa-orcid').count() == 5); await cap('inicio'); await axe(p, 'inicio')
        await h.ctx.set_offline(True)                                   # todo lo que sigue, sin red
        for i, l in enumerate(LABS):
            await p.evaluate(f"go(hubDe('{l}'))"); check(f'{l}: simulador bloqueado hasta predecir', await p.locator(f'#sim-{l} .fa-velo').count() == 1)
            await p.locator(f'#reto-{l} [data-r]').first.click(); await p.click(f'#reto-{l} [data-conf="2"]'); await p.click(f'#reto-{l} [data-act=predice]')
            S = f'#sim-{l} '
            setv = lambda k, v: p.evaluate(f"(()=>{{const i=document.querySelector('{S}[data-k={k}]');i.value={v};i.dispatchEvent(new Event('input'))}})()")
            setv = lambda k, v: p.evaluate(f"(()=>{{const i=document.querySelector('{S}[data-k={k}]');i.value={v};i.dispatchEvent(new Event('input'))}})()")
            if l == 'hsa':
                check('sin criterios → se puede descartar', 'permite descartar' in await p.inner_text('#oOut'))
                await p.check(S + '[data-c=c][data-ck=edad]'); check('edad de 40 o más → estudiar', 'Estudiar' in await p.inner_text('#oOut'))
                check('Glasgow 14 sin déficit → grado II', 'Grado II' in await p.inner_text('#wOut'))
                await p.click(S + '[data-k=def][data-v="1"]'); check('con déficit → grado III', 'Grado III' in await p.inner_text('#wOut'))
                await setv('gcs', 15); check('Glasgow 15 con déficit → no definido', 'no define' in await p.inner_text('#wOut'))
            elif l == 'hic':
                tx = await p.inner_text('#hOut'); check('4 × 3 × 4 → 24 mL; ICH 1', '24 mL' in tx and 'ICH 1 de 6' in tx, tx)
                await setv('a', 6); check('6 × 3 × 4 → 36 mL; ICH 2', 'ICH 2 de 6' in await p.inner_text('#hOut'))
                await p.click(S + '[data-k=ivh][data-v="1"]'); check('sangre intraventricular → ICH 3', 'ICH 3 de 6' in await p.inner_text('#hOut'))
            elif l == 'oxigeno':
                tx = await p.inner_text('#xOut'); check('Hb 14, SaO2 97 %, PaO2 90, gasto 5 → CaO2 18,5 y DO2 923', '18,5 mL/dL' in tx and '923 mL/min' in tx, tx)
                await setv('hb', 7); check('Hb 7 → DO2 468', '468 mL/min' in await p.inner_text('#xOut'))
            elif l == 'infarto':
                check('3 h y 90 min → angioplastia primaria', 'Angioplastia primaria' in await p.inner_text('#iOut'))
                await setv('m', 150); check('150 min → fibrinólisis', 'Fibrinólisis' in await p.inner_text('#iOut'))
                await setv('h', 20); check('20 h sin isquemia → no reperfundir de rutina', 'No reperfundir' in await p.inner_text('#iOut'))
                await p.click(S + '[data-k=isq][data-v="1"]'); check('isquemia persistente → angioplastia', 'Angioplastia primaria' in await p.inner_text('#iOut'))
            elif l == 'donante':
                check('reanimación sin éxito fuera → IIA', 'Categoría IIA' in await p.inner_text(S + '.fa-via-fin'))
                await p.click(S + '[data-k=lu][data-v=dentro]'); check('en el hospital → IIB', 'Categoría IIB' in await p.inner_text(S + '.fa-via-fin'))
                await p.click(S + '[data-k=mu][data-v=lta]'); check('limitación del tratamiento → III', 'Categoría III' in await p.inner_text(S + '.fa-via-fin'))
            elif l == 'abc':
                check('sin criterios → ABC 0', 'ABC 0 de 4' in await p.inner_text('#aOut'))
                await p.click(S + '[data-k=pen][data-v="1"]'); await setv('fc', 125); tx = await p.inner_text('#aOut'); check('penetrante y FC 125 → ABC 2, activar', 'ABC 2 de 4' in tx and 'Activar el protocolo' in tx, tx)
            await cap(f'lab{i+1}_{l}'); await axe(p, l + ' (simulador)')
            await p.click(f'#reto-{l} [data-act=comprobado]'); await p.fill(f'#expl-{l}', EXPL.get(l, 'Porque hay riesgo inmediato y cada minuto de tiempo cuenta, el sistema y los recursos deben ajustarse.')); await p.click(f'#reto-{l} [data-act=guardaExpl]')
            check(f'{l}: detecta conceptos', await p.locator(f'#exc-{l} .fa-chip.ok').count() >= 1); await p.click(f'#reto-{l} [data-act=aPractica]')
            for k in range(6):                                          # acierta seis retos
                tipo, sol = await p.evaluate(f"[lab('{l}').cur.reto.tipo, lab('{l}').cur.reto.ok]")
                if tipo == 'num': await p.fill(f'#num-{l}', str(sol).replace('.', ','))
                else: await p.click(f'#reto-{l} [data-r="{str(sol).lower()}"]')
                await p.click(f'#reto-{l} [data-act=responde]')
                if not await p.locator(f'#reto-{l} .fa-fb.ok').count(): check(f'{l}: reto {k} aceptado', False)
                if k < 5: await p.click(f'#reto-{l} [data-act=siguiente]')
            await axe(p, l + ' (práctica)')
        check('36 retos acertados y laboratorios completados', await p.evaluate('hechas().length') == 6)
        # examen
        await p.evaluate('go(HEX)'); await p.click('#exIni'); await cap('examen'); await axe(p, 'examen')
        for i in range(30):
            okk = await p.evaluate("preguntaEx(S.examen.qs[S.examen.resp.length]).ok")
            if i < 15: await p.click(f'[data-ex="{okk}"]'); await p.click('#exOk')
            elif i < 23: await p.click(f'[data-ex="{(okk+1)%4}"]'); await p.click('#exOk')
            else: await p.click('#exBl')
            if i == 10: await p.wait_for_timeout(500); await p.reload(); await p.wait_for_timeout(500); await p.evaluate('go(HEX)'); check('el examen continúa tras recargar', await p.evaluate('S.examen.resp.length') == 11)
        check('nota: 15 bien, 8 mal, 7 en blanco = 4,33', '4,33' in await p.inner_text('#exNota'), await p.inner_text('#exNota')); await cap('nota'); await axe(p, 'nota')
        for n, i in (('ruta', 1), ('progreso', 2), ('profesorado', 'HPROF')): await p.evaluate(f'go({i})'); await cap(n); await axe(p, n)
        await h.ctx.set_offline(False)
        # tutor: la IA intenta revelar la respuesta
        await p.evaluate("localStorage.setItem('ia_openai_key','sk-test');localStorage.setItem(APP+'_prov','openai');const L0=lab('hic');L0.cur={reto:nuevoReto('hic','ich',77),motivo:'nueva',shown:Date.now(),pistas:0,resp:null,res:null};go(hubDe('hic'))")
        FUGA = 'La respuesta es ' + await p.evaluate("okTxt(lab('hic').cur.reto)") + '.'
        await p.fill('#tin-hic', 'No sé, mi correo es ana@umh.es'); await p.click('#tutor-hic [data-tut=envia]'); await p.wait_for_selector('#mEnvio.on'); await p.check('#envioOk'); await p.click('#envioSi'); await h.esp("S.tutor.hic&&S.tutor.hic.msgs.length===2")
        tx = await p.inner_text('#tmsgs-hic'); check('el código quita la frase que revela la respuesta', 'La respuesta es' not in tx and 'cada elemento del diseño' in tx, tx); check('el correo sale enmascarado', 'ana@umh.es' not in h.seen[-1]['user']); check('el tutor tiene prohibido orientar casos reales', 'paciente real' in h.seen[-1]['system'])
        # idiomas: todas las pantallas
        for l in ('en', 'pt', 'es'):
            await h.idioma(l); mal = []
            for i in range(await p.evaluate('HPROF') + 1):
                await p.evaluate(f'go({i})'); tx = await p.evaluate("document.querySelector('.screen.on').innerText")
                if 'undefined' in tx or '[object' in tx or 'NaN' in tx or '∞' in tx: mal.append(i)
                if l == 'en' and any(w in tx for w in (' paciente', 'Laboratorio', 'Siguiente', ' fármaco', 'Dosis ', 'Elige')): mal.append((i, [w for w in (' paciente', 'Laboratorio', 'Siguiente', ' fármaco', 'Dosis ', 'Elige') if w in tx]))
            check(f'todas las pantallas en {l}', not mal, str(mal)); check(f'sin huecos de traducción ({l})', await h.faltan_traducciones() == [])
        cas = {}                                                        # casillas de los simuladores en cada idioma (regresión: rt(x, clave) las dejaba en español)
        for lg in ('es', 'en'):
            await h.idioma(lg); cas[lg] = []
            for l in LABS: await p.evaluate(f"go(hubDe('{l}'))"); cas[lg] += await p.evaluate(f"[...document.querySelectorAll('#sim-{l} .fa-chk')].map(e=>e.innerText.trim())")
        igual = [a for a, b in zip(cas['es'], cas['en']) if a == b]; check(f"casillas de los simuladores traducidas ({len(cas['en'])})", len(cas['es']) == len(cas['en']) and not igual, str(igual))
        await h.idioma('en'); await p.evaluate("go(hubDe('abc'))"); await cap('en_abc'); await h.idioma('es')
        # móvil
        await p.set_viewport_size({'width': 375, 'height': 800}); mal = []
        for i in range(await p.evaluate('HPROF') + 1):
            await p.evaluate(f'go({i})'); w = await p.evaluate('document.documentElement.scrollWidth')
            if w > 376: mal.append((i, w))
            if i in (0, 3, 4, 7): await cap(f'movil_{i}')
        check('sin desborde en móvil (375 px)', not mal, str(mal))
        await p.evaluate("S.labs={};guarda();go(0)"); await p.click('#btnEjemplo'); await p.wait_for_timeout(500); check('ejemplo de demostración', await p.evaluate('MODO_DEMO'))
        check('sin errores de página', not h.errors, str(h.errors[:5]))
        cdp = await h.ctx.new_cdp_session(p); await cdp.send('Emulation.setCPUThrottlingRate', {'rate': 4}); await p.reload(); t = await p.evaluate("performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd"); check(f'gama baja (CPU ×4): lista en {t/1000:.1f} s', t < 3000)
    print('TODO CORRECTO' if ok else 'HAY FALLOS'); sys.exit(0 if ok else 1)
asyncio.run(main())
