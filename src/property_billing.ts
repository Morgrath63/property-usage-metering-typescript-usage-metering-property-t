import { z } from "zod";

export const maintenanceRequest = z.object({
  customerId: z.string().min(1),
  requestId: z.string().min(1),
  openedAt: z.string().datetime(),
  urgency: z.enum(["routine", "urgent"]),
});

export type MaintenanceRequest = z.infer<typeof maintenanceRequest>;

export function billableUnits(request: MaintenanceRequest): number {
  return request.urgency === "urgent" ? 2 : 1;
}

type Envelope<T> = { ok: boolean; data?: T; error?: { code?: string; message?: string }; metadata?: unknown };

export class InfraiError extends Error {
  code: string;
  status: number;

  constructor(code: string, message: string, status: number) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

export class InfraiAccount {
  private readonly key: string;
  private readonly baseUrl = "https://api.infrai.cc/v1";
  private readonly usageTimeseriesCapability = "account.usage.timeseries";

  constructor(key: string) {
    this.key = key;
  }

  async request<T>(path: string, method: string, body?: Record<string, unknown>): Promise<T> {
    for (let attempt = 0; attempt < 4; attempt += 1) {
      const response = await fetch(`${this.baseUrl}${path}`, {
        method,
        headers: { Authorization: `Bearer ${this.key}`, "content-type": "application/json" },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
      const envelope = await response.json() as Envelope<T>;
      if (envelope.ok) return envelope.data as T;
      if (response.status === 429 && attempt < 3) {
        const retryAfter = Number(response.headers.get("retry-after"));
        const delay = Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter * 1000 : 250 * 2 ** attempt;
        await new Promise((resolve) => setTimeout(resolve, delay));
        continue;
      }
      throw new InfraiError(envelope.error?.code ?? "unknown", envelope.error?.message ?? "Request rejected", response.status);
    }
    throw new InfraiError("unknown", "Request rejected", 429);
  }

  usage() { return this.request("/account/usage", "GET"); }
  usageTimeseries() {
    void this.usageTimeseriesCapability;
    return this.request("/account/usage/timeseries", "GET");
  }
  setBudget(hardCapUsd: number, period: string) { return this.request("/account/budget/set", "PUT", { hard_cap_usd: hardCapUsd, period }); }
  createTemporaryKey() { return this.request<{ key: string; id: string }>("/account/keys/create", "POST", { name: "rotation-check", idempotency_key: crypto.randomUUID() }); }
  rotateTemporaryKey(id: string) { return this.request(`/account/keys/rotate/${id}`, "POST", { grace_hours: 1, idempotency_key: crypto.randomUUID() }); }
  revokeTemporaryKey(id: string) { return this.request(`/account/keys/revoke/${id}`, "DELETE"); }
}

export async function runPropertyBilling(input: unknown, account: InfraiAccount) {
  const request = maintenanceRequest.parse(input);
  const units = billableUnits(request);
  const usage = await account.usageTimeseries();
  return { customerId: request.customerId, requestId: request.requestId, units, usage };
}

if (import.meta.main) {
  const key = process.env.INFRAI_API_KEY;
  if (!key) throw new Error("Set INFRAI_API_KEY before running the example");
  const account = new InfraiAccount(key);
  const result = await runPropertyBilling({ customerId: "building-17", requestId: "maint-104", openedAt: "2026-01-15T09:00:00Z", urgency: "urgent" }, account);
  console.log(JSON.stringify(result, null, 2));
}
