// @ai-native-solutions/fallinsurance-sdk
// UK GI insurance broker toolkit — extracted verbatim from the FallInsurance reference implementation.
// MIT. No dependencies. Runs in Node 18+, browsers, Deno, Bun.

// ============================================================
// Product classes & labels (ICOBS / IDD non-life scope)
// ============================================================
export const PRODUCT_CLASSES = [
  'commercial-property', 'EL', 'PL', 'motor-fleet', 'cyber', 'PI', 'D&O',
  'landlord', 'home', 'travel', 'health', 'pet', 'other'
];

export const PRODUCT_LABEL = {
  'commercial-property': 'Commercial Property',
  'EL': 'Employers Liability',
  'PL': 'Public Liability',
  'motor-fleet': 'Motor Fleet',
  'cyber': 'Cyber',
  'PI': 'Professional Indemnity',
  'D&O': 'Directors & Officers',
  'landlord': 'Landlord',
  'home': 'Home',
  'travel': 'Travel',
  'health': 'Health',
  'pet': 'Pet',
  'other': 'Other'
};

export const STATUS_VALUES = ['quote', 'in-force', 'mid-term-cancel', 'lapsed', 'claimed', 'renewed'];

export const SMCR_ROLES = [
  { id: 'SMF1', label: 'SMF1 — CEO' },
  { id: 'SMF3', label: 'SMF3 — Executive Director' },
  { id: 'SMF16', label: 'SMF16 — Compliance Oversight' },
  { id: 'SMF17', label: 'SMF17 — MLRO' },
  { id: 'SMF22', label: 'SMF22 — Other Overall Responsibility' },
  { id: 'SMF27', label: 'SMF27 — Partner' },
  { id: 'CF30', label: 'Certification — Customer-facing' }
];

export const CLAIM_STATUSES = ['notified', 'open', 'settled', 'declined', 'withdrawn'];

export const CASS_MODELS = [
  { id: 'statutory', label: 'Statutory trust (CASS 5.3)' },
  { id: 'non-statutory', label: 'Non-statutory trust (CASS 5.4)' },
  { id: 'risk-transfer', label: 'Risk transfer only' }
];

export const IDD_QUESTIONS = [
  { key: 'coverFor', label: 'What does the client need cover for?', hint: 'Capture the scope of cover sought — property, liability, business interruption period, vehicles, key persons, professional services exposure, cyber, etc.' },
  { key: 'capacity', label: 'Capacity to bear loss', hint: 'Self-insured retentions the client can absorb, financial strength, regulatory cover requirements (e.g. lease covenants, FCA capital), tolerance for excess/deductible levels.' },
  { key: 'claimsHistory', label: 'Claims history & risk profile', hint: 'Last 5 years claims, any incidents not yet claims, change of risk (new premises, increased turnover, new activities). Affects fair-presentation duty under Insurance Act 2015.' },
  { key: 'preferences', label: 'Preferences & exclusions', hint: 'Insurer preferences, ESG/Shariah constraints, must-have endorsements, exclusions client is willing to accept.' },
  { key: 'vulnerabilities', label: 'Vulnerable customer drivers (FG21/1)', hint: 'Health, life events, resilience, capability. If any present, document the adjusted approach and any additional support.' }
];

// FCA MIPRU 3.2.7R minimums (£ converted from EUR, 2023 update).
export const PI_MINIMUMS = Object.freeze({
  perClaim: 1_300_380,
  aggregate: 1_924_560,
  citation: 'MIPRU 3.2.7R'
});

// FOS award limits (from 01-Apr-2024).
export const FOS_LIMITS = Object.freeze({
  onOrAfter_2019_04_01: 430_000,
  before_2019_04_01: 195_000,
  citation: 'DISP 3.7.4R'
});

// IDD CPD floor per distributor per year (Article 10).
export const IDD_CPD_FLOOR_HOURS = 15;

// CASS 5 internal reconciliation cadence (CASS 5.5.63R).
export const CASS_RECON_MAX_BUSINESS_DAYS = 25;

// ============================================================
// T0 offline rules — 14 canonical UK GI-broker briefings.
// Each rule is public FCA-sourcebook material summarised for adviser reference.
// ============================================================
export const T0_RULES = [
  {
    q: "What is IDD Article 20 demands & needs?",
    a: "IDD Article 20 (Insurance Distribution Directive 2016/97, in force 01-Oct-2018) requires that before concluding any insurance contract the distributor must specify, on the basis of information obtained from the customer, the customer's demands and needs, and ensure the contract proposed is consistent with them. Output must be provided to the customer in a clear, accurate, and comprehensible form. For non-advised sales, the demands-and-needs statement is mandatory; for advised sales, the personalised recommendation must additionally explain why a particular product best meets the customer's demands and needs. FCA ICOBS 5.2 implements this in UK rules — keep evidence on file for at least the policy term + 6 years."
  },
  {
    q: "IPID requirements?",
    a: "The Insurance Product Information Document (IPID) is a standardised pre-contractual disclosure required under IDD Article 20(5) for non-life insurance products. It must be provided on a durable medium before the contract is concluded. Mandatory content (FCA ICOBS 6.1.10A): product name and manufacturer; type of insurance; main risks insured; sum insured; geographic scope; main exclusions; obligations at start, during and at end of contract; means and duration of payments; termination conditions. Must be a stand-alone document, max 2 sides of A4, use the prescribed common format and icons. Brokers should record delivery method, date, version hash and recipient."
  },
  {
    q: "CASS 5 client money rules?",
    a: "CASS 5 governs insurance broker client money. Two permitted models: (a) statutory trust (CASS 5.3) — strictest, money held on trust for clients; (b) non-statutory trust (CASS 5.4) — permits use of client money to extend credit and pay claims/refunds across clients. Mixed accounts must be reconciled and split same business day. Internal client money reconciliation must be performed as often as necessary and at least every 25 business days (CASS 5.5.63) — amber flag at 25d, red at 45d. External (bank) reconciliation at least monthly. A client money resource check confirms resource >= requirement; any shortfall must be funded from the firm's own resources by close of next business day. Must hold money in approved bank, get acknowledgement letter, and submit CMAR returns to FCA."
  },
  {
    q: "Insurance Distribution Directive overview?",
    a: "IDD (Directive 2016/97/EU) replaced the Insurance Mediation Directive on 01-Oct-2018, retained post-Brexit. Scope: anyone distributing insurance, including ancillary intermediaries above thresholds. Key requirements: (1) honest, fair, professional conduct in the customer's best interests; (2) 15 hours/year CPD for distributors; (3) demands-and-needs assessment for every sale (Art 20); (4) IPID for non-life products; (5) remuneration disclosure — nature (fee/commission/mix) and basis (Art 19); (6) cross-selling restrictions; (7) product oversight & governance (POG) — manufacturer must define target market and review periodically; (8) conflicts of interest management. Implemented in FCA ICOBS, SYSC and PROD 4 sourcebooks."
  },
  {
    q: "Commercial vs consumer customer category?",
    a: "FCA ICOBS distinguishes 'consumer' (any natural person acting outside their trade, business or profession) from 'commercial customer' (everyone else). Consequences: consumers receive heightened protection — ICOBS 5.1.4 duty of fair presentation reversed (insurer bears more burden), Consumer Insurance (Disclosure and Representations) Act 2012 replaces Marine Insurance Act 1906 §17–20 utmost good faith for them, CIDRA only requires reasonable care not to misrepresent. Commercial customers fall under Insurance Act 2015 fair-presentation duty (knew or ought to know), with proportionate remedies for breach. IPID is mandatory for both unless customer is a 'large risk' (Art 13 of Solvency II — large industrial/transport)."
  },
  {
    q: "Conduct of Business COBS for insurance?",
    a: "Insurance distribution sits primarily under ICOBS (Insurance: Conduct of Business sourcebook), not COBS. ICOBS chapters: 2 general matters; 4 information to customers (status, scope, remuneration); 5 identifying client needs (D&N statement, suitability for advised sales); 6 product information (IPID, policy summary, additional ICOBS 6A rules for protection); 7 cancellation (consumer 14-day cooling off, 30 for pure protection); 8 claims handling — promptly, fairly, no unreasonable barriers, regular updates. Pure-protection life cover sits in COBS instead. PROD 4 sets product-oversight rules for manufacturers and distributors."
  },
  {
    q: "AR vs DA broker?",
    a: "Directly Authorised (DA) brokers are individually authorised by the FCA and carry their own permissions, capital requirements, PI cover (min £1,300,380 per claim, £1,924,560 aggregate under MIPRU 3.2.7R, indexed) and reporting (GABRIEL/RegData, CMAR). Appointed Representatives (AR) operate under a Principal firm's permissions — the Principal accepts full regulatory responsibility for the AR's regulated activities (FSMA s.39). Principal must maintain a written AR agreement, ensure fit-and-proper status, supervise activities, and meets capital and CMAR for the AR. AR can switch to DA but typically needs significant capital, dedicated compliance and broker management systems."
  },
  {
    q: "Conduct rule 4 — fair clear not misleading?",
    a: "Individual Conduct Rule 4 (SM&CR): 'You must pay due regard to the interests of customers and treat them fairly.' Combined with Principle 7 (communications must be clear, fair and not misleading) and the Consumer Duty (PRIN 2A, in force 31-Jul-2023 for new and 31-Jul-2024 for closed products). Consumer Duty cross-cutting rules require firms to act in good faith, avoid foreseeable harm, and enable customers to pursue their financial objectives. Four outcomes: products & services, price & value, consumer understanding, consumer support. Insurance brokers must evidence fair value assessment annually for all consumer products. Breach attracts SM&CR enforcement against individuals as well as firm action."
  },
  {
    q: "Cyber insurance market?",
    a: "UK cyber market is a fast-growing segment. Typical SME standalone cover ranges from £25k to £5m limit, premiums £400–£15k depending on revenue, sector, controls. Standard insuring agreements: (1) first-party — incident response (forensics, legal, PR, notification costs), business interruption, cyber extortion (incl. ransomware ransom subject to OFAC/sanctions filter), data restoration; (2) third-party — privacy liability (GDPR fines insurable to extent permitted by law), network security liability, media liability. Key exclusions: war/cyber-war (post Lloyd's LMA5564/5565/5566/5567 wordings effective Mar-2023), infrastructure exclusions, unpatched-vulnerability. Risk controls expected: MFA, EDR, backups (offline/immutable), patching SLA, incident response plan, employee training."
  },
  {
    q: "PI minimum cover for brokers?",
    a: "MIPRU 3.2.7R sets minimum PI cover for insurance intermediaries: at least €1,250,000 per claim AND €1,850,000 aggregate, OR if 'sole liability is for the firm', alternative resource capital may be held under MIPRU 3.2.16R. FCA converted figures stand at £1,300,380 per claim and £1,924,560 aggregate (2023 update). The cover must include claims arising from breach of duty (MIPRU 3.2.10R), apply to all permitted activities, have an excess of no more than the higher of £5,000 or 1.5% of annual income (MIPRU 3.2.14R), and be from an EEA-authorised insurer or equivalent (MIPRU 3.2.11R). Networks may aggregate cover across their ARs but the per-firm minimum still applies. Renewal date must be tracked — uncovered period = breach of threshold conditions."
  },
  {
    q: "Mid-term adjustment (MTA)?",
    a: "Mid-Term Adjustment (MTA) — any change to a policy during the period of insurance: increase/decrease in sum insured, added/removed vehicles or locations, change in trade activity, additional insureds, change in business turnover. Process: (1) record the demands-and-needs delta (ICOBS 5.2); (2) obtain insurer agreement (or quote, if subject to underwriting); (3) calculate pro-rata or short-period premium adjustment per the policy schedule; (4) collect/refund difference (CASS 5 if money handled); (5) issue endorsement and revised schedule; (6) audit trail of authority and change. Common pitfalls: forgetting to notify insurer (voids cover), failing to refund pro-rata correctly, not updating IPID."
  },
  {
    q: "Premium financing fee disclosure?",
    a: "Where a broker arranges premium financing for a customer, this is a regulated credit activity (CCA 1974 / CONC) requiring an additional permission ('credit broking'). Disclosure required: (a) total amount of credit; (b) APR; (c) total amount payable; (d) duration; (e) any default charges; (f) the firm's commission/fee from the finance provider — Consumer Duty fair-value lens makes hidden commissions on PF a high-risk practice; FCA has raised pricing concerns in multi-firm reviews. Pre-contract information (PCCI) and explanation must be provided in good time. The credit agreement is separate from the insurance contract — cancellation rights differ (14-day cooling-off on consumer credit too)."
  },
  {
    q: "Schemes admin vs full broking?",
    a: "A 'scheme' (or delegated authority / binder / TOBA-DA) is an arrangement under which an underwriting authority is delegated by an insurer to a broker or MGA to bind risks within agreed parameters (occupation, sum insured, premium, retention). Schemes admin = broker operates the scheme: quote, bind, issue documents, collect premium, sometimes pay claims, all within the binder authority. Higher commission (often 25–40%) but heavier obligations: bordereaux reporting, Lloyd's Coverholder approval if at Lloyd's, audit cooperation, conduct & treatment outcome reporting, Consumer Duty fair-value assessment as co-manufacturer (PROD 4.2A). Full broking = placing each risk individually with insurer underwriting on a case-by-case basis — lower commission (typically 10–22.5%), no manufacturing responsibility, no bordereaux."
  },
  {
    q: "FOS limits for insurance?",
    a: "Financial Ombudsman Service (FOS) jurisdiction for insurance complaints: eligible complainants are consumers, micro-enterprises (<10 employees AND <€2m turnover/balance sheet), small businesses (turnover <£6.5m, <50 employees, balance sheet <£5m, post Apr-2019), charities (<£6.5m income), trustees (<£5m net assets), CICs. Award limits (from 01-Apr-2024): (i) £430,000 for complaints about acts/omissions on or after 01-Apr-2019; (ii) £195,000 for complaints about acts/omissions before that date; both indexed annually. FOS can also order interest, costs, and direct firm to take steps. Complaints must reach the firm first; firm has 8 weeks to respond; complainant has 6 months from final response to refer to FOS, 6 years from event / 3 from awareness (whichever later) under DISP 2.8."
  }
];

// ============================================================
// Renewal flags — critical-date buckets
// ============================================================
export const RENEWAL_WINDOWS = Object.freeze({
  black: 7,      // <=7 days
  critical: 14,  // <=14
  red: 30,       // <=30
  amber: 60      // <=60
});

/** Days until an ISO date (YYYY-MM-DD). Returns null on invalid. */
export function daysUntil(dateStr) {
  if (!dateStr) return null;
  const t = new Date(dateStr + 'T12:00:00Z').getTime();
  if (isNaN(t)) return null;
  return Math.ceil((t - Date.now()) / 86400000);
}

/** Bucket a number-of-days-until-renewal into a flag. */
export function renewalFlag(days) {
  if (days === null || days === undefined) return null;
  if (days < 0) return 'lapsed';
  if (days <= RENEWAL_WINDOWS.black) return 'black';
  if (days <= RENEWAL_WINDOWS.critical) return 'critical';
  if (days <= RENEWAL_WINDOWS.red) return 'red';
  if (days <= RENEWAL_WINDOWS.amber) return 'amber';
  return 'ok';
}

/** Filter a set of policies into renewal buckets. */
export function pipelineBuckets(policies) {
  const buckets = { black: [], critical: [], red: [], amber: [], lapsed: [], ok: [] };
  for (const p of policies) {
    if (p.status !== 'in-force') continue;
    const d = daysUntil(p.renewalDate);
    const f = renewalFlag(d);
    if (f && buckets[f]) buckets[f].push({ ...p, _daysUntilRenewal: d });
  }
  return buckets;
}

// ============================================================
// Commission & premium accounting
// ============================================================
export function computePremium({ gross = 0, ipt = 0, fee = 0, commissionPct = 0 }) {
  const g = Number(gross) || 0;
  const t = Number(ipt) || 0;
  const f = Number(fee) || 0;
  const pct = Number(commissionPct) || 0;
  const commission = +(g * pct / 100).toFixed(2);
  const net = +(g - commission).toFixed(2);
  const totalPayable = +(g + t + f).toFixed(2);
  return { gross: g, ipt: t, fee: f, commissionPct: pct, commission, net, totalPayable };
}

// ============================================================
// Bind gate — cannot go in-force without IPID + D&N statement.
// ============================================================
export function canBind(policy) {
  if (!policy) return { ok: false, reason: 'No policy' };
  const ipidOk = !!(policy.ipid && policy.ipid.delivered);
  if (!ipidOk) return { ok: false, reason: 'IPID not recorded as delivered (ICOBS 6.1.10A)' };
  const dn = policy.demandsAndNeeds || '';
  if (!(dn.trim().length > 30)) {
    return { ok: false, reason: 'Demands & Needs statement missing (IDD Art 20 / ICOBS 5.2)' };
  }
  return { ok: true };
}

// ============================================================
// Compile a Demands & Needs statement from structured answers.
// ============================================================
function fmtGBP(n) {
  const v = Number(n) || 0;
  return '£' + v.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function compileDemandsAndNeeds({ policy, client, answers, preparedAt }) {
  const dn = answers || {};
  const p = policy || {};
  const cName = client
    ? (client.preferredName || client.lastName || ((client.firstName || '') + ' ' + (client.lastName || '')).trim() || 'the client')
    : 'the client';
  const prepared = preparedAt
    ? new Date(preparedAt).toISOString().slice(0, 10)
    : new Date().toISOString().slice(0, 10);
  const productLabel = PRODUCT_LABEL[p.productClass] || p.productClass || '[product]';
  return `Demands & Needs Statement (IDD Article 20 / ICOBS 5.2)
Policy: ${p.ref || '[ref]'} · ${productLabel} · ${p.insurer || '[insurer]'}
Customer: ${cName}
Prepared: ${prepared}

DEMANDS
${cName} has identified the following insurance demands: ${dn.coverFor || '[not specified]'}

NEEDS — capacity to bear loss
${dn.capacity || '[not specified]'}

CLAIMS HISTORY & RISK PROFILE
${dn.claimsHistory || '[not specified]'}

PREFERENCES
${dn.preferences || '[none stated]'}

VULNERABLE CUSTOMER ASSESSMENT (FG21/1)
${dn.vulnerabilities || 'No vulnerability drivers identified at point of sale.'}

BROKER STATEMENT
On the basis of the above, this policy (${productLabel} with ${p.insurer || '[insurer]'}, sum insured ${fmtGBP(p.sumInsured)}, indemnity limit ${fmtGBP(p.indemnityLimit)}, excess ${fmtGBP(p.excess)}) is consistent with the demands and needs of ${cName}. The customer is advised to review the cover summary, exclusions and IPID before binding, and to notify the broker of any material change in circumstance under the Insurance Act 2015 fair-presentation duty.`;
}

// ============================================================
// SHA-256 — WebCrypto in browsers, Node crypto in Node.
// ============================================================
export async function sha256(input) {
  const s = String(input == null ? '' : input);
  if (typeof globalThis.crypto !== 'undefined' && globalThis.crypto.subtle) {
    const buf = await globalThis.crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
    return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
  }
  const nodeCrypto = await import('node:crypto');
  return nodeCrypto.createHash('sha256').update(s).digest('hex');
}

// ============================================================
// Audit chain — prev-hash linked, capped, FCA SYSC 6-year retention target.
// ============================================================
export const AUDIT_CAP = 100_000;

export async function appendAudit(chain, entry, opts = {}) {
  const cap = opts.cap || AUDIT_CAP;
  const configVersion = opts.configVersion || 'fallinsurance-sdk@1.0.0';
  const list = Array.isArray(chain) ? chain.slice() : [];
  const last = list.length ? list[list.length - 1] : null;
  const i = last ? last.i + 1 : 1;
  const prevHash = last ? last.docHash : '0'.repeat(64);
  const base = {
    i,
    ts: entry.ts || Date.now(),
    adviserId: entry.adviserId || '',
    clientId: entry.clientId || '',
    policyId: entry.policyId || '',
    action: entry.action || 'unknown',
    reasoning: entry.reasoning || '',
    configVersion,
    prevHash,
    payload: entry.payload || {}
  };
  base.docHash = await sha256(JSON.stringify({
    i, ts: base.ts, action: base.action, prevHash, payload: base.payload
  }));
  base.id = 'au_' + i.toString().padStart(8, '0');
  list.push(base);
  while (list.length > cap) list.shift();
  return { entry: base, chain: list };
}

export async function verifyAudit(chain) {
  if (!Array.isArray(chain) || chain.length === 0) return { ok: true, entries: 0 };
  let prevHash = '0'.repeat(64);
  for (let idx = 0; idx < chain.length; idx++) {
    const e = chain[idx];
    if (e.prevHash !== prevHash) {
      return { ok: false, brokenAt: idx, reason: 'prevHash mismatch' };
    }
    const recomputed = await sha256(JSON.stringify({
      i: e.i, ts: e.ts, action: e.action, prevHash: e.prevHash, payload: e.payload || {}
    }));
    if (recomputed !== e.docHash) {
      return { ok: false, brokenAt: idx, reason: 'docHash mismatch' };
    }
    prevHash = e.docHash;
  }
  return { ok: true, entries: chain.length };
}

// ============================================================
// Compliance snapshot
// ============================================================
export function complianceSnapshot({ firm, advisers = [], policies = [] }) {
  if (!firm) return null;
  const piDays = daysUntil(firm.piExpiresAt);
  const inForce = policies.filter(p => p.status === 'in-force');
  const noIPID = inForce.filter(p => !(p.ipid && p.ipid.delivered)).length;
  const noDN = inForce.filter(p => !(p.demandsAndNeeds && p.demandsAndNeeds.trim().length > 30)).length;
  const vulnerable = policies.filter(p => p.vulnerableCustomerFlag).length;
  const lowCpd = advisers.filter(a => (a.cpdHours || 0) < IDD_CPD_FLOOR_HOURS);
  return {
    pi: {
      expiresAt: firm.piExpiresAt || null,
      daysUntilExpiry: piDays,
      perClaim: firm.piLimitPerClaim || 0,
      aggregate: firm.piAggregate || 0,
      perClaimOk: (firm.piLimitPerClaim || 0) >= PI_MINIMUMS.perClaim,
      aggregateOk: (firm.piAggregate || 0) >= PI_MINIMUMS.aggregate,
      expiryFlag: piDays === null ? null
        : piDays < 0 ? 'lapsed'
        : piDays <= 30 ? 'red'
        : piDays <= 90 ? 'amber'
        : 'ok'
    },
    idd: {
      inForceWithoutIPID: noIPID,
      inForceWeakDN: noDN,
      vulnerableCustomers: vulnerable
    },
    smcr: {
      advisers: advisers.length,
      belowCpdFloor: lowCpd.length,
      cpdFloorHours: IDD_CPD_FLOOR_HOURS,
      lowCpdNames: lowCpd.map(a => a.name).filter(Boolean)
    },
    cass: {
      model: firm.cassModel || null,
      reconCadenceMaxBusinessDays: CASS_RECON_MAX_BUSINESS_DAYS
    }
  };
}

// ============================================================
// T0 offline lookup — token overlap match.
// ============================================================
const STOPWORDS = new Set(['what', 'the', 'and', 'are', 'for', 'with', 'this', 'that', 'from', 'have', 'has', 'was', 'were', 'you', 'your', 'how', 'why', 'when', 'where', 'which', 'about', 'does', 'into', 'over']);

export function lookupT0(query) {
  if (!query) return null;
  const q = String(query).toLowerCase();
  const qTokens = new Set(
    q.split(/[^a-z0-9]+/).filter(t => t.length > 2 && !STOPWORDS.has(t))
  );
  let best = null;
  let bestScore = 0;
  for (const rule of T0_RULES) {
    const qLower = rule.q.toLowerCase();
    const aLower = rule.a.toLowerCase();
    let score = 0;
    for (const tok of qTokens) {
      // Weight matches in the rule question higher than the answer body.
      if (qLower.includes(tok)) score += 4;
      else if (aLower.includes(tok)) score += 1;
    }
    if (qLower.includes(q)) score += 10;
    if (score > bestScore) { bestScore = score; best = rule; }
  }
  return best && bestScore > 0 ? { rule: best, score: bestScore } : null;
}

// ============================================================
// Factories
// ============================================================
function uuidHex(len = 16) {
  const bytes = new Uint8Array(len);
  if (typeof globalThis.crypto !== 'undefined' && globalThis.crypto.getRandomValues) {
    globalThis.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < len; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  return Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('');
}
export function newId(prefix) { return prefix + '_' + uuidHex(8); }

export function createFirm(overrides = {}) {
  return {
    id: newId('firm'),
    name: '',
    tradingName: '',
    fcaRefNo: '',
    companiesHouseNo: '',
    vatNumber: '',
    authorisation: 'DA',
    registeredAddress: { line1: '', city: '', postcode: '' },
    networkPrincipal: '',
    professionalBody: '',
    piInsurer: '',
    piPolicyNo: '',
    piExpiresAt: '',
    piLimitPerClaim: 0,
    piAggregate: 0,
    cassModel: 'statutory',
    iddCompliance: 'pending',
    createdAt: Date.now(),
    ...overrides
  };
}

export function createAdviser(overrides = {}) {
  return {
    id: newId('adv'),
    name: '',
    email: '',
    smcrRole: 'CF30',
    fcaRefNo: '',
    cpdHours: 0,
    status: 'active',
    createdAt: Date.now(),
    ...overrides
  };
}

export function createClient(overrides = {}) {
  return {
    id: newId('cli'),
    firstName: '',
    lastName: '',
    preferredName: '',
    customerCategory: 'commercial',
    industry: '',
    adviserId: '',
    kyc: { status: 'unverified' },
    createdAt: Date.now(),
    ...overrides
  };
}

export function createPolicy(overrides = {}) {
  return {
    id: newId('pol'),
    ref: '',
    clientId: '',
    adviserId: '',
    productClass: 'other',
    insurer: '',
    status: 'quote',
    inceptionDate: '',
    renewalDate: '',
    sumInsured: 0,
    indemnityLimit: 0,
    excess: 0,
    commissionPct: 0,
    premium: { gross: 0, ipt: 0, fee: 0, commission: 0, net: 0 },
    cover: { insuring: '', exclusions: [], endorsements: [] },
    dnAnswers: { coverFor: '', capacity: '', claimsHistory: '', preferences: '', vulnerabilities: '' },
    demandsAndNeeds: '',
    ipid: { delivered: false, deliveredAt: null, version: '', sha256: '', method: '' },
    midTermAdjustments: [],
    claims: [],
    timeline: [],
    vulnerableCustomerFlag: false,
    createdAt: Date.now(),
    ...overrides
  };
}

export const META = Object.freeze({
  name: 'fallinsurance-sdk',
  version: '1.0.0',
  license: 'MIT',
  scope: 'UK GI broker · IDD · ICOBS · CASS 5 · SM&CR · Consumer Duty'
});
