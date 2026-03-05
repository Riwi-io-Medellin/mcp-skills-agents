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