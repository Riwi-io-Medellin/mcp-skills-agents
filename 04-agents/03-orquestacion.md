# 03 — Orquestación y Flujos Reales

## ¿Qué es la Orquestación?

Orquestar agentes es coordinar su ejecución: decidir el orden, manejar dependencias, gestionar errores, y asegurar que el resultado final sea coherente.

---

## Los 5 Patrones de Orquestación

### 1. Secuencial

```
Task1 → Task2 → Task3 → Done
```

El más simple. Cada tarea espera que termine la anterior.

```typescript
async function sequentialPipeline(input: string) {
  const step1 = await agentA.run(input);
  const step2 = await agentB.run(step1.output);
  const step3 = await agentC.run(step2.output);
  return step3.output;
}
```

**Ideal para**: procesos con dependencias lineales (analizar → transformar → publicar).

---

### 2. Paralelo con Merge

```
       ├── Task A ──┐
Input ─┤── Task B ──┼──► Merge ──► Output
       └── Task C ──┘
```

Múltiples tareas independientes se ejecutan al mismo tiempo y los resultados se combinan.

```typescript
async function parallelMerge(input: string) {
  const [resultA, resultB, resultC] = await Promise.all([
    agentA.run(input),
    agentB.run(input),
    agentC.run(input)
  ]);

  return mergerAgent.run({
    task: "Combina y reconcilia estos resultados",
    context: { resultA, resultB, resultC }
  });
}
```

**Ideal para**: análisis que pueden hacerse independientemente (seguridad + performance + estilo).

---

### 3. Condicional (Branching)

```
Input ──► Router ──► [condición] ──► Agente A
                              └────► Agente B
```

La orquestación decide qué rama tomar según el input o el estado.

```typescript
async function conditionalFlow(task: string) {
  const category = await classifierAgent.run(task);

  switch (category.type) {
    case "bug":       return bugFixAgent.run(task);
    case "feature":   return featureAgent.run(task);
    case "question":  return qaAgent.run(task);
    default:          return generalAgent.run(task);
  }
}
```

**Ideal para**: sistemas que manejan múltiples tipos de solicitudes con necesidades distintas.

---

### 4. Loop con Condición de Salida

```
Input ──► Agent ──► [¿Listo?] ──SÍ──► Output
              ▲          │
              └───────NO─┘ (itera con feedback)
```

El agente itera hasta que cumple un criterio de calidad.

```typescript
async function iterativeRefinement(task: string, maxIterations = 5) {
  let result = await agent.run(task);

  for (let i = 0; i < maxIterations; i++) {
    const evaluation = await evaluatorAgent.run({
      task: "Evalúa si este resultado cumple los criterios",
      context: result
    });

    if (evaluation.approved) break;

    result = await agent.run({
      task,
      feedback: evaluation.feedback,
      previousAttempt: result
    });
  }

  return result;
}
```

**Ideal para**: generación de contenido con criterios de calidad (código, textos, reportes).

---

### 5. Map-Reduce

```
Colección grande
    │
    ├── Item 1 ──► Agent ──► resultado 1 ──┐
    ├── Item 2 ──► Agent ──► resultado 2 ──┼──► Reducer ──► Output
    ├── Item 3 ──► Agent ──► resultado 3 ──┘
    └── Item N ──► Agent ──► resultado N ──┘
```

Procesa colecciones grandes dividiendo el trabajo y agregando resultados.

```typescript
async function mapReduce<T, R>(
  items: T[],
  mapAgent: (item: T) => Promise<R>,
  reduceAgent: (results: R[]) => Promise<string>
) {
  // MAP: procesar cada item (en paralelo por batches)
  const BATCH_SIZE = 5;
  const results: R[] = [];

  for (let i = 0; i < items.length; i += BATCH_SIZE) {
    const batch = items.slice(i, i + BATCH_SIZE);
    const batchResults = await Promise.all(batch.map(mapAgent));
    results.push(...batchResults);
  }

  // REDUCE: agregar todos los resultados
  return reduceAgent(results);
}
```

**Ideal para**: análisis de grandes volúmenes (revisar 100 PRs, analizar logs, procesar documentos).

---

## Flujo Real: Agente de Onboarding de Developers

Combina múltiples patrones para automatizar el onboarding de un nuevo developer.

```
Nuevo developer llega
         ↓
┌────────────────────────────────────────────────────────────┐
│  FASE 1: Preparación (Paralelo)                            │
│  ┌─────────────────┐  ┌──────────────────┐                │
│  │ Agente Accesos  │  │ Agente Codebase  │                │
│  │ - GitHub repo   │  │ - Analiza código │                │
│  │ - Slack         │  │ - Identifica     │                │
│  │ - Jira          │  │   componentes    │                │
│  │ - AWS dev env   │  │   relevantes     │                │
│  └────────┬────────┘  └────────┬─────────┘               │
└───────────┼────────────────────┼────────────────────────── ┘
            └──────────┬─────────┘
                       ↓
┌────────────────────────────────────────────────────────────┐
│  FASE 2: Generación de Guía (Secuencial)                   │
│  Agente Guía:                                              │
│  1. Recibe: accesos confirmados + análisis del codebase    │
│  2. Genera guía personalizada para el developer            │
│  3. Crea primer ticket adecuado a su seniority             │
└─────────────────────────────┬──────────────────────────────┘
                              ↓
┌────────────────────────────────────────────────────────────┐
│  FASE 3: Comunicación (Secuencial)                         │
│  Agente Comunicador:                                       │
│  1. Envía email de bienvenida con la guía                  │
│  2. Presenta al developer en #general de Slack             │
│  3. Asigna el primer ticket en Jira                        │
│  4. Programa check-in en calendario a los 3 días           │
└─────────────────────────────┬──────────────────────────────┘
                              ↓
┌────────────────────────────────────────────────────────────┐
│  FASE 4: Follow-up (Loop temporal)                         │
│  Agente Monitor:                                           │
│  - Día 3: ¿Hizo algún commit? ¿Tiene bloqueos?            │
│  - Día 7: ¿Completó el primer ticket?                      │
│  - Día 30: ¿Está integrado al equipo?                      │
└────────────────────────────────────────────────────────────┘
```

### Código del Orquestador Principal

```typescript
interface OnboardingContext {
  developer: {
    name: string;
    email: string;
    role: "junior" | "mid" | "senior";
    startDate: string;
  };
}

async function runOnboardingWorkflow(ctx: OnboardingContext) {
  const { developer } = ctx;

  console.error(`[Onboarding] Iniciando para ${developer.name}`);

  // FASE 1: Preparación en paralelo
  const [accessResult, codebaseResult] = await Promise.allSettled([
    accessAgent.run({
      task: `Configura accesos para ${developer.name} (${developer.email})`,
      tools: ["github-mcp", "slack-mcp", "jira-mcp"]
    }),
    codebaseAgent.run({
      task: `Analiza el codebase para guiar a un developer ${developer.role}`,
      tools: ["filesystem-mcp", "github-mcp"]
    })
  ]);

  // Verificar que los accesos se crearon
  if (accessResult.status === "rejected") {
    await notifyAgent.run({
      task: `Notifica a team lead que fallaron los accesos para ${developer.name}`,
      tools: ["slack-mcp"],
      channel: "#team-leads"
    });
    return { status: "error", reason: "access_setup_failed" };
  }

  // FASE 2: Generar guía personalizada
  const guide = await guideAgent.run({
    task: `Genera guía de onboarding personalizada`,
    context: {
      developer,
      accesses: accessResult.value,
      codebaseAnalysis: codebaseResult.status === "fulfilled"
        ? codebaseResult.value
        : null
    },
    skills: ["onboarding-guide-template"]
  });

  // FASE 3: Comunicación
  await communicatorAgent.run({
    task: "Envía todas las comunicaciones de bienvenida",
    context: { developer, guide },
    tools: ["email-mcp", "slack-mcp", "jira-mcp", "calendar-mcp"]
  });

  console.error(`[Onboarding] Completado para ${developer.name} ✅`);
  return { status: "success", guide };
}
```

---

## Gestión de Estado del Workflow

Para workflows largos, necesitas persistir el estado para poder reanudar si algo falla.

```typescript
// workflow-state.ts
interface WorkflowState {
  id: string;
  type: string;
  status: "running" | "paused" | "done" | "error";
  currentPhase: string;
  completedPhases: string[];
  data: Record<string, unknown>;
  startedAt: string;
  updatedAt: string;
}

class WorkflowEngine {
  async runPhase<T>(
    state: WorkflowState,
    phaseName: string,
    fn: () => Promise<T>
  ): Promise<T> {
    // Verificar si la fase ya se completó (para resumir)
    if (state.completedPhases.includes(phaseName)) {
      return state.data[phaseName] as T;
    }

    state.currentPhase = phaseName;
    this.save(state);

    try {
      const result = await fn();
      state.completedPhases.push(phaseName);
      state.data[phaseName] = result;
      this.save(state);
      return result;
    } catch (error) {
      state.status = "error";
      state.data[`${phaseName}_error`] = String(error);
      this.save(state);
      throw error;
    }
  }

  private save(state: WorkflowState) {
    state.updatedAt = new Date().toISOString();
    // persist to file, DB, etc.
  }
}
```

---

## Checklist de Diseño de Orquestación

Antes de implementar, respóndete:

- [ ] ¿Qué pasa si falla el agente 2 de 5? ¿Puedo reanudar desde ahí?
- [ ] ¿Hay pasos que pueden ejecutarse en paralelo? (reducen tiempo total)
- [ ] ¿Qué acciones son irreversibles? (necesitan Human-in-Loop)
- [ ] ¿Cómo monitoreo el progreso en tiempo real?
- [ ] ¿Cuál es el timeout máximo aceptable por paso?
- [ ] ¿Qué logs necesito para debuggear cuando falle?

---

## Siguiente

→ [Módulo 5: Ejemplos Prácticos](../05-ejemplos-practicos/01-mcp-weather.md) — Código que puedes ejecutar hoy
