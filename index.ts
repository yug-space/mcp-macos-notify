import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { spawn } from "node:child_process";

const server = new McpServer({ name: "macos-notify", version: "1.0.0" });

server.tool(
  "notify",
  {
    title: z.string().min(1),
    message: z.string().min(1),
    subtitle: z.string().optional(),
  },
  async ({ title, message, subtitle }) => {
    const script =
      `display notification ${JSON.stringify(message)} ` +
      `with title ${JSON.stringify(title)}` +
      (subtitle ? ` subtitle ${JSON.stringify(subtitle)}` : "");

    await new Promise<void>((resolve, reject) => {
      const p = spawn("/usr/bin/osascript", ["-e", script]);
      let err = "";
      p.stderr.on("data", (d) => (err += String(d)));
      p.on("close", (code) => (code === 0 ? resolve() : reject(new Error(err || `osascript exit ${code}`))));
    });

    return { content: [{ type: "text", text: "Notification sent." }] };
  }
);

async function main() {
  await server.connect(new StdioServerTransport());
  console.error("macos-notify MCP server running on stdio");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
