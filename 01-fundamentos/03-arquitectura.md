# 03 — Arquitectura: Host → Client → Server

## Los Tres Roles

MCP define tres roles bien separados. Entender esta separación es clave para saber qué construir.

```
┌─────────────────────────────────────────────────────────┐
│                        HOST                             │
│   (Tu aplicación — Claude Desktop, Cursor, tu app)      │
│                                                         │
│   ┌──────────────────────────────────────────────┐     │
│   │                   CLIENT                     │     │
│   │   (Instancia del protocolo MCP — 1 por server│     │
│   └───────────────────┬──────────────────────────┘     │
└───────────────────────┼─────────────────────────────────┘
                        │ JSON-RPC 2.0 (stdio / HTTP+SSE)
                        │
          ┌─────────────▼──────────────┐
          │          SERVER            │
          │   (Tu MCP Server)          │
          │   Expone: Tools            │
          │           Resources        │
          │           Prompts          │
          └────────────────────────────┘
```

---

## El HOST

El **Host** es la aplicación que el usuario usa directamente. Ejemplos:

- **Claude Desktop** — app de escritorio de Anthropic
- **Cursor / VS Code** — IDEs con IA integrada
- **Tu propia aplicación** — si construyes un producto con IA

Responsabilidades del Host:
- Administra el ciclo de vida de los Clients
- Controla qué servidores MCP se conectan
- Maneja la interfaz de usuario y los permisos
- Aplica políticas de seguridad (qué tools puede usar el agente)

```
El Host es el "empleador" — decide quién trabaja y qué puede hacer.
```

---

## El CLIENT

El **Client** vive dentro del Host. Hay una instancia del Client por cada MCP Server conectado.

```
HOST (Claude Desktop)
├── CLIENT ──── github-mcp
├── CLIENT ──── filesystem-mcp
└── CLIENT ──── mi-db-mcp
```

Responsabilidades del Client:
- Mantiene la conexión con un MCP Server específico
- Traduce las necesidades del LLM a llamadas MCP
- Recibe resultados y los entrega al LLM
- Maneja el handshake y la sesión

```
El Client es el "intérprete" — traduce entre el LLM y el Server.
```

---

## El SERVER

El **Server** es lo que tú construyes. Es un proceso independiente que expone capacidades.

Responsabilidades del Server:
- Expone Tools, Resources y/o Prompts
- Ejecuta la lógica cuando se le llama
- Maneja errores y los reporta correctamente
- Se mantiene vivo mientras el Client esté conectado

```
El Server es el "especialista" — sabe hacer cosas específicas.
```

---

## Los Tres Primitivos del Server

### Tools (Herramientas)
Funciones que el LLM puede llamar para ejecutar acciones.

```typescript
server.tool(
  "create_issue",           // nombre
  "Crea un issue en GitHub", // descripción (el LLM decide cuándo usarla)
  { title: z.string(), body: z.string() }, // schema de parámetros
  async ({ title, body }) => { /* lógica */ } // handler
);
```

- Son **activos** — el agente las llama cuando decide
- Pueden tener efectos secundarios (escribir, enviar, crear)
- El LLM decide **si** y **cuándo** llamar a cada tool

### Resources (Recursos)
Datos que el LLM puede leer como contexto.

```typescript
server.resource(
  "config://project",        // URI único
  "Configuración del proyecto",
  async () => ({
    contents: [{ uri: "config://project", mimeType: "application/json", text: "..." }]
  })
);
```

- Son **pasivos** — el agente los lee, no los ejecuta
- No tienen efectos secundarios
- Sirven para dar contexto: documentos, datos, estado actual

### Prompts (Plantillas)
Plantillas de mensajes predefinidos que el usuario puede invocar.

```typescript
server.prompt(
  "review-code",
  "Plantilla para revisar código",
  { language: z.string() },
  async ({ language }) => ({
    messages: [{
      role: "user",
      content: { type: "text", text: `Revisa este código ${language}...` }
    }]
  })
);
```

- Son **plantillas reutilizables** — el usuario las activa
- Útiles para flujos comunes y estandarizados

---

## El Transporte: Cómo Hablan

MCP usa **JSON-RPC 2.0** como protocolo de mensajes. Hay dos transportes:

### STDIO (Standard Input/Output)
```
HOST proceso padre
    │ stdin  → mensajes JSON-RPC
    │ stdout ← respuestas JSON-RPC
    ▼
SERVER proceso hijo
```
- Usado para servidores locales
- Más simple y seguro
- **El más común** para desarrollo

### HTTP + SSE (Server-Sent Events)
```
HOST
    │ HTTP POST  → requests
    │ SSE stream ← respuestas/eventos
    ▼
SERVER (proceso HTTP)
```
- Usado para servidores remotos
- Permite múltiples clientes simultáneos
- Mejor para deployments en la nube

---

## Flujo de una Llamada Completa

```
1. Usuario escribe: "¿Cuántos issues abiertos hay en mi repo?"

2. HOST (Claude Desktop)
   → Envía el mensaje al LLM con lista de tools disponibles

3. LLM razona:
   → "Necesito usar list_issues del github-mcp"
   → Genera: tool_call { name: "list_issues", params: { state: "open" } }

4. HOST / CLIENT
   → Intercepta el tool_call
   → Lo envía al SERVER via JSON-RPC: { method: "tools/call", ... }

5. SERVER (github-mcp)
   → Ejecuta list_issues
   → Llama a la API de GitHub
   → Retorna: { content: [{ type: "text", text: "42 issues abiertos" }] }

6. HOST / CLIENT
   → Recibe la respuesta
   → La inyecta como resultado del tool en el contexto del LLM

7. LLM genera respuesta final:
   → "Tienes 42 issues abiertos en tu repositorio."

8. HOST muestra la respuesta al usuario.
```

---

## Resumen Visual

```
USUARIO
  ↓ escribe
HOST (Claude Desktop / Cursor / tu app)
  ↓ gestiona sesión, permisos, UI
CLIENT (instancia por server)
  ↓ JSON-RPC 2.0 via STDIO o HTTP+SSE
SERVER (tu código)
  ├── Tools     → acciones con efectos
  ├── Resources → datos de solo lectura
  └── Prompts   → plantillas reutilizables
```

---

## Siguiente

→ [Módulo 2: MCP Deep Dive](../02-mcp-deep-dive/01-conceptos-clave.md) — Construye tu primer MCP Server
