# 02 — Crea Tu Primer Skill Paso a Paso

## El Proceso en 4 Pasos

```
1. Identifica el comportamiento que quieres estandarizar
2. Escribe el frontmatter (name + description)
3. Escribe el body (instrucciones + ejemplos)
4. Prueba con triggers reales
```

---

## Paso 1 — Identifica el Comportamiento

Hazte estas preguntas:

- ¿Qué hago repetidamente que podría delegar al agente?
- ¿Hay algún proceso en mi equipo que todos deberían seguir igual?
- ¿Hay algo que el agente hace mal o inconsistente ahora?

**Ejemplos de candidatos buenos para Skills:**
- Formato de mensajes de commit
- Cómo escribir tests en tu stack
- Proceso de debug de tu aplicación
- Cómo estructurar una PR
- Estilo de código específico del equipo
- Formato de reportes o documentación

---

## Paso 2 — El Frontmatter

El frontmatter YAML es la parte más crítica del skill. La `description` determina si el agente lo activa o no.

### Template Base

```yaml
---
name: nombre-del-skill
description: >-
  [Qué hace este skill en una frase clara.]
  Úsalo cuando [trigger 1], cuando [trigger 2],
  o cuando el usuario diga "[frase típica 1]" o "[frase típica 2]".
  También actívate si [condición contextual].
---
```

### Reglas para el `name`

```
✅ commit-message
✅ code-review-python
✅ pr-description
❌ CommitMessage      (no CamelCase)
❌ commit message     (no espacios)
❌ este-es-un-nombre-de-skill-muy-largo-que-supera-los-64-caracteres  (max 64)
```

### Reglas para la `description`

1. **Máximo 1024 caracteres** — cuéntalos, el límite es real
2. **Incluye triggers explícitos** — frases que el usuario podría escribir
3. **Incluye condiciones contextuales** — cuándo activarse sin que el usuario lo pida
4. **Sé "pushy"** — si hay duda, el agente debe activarlo

```yaml
# ❌ Demasiado vaga
description: Ayuda con commits de git.

# ✅ Clara y accionable
description: >-
  Genera mensajes de commit siguiendo Conventional Commits (feat, fix, docs,
  refactor, test, chore). Actívate cuando el usuario pida crear un commit,
  escribir un mensaje de commit, o diga "commitea esto", "¿cómo hago el commit?",
  "git commit". También actívate automáticamente después de hacer cambios en
  el código si el usuario indica que terminó una tarea.
```

---

## Paso 3 — El Body

El body es el markdown que el agente lee cuando el skill se activa.

### Estructura Recomendada

```markdown
# [Nombre del Skill]

## Contexto / Cuándo Aplica
[Una o dos frases de por qué existe este skill]

## Proceso
[Los pasos que el agente debe seguir]

1. Paso uno
2. Paso dos
3. Paso tres

## Reglas / Criterios
- Regla importante 1
- Regla importante 2

## Formato de Output
[Cómo debe verse el resultado]

## Ejemplos

### Ejemplo 1: [Caso común]
Input: ...
Output: ...

### Ejemplo 2: [Otro caso]
Input: ...
Output: ...
```

### Qué incluir y qué no

| Incluir | Evitar |
|---------|--------|
| Pasos concretos | Explicaciones filosóficas largas |
| Ejemplos de input/output | Teoría que el agente ya sabe |
| Reglas de tu equipo/proyecto | Repetir lo que dice la description |
| Referencias a archivos del repo | Información desactualizada |
| Comandos exactos a ejecutar | Instrucciones ambiguas |

---

## Ejemplo Completo: Skill de Tests

Vamos a crear un skill que enseña al agente cómo escribir tests en tu proyecto.

```markdown
---
name: write-tests
description: >-
  Escribe tests unitarios e integración para código TypeScript/JavaScript
  usando Vitest. Actívate cuando el usuario pida "escribe los tests",
  "agrega tests a esto", "crea los unit tests", o cuando se cree nueva
  funcionalidad y los tests estén ausentes. También actívate si el usuario
  menciona coverage o pruebas.
dependencies:
  - node: ["vitest", "@testing-library/jest-dom"]
---

# Escribir Tests con Vitest

## Stack de Testing
- **Framework**: Vitest (compatible con Jest)
- **Assertions**: expect de Vitest
- **Mocks**: vi.fn(), vi.spyOn(), vi.mock()

## Proceso

1. Identifica el archivo a testear y sus dependencias externas
2. Crea el archivo de test en la misma carpeta con sufijo `.test.ts`
3. Mockea todas las dependencias externas (DB, APIs, servicios)
4. Escribe tests que cubran:
   - El caso feliz (happy path)
   - Casos edge (valores límite, nulls, arrays vacíos)
   - Casos de error (errores esperados)

## Estructura del Archivo de Test

```typescript
import { describe, it, expect, vi, beforeEach } from "vitest";
import { funcionATestear } from "./mi-archivo";

describe("nombreDeLaFuncion", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should [comportamiento esperado] when [condición]", async () => {
    // Arrange
    const input = ...;
    // Act
    const result = await funcionATestear(input);
    // Assert
    expect(result).toEqual(...);
  });
});
```

## Reglas del Proyecto

- Nombra los tests con "should ... when ..."
- Un assert por test cuando sea posible
- Usa `describe` para agrupar por función
- Mockea siempre: fetch, fs, DB, fechas (vi.setSystemTime)
- NO uses `any` en los tests

## Ejemplo

Función a testear:
```typescript
export async function getUserById(id: string): Promise<User | null> {
  const user = await db.query("SELECT * FROM users WHERE id = $1", [id]);
  return user.rows[0] ?? null;
}
```

Test generado:
```typescript
import { describe, it, expect, vi } from "vitest";
import { getUserById } from "./users";
import { db } from "./db";

vi.mock("./db");

describe("getUserById", () => {
  it("should return user when id exists", async () => {
    vi.mocked(db.query).mockResolvedValue({ rows: [{ id: "1", name: "Ana" }] });
    const result = await getUserById("1");
    expect(result).toEqual({ id: "1", name: "Ana" });
  });

  it("should return null when user not found", async () => {
    vi.mocked(db.query).mockResolvedValue({ rows: [] });
    const result = await getUserById("999");
    expect(result).toBeNull();
  });
});
```
---
```

---

## Paso 4 — Dónde Guardar y Cómo Probar

### Guardar el Skill

```bash
# Personal (disponible en todos tus proyectos)
~/.claude/skills/write-tests.md

# De proyecto (committear al repo)
.claude/skills/write-tests.md
```

### Probar el Skill

Abre Claude Code en tu proyecto y di alguno de los triggers:

```
"Escribe los tests para src/users.ts"
"Agrega tests a esta función"
"Crea los unit tests del servicio de autenticación"
```

Si el skill no se activa, ajusta la `description` para incluir el trigger exacto que usaste.

---

## Siguiente

→ [03-patrones.md](03-patrones.md) — Patrones avanzados y composición de Skills
