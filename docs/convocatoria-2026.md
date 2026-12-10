# Convocatoria de 2026 (OEP 2026): qué cambia y cómo se ponderan los temas

Fuente oficial: anexo V de la [Resolución de 24/11/2026, BOE-A-2026-24839](https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-24839), comparado con el anexo V de [BOE-A-2025-26262](https://www.boe.es/diario_boe/txt.php?id=BOE-A-2025-26262).

## Cambios confirmados

- **Supuesto práctico:** se elige entre uno de los **bloques II y III** y otro de los **bloques II y IV** (antes, bloque III o bloque IV). Sigue teniendo 20 + 5 preguntas.
- **Programa:** 34 temas. Hay uno nuevo, el II.6 (fundamentos de IA, uso responsable y riesgos, inteligencia de negocio, cuadros de mando, OLTP y OLAP), y se amplían el I.7 (Reglamento europeo de IA), el I.8 (guías CCN-STIC 800), el II.2 (videoconferencia), el III.9 (enfoques clásicos y ágiles, integración continua) y el IV.3 (cloud: IaaS, PaaS, SaaS).
- **Sin cambios:** test de 80 + 5, 120 minutos, −1/3 por error, 0–50 por parte con 25 de mínimo, desempate por la segunda parte.

## Numeración

El número interno de cada tema (`n` en `temas.json`, el de las rutas, los ficheros y el progreso guardado) es el corrido del programa de 2025 (1–33) y no cambia. El tema nuevo II.6 tendrá el número interno 34. La etiqueta visible del BOE de 2026 va en `boe`.

## Pesos de 2027 (`test_2027`, `sup_2027`, `pts_2027`)

Son estimaciones, no datos del BOE:

- **Test:** media histórica ponderada por antigüedad. El tema nuevo recibe 3 preguntas y cada tema ampliado 0,3 más; el resto se reescala a 80.
- **Supuesto II+III:** el BOE no fija el reparto entre bloques. Se usan **7 de las 20 preguntas para el bloque II**. Las 13 del III mantienen su reparto histórico entre temas. Las del II se reparten por afinidad con un caso de desarrollo: 12, 30 %; 14, 25 %; 10, 20 %; II.6, 15 %; 13, 5 %; 11, 5 %. En los supuestos III históricos, las preguntas del bloque II fueron del 12 y del 14.
- **Puntos:** 0,625 por pregunta de test y 2,5 por pregunta de supuesto.

La tabla completa, con los escenarios de 5, 7 y 10 preguntas del bloque II, está en [`ponderacion-2027.csv`](ponderacion-2027.csv). El modelo está en [`ponderar_2027.py`](ponderar_2027.py). Hay que revisarlos si la Comisión publica criterios o un modelo de supuesto.
