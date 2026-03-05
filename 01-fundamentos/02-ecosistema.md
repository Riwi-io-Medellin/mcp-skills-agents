# 02 — El Ecosistema: MCP vs Skills vs Agents

## Tres Capas, Un Sistema

Cuando construyes con IA, hay tres conceptos que se complementan pero no se reemplazan entre sí:

```
┌─────────────────────────────────────────────────────┐
│                    AGENT                            │
│         (orquesta, decide, actúa)                   │
│                                                     │
│   ┌─────────────────┐    ┌─────────────────────┐   │
│   │     SKILLS      │    │    MCP SERVERS       │   │
│   │  (saber cómo)   │    │  (conectar con qué)  │   │
│   └─────────────────┘    └─────────────────────┘   │
└─────────────────────────────────────────────────────┘
```

Piénsalo así con una analogía de cocina:

- **MCP Server** = La cocina, los ingredientes, los utensilios
- **Skill** = La receta escrita
- **Agent** = El chef que lee la receta y usa la cocina

---

## MCP Server — "El Enchufe"

### ¿Qué es?
Un proceso que expone herramientas, recursos y prompts al agente mediante el protocolo MCP.

### ¿Qué hace?
Conecta al agente con el mundo real: bases de datos, APIs, sistemas de archivos, servicios externos.

### Cuándo construir uno:
- Cuando quieres que la IA acceda a un servicio o sistema externo
- Cuando quieres que múltiples IAs / agentes usen la misma integración
- Cuando la integración requiere credenciales o lógica compleja

### Ejemplos reales:
```
filesystem-mcp    → Lee y escribe archivos del sistema
github-mcp        → Maneja repos, PRs, issues
postgres-mcp      → Consulta y modifica una base de datos
slack-mcp         → Envía mensajes, lee canales
browser-mcp       → Controla un navegador web
```

### Analogía técnica:
> MCP Server : Agente IA  =  Driver de impresora : Sistema Operativo

---

## Skill — "El Libro de Recetas"

### ¿Qué es?
Un archivo Markdown con frontmatter YAML que enseña al agente cómo hacer algo específico.

### ¿Qué hace?
Da instrucciones, contexto, y patrones de comportamiento que el agente sigue cuando el skill se activa.

### Cuándo crear uno:
- Cuando quieres estandarizar cómo el agente hace algo
- Cuando tienes un proceso repetitivo que el agente debe seguir
- Cuando quieres compartir "know-how" entre proyectos o equipo

### Ejemplos reales:
```
commit-message.md    → Genera commits en Conventional Commits
code-review.md       → Revisa código con criterios específicos
pr-description.md    → Genera descripciones de PR profesionales
debug-flow.md        → Proceso paso a paso para debuggear
sprint-planning.md   → Formato de planning del equipo
```

### Analogía técnica:
> Skill : Agente IA  =  Runbook : Ingeniero de DevOps

---

## Agent — "El Chef"

### ¿Qué es?
Un sistema autónomo que usa un LLM para razonar, planear y ejecutar tareas usando herramientas.

### ¿Qué hace?
Orquesta tareas complejas: decide qué herramientas usar, en qué orden, cómo manejar errores, cuándo pedir ayuda.

### Cuándo diseñar uno:
- Cuando la tarea requiere múltiples pasos y decisiones
- Cuando el flujo no es completamente predecible
- Cuando quieres automatización que se adapta

### Ejemplos reales:
```
Code Review Agent     → Analiza PR, comenta, sugiere, aprueba/rechaza
Onboarding Agent      → Configura accesos, genera guía, asigna tareas
Research Agent        → Busca, filtra, sintetiza, produce reporte
Deploy Agent          → Verifica tests, despliega, monitorea, rollback
```

### Analogía técnica:
> Agent : LLM  =  Empleado autónomo : Cerebro humano con herramientas

---

## La Tabla de Decisión

| Quiero... | Usar... |
|-----------|---------|
| Conectar la IA con GitHub | MCP Server |
| Que la IA genere commits bien formateados | Skill |
| Automatizar el proceso completo de code review | Agent |
| Que la IA consulte mi base de datos | MCP Server |
| Que la IA siga mi proceso de debugging | Skill |
| Que la IA resuelva bugs end-to-end solo | Agent |
| Wrapper de una API existente | MCP Server |
| Estándares de código del equipo | Skill |
| Pipeline de CI/CD inteligente | Agent |

## Se Usan Juntos, No Se Reemplazan

```
Un Agent de Code Review típico:

AGENT
├── usa SKILL: code-review.md (qué criterios aplicar)
├── usa MCP: github-mcp (leer PR, comentar, aprobar)
├── usa MCP: sonarqube-mcp (métricas de calidad)
└── usa SKILL: pr-feedback-style.md (cómo escribir feedback)
```

El agente **decide** qué hacer. Los skills le dicen **cómo** hacerlo. Los MCPs le dan los **medios** para hacerlo.

---

## Siguiente

→ [03-arquitectura.md](03-arquitectura.md) — Arquitectura Host → Client → Server
