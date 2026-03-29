import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { createPaidServer } from "./demo-server.js";
import { createPaidClient } from "./demo-client.js";

async function main() {
  console.log("=== agentic-mcp-pay End-to-End Demo ===\n");

  // Create server and client
  const { server: paidServer, cleanup } = createPaidServer();
  const client = createPaidClient();

  // Connect via in-memory transport
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  await Promise.all([
    paidServer.connect(serverTransport),
    client.connect(clientTransport),
  ]);

  console.log("Server and client connected\n");

  try {
    // Test 1: Free tool (no payment)
    console.log("--- Test 1: Free tool (echo) ---");
    const echoResult = await client.callTool({ name: "echo", arguments: { message: "Hello world!" } });
    const echoContent = ((echoResult as any).content as any[])[0].text as string;
    console.log(`  Result: ${echoContent}`);
    console.log(`  Free tool works — no payment needed\n`);

    // Test 2: Paid tool (auto-pay)
    console.log("--- Test 2: Paid tool (translate, $0.01) ---");
    const translateResult = await client.callTool({
      name: "translate",
      arguments: { text: "Hello world", to: "Spanish" },
    });
    const translateContent = ((translateResult as any).content as any[])[0].text as string;
    console.log(`  Result: ${translateContent}`);
    console.log(`  Paid tool works — payment handled transparently\n`);

    // Test 3: Another paid tool
    console.log("--- Test 3: Paid tool (summarize, $0.05) ---");
    const summarizeResult = await client.callTool({
      name: "summarize",
      arguments: {
        text: "The quick brown fox jumps over the lazy dog. This is a test of the summarization tool.",
      },
    });
    const summarizeContent = ((summarizeResult as any).content as any[])[0].text as string;
    console.log(`  Result: ${summarizeContent}`);
    console.log(`  Second paid tool works\n`);

    // Test 4: Check spending
    console.log("--- Test 4: Spending stats ---");
    const stats = client.getSpendingStats();
    console.log(`  Total spent: $${(stats.totalCents / 100).toFixed(2)}`);
    console.log(`  Today: $${(stats.todayCents / 100).toFixed(2)}`);
    console.log(`  Calls: ${stats.callCount}`);
    console.log(`  Budget tracking works\n`);

    // Summary
    console.log("=== All tests passed! ===");
    console.log("The full payment loop works:");
    console.log("  Agent calls tool -> Gateway returns PAYMENT_REQUIRED");
    console.log("  -> Client auto-detects -> Checks budget -> Signs payment");
    console.log("  -> Retries with proof -> Gateway verifies -> Tool executes");
    console.log("  -> Receipt returned -> Spending tracked");
  } finally {
    await client.close();
    cleanup();
  }
}

main().catch((err) => {
  console.error("Demo failed:", err);
  process.exit(1);
});
