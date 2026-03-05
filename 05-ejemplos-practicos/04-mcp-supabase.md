# 04 — Conectar Supabase a Antigravity via MCP Oficial

> Guía paso a paso para agregar el MCP oficial de Supabase directamente desde el MCP Store de Antigravity. Sin código, sin configuración manual de JSON.

---

## Qué Vamos a Hacer

1. Abrir el MCP Store desde el panel de Antigravity
2. Buscar e instalar el MCP oficial de Supabase
3. Generar un Access Token en el dashboard de Supabase
4. Conectar y verificar que los tools están disponibles

**Tiempo estimado**: 5 minutos

---

## Por Qué Supabase + MCP

El MCP oficial de Supabase le da al agente acceso directo a tu base de datos en la nube sin que tengas que escribir un solo cliente SQL. Con él, el agente puede:

- **Consultar** tablas y vistas en lenguaje natural
- **Ejecutar SQL** arbitrario de forma segura
- **Gestionar el esquema** (crear tablas, columnas, índices)
- **Administrar Edge Functions** y configuraciones del proyecto
- **Leer la configuración** del proyecto (URL, anon key, etc.)

Todo esto sin salir de la conversación con el agente.

---

## Paso 1 — Abrir el Panel de MCP Servers

En Antigravity, haz clic en los tres puntos `···` del panel **Agent** (esquina superior derecha) y selecciona **MCP Servers**.

![Menú MCP Servers en el panel Agent](img/1.png)

---

## Paso 2 — Buscar Supabase en el MCP Store

Se abrirá el **MCP Store**. En la barra de búsqueda escribe `supabase`.

Verás el MCP oficial de Supabase con la descripción:
> *"Connect your Supabase projects to AI assistants. This MCP server allows managing..."*

![Búsqueda de Supabase en el MCP Store](img/2.png)

---

## Paso 3 — Instalar el MCP de Supabase

Haz clic en el resultado. Verás la ficha del MCP con el botón **Install**.

La descripción completa explica exactamente qué puede hacer:

> *"Connect your Supabase projects to AI assistants. This MCP server allows managing tables, fetching config, executing SQL queries, managing edge functions, and working with database schema in your Supabase projects."*

Haz clic en **Install**.

![Ficha del MCP de Supabase con botón Install](img/3.png)

---

## Paso 4 — Ingresar el Access Token

Al hacer clic en **Install**, aparece un modal pidiendo el **Supabase Access Token**.

![Modal solicitando el Supabase Access Token](img/4.png)

Este token es tu credencial personal de Supabase. En el siguiente paso se explica cómo generarlo.

---

## Paso 5 — Generar el Access Token en Supabase

Ve a tu cuenta de Supabase:

👉 [https://supabase.com/dashboard/account/tokens](https://supabase.com/dashboard/account/tokens)

Verás la sección **Access Tokens**. Si no tienes ninguno, aparecerá vacío.

![Sección Access Tokens en el dashboard de Supabase (vacío)](img/5.png)

Haz clic en **Generate new token**, ponle un nombre descriptivo (ej: `antigravity-mcp`) y confirma.

---

## Paso 6 — Copiar el Token y Pegar en Antigravity

Una vez generado, Supabase te mostrará el token **una sola vez**. Cópialo inmediatamente.

![Token generado exitosamente — cópialo ahora](img/6.png)

> ⚠️ **Importante**: el token empieza con `sbp_`. Una vez que cierres este modal, Supabase **no lo volverá a mostrar**. Si lo pierdes, tendrás que generar uno nuevo.

Pega el token en el campo **Supabase Access Token** del modal de Antigravity y haz clic en **Save**.

---

## Verificar la Conexión

Una vez guardado, el MCP de Supabase aparecerá activo en tu lista de MCP Servers. Para confirmar que funciona, prueba estos comandos directamente en el chat:

```
"Lista los proyectos de Supabase que tengo"
"¿Cuáles son las tablas del proyecto X?"
"Ejecuta: SELECT COUNT(*) FROM users en el proyecto X"
```

El agente usará automáticamente los tools del MCP para responder.

---

## Tools Disponibles

Una vez conectado, el agente tiene acceso a estos tools de Supabase:

| Tool | Qué hace |
|------|----------|
| `list_projects` | Lista todos tus proyectos de Supabase |
| `get_project` | Obtiene detalles de un proyecto específico |
| `list_tables` | Lista las tablas de un esquema |
| `execute_sql` | Ejecuta una consulta SQL |
| `apply_migration` | Aplica una migración de esquema |
| `list_edge_functions` | Lista las Edge Functions del proyecto |
| `get_project_url` | Obtiene la URL de conexión del proyecto |
| `get_anon_key` | Obtiene la anon key pública del proyecto |

---

## Ejemplo de Uso Real

Una vez conectado, puedes hacer cosas como:

```
Tú: "Crea un proyecto de Supabase llamado 'mi-app-prod'"

Agente: [llama a create_project(...)]
        ✅ Proyecto creado. URL: https://xyzxyz.supabase.co
        Anon key: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

```
Tú: "¿Cuántos usuarios registrados hay en el proyecto mi-app-prod?"

Agente: [llama a execute_sql("SELECT COUNT(*) FROM auth.users")]
        Hay 142 usuarios registrados.
```

---

## Diferencia con el MCP del Módulo 00

| | MCP de Clima (00) | MCP de Supabase (este) |
|-|-------------------|------------------------|
| **Instalación** | Manual (código + config JSON) | Desde el MCP Store (1 clic) |
| **Credenciales** | Sin API key | Access Token de Supabase |
| **Código a escribir** | ~100 líneas TypeScript | Ninguno |
| **Tools** | 2 (get_weather, get_forecast) | 20+ tools gestionados por Supabase |

El MCP oficial de Supabase es un ejemplo de **MCP gestionado**: Supabase mantiene el servidor, tú solo aportas el token.

---

## Siguiente Paso Sugerido

Con el MCP de Supabase activo, el siguiente ejercicio natural es:

1. **Crear un nuevo proyecto** de Supabase directamente desde el agente
2. **Diseñar el esquema** de una tabla describiéndolo en lenguaje natural
3. **Crear un Skill** que combine el MCP de Supabase con lógica de negocio (ej: "cuando el usuario pida un reporte, consúltalo en Supabase y formatea el resultado")

→ Revisa [03-agente-investigador.md](03-agente-investigador.md) para ver cómo combinar múltiples fuentes de datos con un agente
