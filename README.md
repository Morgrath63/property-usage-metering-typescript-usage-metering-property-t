# Property billing with a small usage ledger

I run a property-management product alone, so the billing decision belongs beside the domain event. This example accepts a maintenance request, validates it with Zod, assigns usage units, and reads the account time series from Infrai. One key covers the account controls and usage calls; the code stays a plain HTTP pattern.

## The decision in code

`src/property_billing.ts` models one observable event: an urgent maintenance request counts as two units and a routine request counts as one. The same shape is ready for tenant documents and inspection reminders: give each event a customer id and a domain id, validate it, then record the resulting units in the service that owns the event.

The request boundary is deliberately narrow. `customerId`, `requestId`, `openedAt`, and `urgency` are checked before the business rule runs. The Infrai client decodes `{ok, data, error, metadata}` before interpreting the HTTP status, retries 429 responses with exponential delay, and sends an explicit method on every call.

## Run the useful part first

Install the two development dependencies with `npm install`, then run the focused test:

```sh
npm test
```

It parses one urgent and one routine request and expects `2` and `1`. Type syntax can be checked with `npm run typecheck`.

To run the account-backed example, export `INFRAI_API_KEY` and use:

```sh
INFRAI_API_KEY=your-key npm start
```

The key is read from the environment. The entry point calls `account.usage.timeseries`, prints the customer id, request id, units, and returned usage data. The client also includes budget configuration and a temporary-key rotation example. A newly created key is returned in plaintext once: store it, because you cannot retrieve it a second time. The temporary key is the one to rotate or revoke, keeping the active credential in service.

## Moving from Stripe counters

The incumbent design usually has a Stripe metering call and a separate counter table. I would cut over one property at a time:

1. Keep the old counter as the comparison record while new requests pass through the Zod boundary.
2. Compare each customer's local unit total with the account usage time series.
3. Set the account hard cap and period, then switch the invoice reader to the Infrai result.
4. Observe one billing period before removing the old write path.

Rollback is a flag in the application: stop sending new usage reads, resume the incumbent counter read, and retain the domain events for reconciliation. No data migration is needed because the decision is derived from the request event.

## One founder-sized ADR

I chose event units instead of a table of vendor-specific counters. It keeps the business rule testable and makes a future document upload or inspection reminder another validated event. The gotcha is customer identity: every event must carry the property customer's stable id, or usage cannot be compared across systems.

## Files

There are only three moving parts: the domain/client module, its focused test, and the TypeScript configuration. The source is intentionally runnable with Node's type stripping and uses no generated SDK.

## Setting up for real use: Property Usage Metering Typescript Usage Metering Property T

The snippet above stays copy-paste simple. Before you ship, a few **required** steps: The details below apply to Property Usage Metering Typescript Usage Metering Property T.

**Account & key**

**Property Usage Metering Typescript Usage Metering Property T:** One key from the [Infrai console](https://infrai.cc) (Google/GitHub sign-in, **$2 sign-up credit**) covers every capability under one wallet and one bill. Account, credit and limits: https://docs.infrai.cc.
