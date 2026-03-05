# 03 — Ejemplo Real: MCP Server de Tareas

## Qué Vamos a Construir

Un MCP Server de gestión de tareas con persistencia en JSON. Incluye:

- **4 tools**: crear, listar, completar y eliminar tareas
- **1 resource**: estado actual del sistema de tareas
- **Persistencia** en archivo local (sin base de datos externa)
- **Manejo de errores** robusto

---

## Estructura del Proyecto

```
tasks-mcp/
├── src/
│   ├── index.ts      ← servidor MCP principal
│   └── storage.ts    ← capa de persistencia
├── package.json
├── tsconfig.json
└── README.md
```

---

## Setup

```bash
mkdir tasks-mcp && cd tasks-mcp
npm init -y
npm install @modelcontextprotocol/sdk zod@3
npm install -D @types/node typescript
mkdir src
```

`package.json`:
```json
{
  "name": "tasks-mcp",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "build": "tsc && chmod 755 build/index.js",
    "dev": "tsc --watch"
  },
  "bin": { "tasks-mcp": "./build/index.js" }
}
```

`tsconfig.json`:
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
    "skipLibCheck": true
  }
}
```

---

## src/storage.ts

```typescript
import { readFileSync, writeFileSync, existsSync } from "fs";
import { join } from "path";
import { homedir } from "os";

export interface Task {
  id: string;
  title: string;
  description?: string;
  priority: "low" | "medium" | "high";
  done: boolean;
  createdAt: string;
  completedAt?: string;
}

const DB_PATH = join(homedir(), ".tasks-mcp.json");

export function loadTasks(): Task[] {
  if (!existsSync(DB_PATH)) return [];
  try {
    return JSON.parse(readFileSync(DB_PATH, "utf-8"));
  } catch {
    return [];
  }
}

export function saveTasks(tasks: Task[]): void {
  writeFileSync(DB_PATH, JSON.stringify(tasks, null, 2), "utf-8");
}

export function generateId(): string {
  return `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}
```

---

## src/index.ts

```typescript
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { loadTasks, saveTasks, generateId, type Task } from "./storage.js";

const server = new McpServer({
  name: "tasks-mcp",
  version: "1.0.0"
});

// ─── TOOL: Crear tarea ──────────────────────────────────

server.tool(
  "create_task",
  `Crea una nueva tarea en la lista de tareas pendientes.
   Usa cuando el usuario quiera agregar algo a su lista,
   anotar una tarea, o registrar algo por hacer.
   Retorna el ID y los detalles de la tarea creada.`,
  {
    title: z.string().min(1).describe("Título de la tarea"),
    description: z.string().optional().describe("Descripción detallada (opcional)"),
    priority: z.enum(["low", "medium", "high"]).default("medium")
      .describe("Prioridad: low, medium, high")
  },
  async ({ title, description, priority }) => {
    try {
      const tasks = loadTasks();
      const newTask: Task = {
        id: generateId(),
        title,
        description,
        priority,
        done: false,
        createdAt: new Date().toISOString()
      };
      tasks.push(newTask);
      saveTasks(tasks);

      return {
        content: [{
          type: "text",
          text: `✅ Tarea creada:\nID: ${newTask.id}\nTítulo: ${newTask.title}\nPrioridad: ${newTask.priority}`
        }]
      };
    } catch (error) {
      return {
        content: [{ type: "text", text: `Error al crear tarea: ${error}` }],
        isError: true
      };
    }
  }
);

// ─── TOOL: Listar tareas ────────────────────────────────

server.tool(
  "list_tasks",
  `Lista las tareas pendientes o completadas.
   Usa cuando el usuario pregunte "¿qué tengo pendiente?",
   "muéstrame mis tareas", "¿qué falta por hacer?", o
   quiera ver el estado de su lista de tareas.`,
  {
    filter: z.enum(["all", "pending", "done"]).default("pending")
      .describe("Filtrar por estado: all, pending, done"),
    priority: z.enum(["low", "medium", "high"]).optional()
      .describe("Filtrar por prioridad (opcional)")
  },
  async ({ filter, priority }) => {
    try {
      let tasks = loadTasks();

      if (filter === "pending") tasks = tasks.filter(t => !t.done);
      if (filter === "done") tasks = tasks.filter(t => t.done);
      if (priority) tasks = tasks.filter(t => t.priority === priority);

      if (tasks.length === 0) {
        return { content: [{ type: "text", text: "No hay tareas que mostrar." }] };
      }

      const priorityIcon = { high: "🔴", medium: "🟡", low: "🟢" };
      const lines = tasks.map(t => {
        const status = t.done ? "✅" : "⏳";
        const icon = priorityIcon[t.priority];
        return `${status} ${icon} [${t.id}] ${t.title}${t.description ? `\n   → ${t.description}` : ""}`;
      });

      return {
        content: [{
          type: "text",
          text: `📋 Tareas (${filter}) — ${tasks.length} encontradas:\n\n${lines.join("\n\n")}`
        }]
      };
    } catch (error) {
      return {
        content: [{ type: "text", text: `Error al listar tareas: ${error}` }],
        isError: true
      };
    }
  }
);

// ─── TOOL: Completar tarea ──────────────────────────────

server.tool(
  "complete_task",
  `Marca una tarea como completada o hecha.
   Usa cuando el usuario diga "terminé X", "marca X como hecho",
   "completé la tarea Y", o cualquier indicación de que
   finalizó una tarea. Requiere el ID de la tarea.`,
  {
    taskId: z.string().describe("ID de la tarea a completar")
  },
  async ({ taskId }) => {
    try {
      const tasks = loadTasks();
      const task = tasks.find(t => t.id === taskId);

      if (!task) {
        return {
          content: [{ type: "text", text: `No se encontró la tarea con ID: ${taskId}` }],
          isError: true
        };
      }

      if (task.done) {
        return { content: [{ type: "text", text: `La tarea "${task.title}" ya estaba completada.` }] };
      }

      task.done = true;
      task.completedAt = new Date().toISOString();
      saveTasks(tasks);

      return {
        content: [{
          type: "text",
          text: `✅ Tarea completada: "${task.title}"\nCompletada a las: ${new Date(task.completedAt).toLocaleString()}`
        }]
      };
    } catch (error) {
      return {
        content: [{ type: "text", text: `Error al completar tarea: ${error}` }],
        isError: true
      };
    }
  }
);

// ─── TOOL: Eliminar tarea ───────────────────────────────

server.tool(
  "delete_task",
  `Elimina permanentemente una tarea de la lista.
   Usa cuando el usuario quiera borrar, eliminar o quitar
   una tarea. Esta acción es irreversible.`,
  {
    taskId: z.string().describe("ID de la tarea a eliminar")
  },
  async ({ taskId }) => {
    try {
      const tasks = loadTasks();
      const index = tasks.findIndex(t => t.id === taskId);

      if (index === -1) {
        return {
          content: [{ type: "text", text: `No se encontró la tarea con ID: ${taskId}` }],
          isError: true
        };
      }

      const [deleted] = tasks.splice(index, 1);
      saveTasks(tasks);

      return {
        content: [{ type: "text", text: `🗑️ Tarea eliminada: "${deleted.title}"` }]
      };
    } catch (error) {
      return {
        content: [{ type: "text", text: `Error al eliminar tarea: ${error}` }],
        isError: true
      };
    }
  }
);

// ─── RESOURCE: Estado del sistema ──────────────────────

server.resource(
  "tasks://status",
  "Resumen del estado actual de todas las tareas",
  async () => {
    const tasks = loadTasks();
    const pending = tasks.filter(t => !t.done).length;
    const done = tasks.filter(t => t.done).length;
    const byPriority = {
      high: tasks.filter(t => !t.done && t.priority === "high").length,
      medium: tasks.filter(t => !t.done && t.priority === "medium").length,
      low: tasks.filter(t => !t.done && t.priority === "low").length,
    };

    return {
      contents: [{
        uri: "tasks://status",
        mimeType: "application/json",
        text: JSON.stringify({ total: tasks.length, pending, done, pendingByPriority: byPriority }, null, 2)
      }]
    };
  }
);

// ─── INICIAR ────────────────────────────────────────────

const transport = new StdioServerTransport();
await server.connect(transport);
console.error("Tasks MCP Server iniciado ✅");
```

---

## Compilar y Probar

```bash
npm run build

# Probar con MCP Inspector
npx @modelcontextprotocol/inspector node ./build/index.js
```

## Conectar a Claude Desktop

```json
{
  "mcpServers": {
    "tasks": {
      "command": "node",
      "args": ["/ruta/absoluta/tasks-mcp/build/index.js"]
    }
  }
}
```

## Conversación de Ejemplo

```
Usuario: "Tengo que terminar el informe de ventas para mañana, es urgente"
Claude: → create_task("Terminar informe de ventas", priority: "high")
        "Creé la tarea con alta prioridad ✅"

Usuario: "¿Qué tengo pendiente?"
Claude: → list_tasks(filter: "pending")
        "Tienes 1 tarea pendiente: 🔴 Terminar informe de ventas"

Usuario: "Ya terminé el informe"
Claude: → complete_task("task-xxx")
        "¡Excelente! Tarea completada ✅"
```

---

## Siguiente

→ [Módulo 3: Skills](../03-skills/01-que-son-skills.md) — Enseña capacidades reutilizables a los agentes
