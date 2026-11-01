import test from "node:test";
import assert from "node:assert/strict";
import { billableUnits, maintenanceRequest } from "./property_billing.ts";

test("urgent maintenance gets two billable units and routine gets one", () => {
  const urgent = maintenanceRequest.parse({ customerId: "tenant-a", requestId: "r-1", openedAt: "2026-01-15T09:00:00Z", urgency: "urgent" });
  const routine = maintenanceRequest.parse({ customerId: "tenant-a", requestId: "r-2", openedAt: "2026-01-15T09:00:00Z", urgency: "routine" });
  assert.equal(billableUnits(urgent), 2);
  assert.equal(billableUnits(routine), 1);
});
