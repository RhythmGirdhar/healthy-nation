# Azure deployment status

> **Status:** Planning

Generated: 2026-11-30.

This is the workflow's approval and validation record. The complete proposal, cost basis, release stages, DNS procedure and rollback requirements are in [docs/deployment-plan.md](../docs/deployment-plan.md). Substantive project guidance remains in `docs`.

## 1. Project overview

Prepare the existing Healthy Nation static storefront for a future release at `https://healthynation.co.in`.

**Path:** Modernize existing application for Azure hosting. No application rewrite.

**Permission:** Planning only. No Azure resource, account, GitHub workflow, DNS or public-release changes are authorized by this record.

## 2. Requirements

| Attribute | Value |
| --- | --- |
| Classification | Customer-facing business production after launch approval. |
| Scale | Initial small food storefront; no measured traffic forecast. |
| Budget | Cost-optimized; proposed $10-15 monthly hosting/DNS allowance before tax and listed exclusions; $20 alert budget. |
| Subscription | Not selected or inspected. Confirm the exact subscription and production-use terms with the user before execution. |
| Credit | User reports $150/month. Offer not verified. Visual Studio credits cannot fund production. |
| Location | East Asia proposed for evaluation; user confirmation, service availability and subscription checks still required. Static content is globally delivered. |
| Domain | User requested `healthynation.co.in`; DNS control and provider remain unverified. |

## 3. Components detected

| Component | Type | Technology | Path |
| --- | --- | --- | --- |
| Storefront and request preparation | Static frontend | Next.js, TypeScript, editable JSON | `web` |
| Release files | Generated static content | HTML, scripts, styles, images, catalog | `web/out` |
| Order confirmation | External manual process | Customer sends in WhatsApp | No deployed backend |

## 4. Recipe selection

**Selected:** Bicep for a small resource definition, with GitHub Actions for checked static-file uploads.

**Rationale:** One static hosting resource does not need an additional deployment framework, container image or separate infrastructure state service. No infrastructure or workflow files have been generated.

## 5. Architecture

**Hosting:** Azure Static Web Apps Standard. Keep the existing static export, not hybrid Next.js hosting.

**Supporting services:** Use existing DNS where possible. Add Azure DNS only after a provider capability check and separate approval. Use budget alerts and platform metrics; select an availability check before launch. No database, runtime API, application telemetry store, Key Vault or application managed identity is planned for V1.

See the [complete proposal](../docs/deployment-plan.md) for costs, release boundaries and acceptance checks.

## 6. Provisioning limit checklist

**Capacity status: Not validated. No account-specific quota, policy or region check was run.**

The quota guidance has been loaded. A quota query needs a confirmed subscription and location, so live checks are deferred rather than run against an unknown account.

| Resource type | Planned count | Total after deployment | Limit or evidence | Required action |
| --- | --- | --- | --- | --- |
| `Microsoft.Resources/resourceGroups` | 1 | Cannot calculate without current usage | Account usage and applicable limit not checked | Check the selected subscription and permissions. |
| `Microsoft.Web/staticSites` | 1 Standard app | Cannot calculate without current usage | Published limit: 100 Standard apps per subscription. Current usage unknown. | Check provider registration, region, policies and usage. Try quota CLI first; if unsupported, use account inventory and official limits. |
| `Microsoft.Consumption/budgets` | 1 | Cannot calculate without current usage | Billing scope, support and permissions not checked | Confirm supported billing scope and alert setup. |
| `Microsoft.Network/dnsZones` | 0 by default; 1 only if approved | Cannot calculate if a zone becomes necessary | Existing provider capability and account usage not checked | Retain existing DNS where suitable. Validate limits before any approved DNS-host move. |
| Static release files | Existing export: 571 files, about 17.9 MiB | Final release package must be remeasured | Published Standard limits: 15,000 files and 500 MB per environment | Recheck the approved final package. |
| Custom domains | 2 proposed | Existing bindings unknown | Root and `www` are within the minimum of the published plan limits | Verify current account limits and existing bindings before adding domains. |

Published limits are planning evidence only, not a passed deployment-capacity check. No quota extension, provider registration or Azure setting was changed.

## 7. Execution checklist

- [x] Inspect current application and deployment files.
- [x] Check official hosting, price, domain and credit references.
- [x] Record the proposed architecture, costs, release path and rollback.
- [ ] Confirm subscription, credit terms, location, DNS provider and release branch.
- [ ] Check live usage, quotas, policies and required permissions.
- [ ] Obtain approval to prepare infrastructure and release files.
- [ ] Generate the approved files and complete local checks.
- [ ] Set status to `Ready for Validation`, then use `azure-validate`.
- [ ] Record validation proof and set status to `Validated` only after all checks pass.
- [ ] Obtain explicit resource-creation approval before using `azure-deploy`.
- [ ] Obtain separate approval for DNS changes and public launch.
- [ ] Record verified URLs, release identity, cost controls and handover.

## 8. Validation proof

No Azure deployment validation has run. The state must not be changed to `Validated` based on the earlier local application checks or public documentation.

## 9. Files to generate after approval

| File | Purpose | State |
| --- | --- | --- |
| `infra/main.bicep` | Small Static Web App resource definition | Not generated |
| Environment parameter file | Non-secret, confirmed Azure settings | Not generated |
| `web/public/staticwebapp.config.json` | Routing, response and cache policy | Not generated |
| GitHub Actions workflow | Checks, release packages and owner-run uploads | Not generated |
| Metadata, sitemap and search settings | Use the confirmed public origin and control preview indexing | Not implemented |

Current next step: review the proposal. This record grants no deployment permission.
