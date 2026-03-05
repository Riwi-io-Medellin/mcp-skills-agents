# 02 — Tu Primer MCP Server en TypeScript

## Setup en 5 Minutos

### 1. Crea el proyecto

```bash
mkdir mi-primer-mcp && cd mi-primer-mcp
npm init -y
npm install @modelcontextprotocol/sdk zod@3
npm install -D @types/node typescript
mkdir src && touch src/index.ts
```

### 2. Configura package.json

```json
{
  "name": "mi-primer-mcp",
  "version": "1.0.0",
  "type": "module",
  "bin": {
    "mi-primer-mcp": "./build/index.js"
  },
  "scripts": {
    "build": "tsc && chmod 755 build/index.js"
  },
  "files": ["build"]
}
```

### 3. Configura tsconfig.json

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "Node16",
    "moduleResolution": "Node16",
    "outDir": "./build",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules"]
}
```

### 4. Escribe el servidor

```typescript
// src/index.ts
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

// Crear el servidor
const server = new McpServer({
  name: "mi-primer-mcp",
  version: "1.0.0"
});

// Tool 1: Calculadora
server.tool(
  "calculate",
  "Realiza operaciones matemáticas básicas. Suma, resta, multiplica o divide dos números.",
  {
    operation: z.enum(["add", "subtract", "multiply", "divide"]),
    a: z.number().describe("Primer número"),
    b: z.number().describe("Segundo número")
  },
  async ({ operation, a, b }) => {
    let result: number;
    switch (operation) {
      case "add": result = a + b; break;
      case "subtract": result = a - b; break;
      case "multiply": result = a * b; break;
      case "divide":
        if (b === 0) {
          return {
            content: [{ type: "text", text: "Error: División por cero" }],
            isError: true
          };
        }
        result = a / b;
        break;
    }
    return {
      content: [{ type: "text", text: `Resultado: ${result}` }]
    };
  }
);

// Tool 2: Generador de IDs
server.tool(
  "generate_id",
  "Genera un ID único. Útil cuando necesitas crear identificadores para registros, tickets o entidades.",
  {
    prefix: z.string().optional().describe("Prefijo del ID, ej: 'USR', 'TKT'")
  },
  async ({ prefix }) => {
    const id = `${prefix ? prefix + "-" : ""}${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    return {
      content: [{ type: "text", text: id }]
    };
  }
);

// Resource: Info del servidor
server.resource(
  "info://server",
  "Información y estado del servidor MCP",
  async () => ({
    contents: [{
      uri: "info://server",
      mimeType: "application/json",
      text: JSON.stringify({
        name: "mi-primer-mcp",
        version: "1.0.0",
        uptime: process.uptime(),
        tools: ["calculate", "generate_id"]
      }, null, 2)
    }]
  })
);

// Conectar transporte STDIO
const transport = new StdioServerTransport();
await server.connect(transport);

// IMPORTANTE: En STDIO, usar console.error, NUNCA console.log
console.error("Servidor MCP iniciado correctamente");
```

### 5. Compila y prueba

```bash
npm run build
```

### 6. Prueba con MCP Inspector

```bash
npx -y @modelcontextprotocol/inspector node ./build/index.js
```

Esto abre una UI web donde puedes ver tus tools, resources y probarlos interactivamente.

### 7. Conecta con Claude Desktop

Edita `~/Library/Application Support/Claude/claude_desktop_config.json` (Mac) o el equivalente en tu OS:

```json
{
  "mcpServers": {
    "mi-primer-mcp": {
      "command": "node",
      "args": ["/ruta/absoluta/a/mi-primer-mcp/build/index.js"]
    }
  }
}
```

Reinicia Claude Desktop. Verás un ícono de herramientas indicando que tu servidor está conectado.

## Errores Comunes

| Error | Causa | Solución |
|-------|-------|----------|
| Servidor no aparece | Ruta incorrecta | Usa ruta absoluta en config |
| JSON parse error | `console.log` en el código | Usa `console.error` para STDIO |
| Tool no se ejecuta | Descripción pobre | Mejora la descripción del tool |
| Timeout | Handler muy lento | Agrega manejo de errores y timeouts |

## Siguiente

→ [03-servidor-real.md](03-servidor-real.md) — Ejemplo real: MCP Server de tareas
