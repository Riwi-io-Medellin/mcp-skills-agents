# 🎯 Prompts Listos para Construir

> Copia, pega en cualquier agente dev (Claude Code, Cursor, Copilot), y construye.

---

## Prompt 1: Crear un MCP Server desde cero

```
Crea un MCP Server en TypeScript con las siguientes especificaciones:

NOMBRE: [nombre-del-servidor]
PROPÓSITO: [qué hace]
TOOLS:
  - [nombre_tool_1]: [descripción + parámetros]
  - [nombre_tool_2]: [descripción + parámetros]

REQUISITOS TÉCNICOS:
- Usa @modelcontextprotocol/sdk (última versión)
- Usa Zod para validación de schemas
- Transporte STDIO
- TypeScript con target ES2022, module Node16
- NUNCA uses console.log (solo console.error para logging)
- Incluye manejo de errores en cada tool handler
- Cada tool debe tener una descripción detallada que explique
  CUÁNDO usarla y QUÉ retorna

ESTRUCTURA:
- src/index.ts (servidor principal)
- package.json (con type: "module" y script de build)
- tsconfig.json
- README.md con instrucciones de setup y configuración para
  Claude Desktop

Genera TODOS los archivos completos y funcionales.
```

### Ejemplo llenado:

```
Crea un MCP Server en TypeScript con las siguientes especificaciones:

NOMBRE: bookmarks-mcp
PROPÓSITO: Gestiona bookmarks/favoritos del usuario con tags y búsqueda
TOOLS:
  - add_bookmark: Agrega un bookmark (url, title, tags[], notes?)
  - search_bookmarks: Busca por texto en título, tags, o notas
  - list_by_tag: Lista todos los bookmarks con un tag específico
  - delete_bookmark: Elimina un bookmark por ID

REQUISITOS TÉCNICOS:
- Usa @modelcontextprotocol/sdk
- Usa Zod para validación
- Almacenamiento con better-sqlite3
- Transporte STDIO
- TypeScript ES2022, Node16
- NUNCA console.log, solo console.error
- Manejo de errores robusto
- Descripciones detalladas de cuándo usar cada tool

ESTRUCTURA:
- src/index.ts (servidor + tools)
- src/db.ts (capa de base de datos)
- package.json, tsconfig.json
- README.md con setup completo

Genera TODOS los archivos completos.
```

---

## Prompt 2: Crear un Skill

```
Crea un Skill para Claude con las siguientes especificaciones:

NOMBRE: [nombre-del-skill] (lowercase, guiones, max 64 chars)
PROPÓSITO: [qué enseña al agente a hacer]
TRIGGERS: [cuándo debe activarse — sé específico con frases del usuario]

CONTENIDO DEL SKILL:
- [Criterio/regla 1]
- [Criterio/regla 2]
- [Paso 1 del proceso]
- [Paso 2 del proceso]

FORMATO DE OUTPUT esperado:
[Describe cómo debe verse el resultado]

REQUISITOS:
- El frontmatter YAML debe tener name y description
- La description debe ser "pushy" — incluir sinónimos y triggers
  claros para que el agente lo active fácilmente
- El body no debe exceder 500 líneas
- Incluir al menos 2 ejemplos de input/output
- Si necesita archivos auxiliares, usar estructura de carpetas
  con divulgación progresiva

Genera el archivo SKILL.md completo.
```

### Ejemplo llenado:

```
Crea un Skill para Claude con las siguientes especificaciones:

NOMBRE: pr-description
PROPÓSITO: Genera descripciones de Pull Request profesionales
TRIGGERS:
  - "crea el PR", "escribe la descripción del PR"
  - "abre un pull request", "PR description"
  - Después de completar una feature/fix

CONTENIDO DEL SKILL:
- Analizar los commits y cambios del branch actual
- Estructura: título, resumen, cambios, testing, screenshots
- Seguir Conventional Commits para el título
- Incluir checklist de review
- Mencionar breaking changes si los hay

FORMATO DE OUTPUT:
Markdown listo para pegar en GitHub/GitLab

REQUISITOS:
- Frontmatter con name y description pushy
- Body bajo 500 líneas
- 2 ejemplos: feature PR y bugfix PR
- Estructura de carpeta simple (solo SKILL.md)

Genera el archivo SKILL.md completo.
```

---

## Prompt 3: Diseñar un Sistema Multi-Agente

```
Diseña un sistema multi-agente para el siguiente caso de uso:

OBJETIVO: [qué debe lograr el sistema]
CONTEXTO: [industria, equipo, restricciones]

Para cada agente define:
1. Nombre y rol
2. Tools/MCPs que necesita
3. Skills que debe tener
4. Input que recibe y output que produce

REQUISITOS DE DISEÑO:
- Elige el patrón de orquestación más apropiado:
  (secuencial, router, supervisor, paralelo, handoff)
- Justifica por qué ese patrón
- Define cómo se comunican los agentes entre sí
- Define el manejo de errores y fallbacks
- Define cómo medir el éxito del sistema

Genera:
1. Diagrama de arquitectura (Mermaid o ASCII)
2. Descripción de cada agente
3. Flujo de datos paso a paso
4. SKILL.md del agente principal (si aplica)
5. Pseudocódigo de la orquestación
```

### Ejemplo llenado:

```
Diseña un sistema multi-agente para el siguiente caso de uso:

OBJETIVO: Automatizar el onboarding de nuevos developers
CONTEXTO: Startup de 50 personas, stack TypeScript, monorepo

Para cada agente define:
1. Nombre y rol
2. Tools/MCPs que necesita
3. Skills que debe tener
4. Input/output

REQUISITOS:
- Patrón más apropiado para un flujo que tiene pasos
  definidos pero requiere personalización por developer
- Los agentes deben: configurar accesos, generar guía
  personalizada del codebase, asignar primer ticket,
  y hacer follow-up a los 3 días
- Manejo de errores: si un acceso falla, notificar al
  team lead por Slack
- Métrica de éxito: tiempo hasta primer PR del nuevo dev

Genera arquitectura, descripciones, flujo, skill, y pseudocódigo.
```

---

## Prompt 4: Convertir una API Existente a MCP Server

```
Tengo esta API REST existente y quiero exponerla como MCP Server:

API BASE URL: [url]
ENDPOINTS:
  - [METHOD] [/ruta] — [descripción]
    Request: [body/params]
    Response: [estructura]
  - [repetir para cada endpoint]

AUTENTICACIÓN: [tipo — API key, OAuth, etc.]

Crea un MCP Server en TypeScript que:
1. Wrappea cada endpoint como un MCP Tool
2. Maneja la autenticación (API key en env vars)
3. Transforma las respuestas en formato legible para el LLM
4. Incluye manejo de errores HTTP (4xx, 5xx)
5. Las descripciones de los tools expliquen claramente
   cuándo y por qué usarlos

IMPORTANTE:
- La API key NUNCA debe estar hardcodeada
- Usa variables de entorno con dotenv
- Cada tool description debe ser útil para que el LLM
  decida cuándo usarlo
- Transforma JSON responses en texto legible cuando tenga sentido

Genera el código completo.
```

---

## Prompt 5: Crear un Skill con Script Bundled

```
Crea un Skill que incluya un script ejecutable:

NOMBRE: [nombre]
PROPÓSITO: [qué hace]
LENGUAJE DEL SCRIPT: [Python / TypeScript / Bash]
QUÉ HACE EL SCRIPT: [descripción de la funcionalidad]

ESTRUCTURA:
skill-name/
├── SKILL.md          # Instrucciones para el agente
├── script.[ext]      # Script ejecutable
└── reference/        # (opcional) archivos de referencia
    └── config.md

REQUISITOS:
- SKILL.md debe referenciar el script con ruta relativa
- El script debe recibir parámetros por CLI args
- El script debe imprimir output a stdout (parseable)
- SKILL.md debe incluir instrucciones claras de cuándo
  ejecutar el script y cómo interpretar su output
- Incluir manejo de errores en el script
- Listar dependencias en el frontmatter

Genera TODOS los archivos completos.
```

---

## Prompt 6: Prompt para el Training Mismo

```
Estoy preparando un training sobre MCP, Skills y Agents para
developers. Necesito que generes [tipo de material]:

AUDIENCIA: [nivel — junior, mid, senior]
DURACIÓN: [tiempo del módulo]
TEMA ESPECÍFICO: [tema]

El material debe:
- Empezar con el POR QUÉ (el problema que resuelve)
- Incluir diagramas ASCII o Mermaid para conceptos
- Tener código funcional que se pueda ejecutar
- Incluir al menos 1 ejercicio hands-on
- Terminar con un "challenge" que el participante
  resuelva aplicando lo aprendido
- Usar español pero términos técnicos en inglés

Formato: Markdown listo para un repositorio.
```

---

## Tips para Usar Estos Prompts

1. **Sé específico**: Mientras más detalle des, mejor resultado
2. **Itera**: Usa el primer resultado como base y refina
3. **Combina**: Puedes usar el Prompt 1 para crear el MCP, luego el Prompt 2 para crear el Skill que lo usa
4. **Testea**: Siempre prueba el código generado con MCP Inspector antes de conectar a un IDE
5. **Versiona**: Commitea tus skills y MCP servers — son código como cualquier otro
