# 00 — Cómo Integrar el MCP de Clima (Paso a Paso Real)

> Guía práctica para ejecutar y conectar el Weather MCP con Claude Desktop o Claude Code hoy mismo. Sin API key, sin costo.

---

## Qué Vamos a Hacer

1. Crear el proyecto del MCP Server de clima
2. Compilarlo
3. Probarlo con MCP Inspector (UI visual)
4. Conectarlo a Claude Desktop o Claude Code

**Tiempo estimado**: 10-15 minutos

---

## Prerequisitos

Verifica que tienes instalado:

```bash
node --version   # necesitas v18 o superior
npm --version    # cualquier versión reciente
```

---

## Paso 1 — Crear el Proyecto

```bash
mkdir weather-mcp
cd weather-mcp
npm init -y
npm install @modelcontextprotocol/sdk zod
npm install -D @types/node typescript
mkdir src
```

---

## Paso 2 — Configurar package.json

Abre `package.json` y reemplaza todo el contenido con:

```json
{
  "name": "weather-mcp",
  "version": "1.0.0",
  "type": "module",
  "bin": {
    "weather-mcp": "./build/index.js"
  },
  "scripts": {
    "build": "tsc && chmod 755 build/index.js",
    "dev": "tsc --watch"
  },
  "files": ["build"],
  "dependencies": {
    "@modelcontextprotocol/sdk": "^1.0.0",
    "zod": "^3.0.0"
  },
  "devDependencies": {
    "@types/node": "^22.0.0",
    "typescript": "^5.0.0"
  }
}
```

---

## Paso 3 — Configurar tsconfig.json

Crea `tsconfig.json` en la raíz del proyecto:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "Node16",
    "moduleResolution": "Node16",
    "outDir": "./build",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules"]
}
```

---

## Paso 4 — Escribir el Servidor

Crea `src/index.ts` con este contenido:

```typescript
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const server = new McpServer({
  name: "weather-mcp",
  version: "1.0.0"
});

server.tool(
  "get_weather",
  `Obtiene el clima actual de una ubicación por coordenadas.
   Usa cuando el usuario pregunte por el tiempo, temperatura,
   lluvia, humedad o condiciones climáticas de cualquier ciudad.
   Retorna: temperatura, humedad, viento y condición actual.`,
  {
    latitude: z.number().describe("Latitud de la ubicación"),
    longitude: z.number().describe("Longitud de la ubicación"),
    city: z.string().describe("Nombre de la ciudad para mostrar en el resultado")
  },
  async ({ latitude, longitude, city }) => {
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&timezone=auto`;
      const response = await fetch(url);
      const data = await response.json() as any;
      const current = data.current;

      const weatherCodes: Record<number, string> = {
        0: "Despejado ☀️", 1: "Mayormente despejado 🌤️",
        2: "Parcialmente nublado ⛅", 3: "Nublado ☁️",
        45: "Neblina 🌫️", 51: "Llovizna ligera 🌦️",
        61: "Lluvia ligera 🌧️", 63: "Lluvia moderada 🌧️",
        65: "Lluvia fuerte 🌧️", 71: "Nieve ligera ❄️",
        95: "Tormenta ⛈️"
      };

      const condition = weatherCodes[current.weather_code] ?? `Código: ${current.weather_code}`;

      return {
        content: [{
          type: "text",
          text: [
            `🌍 Clima en ${city}`,
            `━━━━━━━━━━━━━━━━━━━`,
            `🌡️  Temperatura: ${current.temperature_2m}°C`,
            `💧 Humedad:      ${current.relative_humidity_2m}%`,
            `💨 Viento:       ${current.wind_speed_10m} km/h`,
            `🌤️  Condición:    ${condition}`,
          ].join("\n")
        }]
      };
    } catch (error) {
      return {
        content: [{ type: "text", text: `Error obteniendo clima: ${error}` }],
        isError: true
      };
    }
  }
);

server.tool(
  "get_forecast",
  `Obtiene el pronóstico de los próximos 7 días para una ubicación.
   Usa cuando el usuario pregunte por el pronóstico, clima de esta
   semana, si va a llover los próximos días, o el clima del fin de semana.`,
  {
    latitude: z.number(),
    longitude: z.number(),
    city: z.string()
  },
  async ({ latitude, longitude, city }) => {
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code&timezone=auto`;
      const response = await fetch(url);
      const data = await response.json() as any;
      const daily = data.daily;

      const days = daily.time.map((date: string, i: number) => {
        const day = new Date(date).toLocaleDateString("es", {
          weekday: "short", month: "short", day: "numeric"
        });
        return `${day}: ${daily.temperature_2m_min[i]}° / ${daily.temperature_2m_max[i]}°C — 🌧️ ${daily.precipitation_probability_max[i]}%`;
      });

      return {
        content: [{
          type: "text",
          text: `📅 Pronóstico 7 días — ${city}\n━━━━━━━━━━━━━━━━━━━\n${days.join("\n")}`
        }]
      };
    } catch (error) {
      return {
        content: [{ type: "text", text: `Error: ${error}` }],
        isError: true
      };
    }
  }
);

const transport = new StdioServerTransport();
await server.connect(transport);
console.error("✅ Weather MCP Server listo");
```

---

## Paso 5 — Compilar

```bash
npm run build
```

Si todo está bien verás la carpeta `build/` con `index.js` dentro. Si hay errores de TypeScript, revisa que el `tsconfig.json` esté en la raíz.

---

## Paso 6 — Probar con MCP Inspector

El Inspector es una UI web que te deja probar tus tools interactivamente **antes** de conectar a ningún IDE.

```bash
npx -y @modelcontextprotocol/inspector node ./build/index.js
```

Esto abrirá algo así:

```
Starting inspector...
Proxy server listening on port 3000
Open http://localhost:3000 to use the inspector
```

Abre http://localhost:3000 en el navegador. Verás:

```
┌─────────────────────────────────────────────┐
│  MCP Inspector                              │
│                                             │
│  Tools:                                     │
│  ● get_weather    [Test ▶]                  │
│  ● get_forecast   [Test ▶]                  │
│                                             │
│  Resources: (none)                          │
└─────────────────────────────────────────────┘
```

Haz clic en `get_weather`, rellena los parámetros y ejecuta:

```json
{
  "latitude": 6.25,
  "longitude": -75.56,
  "city": "Medellín"
}
```

Deberías ver el clima real de Medellín en el resultado. ✅

---

## Paso 7 — Conectar a Claude Desktop

### Ubicación del archivo de configuración

| OS | Ruta |
|----|------|
| **macOS** | `~/Library/Application Support/Claude/claude_desktop_config.json` |
| **Linux** | `~/.config/Claude/claude_desktop_config.json` |
| **Windows** | `%APPDATA%\Claude\claude_desktop_config.json` |

### Contenido del archivo

```json
{
  "mcpServers": {
    "weather": {
      "command": "node",
      "args": ["/RUTA/ABSOLUTA/weather-mcp/build/index.js"]
    }
  }
}
```

> ⚠️ **Importante**: usa la ruta absoluta completa. Por ejemplo:
> `/home/sebastian-agudelo/Documentos/code/weather-mcp/build/index.js`

Para obtener la ruta exacta, ejecuta en la terminal:
```bash
pwd
# En la carpeta weather-mcp, mostrará algo como:
# /home/sebastian-agudelo/Documentos/code/weather-mcp
```

### Reiniciar Claude Desktop

Cierra y vuelve a abrir Claude Desktop. Verás un ícono de martillo 🔨 en la interfaz indicando que hay tools disponibles.

---

## Paso 8 — Conectar a Claude Code (en este IDE)

Si usas Claude Code (el agente en tu IDE), crea el archivo de configuración del proyecto:

```bash
# Desde tu proyecto (no desde weather-mcp)
mkdir -p .claude
```

Crea `.claude/settings.json`:

```json
{
  "mcpServers": {
    "weather": {
      "command": "node",
      "args": ["/RUTA/ABSOLUTA/weather-mcp/build/index.js"],
      "type": "stdio"
    }
  }
}
```

Luego en Claude Code escribe directamente:

```
"¿Cómo está el clima en Medellín hoy?"
"Dame el pronóstico de Bogotá para esta semana"
"¿Va a llover en Cali mañana?"
```

El agente usará automáticamente el tool `get_weather` o `get_forecast` según corresponda.

---

## Diagnóstico de Problemas Comunes

### El servidor no aparece en Claude Desktop

```bash
# Verifica que el archivo compilado existe
ls -la build/index.js

# Verifica que se puede ejecutar manualmente
node build/index.js
# Debe aparecer: ✅ Weather MCP Server listo
# (en stderr, no verás nada en stdout — eso es normal)
```

### JSON parse error / servidor crashea

Causa: hay un `console.log()` en el código. MCP STDIO usa stdout para comunicarse, cualquier `console.log` lo rompe.

```typescript
// ❌ Rompe el servidor MCP
console.log("debug");

// ✅ Correcto — stderr no interfiere con el protocolo
console.error("debug");
```

### El tool no se activa aunque le pido el clima

El LLM decide cuándo usar los tools basándose en sus descripciones. Si no los usa:
1. Sé más explícito: "Usa get_weather para decirme el clima de..."
2. Verifica que la descripción del tool mencione el trigger que estás usando

### Error de coordenadas

La API de Open-Meteo necesita coordenadas, no nombres de ciudad. Si Claude no conoce las coordenadas, díselas tú:

```
"¿El clima en Medellín (lat: 6.25, lon: -75.56)?"
```

**Coordenadas útiles:**
| Ciudad | Latitud | Longitud |
|--------|---------|---------|
| Medellín | 6.2518 | -75.5636 |
| Bogotá | 4.7110 | -74.0721 |
| Cali | 3.4516 | -76.5320 |
| Barranquilla | 10.9685 | -74.7813 |
| Cartagena | 10.3910 | -75.4794 |
| Buenos Aires | -34.6037 | -58.3816 |
| Ciudad de México | 19.4326 | -99.1332 |

---

## Resultado Esperado

Una vez conectado, en Claude Desktop o Claude Code:

```
Tú:    "¿Cómo está el clima en Medellín?"

Claude: [llama internamente a get_weather(6.25, -75.56, "Medellín")]

        🌍 Clima en Medellín
        ━━━━━━━━━━━━━━━━━━━
        🌡️  Temperatura: 22°C
        💧 Humedad:      74%
        💨 Viento:       8 km/h
        🌤️  Condición:    Parcialmente nublado ⛅
```

---

## Siguiente Paso Sugerido

Una vez que esto funcione, el siguiente ejercicio natural es:

1. **Agregar un nuevo tool** al mismo servidor — por ejemplo `get_air_quality` usando la misma API de Open-Meteo
2. **Crear un Skill** que le diga al agente cuándo usar el clima para tomar decisiones (ej: "si llueve, sugiere llevar paraguas al recomendar actividades")
3. **Conectar un segundo MCP** al lado del weather — el de filesystem o el de tareas del Módulo 2

→ Continúa con [01-mcp-weather.md](01-mcp-weather.md) para ver el código completo con los dos tools
