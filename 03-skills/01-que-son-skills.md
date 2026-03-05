# 01 — Qué Son los Skills: Anatomía de un SKILL.md

## Skills en Una Frase

> Un Skill es un archivo markdown que enseña a un agente de IA cómo hacer algo específico, activándose automáticamente cuando el contexto lo requiere.

## ¿Por Qué Skills y No Solo Prompts?

| Prompt | Skill |
|--------|-------|
| Lo escribes cada vez | Lo escribes una vez |
| Se pierde al cerrar el chat | Persiste como archivo |
| Solo tú lo usas | Lo comparte tu equipo (o el mundo) |
| No tiene estructura | Tiene metadata, instrucciones, y scripts |
| Requiere que recuerdes invocarlo | Se activa automáticamente por contexto |

## Anatomía de un SKILL.md

```markdown
---
name: mi-skill
description: Descripción que el agente usa para decidir
  cuándo activar este skill. Sé específico y un poco
  "pushy" — incluye triggers claros.
---

# Instrucciones

El contenido markdown que el agente sigue cuando el skill
se activa. Puede incluir:
- Pasos a seguir
- Ejemplos de input/output
- Referencias a archivos auxiliares
- Scripts a ejecutar
```

### El Frontmatter (YAML)

```yaml
---
name: code-review        # Máx 64 chars, lowercase, guiones
description: >-          # Máx 1024 chars — ES LO MÁS IMPORTANTE
  Revisa código buscando bugs, seguridad, performance y
  buenas prácticas. Usa cuando el usuario pida revisar
  código, un PR, o cuando se modifique código existente.
  También actívate con "revisa esto" o "¿está bien mi código?"
dependencies:             # Paquetes necesarios (opcional)
  - python: ["pylint"]
  - node: ["eslint"]
---
```

**Regla de oro para la `description`**: Imagina que le explicas a un compañero nuevo CUÁNDO debería usar este skill. Sé específico sobre los triggers.

### El Body (Markdown)

El cuerpo contiene las instrucciones que el agente sigue. Aquí es donde defines el comportamiento.

## Cómo Descubre el Agente los Skills

El proceso tiene dos fases, como un sistema de "divulgación progresiva":

```
FASE 1 — Escaneo de metadata (siempre activo)
┌────────────────────────────────────┐
│ El agente lee name + description   │
│ de TODOS los skills disponibles    │
│ (esto consume muy pocos tokens)    │
└────────────────┬───────────────────┘
                 │
                 ▼ ¿Hay match con la tarea actual?
                 │
FASE 2 — Carga completa (solo si hay match)
┌────────────────────────────────────┐
│ El agente lee el SKILL.md completo │
│ y cualquier archivo referenciado   │
│ (consume tokens solo cuando se usa)│
└────────────────────────────────────┘
```

Esto es crucial: puedes tener docenas de skills sin impacto en el rendimiento, porque solo se cargan los relevantes.

## Dónde Viven los Skills

### En Claude Code:
```
~/.claude/skills/          # Personales (todos tus proyectos)
.claude/skills/            # De proyecto (se commitean al repo)
```

### En Claude.ai:
Se suben como archivos en la configuración de Skills.

### En la API:
Se envían como parte del request.

## Ejemplo Mínimo Funcional

```markdown
---
name: commit-message
description: Genera mensajes de commit siguiendo Conventional
  Commits. Usa cuando el usuario pida crear un commit, escribir
  un mensaje de commit, o después de hacer cambios en el código.
---

# Genera un Commit Message

Analiza los cambios staged (o los más recientes) y genera un
mensaje siguiendo Conventional Commits:

## Formato
tipo(scope): descripción corta

Cuerpo opcional explicando el POR QUÉ, no el QUÉ.

## Tipos válidos
- feat: nueva funcionalidad
- fix: corrección de bug
- docs: solo documentación
- refactor: reestructuración sin cambio funcional
- test: agregar o corregir tests
- chore: mantenimiento, dependencias

## Ejemplo
feat(auth): add JWT refresh token rotation

Implement automatic token refresh to prevent session
expiration during active use. Refresh tokens are rotated
on each use and old tokens are invalidated.

Closes #234
```

## Siguiente

→ [02-crear-skill.md](02-crear-skill.md) — Crea tu primer Skill paso a paso
