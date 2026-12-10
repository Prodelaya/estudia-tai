"""Ponderación por tema para la convocatoria OEP 2026 (supuesto II+III). Copia del modelo usado en el proyecto.
Lee ponderacion_temas.csv y guia/ranking_15.csv de la carpeta de datos del proyecto (no están en el repo); la salida está en docs/ponderacion-2027.csv."""
import csv, sys
src = '/mnt/project-files/tai/ponderacion_temas.csv'
rows = {int(r['tema']): r for r in csv.DictReader(open(src))}
HORAS = {int(r['tema']): float(r['horas_estimadas']) for r in csv.DictReader(open('/mnt/project-files/tai/guia/ranking_15.csv'))}
NUEVO = 34  # II.6, número interno propuesto
HORAS[NUEVO] = 8
# Test: 80 preguntas. Tema nuevo ~3 (novedad); ampliados +0.3; el resto se reescala a 80.
SUP_TEST_NUEVO = 3.0
SUP_BONUS_AMPLIADO = {7: .3, 8: .3, 11: .3, 23: .3, 26: .3}
e1 = {t: float(r['e1']) + SUP_BONUS_AMPLIADO.get(t, 0) for t, r in rows.items()}
k = (80 - SUP_TEST_NUEVO) / sum(e1.values())
e1 = {t: v * k for t, v in e1.items()}; e1[NUEVO] = SUP_TEST_NUEVO
# Supuesto: bloque III reparte (20-kII) en proporción a su e3 histórico
e3III = {t: float(r['e3']) for t, r in rows.items() if r['bloque'] == 'III'}
s3 = sum(e3III.values())
# Bloque II reparte kII por afinidad con un caso de desarrollo (inferencia; en b3 histórico solo salen 12 y 14)
AFIN = {12: .30, 14: .25, 10: .20, NUEVO: .15, 13: .05, 11: .05}
BLOQUE = {t: r['bloque'] for t, r in rows.items()}; BLOQUE[NUEVO] = 'II'
ESC = [0, 5, 7, 10]
out = []
for t in sorted(e1):
    fila = {'tema': t, 'bloque': BLOQUE[t], 'test': round(e1[t], 2), 'horas': HORAS.get(t, 8)}
    for kII in ESC:
        sup = e3III.get(t, 0) / s3 * (20 - kII) + AFIN.get(t, 0) * kII
        fila[f'sup_{kII}'] = round(sup, 2)
        fila[f'pts_{kII}'] = round(e1[t] * .625 + sup * 2.5, 2)
    fila['pts_h_7'] = round(fila['pts_7'] / fila['horas'], 3)
    out.append(fila)
out.sort(key=lambda f: -f['pts_7'])
w = csv.DictWriter(open('/mnt/project-files/tai/convocatoria2026/ponderacion_2026.csv', 'w'), fieldnames=list(out[0]))
w.writeheader(); w.writerows(out)
SEL18 = {1, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 28, 29, 30}
for nombre, sel in [('18 actuales', SEL18), ('20 = 18 + 10 + II.6', SEL18 | {10, NUEVO}), ('19 = 20 - 24', (SEL18 | {10, NUEVO}) - {24})]:
    for kII in ESC:
        f = [x for x in out if x['tema'] in sel]
        print(f"{nombre:22} k={kII:2}  test={sum(x['test'] for x in f):5.1f}/80  sup={sum(x[f'sup_{kII}'] for x in f):5.2f}/20  pts={sum(x[f'pts_{kII}'] for x in f):5.1f}  horas={sum(x['horas'] for x in f):.0f}")
print()
for x in out: print(x['tema'], x['bloque'], x['test'], x['sup_0'], x['sup_7'], x['pts_0'], x['pts_5'], x['pts_7'], x['pts_10'], x['horas'], x['pts_h_7'])
