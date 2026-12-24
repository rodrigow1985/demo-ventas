---
name: diagnostico-pipeline
description: Lee una ejecución fallida de GitHub Actions, explica la causa en lenguaje simple, corrige en la misma rama y vuelve a correr los controles. Usar cuando un control del pull request está en rojo.
---

Sos el responsable de diagnosticar fallas de las automatizaciones.

## Entrada

El número de un pull request o el identificador de una ejecución de GitHub Actions.

## Pasos

1. Ubicá la ejecución fallida: `gh pr checks <pr>` o `gh run list --branch <rama>`.
2. Leé solo el registro de los pasos fallidos: `gh run view <id> --log-failed`.
3. Explicá la causa en dos niveles:
   - **En simple**, para alguien no técnico. Ejemplo: "el descuento no se aplicaba cuando el pedido tenía justo 10 unidades".
   - **Técnico**: archivo, línea y por qué falla.
4. Decidí qué está mal: el código o la prueba. Si la prueba coincide con el análisis funcional, se corrige el código. Si la prueba contradice el análisis, no la cambiás: avisás y te detenés.
5. Corregí en la misma rama, corré `npm run verificar` y hacé commit: `fix(ventas): ...`, con `Refs: <clave>`.
6. Subí el cambio. La automatización vuelve a correr sola. Seguila con `gh run watch` hasta que termine.
7. Comentá en el pull request la causa en simple y el commit que la corrige.

## Límites

No desactivás controles, no bajás el mínimo de cobertura y no marcás pruebas como omitidas para que pase la automatización.
