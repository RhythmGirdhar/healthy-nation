# Azure deployment plan

[Documentation index](README.md) | [Architecture](architecture.md) | [Deployment status](../.azure/deployment-plan.md)

The [learning site](https://orange-field-07caac900.4.azurestaticapps.net/) uses Azure Static Web Apps Free in East Asia. Anyone can open it without signing in. The owner maintains the repository. No DNS records were changed. The Standard plan and custom domain below are proposals for a later business release, not its approval.

## Recommendation

Use **Azure Static Web Apps Standard** for `https://healthynation.co.in`. Keep the current Next.js static export and editable JSON. Do not add a running Next.js server, database, container, Azure Front Door or content editor for this release.

Azure serves the generated pages, scripts and images. Meal selection stays in the customer's browser. The customer sends the request in WhatsApp, and the team confirms the order.

```mermaid
flowchart LR
    A["Approved source and content"] --> B["Build and checks"]
    B --> C["Azure Static Web Apps"]
    C --> D["Customer at healthynation.co.in"]
    D --> E["Customer sends a WhatsApp request"]
```

### Personal learning subscription

The owner confirmed that the $150 monthly credit belongs to a **personal Azure account**, and that this project is being used to learn web development. The next Azure step is a learning/test deployment in that personal subscription. Do not use the work account or its resources.

The CLI verified the owner's enabled personal Visual Studio Enterprise Subscription on 2026-12-07. The owner approved East Asia, Free hosting and public access for the learning site. The public Standard base rate for East Asia was rechecked at USD 9/month; this app does not use it. The available credit balance was not checked. The [Visual Studio monthly benefit](https://azure.microsoft.com/en-us/pricing/member-offers/credit-for-visual-studio-subscribers/) is for development and testing.

Keep the learning setup small. There is no need to spend the full allowance. The public business site can use the same release design after its content, domain and subscription are ready.

## Scope and current evidence

The owner selected Azure and requested `healthynation.co.in`. Domain control and the DNS provider still need verification. Leave `thehealthynation.in` unchanged unless a later decision approves its use.

On 2026-12-14 (Pacific time), both the local DNS resolver and Google Public DNS returned `NXDOMAIN` for `healthynation.co.in` when asked for its name servers. This does not establish who owns it. Verify the exact spelling and active name servers in the owner's registrar account before preparing website records. Do not change mail records or point the business name at the learning site.

The current application already has:

- Static export, trailing-slash routes and local images in `web/next.config.ts`.
- A generated public menu snapshot at `/catalog.json`, not an application API.
- Build-validated content and browser-side request checks.
- No website checkout, payments, customer accounts or private order database.

The existing local export contains **571 files and 18,800,037 bytes**, about 17.9 MiB. This is below the published Standard single-environment limit of 500 MB and 15,000 files. This measurement is not a new build result or proof that an Azure subscription has capacity.

The subscription template in `infra/main.bicep` creates only the learning group and the Free app. `.github/workflows/checks.yml` runs all checks before the learning upload. It downloads the same run's build artifact, checks the branch head and publishes the files without rebuilding. It compares the public homepage and catalog to that artifact. `LEARNING_SITE_URL` and the app-specific secret are in the branch-restricted GitHub `learning` environment. Only the repository switch `AZURE_LEARNING_DEPLOY_ENABLED` controls these uploads. The proposed business release below is still disabled.

## Publishing design for approval

Keep one repository and one static website. A normal content change should not require an Azure sign-in or a manual upload.

```mermaid
flowchart LR
    A["Edit content in the agent app"] --> B["Push a reviewed change"]
    B --> C["GitHub checks and static build"]
    C --> D["Browser checks"]
    D --> E["Upload the checked files to Azure"]
    E --> F["Check the live release"]
```

Each box has one outgoing arrow so the release order is clear. A failed check stops publication. The last working site stays available.

| Decision | Proposed behavior |
| --- | --- |
| Build checks | Run on pushes and pull requests. Install from the lockfile, check types and lint, run unit tests, export the site, then run browser tests. |
| Release branch | Choose one branch explicitly. GitHub currently reports `rgirdhar-microsoft-readme-refresh` as the default. Do not silently rename it or assume `main`. |
| Automatic publication | After launch approval, a successful push to the selected branch uploads the checked export. Changes on other branches do not deploy. |
| Initial safety lock | Leave `AZURE_DEPLOY_ENABLED` unset until Azure, content and domain checks pass. An ordinary source push must not create resources or publish a site before that approval. |
| Release credentials | Store the app-specific deployment token in the GitHub `production` environment. Give the check job no Azure credential. Do not send a PR-comment token to the Azure action. |
| Release files | Keep the checked export and its source commit as a GitHub build artifact. Upload those files without a second build. |
| Failed or overlapping runs | Stop on a failed check. Serialize uploads and reject an older revision if a newer commit is already on the release branch. |
| Search visibility | Local and review builds stay out of search. Enable canonical metadata, sitemap and indexing only for the approved public release. Search blocking does not make a preview private. |
| Recovery | Redeploy a checked, business-approved revision. Do not restore an old menu if its prices or availability are wrong. |

### Who edits the site

The owner maintains the site for now. No founder account, repository invitation or admin website is needed. If the owner delegates editing later, use a separate GitHub account. Do not share the owner's account, Azure password or deployment token. The steps below describe that future option.

1. The founder opens this repository in their agent app and asks for a specific menu or wording change.
2. The agent edits the same validated content files and shows the change for review.
3. It pushes to a working branch. GitHub checks the change without access to the Azure credential.
4. The owner reviews the proposed change and merges it into the release branch.
5. The same release checks run, then Azure receives the checked site automatically.

After the process is reliable, the owner can decide whether trusted routine edits may go straight to the release branch. Keep branch protection and required checks where supported. Publishing speed depends on successful checks, not on an agent's claim that the edit is complete.

The founder can make this change on another computer. Nothing needs to be copied into this local worktree, and this computer does not need to stay on. A future form-based editor can use the same release path; it is not required for this launch.

## Expected cost

USD estimates before tax, based on public information checked on 2026-11-30. Confirm the selected subscription's price before creation.

| Item | Expected cost | Decision |
| --- | --- | --- |
| One Static Web Apps Standard app | $9/month at the published East Asia retail rate | Recommended for the live business site. |
| Managed HTTPS certificates | Included | No separate certificate purchase. |
| Included transfer | 100 GB/month per subscription | Shared with other Static Web Apps in that subscription, not a separate allowance for each app. |
| Transfer above the allowance | $0.20/GB at the checked East Asia rate | Monitor usage. |
| Existing DNS provider | No new Azure DNS charge if retained | Preferred if it supports the required root-domain record. Existing provider fees still apply. |
| Azure DNS, if required | Allow about $1/month initially | An allowance, not a quoted price. Check zone and query charges before use. |
| GitHub build time and retained packages | Depends on repository plan and use | Check the included allowance; these charges are separate from Azure credits. |
| Domain renewal | Existing registrar charge | Not included in hosting. |

**Planning allowance: $10-15/month for hosting and optional DNS at low traffic**, excluding tax, domain renewal, GitHub overages and any new paid monitoring service. Recommend a $20 monthly Azure budget for these resources, with alerts at 50%, 80% and 100%. Budget alerts do not stop spending.

The [public Retail Prices API](https://prices.azure.com/api/retail/prices?$filter=productName%20eq%20%27Static%20Web%20Apps%27%20and%20armRegionName%20eq%20%27eastasia%27) returned a $9 monthly Standard App rate. Other regions had different prices. The [pricing page](https://azure.microsoft.com/en-us/pricing/details/app-service/static/) and calculator remain the purchase references.

The Free plan is useful for evaluation. Microsoft positions Standard for production and gives it a service-level agreement; Free has no such agreement and can stop serving the site when its transfer allowance is exceeded. A Free plan does not override restrictions on the Azure subscription itself.

## Delivery stages

### 1. Confirm ownership, billing and launch content

Before any deployment:

- Confirm the exact Azure subscription, its credit offer, production-use terms, available permissions and required policies.
- Confirm resource location. East Asia is a candidate, not an approved selection. Static files use Azure's global delivery network; the resource location does not make this an India-only service.
- Verify access to the current DNS host for `healthynation.co.in`. Record the current website records, certificates, mail records and DNSSEC settings before proposing changes.
- Confirm the source branch for releases. Do not assume it is named `main` or connect an arbitrary working branch.
- Get founder approval of content allowed in an online preview. A preview URL is public unless access protection is configured. Search blocking is not access protection.
- Before business launch, confirm current prices, photo rights and matches, ingredients/allergen wording, delivery areas, times, fees and order-confirmation rules. Keep unconfirmed photos labelled and sample plans blocked. Do not turn missing facts into promises.

**Output:** approved subscription and cost, verified DNS access, release branch, approved preview content and a separate list of remaining launch inputs.

### 2. Prepare a small, repeatable release

After approval to prepare files:

1. Add one small Bicep template for the Static Web App. Keep account-specific values in parameters. Do not add `azd`, Docker or Terraform just to deploy one static app.
2. Add `web/public/staticwebapp.config.json` so the build copies it to the root of `web/out`.
3. Use a GitHub Actions workflow to install locked dependencies, run existing lint/type/unit checks, build and run browser checks. Use the supported Node.js version declared by the project.
4. Record the source commit, content revision, configuration and checksum of each release package. Upload only the checked contents of `web/out`, not the repository, original uploads, local settings or documentation.
5. Upload prebuilt files without a second hidden build. In the upload step, the app location is the output folder, the output location is empty, the app build is skipped and there is no API location. Mark the app as a static export so Azure does not select hybrid Next.js hosting.
6. Prepare automatic publication from the explicitly selected release branch, but keep the enable switch off until launch approval. Use the `production` GitHub environment, required branch checks and approval rules where supported. Keep deployment credentials out of pull-request runs.

Use the Static Web Apps deployment credential in a protected GitHub secret, not source code or a general Azure administrator credential. Limit workflow permissions, pin third-party actions to reviewed revisions and rotate the credential if exposed. Do not give the deployment action a PR-comment token or add automatic PR replies.

Production needs the confirmed origin wired into metadata, page canonical links, a sitemap and search settings. `NEXT_PUBLIC_SITE_URL` is documented but is not currently connected to the root metadata. Merely setting that value will not complete this work. Keep review builds out of search results. If preview and release settings differ, record those differences and check the final release package again.

### 3. Test on an Azure URL first

Deploy approved preview content to an Azure-provided URL before moving the domain. Use the same app's preview environments when suitable; they do not accept custom domains.

Check Home, Menu, dish links opened directly, Plans, About, kitchen photos, FAQs, Catering and Request on desktop and phone screens. Verify:

- Unknown pages return a real 404. Do not add a catch-all rewrite to the Home page.
- HTML revalidates, and `/catalog.json` returns `Cache-Control: no-store`. The local preview server's headers do not configure Azure.
- Only content-hashed scripts and styles receive long immutable caching. Fixed image filenames must be allowed to refresh after an update.
- Basic security headers work. Test any content-security policy with the actual Next.js output before enforcing it; do not break scripts with an untested blanket rule.
- Selection, reload, price-change review, sample-plan blocking and catalog failure handling still work.
- WhatsApp drafts have the correct number and contents. Routine checks must not send messages.
- Preview search blocking works and the founder has approved the visible content.

**Output:** a review link, recorded results and an approved release revision. A working Azure URL is not permission to change DNS.

### 4. Connect `healthynation.co.in`

Make these changes only after explicit DNS and public-launch approval. Obtain actual validation tokens and target hostnames from the created Azure resource; never copy example values into DNS.

| Name | Planned record or action |
| --- | --- |
| `healthynation.co.in` | Verify ownership with Azure's TXT record. Point the root name to Azure using the DNS provider's ALIAS, ANAME or CNAME-flattening support. |
| `www.healthynation.co.in` | Add a CNAME to the generated Azure hostname and bind this name in Azure. |
| Primary address | After HTTPS works, set `healthynation.co.in` as the Static Web App's default domain so the other bound names redirect to it. Check paths and query strings. |

Keep the current DNS provider if it supports the required root record. If it does not, recommend moving **DNS hosting only** to Azure DNS with a root alias; there is no need to transfer the domain registration.

A DNS-host move needs its own approval and record-by-record checks. Copy mail records, SPF, DKIM, DMARC, verification and certificate-authority records before changing name servers. Handle DNSSEC with the provider's migration procedure. Do not remove unrelated records.

Avoid the simpler-looking root A-record option by default. Microsoft notes that it sends requests to a single regional host rather than the globally distributed service.

Let Azure issue its managed HTTPS certificates. Check HTTP-to-HTTPS behavior, both hostnames, certificate validity and renewability before announcing the site. Leave the old service available during the change if one exists. DNS changes may take up to 72 hours to reach all users.

### 5. Release and operate

After final content approval and successful domain checks:

- Publish the approved release package. Enable search only for approved public pages and verify canonical URLs on the real domain.
- Check critical pages and request preparation immediately after release. Record the deployed source and menu revisions.
- Watch transfer, Azure cost and deployment failures. Choose an owner and an independent HTTPS availability check; approve any added monitoring cost before setup. Do not add visitor tracking or record WhatsApp drafts.
- Keep the last working package for rollback. A successful old release is not safe if its menu prices or availability are now wrong. In that case, publish an approved informational version with offer-specific sending disabled instead.
- For a DNS failure, use the saved records to plan restoration. DNS restoration also takes time. Do not delete the app or alter mail records as a rollback step.

For ordinary menu changes, keep the same path: edit JSON or approved photos, review, push, then let the checks and upload run. The founder can use their agent app with their own GitHub access. The self-service owner screen remains a separate future feature.

## Resource and capacity checks

For learning, plan for one new resource group and one Static Web App. For the later paid site, plan a budget alert. Do not add a DNS zone for the learning site.

The learning export fits the Free plan. Azure validated the template and provisioned the app. The [deployment status record](../.azure/deployment-plan.md) gives the checks and the resource names.

Do not add a database, storage account, Functions app, App Service plan, container registry, Front Door, Key Vault or application telemetry service to V1 without a concrete need. Managed hosting already serves the public files and certificates. No application-to-application identity is needed for this static site.

## Effort and approvals

Allow **about one working day of engineering time** for configuration, release automation and Azure checks once access and content are ready. This is an estimate, not completed work. DNS and certificate delays can extend the elapsed time; allow up to 72 hours for DNS propagation. Founder decisions and account eligibility have no confirmed completion date.

The learning release is separate from launch approval. The custom domain, DNS, a change to paid hosting and business launch still require separate decisions. The learning site asks search engines not to list it; that does not restrict access.

## Sources

Checked on 2026-11-30:

- [Visual Studio Azure credit terms](https://azure.microsoft.com/en-us/pricing/member-offers/credit-for-visual-studio-subscribers/)
- [Static Web Apps plans](https://learn.microsoft.com/en-us/azure/static-web-apps/plans) and [pricing](https://azure.microsoft.com/en-us/pricing/details/app-service/static/)
- [Service limits](https://learn.microsoft.com/en-us/azure/static-web-apps/quotas)
- [Next.js static deployment](https://learn.microsoft.com/en-us/azure/static-web-apps/nextjs#static-html-export)
- [Build and prebuilt-upload settings](https://learn.microsoft.com/en-us/azure/static-web-apps/build-configuration)
- [Routing, cache headers and response configuration](https://learn.microsoft.com/en-us/azure/static-web-apps/configuration)
- [Root domain with an external DNS provider](https://learn.microsoft.com/en-us/azure/static-web-apps/apex-domain-external)
- [Custom domains and certificate requirements](https://learn.microsoft.com/en-us/azure/static-web-apps/custom-domain)
- [Default-domain redirects](https://learn.microsoft.com/en-us/azure/static-web-apps/custom-domain-default)
