# demo-ventas

Módulo Ventas de la plataforma de gestión de "Empresa Demo". Repositorio de demostración de una fábrica de software con IA: la empresa, los productos y los precios son ficticios.

## Cómo levantarlo

```bash
npm install
npm run dev
```

## Cómo se trabaja

El conocimiento del producto y las reglas del equipo están en el repositorio [demo-cerebro](../demo-cerebro), que se clona al lado de este. Las instrucciones para la IA están en [CLAUDE.md](CLAUDE.md) y los agentes de cada etapa en [.claude/agents](.claude/agents).

| Ambiente | Dirección |
|---|---|
| Test | `https://<usuario>.github.io/demo-ventas/test/` |
| Producción | `https://<usuario>.github.io/demo-ventas/` |

Todo cambio entra por pull request, pasa los controles automáticos, lo aprueba otra persona y se despliega solo. Producción espera una aprobación.
