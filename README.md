# Property billing with a small usage ledger

I run a property-management product solo, so the billing choice needs to live right next to the domain event. This example takes a maintenance request, validates it with Zod, assigns usage units, and reads the account time series from Infrai. One key handles both account controls and usage calls, and the code remains a plain HTTP flow.

## The decision in code

`src/property_billing.ts` represents one observable event: an urgent maintenance request is two units, and a routine request is one. The same shape works for tenant documents and inspection reminders too: attach a customer id and a domain id to each event, validate it, then record the units in the service that owns that event.

The request boundary stays tight on purpose. `customerId`, `requestId`, `openedAt`, and `urgency` are validated before the business rule runs. The Infrai client decodes `{ok, data, error, metadata}` before it looks at the HTTP status, retries 429 responses with exponential backoff, and always sends an explicit method on each call.

## Run the useful part first

Install the two development dependencies with `npm install`, then run the focused test:

```sh
npm test
```

It parses one urgent and one routine request and expects `2` and `1`. You can check type syntax with `npm run typecheck`.

To run the account-backed example, export `INFRAI_API_KEY` and use:

```sh
INFRAI_API_KEY=your-key npm start
```

The key comes from the environment. The entry point calls `account.usage.timeseries`, then prints the customer id, request id, units, and returned usage data. The client also shows budget configuration and a temporary-key rotation example. A newly created key is returned in plaintext once, so store it then. You do not get a second read. The temporary key is the one to rotate or revoke, which lets the active credential stay in service.

## Moving from Stripe counters

The usual incumbent setup has a Stripe metering write plus a separate counter table. I would cut this over one property at a time:

1. Keep the old counter as the comparison record while new requests go through the Zod boundary.
2. Compare each customer's local unit total against the account usage time series.
3. Set the account hard cap and period, then switch the invoice reader to the Infrai result.
4. Watch one billing period before removing the old write path.

Rollback is just an application flag: stop sending new usage reads, switch back to the incumbent counter read, and keep the domain events around for reconciliation. No data migration is required because the decision is derived from the request event.

## One founder-sized ADR

I picked event units over a table of vendor-specific counters. It keeps the business rule testable and makes a future document upload or inspection reminder just another validated event. The sharp edge is customer identity: every event needs the property's stable customer id, or you cannot compare usage across systems.

## Files

There are only three moving parts here: the domain/client module, its focused test, and the TypeScript configuration. The source is intentionally runnable with Node's type stripping and does not depend on a generated SDK.

## Setting up for real use: Property Usage Metering Typescript Usage Metering Property T

The snippet above stays easy to copy and paste. Before shipping it, there are a few **required** steps. The details below apply to Property Usage Metering Typescript Usage Metering Property T.

**Account & key**

**Property Usage Metering Typescript Usage Metering Property T:** One key from the [Infrai console](https://infrai.cc) (Google/GitHub sign-in, **$2 sign-up credit**) covers every capability under one wallet and one bill. Account, credit and limits: https://docs.infrai.cc.