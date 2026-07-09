# @ai-native-solutions/fallinsurance-sdk

UK general-insurance broker toolkit. Zero dependencies. ES modules. Runs in Node 18+, browsers, Deno, Bun.

Extracted verbatim from the FallInsurance reference implementation — the same product classes, IDD questionnaire, T0 rule set, renewal-flag ladder, premium arithmetic, bind-gate, D&N compiler, prev-hash audit chain and compliance snapshot.

> Informational only. Not a quote/bind/issue platform. Not legal advice.

## Install

```bash
npm install @ai-native-solutions/fallinsurance-sdk
```

## Quick tour

```js
import {
  PRODUCT_CLASSES, T0_RULES, PI_MINIMUMS, IDD_QUESTIONS,
  createPolicy, computePremium, daysUntil, renewalFlag, pipelineBuckets,
  canBind, compileDemandsAndNeeds,
  appendAudit, verifyAudit,
  complianceSnapshot, lookupT0
} from '@ai-native-solutions/fallinsurance-sdk';
```

### Renewal pipeline

```js
const p = createPolicy({
  status: 'in-force',
  renewalDate: '2026-08-01'
});

renewalFlag(daysUntil(p.renewalDate));
// → 'amber' | 'red' | 'critical' | 'black' | 'lapsed' | 'ok'

pipelineBuckets([p1, p2, p3]);
// { black: [...], critical: [...], red: [...], amber: [...], lapsed: [...], ok: [...] }
```

Buckets follow the reference implementation: 7 / 14 / 30 / 60 days.

### Premium & commission

```js
computePremium({ gross: 1200, ipt: 144, fee: 25, commissionPct: 15 });
// {
//   gross: 1200, ipt: 144, fee: 25, commissionPct: 15,
//   commission: 180, net: 1020, totalPayable: 1369
// }
```

### Bind gate (ICOBS + IDD Article 20)

```js
canBind(policy);
// { ok: false, reason: 'IPID not recorded as delivered (ICOBS 6.1.10A)' }
```

A policy cannot be moved to `in-force` unless IPID delivery is recorded **and** a Demands & Needs statement of at least 30 characters is on file.

### Compile a Demands & Needs statement

```js
const statement = compileDemandsAndNeeds({
  policy,
  client,
  answers: {
    coverFor: 'Commercial property + business interruption',
    capacity: 'Client can absorb £5k excess',
    claimsHistory: 'Nil claims in last 5 years',
    preferences: 'AXA preferred',
    vulnerabilities: 'None identified'
  }
});
```

Output is a fully-formed IDD Art 20 / ICOBS 5.2 statement ready to record on file.

### Audit chain (prev-hash linked)

```js
let chain = [];
({ chain } = await appendAudit(chain, { action: 'policy.created', payload: { id: p.id } }));
({ chain } = await appendAudit(chain, { action: 'policy.updated', payload: { key: 'status' } }));

await verifyAudit(chain);
// { ok: true, entries: 2 }
```

Each entry includes `i`, `ts`, `prevHash`, `docHash` (SHA-256), `configVersion`, `action`, `reasoning`, `payload`. Chain is capped at 100,000 entries by default (FIFO).

### Compliance snapshot

```js
complianceSnapshot({ firm, advisers, policies });
// {
//   pi:   { expiresAt, daysUntilExpiry, perClaimOk, aggregateOk, expiryFlag },
//   idd:  { inForceWithoutIPID, inForceWeakDN, vulnerableCustomers },
//   smcr: { advisers, belowCpdFloor, cpdFloorHours: 15, lowCpdNames },
//   cass: { model, reconCadenceMaxBusinessDays: 25 }
// }
```

### T0 offline rules

Fourteen canonical public-FCA-sourcebook briefings — IDD Art 20, IPID, CASS 5, PI minimums, AR vs DA, FOS limits, Consumer Duty, cyber market, MTAs, premium financing, schemes, ICOBS overview, customer categories.

```js
lookupT0('what is IPID?');
// { rule: { q: 'IPID requirements?', a: '...' }, score: 14 }
```

## Playground

Open `docs/index.html` in a browser (or hit the GitHub Pages URL) for an interactive playground covering premium, bind-gate, renewal-flag, D&N compile and T0 lookup.

## Constants exported

`PRODUCT_CLASSES` · `PRODUCT_LABEL` · `STATUS_VALUES` · `SMCR_ROLES` · `CLAIM_STATUSES` · `CASS_MODELS` · `IDD_QUESTIONS` · `PI_MINIMUMS` · `FOS_LIMITS` · `IDD_CPD_FLOOR_HOURS` · `CASS_RECON_MAX_BUSINESS_DAYS` · `RENEWAL_WINDOWS` · `AUDIT_CAP` · `T0_RULES` · `META`.

## License

MIT.
