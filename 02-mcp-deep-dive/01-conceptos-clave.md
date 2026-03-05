# 01 — Conceptos Clave de MCP: Tools, Resources, Prompts

## El SDK de MCP

Anthropic publica SDKs oficiales para construir Servers y Clients:

```bash
npm install @modelcontextprotocol/sdk   # TypeScript/JavaScript
pip install mcp                          # Python
```

El SDK abstrae el protocolo JSON-RPC 2.0 y te deja enfocarte en la lógica de negocio.

---

## McpServer — El Punto de Entrada

```typescript
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

const server = new McpServer({
  name: "mi-servidor",      // Identificador único
  version: "1.0.0"          // Semver
});

// ... registrar tools, resources, prompts ...

const transport = new StdioServerTransport();
await server.connect(transport);
```

El `McpServer` es el objeto central. Le registras capacidades y luego lo conectas a un transporte.

---

## Tools — Las Acciones

### Anatomía de un Tool

```typescript
server.tool(
  "nombre_del_tool",          // snake_case, único en el server
  "Descripción: CUÁNDO usar   // El LLM lee esto para decidir
   este tool y QUÉ retorna.
   Sé específico.",
  {                           // Schema Zod de los parámetros
    param1: z.string().describe("Qué es este parámetro"),
    param2: z.number().optional()
  },
  async ({ param1, param2 }) => {  // Handler async
    // lógica...
    return {
      content: [{ type: "text", text: "resultado" }]
    };
  }
);
```

### Tipos de Contenido en la Respuesta

```typescript
// Texto plano
{ content: [{ type: "text", text: "Resultado" }] }

// Imagen (base64)
{ content: [{ type: "image", data: "base64...", mimeType: "image/png" }] }

// Recurso embebido
{ content: [{ type: "resource", resource: { uri: "...", text: "..." } }] }

// Error controlado
{ content: [{ type: "text", text: "Error: algo salió mal" }], isError: true }
```

### La Descripción es Todo

```typescript
// ❌ Malo — el LLM no sabe cuándo usarlo
server.tool("get_data", "Obtiene datos", { id: z.string() }, handler);

// ✅ Bueno — el LLM entiende exactamente cuándo y para qué
server.tool(
  "get_user_profile",
  `Obtiene el perfil completo de un usuario por ID o email.
   Usa cuando necesites información del usuario como nombre,
   rol, permisos, o configuraciones. También cuando el usuario
   pregunte "¿quién es X?" o "dame el perfil de Y".
   Retorna: { id, name, email, role, createdAt, settings }`,
  { userId: z.string().describe("ID o email del usuario") },
  handler
);
```

### Validación con Zod

```typescript
import { z } from "zod";

// Tipos básicos
z.string()
z.number()
z.boolean()
z.array(z.string())

// Con constraints
z.string().min(1).max(100)
z.number().positive()
z.string().email()
z.string().url()

// Opcionales con default
z.string().optional()
z.number().default(10)

// Enums
z.enum(["create", "update", "delete"])

// Objetos anidados
z.object({
  title: z.string(),
  labels: z.array(z.string()).optional(),
  priority: z.enum(["low", "medium", "high"]).default("medium")
})
```

---

## Resources — Los Datos

### Cuándo Usar Resources vs Tools

| | Resource | Tool |
|--|----------|------|
| Efecto secundario | No | Sí |
| Frecuencia de cambio | Bajo a medio | N/A |
| Ejemplo | Configuración del proyecto | Crear un issue |
| Analogía | Leer un archivo | Ejecutar un comando |

### Recurso Estático

```typescript
server.resource(
  "config://database",                    // URI único
  "Configuración de la base de datos",
  async () => ({
    contents: [{
      uri: "config://database",
      mimeType: "application/json",
      text: JSON.stringify({
        host: process.env.DB_HOST,
        port: 5432,
        name: "myapp"
      }, null, 2)
    }]
  })
);
```

### Recurso con Parámetros (Resource Template)

```typescript
import { ResourceTemplate } from "@modelcontextprotocol/sdk/server/mcp.js";

server.resource(
  new ResourceTemplate("user://{userId}/profile", { list: undefined }),
  "Perfil de usuario por ID",
  async (uri, { userId }) => ({
    contents: [{
      uri: uri.toString(),
      mimeType: "application/json",
      text: JSON.stringify(await getUserById(userId))
    }]
  })
);
```

---

## Prompts — Las Plantillas

Los Prompts son plantillas de mensajes que el host puede presentar al usuario como atajos.

```typescript
server.prompt(
  "analizar-codigo",
  "Analiza un fragmento de código en busca de problemas",
  {
    code: z.string().describe("El código a analizar"),
    language: z.string().optional().describe("Lenguaje de programación")
  },
  async ({ code, language }) => ({
    messages: [
      {
        role: "user",
        content: {
          type: "text",
          text: `Analiza el siguiente código${language ? ` en ${language}` : ""}:

\`\`\`${language || ""}
${code}
\`\`\`

Busca: bugs, vulnerabilidades de seguridad, problemas de performance, y mejoras de legibilidad.`
        }
      }
    ]
  })
);
```

---

## Manejo de Errores — Patrón Correcto

```typescript
server.tool(
  "fetch_data",
  "...",
  { url: z.string().url() },
  async ({ url }) => {
    try {
      const response = await fetch(url);

      if (!response.ok) {
        // Error HTTP — retornar como error controlado
        return {
          content: [{
            type: "text",
            text: `HTTP Error ${response.status}: ${response.statusText}`
          }],
          isError: true
        };
      }

      const data = await response.json();
      return {
        content: [{ type: "text", text: JSON.stringify(data, null, 2) }]
      };

    } catch (error) {
      // Error de red u otro — siempre retornar, nunca throw
      return {
        content: [{
          type: "text",
          text: `Error: ${error instanceof Error ? error.message : String(error)}`
        }],
        isError: true
      };
    }
  }
);
```

**Regla de oro**: En los handlers de tools, **nunca uses `throw`**. Siempre retorna con `isError: true`. El `throw` rompe la sesión MCP completa.

---

## Variables de Entorno — Credenciales Seguras

```typescript
// Al inicio del servidor, valida que existan las vars necesarias
const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
const API_KEY = process.env.MY_API_KEY;

if (!GITHUB_TOKEN) {
  console.error("Error: GITHUB_TOKEN no está definido");
  process.exit(1);
}
```

En la configuración del Host:

```json
{
  "mcpServers": {
    "mi-server": {
      "command": "node",
      "args": ["/ruta/build/index.js"],
      "env": {
        "GITHUB_TOKEN": "ghp_xxx",
        "MY_API_KEY": "sk-xxx"
      }
    }
  }
}
```

**Nunca** hardcodees credenciales en el código fuente.

---

## Siguiente

→ [02-primer-servidor.md](02-primer-servidor.md) — Tu primer MCP Server en TypeScript
