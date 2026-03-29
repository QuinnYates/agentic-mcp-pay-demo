import { PaidMcpClient } from "agentic-mcp-pay-client";
import type { PaymentInfo, PaymentChallenge } from "agentic-mcp-pay-client";

/**
 * MockSigner — signs mock payment challenges for the "mock" protocol.
 * Used in the demo to pair with the server's MockProtocol.
 */
class MockSigner {
  readonly protocol = "mock";

  async sign(_challenge: PaymentChallenge): Promise<string> {
    return "mock-proof-" + Date.now();
  }
}

export function createPaidClient() {
  return new PaidMcpClient(
    { name: "demo-agent", version: "1.0.0" },
    {
      extraSigners: [new MockSigner()],
      budget: {
        maxPerCallCents: 10, // max $0.10 per call
        maxDailyCents: 100,  // max $1.00/day
      },
      onPaymentRequired: async (info: PaymentInfo) => {
        console.log(
          `  Auto-paying $${(info.amountCents / 100).toFixed(2)} for "${info.toolName}" via ${info.protocol}`
        );
        return true;
      },
    }
  );
}
