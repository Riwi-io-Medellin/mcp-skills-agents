# 02 — Ejemplo Práctico: Skill de Code Review Automático

## Objetivo

Crear un Skill que enseñe al agente a hacer code reviews con criterios específicos del equipo.

---

## El Archivo SKILL.md Completo

Guarda esto en `.claude/skills/code-review.md` (de proyecto) o `~/.claude/skills/code-review.md` (personal):

```markdown
---
name: code-review
description: >-
  Realiza code review completo de código, funciones, archivos o PRs.
  Actívate cuando el usuario pida "revisa este código", "haz code review",
  "¿está bien escrito esto?", "revisa el PR", "¿hay bugs aquí?",
  "¿hay problemas de seguridad?", "¿cómo mejorarías esto?",
  o cuando se modifique código existente y se solicite feedback.
  También actívate con "LGTM?" o "¿se puede mergear?".
---

# Code Review

## Proceso de Review

Revisa el código en este orden de prioridad:

### 1. Seguridad (Crítico)
- Inyección SQL / NoSQL — ¿parámetros sanitizados?
- XSS — ¿outputs escapados en HTML?
- Secrets hardcodeados — API keys, passwords, tokens
- Validación de inputs — ¿se valida TODO lo que viene de fuera?
- Autenticación/Autorización — ¿se verifica que el usuario puede hacer esto?
- Exposición de datos sensibles en logs o responses

### 2. Correctitud Funcional (Alto)
- ¿El código hace lo que dice que hace?
- ¿Maneja casos edge? (null, undefined, array vacío, string vacío)
- ¿Hay race conditions en código async?
- ¿El manejo de errores es correcto? ¿No se tragan excepciones?
- ¿Las condiciones booleanas son correctas? (== vs ===)

### 3. Performance (Medio)
- Consultas N+1 en loops (DB calls dentro de loops)
- Operaciones O(n²) que podrían ser O(n)
- Recursos no liberados (conexiones, file handles)
- Datos innecesariamente cargados en memoria

### 4. Mantenibilidad (Medio)
- Funciones largas (>50 líneas, considera dividir)
- Nombres poco descriptivos de variables/funciones
- Código duplicado que podría extraerse
- Comentarios que explican QUÉ en vez de POR QUÉ
- Magic numbers/strings sin constantes nombradas

### 5. Tests (Según Context)
- ¿Hay tests para la nueva funcionalidad?
- ¿Los tests prueban comportamiento, no implementación?
- ¿Están cubiertos los casos edge?

## Formato del Review

Para cada problema encontrado:

```
🔴 [CRÍTICO] | 🟡 [ADVERTENCIA] | 🔵 [SUGERENCIA]

**Línea X — Título corto del problema**
Explicación del problema y por qué importa.

```código problemático```

✅ Sugerencia de corrección:
```código mejorado```
```

## Al Final del Review

Proporciona:
1. **Veredicto**: ✅ Aprobado | ⚠️ Aprobado con cambios menores | ❌ Requiere cambios
2. **Resumen**: N críticos, M advertencias, K sugerencias
3. **Top 3 prioridades** si hay muchos problemas

## Tono

- Constructivo, no personal ("el código" no "tú")
- Explica el POR QUÉ de cada observación
- Reconoce cuando algo está bien hecho
- Diferencia entre obligatorio y opcional claramente
```

---

## Ejemplo de Review Generado

Dado este código:

```typescript
app.get('/users/:id', async (req, res) => {
  const query = `SELECT * FROM users WHERE id = ${req.params.id}`;
  const result = await db.query(query);
  console.log('User data:', result.rows[0]);
  res.json(result.rows[0]);
});
```

El agente con el skill activo produce:

---

**Code Review — GET /users/:id**

🔴 **[CRÍTICO] Línea 2 — Inyección SQL**

La interpolación directa de `req.params.id` en la query permite inyección SQL. Un atacante puede enviar `1; DROP TABLE users; --` como ID.

```typescript
// ❌ Vulnerable
const query = `SELECT * FROM users WHERE id = ${req.params.id}`;

// ✅ Usar parámetros preparados
const result = await db.query("SELECT * FROM users WHERE id = $1", [req.params.id]);
```

🟡 **[ADVERTENCIA] Línea 3 — Datos sensibles en logs**

`console.log` con datos de usuario puede exponer información sensible en logs de producción (email, hash de contraseña, datos personales).

```typescript
// ❌ Expone datos de usuario
console.log('User data:', result.rows[0]);

// ✅ Log solo el ID, nunca los datos
console.log('User fetched:', req.params.id);
```

🟡 **[ADVERTENCIA] Líneas 2-4 — Sin manejo de errores**

Si la query falla, el servidor devuelve un 500 sin información útil y potencialmente con stack trace expuesto.

```typescript
// ✅ Con manejo de errores
try {
  const result = await db.query("SELECT * FROM users WHERE id = $1", [req.params.id]);
  if (!result.rows[0]) return res.status(404).json({ error: "User not found" });
  res.json(result.rows[0]);
} catch (error) {
  console.error('DB error:', error);
  res.status(500).json({ error: "Internal server error" });
}
```

🔵 **[SUGERENCIA] Línea 1 — Sin validación del parámetro ID**

Sería útil validar que el ID tiene el formato esperado antes de la query.

---

**Veredicto: ❌ Requiere cambios**
- 1 crítico (inyección SQL — bloqueante)
- 2 advertencias (logs + error handling)
- 1 sugerencia

**Top prioridades**: Primero corrige la inyección SQL, luego el manejo de errores.

---

---

## Cómo Usar el Skill

Una vez guardado el archivo, en Claude Code:

```
"Revisa src/routes/users.ts"
"Haz code review de esta función"
"¿Hay problemas de seguridad en este código?"
```

El agente leerá el skill y aplicará exactamente esos criterios y ese formato.

---

## Siguiente

→ [03-agente-investigador.md](03-agente-investigador.md) — Agente investigador multi-paso
