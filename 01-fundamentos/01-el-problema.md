# 01 — El Problema: Por Qué Existe MCP

## El Mundo Antes de MCP

Imagina que eres un desarrollador en 2023. Quieres que tu IA favorita pueda:

- Leer archivos de tu proyecto
- Consultar tu base de datos
- Llamar a APIs externas
- Ejecutar comandos en tu terminal

¿Cómo lo hacías? **Integración manual, una por una.**

```
Claude + GitHub   → integración custom A
Claude + Jira     → integración custom B
Claude + Slack    → integración custom C
GPT   + GitHub    → integración custom D
GPT   + Jira      → integración custom E
GPT   + Slack     → integración custom F
```

## El Problema N×M

Si tienes **N** modelos de IA y **M** herramientas/servicios, necesitas **N×M** integraciones.

```
        GitHub  Jira  Slack  Notion  Linear  DB  Terminal
Claude    ✗      ✗     ✗      ✗       ✗      ✗      ✗
GPT-4     ✗      ✗     ✗      ✗       ✗      ✗      ✗
Gemini    ✗      ✗     ✗      ✗       ✗      ✗      ✗
Llama     ✗      ✗     ✗      ✗       ✗      ✗      ✗

          4 modelos × 7 herramientas = 28 integraciones 😱
```

Cada integración:
- Tiene su propia API, autenticación, formato
- Debe mantenerse cuando algo cambia
- No es reutilizable entre modelos
- Requiere que el developer sepa los detalles de cada servicio

## La Solución: N+M en vez de N×M

MCP introduce un protocolo estándar. Cada herramienta se expone **una sola vez** como MCP Server. Cada modelo se conecta **una sola vez** como MCP Client.

```
ANTES (N×M = 28 integraciones):
Claude ──────── GitHub
Claude ──────── Jira
Claude ──────── Slack
GPT   ──────── GitHub
GPT   ──────── Jira
...y así 22 más

DESPUÉS (N+M = 11 conexiones):
Claude ──┐
GPT    ──┤──► MCP Ecosystem ──► GitHub MCP Server
Gemini ──┤                  ──► Jira MCP Server
Llama  ──┘                  ──► Slack MCP Server
```

## La Analogía del USB

Antes de USB, cada dispositivo tenía su propio conector. Después del USB:
- Cualquier dispositivo con puerto USB funciona con cualquier computadora con puerto USB
- No necesitas saber cómo funciona el mouse por dentro
- Los fabricantes solo implementan el estándar USB

**MCP es el USB de las IAs.**

```
USB:
Fabricante del mouse → implementa puerto USB
Tu laptop            → tiene puerto USB
Resultado            → funciona sin configuración

MCP:
Servicio externo     → implementa MCP Server
Tu agente de IA      → es un MCP Client
Resultado            → se conectan sin integración custom
```

## ¿Qué Resuelve MCP Concretamente?

| Problema | Sin MCP | Con MCP |
|----------|---------|---------|
| Conectar una IA a tu DB | Integración custom por modelo | 1 MCP Server de DB para todos |
| Cambiar de modelo de IA | Reescribir todas las integraciones | Cero cambios en los MCP Servers |
| Compartir herramientas con el equipo | Documentar APIs y esperar | Publicar en el registro de MCP |
| Seguridad | Cada integración maneja sus credenciales diferente | MCP tiene modelo de permisos estándar |
| Debug | Logs en N lugares distintos | Un punto de observabilidad |

## El Momento "Ahá"

> MCP no es una nueva IA. Es el **protocolo de comunicación** entre IAs y el mundo real.

Igual que HTTP no es un sitio web sino el protocolo que los conecta, MCP no es una herramienta sino el lenguaje común entre agentes y servicios.

---

## Siguiente

→ [02-ecosistema.md](02-ecosistema.md) — MCP vs Skills vs Agents: cuándo usar cada uno
