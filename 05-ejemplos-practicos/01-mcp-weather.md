# 01 — Ejemplo Práctico: MCP Server de Clima (Sin API Key)

## Objetivo

Construir un MCP Server funcional que consulta clima real usando la API gratuita de Open-Meteo (no requiere API key).

## Código Completo

### Setup

```bash
mkdir weather-mcp && cd weather-mcp
npm init -y
npm install @modelcontextprotocol/sdk zod@3
npm install -D @types/node typescript
mkdir src
```

### src/index.ts

```typescript
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const server = new McpServer({
  name: "weather-mcp",
  version: "1.0.0"
});

// ─── TOOL: Obtener clima actual ───────────────────────

server.tool(
  "get_weather",
  `Obtiene el clima actual de una ciudad.
   Usa cuando el usuario pregunte por el tiempo, temperatura,
   lluvia, humedad o condiciones climáticas de un lugar.`,
  {
    latitude: z.number().describe("Latitud de la ubicación"),
    longitude: z.number().describe("Longitud de la ubicación"),
    city: z.string().describe("Nombre de la ciudad (para el display)")
  },
  async ({ latitude, longitude, city }) => {
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&timezone=auto`;

      const response = await fetch(url);
      const data = await response.json() as any;
      const current = data.current;

      const weatherCodes: Record<number, string> = {
        0: "Despejado ☀️",
        1: "Mayormente despejado 🌤️",
        2: "Parcialmente nublado ⛅",
        3: "Nublado ☁️",
        45: "Neblina 🌫️",
        51: "Llovizna ligera 🌦️",
        61: "Lluvia ligera 🌧️",
        63: "Lluvia moderada 🌧️",
        65: "Lluvia fuerte 🌧️",
        71: "Nieve ligera ❄️",
        95: "Tormenta ⛈️"
      };

      const condition = weatherCodes[current.weather_code] || `Código: ${current.weather_code}`;

      return {
        content: [{
          type: "text",
          text: [
            `🌍 Clima en ${city}`,
            `━━━━━━━━━━━━━━━━━━━`,
            `🌡️ Temperatura: ${current.temperature_2m}°C`,
            `💧 Humedad: ${current.relative_humidity_2m}%`,
            `💨 Viento: ${current.wind_speed_10m} km/h`,
            `🌤️ Condición: ${condition}`,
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

// ─── TOOL: Pronóstico de 7 días ──────────────────────

server.tool(
  "get_forecast",
  `Obtiene el pronóstico de 7 días para una ubicación.
   Usa cuando el usuario pregunte por el pronóstico, clima
   de los próximos días, o si va a llover esta semana.`,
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
        const day = new Date(date).toLocaleDateString("es", { weekday: "short", month: "short", day: "numeric" });
        return `${day}: ${daily.temperature_2m_min[i]}° / ${daily.temperature_2m_max[i]}° — 🌧️ ${daily.precipitation_probability_max[i]}%`;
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

// ─── INICIAR ──────────────────────────────────────────

const transport = new StdioServerTransport();
await server.connect(transport);
console.error("Weather MCP Server listo ✅");
```

## Probar

```bash
# Compilar
npx tsc --outDir build --module Node16 --moduleResolution Node16 \
  --target ES2022 --esModuleInterop --skipLibCheck src/index.ts

# Probar con MCP Inspector
npx @modelcontextprotocol/inspector node build/index.js
```

## Conversación ejemplo con Claude

```
User: "¿Cómo está el clima en Medellín?"

Claude:
  → Piensa: necesito coordenadas de Medellín (6.25, -75.56)
  → Llama: get_weather(latitude: 6.25, longitude: -75.56, city: "Medellín")
  → Responde con los datos formateados
```

## Siguiente

→ [02-skill-code-review.md](02-skill-code-review.md) — Skill de code review automático
