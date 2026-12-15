# Healthy Nation

<img src="assets/brand/healthy-nation-logo.png" alt="Healthy Nation green-and-white logo" width="360" />

A food website for finding meals, exploring meal-plan options and preparing WhatsApp requests.

**[Open the learning site](https://orange-field-07caac900.4.azurestaticapps.net/)**. No sign-in is required. Browse 55 dishes, compare weekly and monthly meal plans, or view 74 kitchen photos. Customers send requests on WhatsApp. Photos marked as examples are not exact dish matches. The site does not take payments.

The Next.js app and editable menu are in `web`. Passing checks on the release branch publish the static files to the Free Azure learning site. The [business domain](docs/deployment-plan.md) is not connected.

Run the app from `web` with `npm ci` and `npm run dev`, then open `http://localhost:3000`. See the [development guide](docs/development.md) for static-build and preview commands.

## Documentation

Start with the [documentation index](docs/README.md).

- [Product brief and V1/V2/V3 roadmap](docs/product-brief.md)
- [System architecture proposal](docs/architecture.md)
- [Visual design and preview](docs/design/README.md)
- [Independent reviews and corrections](docs/reviews.md)
- [Customer reviews and improvements](docs/customer-reviews.md)
- [Questions for the founder](docs/founder-questions.md)
- [Local development guide](docs/development.md)
- [Azure hosting and domain plan](docs/deployment-plan.md)
- [Editing founder, contact, and menu content](docs/content-editing.md)
- [Agent and contributor guidance](docs/AGENTS.md)

V1 is a read-only storefront with a WhatsApp handoff, not a checkout. The customer sends the message, and the business confirms the order separately.
