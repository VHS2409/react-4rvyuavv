# Stripe Activation Pack — Fawateer

**Entity:** NOORBASIRA AI TECHNOLOGIES - FZCO · Service Licence No. 90577 (Dubai Integrated Economic Zones Authority)
**Product:** Fawateer — AI VAT compliance for UAE invoices (fawateer.ai)
**Prepared:** 31 July 2026 · All URLs re-verified live on this date (one HTTP fetch each, all returned `200 OK`).

This document is the single reference for the day the Stripe account activation form is submitted. It consolidates the compliance audit result, the reviewer URL list, the statement descriptor decision, and the activation-day + post-approval sequence.

---

## 1. Compliance audit — final PASS/FAIL table

Every item Stripe's activation review checks for a SaaS business, verified against the live site on 31 July 2026.

| # | Requirement | Result | Evidence (live, 31 Jul 2026) |
|---|-------------|:------:|------------------------------|
| 1 | Website live over HTTPS, describes the product | **PASS** | `https://fawateer.ai/` → HTTP 200. Title: *"AI VAT checks for UAE invoices — both directions, before you file \| Fawateer"*. Full product explanation, how-it-works section, demo pages. |
| 2 | Pricing publicly visible, with currency | **PASS** | Homepage `#pricing` section (`id="pricing"` present in HTML). Plans and amounts shown in AED: Free (AED 0), Starter AED 199/mo (AED 1,990/yr), Pro AED 499/mo (AED 4,990/yr). States: *"All prices on this site and in the app are in UAE Dirhams (AED) and are the amounts you will be charged."* |
| 3 | Refund & cancellation policy | **PASS** | `https://fawateer.ai/refund-policy/` → HTTP 200. "Refund & Cancellation Policy", last updated 28 July 2026. Covers: self-serve cancellation (Account → Subscription), access kept to end of paid period, explicit refund situations (double charge, billing error, unspent top-up, broken paid feature, substantial unavailability), refunds to original payment method within 5 business days, statutory rights under UAE Federal Law No. 15 of 2020 preserved. |
| 4 | Terms of Service | **PASS** | `https://fawateer.ai/terms/` → HTTP 200. Last updated 4 June 2026. Names the operating entity (*"operated by NOORBASIRA AI TECHNOLOGIES - FZCO (Service Licence No. 90577, Dubai Integrated Economic Zones Authority)"*), and §4 explicitly authorises Stripe as payment processor with recurring-billing consent and checkout ToS acceptance. |
| 5 | Privacy Policy | **PASS** | `https://fawateer.ai/privacy/` → HTTP 200. Last updated 28 July 2026. Names the entity and licence, states compliance with UAE PDPL (Federal Decree-Law No. 45 of 2021), lists data collected and processors (Clerk for auth). |
| 6 | Customer contact information | **PASS** | `https://fawateer.ai/contact/` → HTTP 200. Dedicated billing/refund address `support@fawateer.ai` (2-business-day reply commitment), plus `privacy@fawateer.ai` and `hello@fawateer.ai`. |
| 7 | Legal entity + registered address disclosed on site | **PASS** | Contact page and refund policy both show: *"NOORBASIRA AI TECHNOLOGIES - FZCO, DSO-DDP-A5-D-FLEX-G103, Building A5, Dubai Silicon Oasis, Dubai, United Arab Emirates — Service Licence No. 90577 · Dubai Integrated Economic Zones Authority."* Also embedded in homepage structured data (`legalName`, `PostalAddress`, licence as `identifier`). |
| 8 | Subscription auto-renewal disclosed before payment | **PASS** | Refund policy §4: *"Paid plans are subscriptions. They renew automatically… You will be told this at checkout, and you must tick a box accepting our Terms of Service before payment is taken."* Annual = 10× monthly price (2 months free), disclosed on the pricing section. |
| 9 | One-time purchases (credit top-ups) terms disclosed | **PASS** | Refund policy §7: top-ups are one-off, non-renewing; credits expire after 90 days (stated on purchase screen); unspent top-ups refundable in full. |
| 10 | No charging before launch / clear early-access state | **PASS** | Refund policy §2: *"Purchasing is switched off in the product, so no subscription, top-up or add-on can currently be bought or billed."* Matches the `SELLING_ENABLED=OFF` product flag. |

**Overall: PASS — 10/10. No blockers for submitting activation.**

> Note (resolved 31 Jul 2026): `https://www.fawateer.ai/` previously returned 403 (Cloudflare Error 1000 — stale `www` A records pointing at Cloudflare IPs). Fixed via a proxied `www` DNS record + a 301 Redirect Rule to the apex; verified: `www` → 301 → `https://fawateer.ai/` with path and query preserved, no loop, valid certificate. The apex URLs below remain the canonical ones to give Stripe.

---

## 2. Reviewer URL list (give these to Stripe exactly as written)

Each URL fetched once, live, on 31 July 2026 — all returned HTTP 200.

| Page | URL | Status |
|------|-----|:------:|
| Homepage | `https://fawateer.ai/` | 200 ✅ |
| Pricing | `https://fawateer.ai/#pricing` (pricing is a section of the homepage — the anchor resolves; there is no separate `/pricing/` page) | 200 ✅ |
| Refund & Cancellation Policy | `https://fawateer.ai/refund-policy/` | 200 ✅ |
| Terms of Service | `https://fawateer.ai/terms/` | 200 ✅ |
| Privacy Policy | `https://fawateer.ai/privacy/` | 200 ✅ |
| Contact | `https://fawateer.ai/contact/` | 200 ✅ |

---

## 3. Statement descriptor decision

| Field | Value | Rationale |
|-------|-------|-----------|
| **Statement descriptor** | `FAWATEER.AI` | 11 characters — within Stripe's 5–22 char limit. Matches the domain the customer visited, which is the single best defence against "unrecognised charge" disputes. |
| **Shortened descriptor** | `FAWATEER` | 8 characters — within the 10-char limit for the shortened descriptor. Used as the prefix when dynamic suffixes are added later (e.g. `FAWATEER* TOPUP`). |

**Decision: register both.** Enter `FAWATEER.AI` as the statement descriptor and `FAWATEER` as the shortened descriptor in **Stripe Dashboard → Settings → Business → Public details** during activation. Do not use the legal name (NOORBASIRA…) on statements — customers know the product as Fawateer, not the holding entity.

---

## 4. ⚠️ Reminder — register the ToS URL in Stripe settings

Stripe does **not** pick up the Terms of Service from the website on its own. During activation, and again after approval, make sure the ToS URL is registered in the Dashboard:

1. **Settings → Business → Public details** — set the business website to `https://fawateer.ai/` and add support contact `support@fawateer.ai`.
2. **Settings → Checkout and Payment Links** (and any Customer Portal configuration) — set **Terms of service URL** to `https://fawateer.ai/terms/` and **Privacy policy URL** to `https://fawateer.ai/privacy/`, so the checkout "I agree to the Terms" checkbox links to the real document. The refund policy §4 promise (*"you must tick a box accepting our Terms of Service before payment is taken"*) depends on this being configured — it is a stated commitment, not an optional nicety.

---

## 5. Activation-day checklist

### 5a. Exact values to enter in the activation form

| Stripe field | Enter exactly |
|--------------|---------------|
| Legal business name | `NOORBASIRA AI TECHNOLOGIES - FZCO` |
| Business type / structure | Company → **Free Zone LLC** (FZCO) |
| Registration / licence number | `90577` (Service Licence, Dubai Integrated Economic Zones Authority) |
| Registered business address | `DSO-DDP-A5-D-FLEX-G103, Building A5, Dubai Silicon Oasis, Dubai, United Arab Emirates` |
| Business website | `https://fawateer.ai/` |
| Support email | `support@fawateer.ai` |
| Statement descriptor | `FAWATEER.AI` |
| Shortened descriptor | `FAWATEER` |
| Product description | `Fawateer (fawateer.ai) is a B2B SaaS platform for UAE VAT compliance. Businesses upload or sync their invoices and the platform AI-checks VAT treatment in both directions (purchases and sales) before filing, produces VAT-201 validation and FTA-format audit files. Customers pay recurring subscriptions (AED 199 or AED 499 per month, or annual equivalents) plus optional one-time credit top-up packs. All prices in AED. No physical goods, no shipping.` |

Also have to hand: trade licence PDF (licence 90577), Emirates ID / passport of the account representative, and the AED bank account details (IBAN) for payouts.

### 5b. Post-approval sequence (from the SELLING_ENABLED runbook)

Follow the SELLING_ENABLED runbook order exactly. **`SELLING_ENABLED` stays OFF throughout — approval does not launch selling.**

1. **Recreate products and prices in live mode.** Test-mode products/prices do not carry over. Recreate each plan and top-up pack in live mode (AED): Starter monthly AED 199, Starter annual AED 1,990, Pro monthly AED 499, Pro annual AED 4,990, plus the credit top-up pack(s). Record the new live `price_...` IDs in the app's configuration.
2. **Create the live webhook endpoint** pointing at the production webhook URL, subscribed to the same event set as the test endpoint, and copy the **live signing secret** (`whsec_...`) into the production environment secrets. Verify a test event from the Dashboard is received and signature-verified.
3. **Swap API keys** in production configuration: replace the test `pk_test_.../sk_test_...` pair with the live `pk_live_.../sk_live_...` pair. The secret key and signing secret go into the secret store only — never into the repo.
4. **Prove the pipe: one real charge, then refund it.** Run exactly one live transaction on a real card (smallest practical amount): confirm the charge succeeds, the webhook fires and is processed, the statement descriptor shows as `FAWATEER.AI`, and the payout schedule is sane — then **refund it in full** from the Dashboard and confirm the refund webhook is also processed.
5. **`SELLING_ENABLED` remains OFF.** Do not enable purchasing as part of activation. Turning selling on is a separate, deliberate launch decision with its own runbook steps (pricing announcement to early-access users first, per refund policy §2). Nothing in this pack authorises flipping it.

---

*End of activation pack. Source evidence: live fetches of the six URLs above on 31 July 2026; entity details from the site's contact page, refund policy, terms of service, and homepage structured data.*
