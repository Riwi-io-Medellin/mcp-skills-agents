# 03 — Ejemplo Práctico: Agente Investigador Multi-Paso

## Objetivo

Demostrar cómo un agente usa múltiples herramientas en secuencia (loop ReAct) para investigar un tema y producir un reporte estructurado.

## Lo Que Demuestra

- Loop ReAct: razonar → actuar → observar → iterar
- Uso de múltiples tools en secuencia
- Síntesis de información de múltiples fuentes
- Output estructurado y consistente

---

## El Skill del Agente Investigador

Guarda esto en `.claude/skills/investigador.md` dentro de tu proyecto:

```markdown
---
name: investigador
description: >-
  Investiga un tema a fondo y produce un reporte estructurado con fuentes.
  Actívate cuando el usuario pida "investiga X", "necesito información sobre Y",
  "haz un reporte de Z", "¿qué hay sobre X?", "busca información de Y",
  o cuando se necesite contexto actualizado externo al proyecto.
---

# Agente Investigador

## Proceso

### Fase 1: Planificación (antes de buscar)
1. Descompón el tema en 3-5 ángulos distintos
2. Formula una query específica para cada ángulo
3. Anuncia el plan antes de ejecutar

### Fase 2: Investigación
Para cada ángulo:
1. Ejecuta la búsqueda
2. Lee los snippets y URLs relevantes
3. Anota hallazgos clave con su fuente

### Fase 3: Síntesis
1. Identifica temas comunes entre fuentes
2. Detecta contradicciones o debates activos
3. Evalúa confiabilidad de las fuentes

## Formato del Reporte

# Reporte: [Tema]
*Investigado el [fecha]*

## Resumen Ejecutivo
[3-5 oraciones con lo más importante]

## Hallazgos por Ángulo

### [Ángulo 1]
[Hallazgos con referencias a fuentes [1], [2]]

### [Ángulo 2]
[Hallazgos]

## Fuentes
1. [URL] — [descripción]
2. [URL] — [descripción]

## Limitaciones
[Qué quedó sin investigar o puede estar desactualizado]

## Reglas
- Siempre cita fuentes, nunca inventes datos
- Distingue hechos de opiniones
- Usa mínimo 3 fuentes distintas
- Indica cuando algo es incierto con "aparentemente" o "según X"
```

---

## Conversación de Ejemplo

Con el skill activo en Claude Code:

```
Usuario: "Investiga el estado actual de adopción de MCP en la industria"

Claude (plan):
  "Voy a investigar 4 ángulos:
   1. Definición oficial y origen
   2. Quién lo adopta (empresas/herramientas)
   3. Ecosistema de servers disponibles
   4. Comparación con alternativas"

Claude (ejecuta tools):
  → brave_web_search("Model Context Protocol MCP Anthropic 2025")
  → brave_web_search("MCP servers ecosystem available tools list")
  → brave_web_search("MCP adoption companies IDE integrations")
  → brave_web_search("MCP vs OpenAI tool use protocol comparison")

Claude (sintetiza):
  Produce el reporte completo con fuentes y resumen ejecutivo
```

---

## Siguiente

→ [Módulo 6: Prompts Listos](../06-prompts-listos/prompts.md) — Copia, pega y construye
