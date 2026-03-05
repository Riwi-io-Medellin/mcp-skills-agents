# 01 — Los 5 Patrones Fundamentales de Agentes

## ¿Qué es un Agente?

Un agente es un sistema que usa un LLM para **razonar y decidir**, combinado con **herramientas** para actuar en el mundo real, ejecutando múltiples pasos hasta completar un objetivo.

```
             ┌─────────────────────────────────┐
             │          AGENTE                 │
             │                                 │
  Input ──►  │  LLM (razona y decide)          │  ──► Output
             │       │                         │
             │       ▼                         │
             │  [usa tools / MCPs / Skills]    │
             │       │                         │
             │       ▼                         │
             │  [observa resultados]           │
             │       │                         │
             │       ▼ (¿terminó?)             │
             │  [itera si es necesario]        │
             └─────────────────────────────────┘
```

La diferencia clave entre un agente y una simple llamada al LLM: el **loop de acción-observación-decisión**.

---

## Patrón 1: Agente ReAct (Reason + Act)

El patrón más fundamental. El agente alterna entre razonar (Thought) y actuar (Action), observando los resultados antes de continuar.

```
Thought → Action → Observation → Thought → Action → Observation → ... → Answer
```

### Flujo Visual

```
Usuario: "¿Cuál es la temperatura en Bogotá hoy y si necesito paraguas?"

ITERACIÓN 1:
  Thought: "Necesito el clima actual de Bogotá"
  Action:  get_weather(city="Bogotá", lat=4.71, lon=-74.07)
  Observation: "Temperatura: 18°C, Lluvia: 78% probabilidad"

ITERACIÓN 2:
  Thought: "Con 78% de probabilidad de lluvia, sí necesita paraguas"
  Answer: "En Bogotá hay 18°C con alta probabilidad de lluvia (78%).
           Sí, te recomiendo llevar paraguas."
```

### Cuándo Usarlo
- Tareas que requieren información externa antes de responder
- Problemas donde el número de pasos no es fijo de antemano
- La mayoría de agentes "de propósito general"

---

## Patrón 2: Chain of Thought (Cadena de Pensamiento)

El agente descompone un problema complejo en pasos de razonamiento explícitos antes de ejecutar acciones.

```
Problema complejo
    ↓
"Necesito: 1) hacer A, 2) con el resultado hacer B, 3) finalmente hacer C"
    ↓         ↓              ↓                        ↓
  Plan    Ejecuta A      Ejecuta B               Ejecuta C
              ↓              ↓                        ↓
           Resultado A → Resultado B → Resultado C → Respuesta
```

### Ejemplo en Código (pseudocódigo)

```typescript
const systemPrompt = `
Cuando recibas una tarea compleja:
1. PRIMERO: Descompón la tarea en pasos numerados
2. SEGUNDO: Ejecuta cada paso en orden
3. TERCERO: Verifica que cada paso fue exitoso
4. CUARTO: Presenta el resultado final con un resumen

Nunca saltes pasos. Muestra tu razonamiento.
`;
```

### Cuándo Usarlo
- Problemas matemáticos o lógicos complejos
- Tareas de investigación multi-paso
- Cuando necesitas auditoría del proceso (puedes ver cada paso)
- Debugging complejo

---

## Patrón 3: Router (Clasificador + Especialistas)

Un agente "router" clasifica la tarea y la delega al agente especialista apropiado.

```
                    ┌─────────────────┐
                    │   ROUTER AGENT  │
                    │  (clasifica)    │
                    └────────┬────────┘
                             │
              ┌──────────────┼──────────────┐
              │              │              │
    ┌─────────▼──────┐ ┌─────▼──────┐ ┌───▼────────────┐
    │  Agente de     │ │ Agente de  │ │ Agente de      │
    │  Código        │ │  Datos     │ │  Documentación │
    └────────────────┘ └────────────┘ └────────────────┘
```

### Implementación Conceptual

```typescript
const router = {
  classify: async (task: string) => {
    // El LLM decide qué agente usar
    const category = await llm.classify(task, [
      "code",      // bugs, features, refactoring
      "data",      // análisis, reportes, queries
      "docs",      // documentación, explicaciones
      "ops"        // deploys, infraestructura
    ]);
    return category;
  },

  dispatch: async (task: string) => {
    const category = await router.classify(task);
    return agents[category].run(task);  // delega al especialista
  }
};
```

### Cuándo Usarlo
- Sistemas que manejan múltiples tipos de tareas muy diferentes
- Cuando los especialistas tienen herramientas/contextos distintos
- Para optimizar costos (especialistas más baratos para tareas simples)

---

## Patrón 4: Supervisor + Workers (Orquestador)

Un agente supervisor planifica y delega tareas a agentes worker que las ejecutan en paralelo o secuencia.

```
┌────────────────────────────────────────────────────┐
│                   SUPERVISOR                       │
│   "Necesito: A (worker1), B (worker2), C (worker3)"│
└───┬──────────────────┬──────────────────┬──────────┘
    │                  │                  │
    ▼                  ▼                  ▼
┌───────┐         ┌────────┐         ┌────────┐
│Worker1│         │Worker2 │         │Worker3 │
│(hace A│         │(hace B)│         │(hace C)│
└───┬───┘         └───┬────┘         └───┬────┘
    │                  │                  │
    └──────────────────┴──────────────────┘
                       │
               ┌───────▼───────┐
               │   SUPERVISOR   │
               │  (integra todo)│
               └───────────────┘
```

### Ejemplo: Agente de Code Review

```
SUPERVISOR: "Revisar el PR #123"
    ├── WORKER 1: Analiza cambios de seguridad
    ├── WORKER 2: Verifica tests y coverage
    ├── WORKER 3: Revisa performance
    └── SUPERVISOR: Integra los 3 reportes → comentario final del PR
```

### Cuándo Usarlo
- Tareas grandes que se pueden paralelizar
- Cuando diferentes partes requieren diferentes contextos/tools
- Para reducir el tamaño del contexto de cada agente individual

---

## Patrón 5: Human-in-the-Loop

El agente pausa y pide confirmación humana en puntos críticos antes de continuar con acciones irreversibles.

```
Agente ejecuta tareas autónomas
         ↓
    ¿Acción de alto riesgo?
         │
    SÍ ──┤──► Pausa
         │    Presenta plan a humano
         │    Espera aprobación
         │         │
         │    ¿Aprobado? ──SÍ──► Continúa
         │         │
         │         NO ──► Ajusta o cancela
         │
    NO ──┤──► Continúa automáticamente
```

### Puntos Típicos de Pausa

```typescript
const HIGH_RISK_ACTIONS = [
  "delete_*",           // eliminar datos
  "deploy_production",  // deploy a prod
  "send_email_blast",   // emails masivos
  "modify_permissions", // cambiar permisos
  "run_migration",      // migraciones de DB
];

async function shouldPause(action: string): Promise<boolean> {
  return HIGH_RISK_ACTIONS.some(pattern =>
    action.match(new RegExp(pattern.replace("*", ".*")))
  );
}
```

### Cuándo Usarlo
- Sistemas que operan en producción
- Cuando los errores tienen consecuencias irreversibles
- Para ganar confianza gradualmente (empieza con más pausas, reduce con el tiempo)
- Entornos regulados donde se requiere auditoría humana

---

## Comparación de Patrones

| Patrón | Autonomía | Complejidad | Mejor para |
|--------|-----------|-------------|-----------|
| ReAct | Alta | Baja | Mayoría de casos |
| Chain of Thought | Media | Baja | Problemas complejos |
| Router | Alta | Media | Múltiples dominios |
| Supervisor | Alta | Alta | Tareas paralelizables |
| Human-in-Loop | Baja | Media | Alta criticidad |

## Los Patrones se Combinan

En sistemas reales usarás varios patrones juntos:

```
Router (clasifica el tipo de tarea)
  └── Supervisor (descompone tareas complejas)
        ├── Worker con ReAct (ejecuta subtareas)
        └── Worker con Human-in-Loop (para acciones críticas)
```

---

## Siguiente

→ [02-multi-agente.md](02-multi-agente.md) — Sistemas multi-agente
