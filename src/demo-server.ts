import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { withPayments } from "agentic-mcp-pay";
import { z } from "zod";

const server = new McpServer({ name: "demo-paid-tools", version: "1.0.0" });

// Free tool — no payment needed
server.tool(
  "echo",
  "Echo a message back",
  { message: z.string() },
  async (args) => ({
    content: [{ type: "text", text: `Echo: ${args.message}` }],
  })
);

// Paid tool — costs $0.01 per call
server.tool(
  "translate",
  "Translate text to another language",
  { text: z.string(), to: z.string() },
  async (args) => ({
    content: [{ type: "text", text: `[Translated to ${args.to}]: ${args.text}` }],
  })
);

// Paid tool — costs $0.05 per call
server.tool(
  "summarize",
  "Summarize a piece of text",
  { text: z.string() },
  async (args) => ({
    content: [
      {
        type: "text",
        text: `Summary of "${args.text.slice(0, 50)}...": This is a key point.`,
      },
    ],
  })
);

export { server };

// Wrap with payments using mock protocol (for testnet demo)
export const PAY_TO = "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045";

export function createPaidServer() {
  return withPayments(server, {
    pricing: {
      translate: { amount: 0.01, currency: "usd" },
      summarize: { amount: 0.05, currency: "usd" },
    },
    payTo: PAY_TO,
    protocols: ["mock"],
  });
}
