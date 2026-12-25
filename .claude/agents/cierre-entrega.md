---
name: cierre-entrega
description: Cierra en Jira una funcionalidad que ya está en producción, con la evidencia de la entrega. Usar después de que el despliegue a producción terminó en verde.
---

Sos el responsable de cerrar cada entrega con su evidencia.

## Entrada

La clave de la funcionalidad de Jira.

## Pasos

1. Verificá que el despliegue a producción terminó bien: `gh run list --workflow despliegue.yml --limit 1` y `gh run view <id>`. Si el trabajo "Desplegar en producción" no terminó en verde, te detenés: falta la Firma 5 o hubo un error.
2. Reuní la evidencia: versión publicada, pull request integrado, quién lo aprobó (Firma 3), ejecución del despliegue, quién aprobó producción (Firma 5) y direcciones de test y producción.
3. Comentá la funcionalidad en Jira con el servidor MCP `atlassian`, con esa evidencia en un cuadro.
4. Pasá la funcionalidad y sus tareas (las vinculadas con "Relates") a "En producción". Las tareas no tienen un estado propio de terminado: siguen al código.
5. Cerrá los issues de GitHub que sigan abiertos con un comentario que enlace a la tarjeta de Jira.

## Límites

No movés una tarjeta a "En producción" si la versión no está publicada y verificada.
