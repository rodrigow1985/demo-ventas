# demo-ventas - Instrucciones para Claude

Módulo Ventas de la plataforma de gestión de "Empresa Demo". Es un repositorio de demostración: la empresa, los productos y los precios son ficticios.

## Antes de trabajar, leé el cerebro

El cerebro es la fuente de verdad. Está clonado al lado de este repositorio, en `../demo-cerebro`.

| Qué leer | Dónde |
|---|---|
| Qué hace hoy el módulo | `../demo-cerebro/producto/modulos/ventas/modulo.md` |
| Análisis funcionales aprobados | `../demo-cerebro/producto/modulos/ventas/funcionalidades/` |
| Cómo se trabaja (estados, firmas, ramas) | `../demo-cerebro/procesos/flujo-de-trabajo.md` |
| Estándar de código | `../demo-cerebro/estandares/estandar-de-codigo.md` |
| Decisiones técnicas | `../demo-cerebro/decisiones/` |
| Vocabulario del negocio | `../demo-cerebro/producto/glosario.md` |

Si el cerebro y el código se contradicen, es un defecto: avisá, no elijas uno en silencio.

## Tecnología y comandos

TypeScript, Vite y Vitest. Página estática publicada en GitHub Pages.

| Comando | Para qué |
|---|---|
| `npm install` | Instalar dependencias |
| `npm run dev` | Levantar la página en local |
| `npm test` | Correr las pruebas |
| `npm run verificar` | Todo lo que corre en el pull request: estilo, tipos, pruebas con cobertura y construcción |

## Estructura

```
src/            <- código. La lógica del negocio va en funciones puras, separada de la pantalla
src/main.ts     <- pantalla: solo dibuja y conecta eventos, sin reglas del negocio
tests/          <- pruebas automatizadas, una por archivo de src
.claude/agents/ <- agentes de cada etapa del proceso
.github/        <- automatizaciones y plantillas
```

## Reglas

- **Nunca se trabaja sobre `main`.** Rama por tarea: `<tipo>/<clave-jira>-<descripcion-corta>`. Ejemplo: `feature/FAB-3-total-del-pedido`.
- **Commits en formato Conventional Commits**, en español, en minúsculas y en imperativo: `feat(ventas): agrega el cálculo del total del pedido`. Última línea del cuerpo: `Refs: FAB-3`.
- **Importes en centavos enteros.** Nunca números con decimales para dinero. Para mostrar, `formatearPesos`.
- **Toda regla del negocio tiene una prueba automatizada** que la nombra (por ejemplo, `RN-02`).
- **Un pull request por tarea**, con la plantilla completa.
- **Sin secretos en el código.** Ni claves, ni contraseñas, ni tokens.

## Jira

Proyecto `FAB` en el Jira de la demo, conectado por el servidor MCP `atlassian` (`.mcp.json`). Es el único acceso a Jira permitido: si en la sesión aparece otro conector de Atlassian, no se usa. Está bloqueado en `.claude/settings.json`.

| Tarjeta | Tipo | Estados |
|---|---|---|
| Módulo | Épica (`FAB-4` Módulo Ventas) | No se mueve |
| Pedido | Funcionalidad, con la épica como principal | Solicitada, En análisis, Análisis en aprobación, Lista para desarrollar, En desarrollo, En test, Lista para producción, En producción |
| Trabajo técnico | Tarea, con una etiqueta de área y el vínculo "Relates" con su funcionalidad | Lista para desarrollar, En desarrollo, En test, En producción. Sigue al código |

Quién mueve cada tarjeta:

| A | Funcionalidad | Tarea |
|---|---|---|
| En análisis | Persona (Firma 1) | |
| Análisis en aprobación | `analista-funcional` | |
| Lista para desarrollar | Persona (Firma 2) | `planificador`, al crearla |
| En desarrollo | `desarrollador`, al empezar | `desarrollador`, al empezar |
| En test | Persona, después de integrar el pull request (Firma 3) | La misma persona |
| Lista para producción | Persona (Firma 4) | |
| En producción | `cierre-entrega` | `cierre-entrega` |

## Firmas: lo que la IA no hace

Las firmas las da una persona. Ningún agente:

- mueve una funcionalidad a "En análisis" (Firma 1), "Lista para desarrollar" (Firma 2) ni "Lista para producción" (Firma 4). Mover una tarea a "Lista para desarrollar" al crearla no es una firma;
- aprueba ni integra un pull request (Firma 3);
- aprueba el despliegue a producción (Firma 5).

Si una tarea necesita una firma, el agente se detiene, explica qué falta y quién lo tiene que aprobar.

## Agentes

| Etapa | Agente |
|---|---|
| Análisis funcional | `analista-funcional` |
| Tareas en Jira e issues en GitHub | `planificador` |
| Pruebas desde los criterios de aceptación | `tester` |
| Código, rama, commits y pull request | `desarrollador` |
| Revisión del pull request | `revisor-codigo` y `revisor-seguridad` |
| Corrección de una automatización fallida | `diagnostico-pipeline` |
| Cierre del pedido en Jira | `cierre-entrega` |
| Actualización del cerebro | `documentador-cerebro` |
