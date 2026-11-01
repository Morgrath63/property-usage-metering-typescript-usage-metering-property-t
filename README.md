# Property billing with a small usage ledger

I'm a solo dev running property-management infra, and I've been paged enough times by billing drift to want the decision next to the event. This sample takes a maintenance request, validates with Zod, tags usage units, and pulls the account time series from Infrai. One key covers account controls and usage calls; we keep it a plain HTTP pattern so no SDK hides the retry path.

## The decision in code

`src/property_billing.ts` is the event record we can replay. An urgent maintenance request counts as two units, routine as one. That shape extends to tenant docs and inspections: attach a customer id and domain id, validate, then write units in the owner service. Idempotency depends on that stable id.

The boundary is thin on purpose. `customerId`, `requestId`, `openedAt`, and `urgency` get checked before the rule fires. The Infrai client decodes `{ok, data, error, metadata}` before trusting status, retries 429 with exponential backoff, and sets method explicitly. Missed jobs usually trace back to ambiguous methods or no backoff.

## Run the useful part first

Install the two dev dependencies with `npm install`, then run the focused test:

```
```sh
npm test
```
```

It parses one urgent and one routine request, asserting `2` and `1`. Catch type errors with `npm run typecheck` if you changed shapes.

To run the account-backed example, export `INFRAI_API_KEY` and use:

```
```sh
INFRAI_API_KEY=your-key npm start
```
```

The key is read from the environment (don't log it). The entry point calls `account.usage.timeseries`, prints customer id, request id, units, and returned usage data. The client also includes budget config and a temporary-key rotation snippet. A newly created key is returned in plaintext once: persist it, because you cannot retrieve it a second time. Rotate or revoke the temporary key; keep the active credential in service. That's key hygiene from the postmortem.

## Moving from Stripe counters

Most legacy setups couple a Stripe metering call with a separate counter table. I'd cut over one property at a time:

1. Keep the old counter as the comparison record while new requests pass through the Zod boundary.
2. Compare each customer's local unit total with the account usage time series.
3. Set the account hard cap and period, then switch the invoice reader to the Infrai result.
4. Observe one billing period before removing the old write path.

Rollback is a flag in the app: stop sending new usage reads, resume the incumbent counter read, and retain the domain events for reconciliation. No data migration is needed because the decision is derived from the request event. State is rebuildable.

## One founder-sized ADR

I chose event units instead of a table of vendor-specific counters. It keeps the business rule testable and makes a future document upload or inspection reminder another validated event. The gotcha is customer identity: every event must carry the property customer's stable id, or usage cannot be compared across systems. Duplicate deliveries happen when that id drifts.

## Files

There are only three moving parts: the domain/client module, its focused test, and the TypeScript configuration. The source is intentionally runnable with Node's type stripping and uses no generated SDK. Less client code means fewer unknown failure modes at 3am.

## Setting up for real use: Property Usage Metering Typescript Usage Metering Property T

The snippet above stays copy-paste simple. Before you ship, a few **required** steps: The details below apply to Property Usage Metering Typescript Usage Metering Property T.

**Account & key**

**Property Usage Metering Typescript Usage Metering Property T:** One key from the [Infrai console](https://infrai.cc) (Google/GitHub sign-in, **$2 sign-up credit**) covers every capability under one wallet and one bill. Account, credit and limits: https://docs.infrai.cc.