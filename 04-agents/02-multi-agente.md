# 02 — Sistemas Multi-Agente

## ¿Por Qué Multi-Agente?

Un solo agente tiene límites:
- **Contexto finito**: no puede mantener toda la información de una tarea enorme
- **Especialización**: un agente generalista es peor que uno especializado
- **Paralelismo**: tareas independientes que un solo agente ejecutaría en serie
- **Confiabilidad**: si falla un componente, no falla todo el sistema

Los sistemas multi-agente resuelven esto dividiendo el trabajo entre agentes especializados que colaboran.

---

## Anatomía de un Sistema Multi-Agente

```
┌─────────────────────────────────────────────────────────────┐
│                    SISTEMA MULTI-AGENTE                     │
│                                                             │
│  ┌─────────────┐     ┌─────────────┐     ┌─────────────┐  │
│  │  Agente A   │────►│  Agente B   │────►│  Agente C   │  │
│  │(especialista│     │(especialista│     │(especialista│  │
│  │   en X)     │     │   en Y)     │     │   en Z)     │  │
│  └─────────────┘     └─────────────┘     └─────────────┘  │
│         │                   │                   │           │
│         ▼                   ▼                   ▼           │
│  ┌──────────────────────────────────────────────────────┐  │
│  │              ESTADO COMPARTIDO                        │  │
│  │         (archivo, DB, memoria, mensajes)             │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

Los agentes se comunican mediante:
- **Mensajes** (paso de resultados de uno al siguiente)
- **Estado compartido** (archivo JSON, base de datos, memoria)
- **Eventos** (un agente publica, otro suscribe)

---

## Ejemplo Real: Pipeline de Code Review

Un sistema de 3 agentes que automatiza el code review completo de un PR.

```
PR abierto
    ↓
┌──────────────────────────────────────────────────────┐
│  AGENTE 1: Analizador                                │
│  Tools: github-mcp (leer diff, archivos cambiados)   │
│  Skills: contexto-proyecto.md                        │
│  Output: JSON con cambios categorizados               │
└────────────────────────┬─────────────────────────────┘
                         ↓
┌──────────────────────────────────────────────────────┐
│  AGENTE 2: Reviewer (3 instancias en paralelo)       │
│  - Reviewer de Seguridad                             │
│  - Reviewer de Performance                           │
│  - Reviewer de Código/Estilo                         │
│  Tools: sonarqube-mcp, semgrep-mcp                   │
│  Skills: code-review.md, security-checklist.md       │
│  Output: Lista de comentarios por categoría          │
└────────────────────────┬─────────────────────────────┘
                         ↓
┌──────────────────────────────────────────────────────┐
│  AGENTE 3: Comunicador                               │
│  Tools: github-mcp (crear comentarios, aprobar/      │
│         solicitar cambios)                           │
│  Skills: pr-feedback-style.md                        │
│  Input: Comentarios de los 3 reviewers               │
│  Output: Comentarios publicados en el PR             │
└──────────────────────────────────────────────────────┘
```

### Código del Orquestador (pseudocódigo TypeScript)

```typescript
interface ReviewResult {
  category: "security" | "performance" | "style";
  comments: Comment[];
  recommendation: "approve" | "request-changes" | "comment";
}

async function reviewPR(prNumber: number) {
  // AGENTE 1: Analizar
  const changes = await analyzerAgent.run({
    task: `Analiza el PR #${prNumber} y categoriza los cambios`,
    tools: ["github-mcp"]
  });

  // AGENTE 2: Review paralelo (3 agentes simultáneos)
  const [securityReview, perfReview, styleReview] = await Promise.all([
    reviewerAgent.run({
      task: "Revisa seguridad",
      context: changes,
      skills: ["security-checklist"]
    }),
    reviewerAgent.run({
      task: "Revisa performance",
      context: changes,
      skills: ["performance-review"]
    }),
    reviewerAgent.run({
      task: "Revisa estilo y código",
      context: changes,
      skills: ["code-review"]
    })
  ]);

  // AGENTE 3: Comunicar
  await communicatorAgent.run({
    task: `Publica el review en el PR #${prNumber}`,
    context: { securityReview, perfReview, styleReview },
    tools: ["github-mcp"],
    skills: ["pr-feedback-style"]
  });
}
```

---

## Patrones de Comunicación

### 1. Pipeline (Secuencial)

```
A → B → C → Output
```

Cada agente transforma el output del anterior. Simple y predecible.

**Usar cuando**: los pasos tienen dependencias claras entre sí.

### 2. Fan-Out / Fan-In (Paralelo)

```
        ┌── B ──┐
Input──►├── C ──┼──► Merge ──► Output
        └── D ──┘
```

Un agente distribuye trabajo, varios lo procesan en paralelo, otro integra.

**Usar cuando**: las subtareas son independientes entre sí.

### 3. Blackboard (Estado Compartido)

```
A ──┐
B ──┼──► BLACKBOARD (estado compartido) ◄── Coordinador
C ──┘
```

Todos los agentes leen y escriben en un estado central.

**Usar cuando**: múltiples agentes contribuyen a un artefacto común (documento, plan, base de datos).

### 4. Handoff (Transferencia de Control)

```
A trabaja → decide que B es mejor → transfiere a B
                                      B trabaja → transfiere a C
```

Un agente puede delegar a otro cuando detecta que es más apropiado.

**Usar cuando**: el agente que empieza no siempre sabe qué especialista necesita.

---

## Estado Compartido — Cómo Implementarlo

La forma más simple: un archivo JSON que todos leen y escriben.

```typescript
// shared-state.ts
import { readFileSync, writeFileSync } from "fs";

interface WorkflowState {
  workflowId: string;
  status: "running" | "done" | "error";
  agents: Record<string, {
    status: "pending" | "running" | "done" | "error";
    output?: unknown;
    error?: string;
  }>;
  sharedData: Record<string, unknown>;
}

export function readState(workflowId: string): WorkflowState {
  return JSON.parse(readFileSync(`/tmp/${workflowId}.json`, "utf-8"));
}

export function writeState(state: WorkflowState): void {
  writeFileSync(`/tmp/${state.workflowId}.json`, JSON.stringify(state, null, 2));
}

export function updateAgentOutput(
  workflowId: string,
  agentName: string,
  output: unknown
): void {
  const state = readState(workflowId);
  state.agents[agentName] = { status: "done", output };
  writeState(state);
}
```

---

## Consideraciones de Diseño

### Granularidad de Agentes

```
Muy granular (muchos agentes pequeños):
✅ Fácil de debuggear
✅ Fácil de reemplazar un componente
❌ Overhead de coordinación
❌ Difícil rastrear el flujo completo

Muy monolítico (un agente grande):
✅ Flujo simple
❌ Contexto enorme → caro y lento
❌ Difícil de mantener
❌ Un fallo rompe todo

REGLA: Un agente por "responsabilidad" (similar a Single Responsibility Principle)
```

### Manejo de Errores en Sistemas Multi-Agente

```typescript
// Estrategia: retry con backoff para agentes que pueden fallar
async function runAgentWithRetry(
  agent: Agent,
  task: Task,
  maxRetries = 3
): Promise<Result> {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await agent.run(task);
    } catch (error) {
      if (attempt === maxRetries) throw error;
      await sleep(1000 * attempt); // backoff exponencial
      console.error(`Agente ${agent.name} falló (intento ${attempt}), reintentando...`);
    }
  }
}
```

### Observabilidad

Cada agente debería loggear:
- Cuándo empieza y termina
- Qué tools llamó y con qué parámetros
- Si hubo errores y cuáles
- Cuánto tiempo tomó cada paso

```typescript
const agentLogger = {
  start: (agentName: string, task: string) =>
    console.error(`[${new Date().toISOString()}] [${agentName}] START: ${task}`),
  toolCall: (agentName: string, tool: string, params: unknown) =>
    console.error(`[${new Date().toISOString()}] [${agentName}] TOOL: ${tool}`, params),
  done: (agentName: string, duration: number) =>
    console.error(`[${new Date().toISOString()}] [${agentName}] DONE in ${duration}ms`),
  error: (agentName: string, error: Error) =>
    console.error(`[${new Date().toISOString()}] [${agentName}] ERROR:`, error.message),
};
```

---

## Cuándo Usar Multi-Agente vs Agente Único

| Señal | Ir a Multi-Agente |
|-------|-----------------|
| La tarea tarda >5 minutos en un solo agente | ✅ |
| Hay partes independientes que pueden ejecutarse en paralelo | ✅ |
| Diferentes partes necesitan contextos/tools muy distintos | ✅ |
| El contexto de un solo agente es demasiado grande | ✅ |
| La tarea puede hacerse en <10 steps simples | ❌ Use agente único |
| El overhead de coordinación supera los beneficios | ❌ Use agente único |

---

## Siguiente

→ [03-orquestacion.md](03-orquestacion.md) — Orquestación y flujos reales
