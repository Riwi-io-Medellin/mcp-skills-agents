# 03 — Patrones Avanzados y Composición de Skills

## Patrón 1: Skill con Script Bundled

Cuando el skill necesita ejecutar lógica que va más allá de instrucciones de texto, puedes incluir un script ejecutable dentro de la carpeta del skill.

```
skills/
└── analizar-dependencias/
    ├── SKILL.md          ← instrucciones para el agente
    ├── analyze.py        ← script que el agente ejecuta
    └── reference/
        └── severity.md   ← referencia que el agente puede leer
```

```markdown
---
name: analizar-dependencias
description: >-
  Analiza las dependencias del proyecto buscando vulnerabilidades,
  versiones desactualizadas, y problemas de licencia. Actívate cuando
  el usuario pregunte por dependencias, "¿hay vulnerabilidades?",
  "¿están actualizados los paquetes?" o antes de hacer un release.
dependencies:
  - python: ["pip-audit", "packaging"]
---

# Analizar Dependencias del Proyecto

## Proceso

1. Detecta el tipo de proyecto (node/python/ambos)
2. Ejecuta el script de análisis:
   ```bash
   python .claude/skills/analizar-dependencias/analyze.py
   ```
3. Lee el output y clasifica los problemas por severidad
   (ver reference/severity.md para criterios)
4. Presenta un resumen con acciones recomendadas

## Output Esperado

Para cada vulnerabilidad encontrada:
- Nombre del paquete y versión actual
- Severidad (ver severity.md)
- Versión segura disponible
- Comando de actualización
```

---

## Patrón 2: Skill de Divulgación Progresiva

Para skills con mucho contenido, usa referencias a archivos auxiliares que solo se cargan cuando son necesarios.

```markdown
---
name: arquitectura-decisiones
description: >-
  Documenta decisiones de arquitectura usando ADRs (Architecture Decision
  Records). Actívate cuando se tome una decisión técnica importante,
  se evalúen alternativas, o el usuario pida "documenta esta decisión",
  "crea un ADR", "registra la decisión sobre X".
---

# Architecture Decision Records (ADR)

## Cuándo Crear un ADR
- Decisión técnica con impacto significativo
- Evaluación de dos o más alternativas
- Cambio que afecta a múltiples equipos

## Proceso
1. Usa la plantilla en `reference/adr-template.md`
2. Guarda en `docs/adr/NNNN-titulo-corto.md`
3. Actualiza el índice en `docs/adr/README.md`

## Referencia de Plantilla
→ Lee `.claude/skills/arquitectura-decisiones/reference/adr-template.md`
  para la estructura exacta y ejemplos de cada sección.
```

El archivo `reference/adr-template.md` contiene la plantilla completa. El agente solo lo lee cuando lo necesita activamente.

---

## Patrón 3: Skill de Validación / Checklist

Perfecto para procesos que requieren verificar múltiples condiciones antes de una acción.

```markdown
---
name: pre-deploy-checklist
description: >-
  Ejecuta el checklist de pre-deploy antes de hacer un release a producción.
  Actívate cuando el usuario diga "voy a deployar", "preparar el release",
  "checklist de deploy", "¿está listo para producción?", o cuando se
  complete la rama de release.
---

# Pre-Deploy Checklist

## Instrucciones
Verifica cada ítem en orden. Si alguno falla, detente y reporta el problema
antes de continuar. No omitas pasos aunque "parezca obvio".

## Checklist

### Código
- [ ] Todos los tests pasan: `npm test`
- [ ] Sin errores de TypeScript: `npm run typecheck`
- [ ] Sin issues de lint: `npm run lint`
- [ ] Coverage >= 80%: `npm run coverage`

### Seguridad
- [ ] Sin secrets en el código: `git grep -i "api_key\|password\|secret"`
- [ ] Variables de entorno documentadas en `.env.example`
- [ ] Dependencias sin vulnerabilidades críticas: `npm audit --audit-level=high`

### Base de Datos
- [ ] Migrations son reversibles (tienen `down`)
- [ ] Migrations probadas en staging
- [ ] Backup de producción confirmado

### Comunicación
- [ ] CHANGELOG.md actualizado
- [ ] Equipo notificado en #deploys de Slack
- [ ] Feature flags configurados si aplica

## Reporte Final
Presenta un resumen: ✅ N checks pasados, ❌ M checks fallidos.
Si todo pasa: "Listo para deploy 🚀"
Si hay fallos: "No listo para deploy. Corrige: [lista de problemas]"
```

---

## Patrón 4: Skill de Contexto de Proyecto

Un skill especial que le da al agente contexto permanente sobre tu proyecto específico.

```markdown
---
name: contexto-proyecto
description: >-
  Contexto y convenciones del proyecto MiApp. Actívate en TODA interacción
  relacionada con código de este proyecto. Contiene el stack técnico,
  convenciones de nomenclatura, estructura de carpetas, y reglas del equipo.
  Es el skill base que siempre debe estar activo.
---

# Contexto del Proyecto: MiApp

## Stack Técnico
- **Frontend**: Next.js 14, TypeScript, Tailwind CSS, shadcn/ui
- **Backend**: Node.js, Fastify, Prisma + PostgreSQL
- **Testing**: Vitest, Playwright para E2E
- **Deploy**: Vercel (frontend) + Railway (backend)

## Convenciones de Nomenclatura
- Componentes React: PascalCase (`UserProfile.tsx`)
- Hooks: camelCase con prefijo `use` (`useAuthState.ts`)
- Utilities: camelCase (`formatDate.ts`)
- Tipos/Interfaces: PascalCase con sufijo type (`UserType`, `ApiResponseType`)
- Variables de entorno: SCREAMING_SNAKE_CASE

## Estructura de Carpetas
```
src/
├── app/          ← Next.js App Router
├── components/
│   ├── ui/       ← componentes base (shadcn)
│   └── features/ ← componentes de negocio
├── lib/          ← utilities compartidas
├── hooks/        ← custom hooks
├── types/        ← TypeScript types
└── server/       ← lógica de servidor (Fastify)
    ├── routes/
    ├── services/
    └── db/
```

## Reglas del Equipo
- Commits en Conventional Commits (feat, fix, docs, refactor, test, chore)
- PRs deben tener descripción y referencia a ticket de Linear
- No merges a main sin code review de al menos 1 persona
- Tests requeridos para toda lógica de negocio nueva
- `console.log` solo en desarrollo, nunca en producción (usar logger)

## Comandos del Proyecto
```bash
npm run dev        # Inicia el servidor de desarrollo
npm run test       # Ejecuta tests unitarios
npm run e2e        # Ejecuta tests E2E con Playwright
npm run db:migrate # Aplica migrations de Prisma
npm run db:studio  # Abre Prisma Studio
```
```

Este tipo de skill se activa virtualmente siempre y establece el contexto base para todos los demás skills.

---

## Patrón 5: Composición de Skills

Los skills se pueden referencia entre sí para construir comportamientos compuestos.

```markdown
---
name: feature-completa
description: >-
  Implementa una feature completa de principio a fin: código, tests,
  documentación y PR. Actívate cuando el usuario pida implementar una
  feature nueva de forma completa o end-to-end.
---

# Implementar Feature Completa

## Proceso (en orden)

### 1. Planear
Lee el contexto del proyecto (skill: contexto-proyecto)
Entiende los requisitos antes de escribir código.

### 2. Implementar
- Sigue las convenciones del proyecto
- Crea los archivos necesarios según la estructura

### 3. Testear
Aplica el proceso del skill `write-tests` para:
- Tests unitarios de la lógica nueva
- Tests de integración si hay API

### 4. Documentar
- Actualiza el README si hay cambios en el setup
- Documenta funciones públicas con JSDoc

### 5. Commit y PR
- Usa el skill `commit-message` para el mensaje
- Usa el skill `pr-description` para la descripción del PR

## Criterios de "Completo"
- [ ] Código funciona según los requisitos
- [ ] Tests pasan (`npm test`)
- [ ] Sin errores de TypeScript
- [ ] PR creado con descripción clara
```

---

## Cuándo NO Usar un Skill

- Cuando la tarea es única y no se va a repetir
- Cuando las instrucciones son tan cortas que caben en el prompt
- Cuando el comportamiento varía demasiado según el contexto
- Cuando ya existe un skill que cubre el caso

---

## Siguiente

→ [Módulo 4: Agents](../04-agents/01-patrones-agentes.md) — Patrones de diseño para agentes autónomos
