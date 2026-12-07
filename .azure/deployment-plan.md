# Healthy Nation learning deployment

> **Status:** Validated

## Approved scope

On 2026-12-07 the owner confirmed the personal Visual Studio Enterprise subscription, East Asia, the Free plan and a learning site that anyone with the Azure URL can open. Ask search engines not to list it. This is not a private site. The owner maintains the repository. No founder account or invitation is needed.

Create one new group, `rg-healthy-nation-learning`, and one Free Static Web App, `swa-healthy-nation-learning`. Use the existing static export and GitHub checks. Only the learning app receives checked updates from the existing personal repository branch `rgirdhar-microsoft-readme-refresh`. Do not deploy from pull requests. No custom domain, DNS, production release, paid tier, budget service, customer database or payment processing is approved.

## Research and capacity

- The personal Azure subscription is enabled. `Microsoft.Web` is registered and lists East Asia for `staticSites`. Four resource groups and no Static Web Apps were found before this work. The proposed group name was unused.
- The [Free limits](https://learn.microsoft.com/en-us/azure/static-web-apps/quotas) are 10 apps per subscription, 250 MB per environment, 15,000 files and 100 GB monthly transfer with no paid transfer overage. The previous export contained 571 files and 18,494,048 bytes. One additional app fits the published limits.
- The Azure quota command could not return a customer-specific limit because `Microsoft.Quota` is not registered. Do not register an extra provider or request a quota increase just to obtain this figure. Check actual deployment eligibility through Azure template validation.
- Use the [verified Static Web App module, version 0.9.6](https://github.com/Azure/bicep-registry-modules/tree/avm/res/web/static-site/0.9.6/avm/res/web/static-site), with a fixed Free tier and optional telemetry off. No server, API, separate identity or paid content delivery service is needed.
- Use [prebuilt uploads](https://learn.microsoft.com/en-us/azure/static-web-apps/build-configuration) and [host configuration](https://learn.microsoft.com/en-us/azure/static-web-apps/configuration). No upload step gets a PR-comment token. Protect the Azure credential in a branch-restricted GitHub `learning` environment.
- Standard hosting and DNS for a possible business launch are a separate [proposal](../docs/deployment-plan.md). The Visual Studio credit is for personal development and testing.

## Execution record

1. Prepare the Bicep files, host settings and checked learning-site upload.
2. Verify the exported files, compile Bicep, and inspect Azure's read-only validation and change preview.
3. Create the Free app in the approved subscription. Record the hostname from Azure, not from a guessed name.
4. Configure the `learning` environment on GitHub and publish the checked artifact. Leave the business release disabled.
5. Test the public HTTPS address without credentials. Verify the homepage, direct dish links, menu freshness, search exclusion and a real 404.

Prepared `infra/main.bicep`, its single hosting module, `web/public/staticwebapp.config.json`, non-indexable HTML metadata and a learning-only upload job. The Bicep compiler and linter passed. The current local export includes the host configuration and 404 page: 572 files, 18,495,836 bytes. No Azure resource or DNS record has been changed at this stage.

## 7. Validation proof

On 2026-12-07 `az account show` matched the approved personal subscription. `az bicep build` and `az bicep lint` passed. `az deployment sub validate --validation-level Provider` succeeded with `infra/main.bicep` and `infra/main.parameters.json`. The change preview (`az deployment sub what-if`) reported exactly two creations: the named group and one Free Static Web App, both in East Asia. No existing resource would change or be deleted. `az policy assignment list` showed the default security assignment, and provider validation reported no policy errors. No managed identity or role assignment is required for this static app.

The final template pins the Azure Verified Module. A second provider validation and change preview passed with the same two creations.

## Provisioned resources

The subscription deployment `healthy-nation-learning` succeeded on 2026-12-07. Azure returned [the learning address](https://orange-field-07caac900.4.azurestaticapps.net/), the Free tier and East Asia. The resource group contains one static site. It has no custom domains, managed identity or app-level role grants. The `learning` environment accepts only the release branch, and the learning upload switch is enabled. Site publication is verified by the `Publish the learning site` job, not by resource creation alone.
