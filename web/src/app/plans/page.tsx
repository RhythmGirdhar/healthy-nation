import type { Metadata } from "next";
import Link from "next/link";
import { getPublicCatalog } from "@/lib/catalog";
import { formatPrice } from "@/lib/format";
import { SelectPlanButton } from "@/components/selection-controls";
import { WhatsAppLink, PLAN_INQUIRY } from "@/components/whatsapp-link";
import { MealImage } from "@/components/meal-image";

export const metadata: Metadata = { title: "Meal plans", description: "Compare weekly and monthly Healthy Nation meal plans. Choose dishes from the menu, with delivery included. Ask the café about customisations." };

export default function PlansPage() {
  const catalog = getPublicCatalog();
  const packages = catalog.faqs.find((faq) => faq.id === "portion-packages");
  return <>
    <div className="container">
      <header className="page-intro"><span className="eyebrow">Weekly and monthly subscriptions</span><h1>Meal plans</h1><p>Choose anything from <Link href="/menu/" className="text-link">the menu</Link>. Every subscription includes delivery. Prefer a different portion or a change to a dish? Ask us about customisations.</p></header>
      <div className="plan-grid">{catalog.plans.map((plan) => <article key={plan.id} className={`plan-card${plan.featured ? " featured-plan" : ""}`}>
        <span className="eyebrow">{plan.eyebrow}</span><h2>{plan.name}</h2><p>{plan.description}</p>
        <p className="plan-price">{formatPrice(plan.price)}</p>
        <SelectPlanButton planId={plan.id} isSample={plan.isSample} light={plan.featured} />
        {plan.isSample && <p className="small-note">Sample plan · local preview only</p>}
      </article>)}</div>
      <p className="notice plan-notice">Agree on delivery dates and times with the café before you start. Ask about changes, cancellations or refunds before confirming. Plans do not renew automatically.</p>
    </div>
    {catalog.weeklyMenu.days.length > 0 && <section className="weekly-section"><div className="container">
      <div className="section-intro"><div><span className="eyebrow">Meal rotation</span><h2>{catalog.weeklyMenu.days.length && catalog.weeklyMenu.isSample ? "Sample weekly menu" : "Weekly menu"}</h2><p>{catalog.weeklyMenu.label}</p>{catalog.weeklyMenu.days.length > 0 && catalog.weeklyMenu.isSample && <p className="small-note">An example rotation, not scheduled or available meals.</p>}</div></div>
      <div className="weekly-grid">{catalog.weeklyMenu.days.map((day) => {
        const meal = catalog.meals.find((entry) => entry.id === day.mealId);
        return meal ? <article className="week-day" key={day.day}><span className="eyebrow">{day.day}</span><MealImage meal={meal} width={180} height={149} decorative /><div><h3>{meal.name}</h3><Link href={`/menu/${meal.slug}/`} className="text-link">Explore meal <span aria-hidden="true">↗</span></Link></div></article> : null;
      })}</div>
    </div></section>}
    <div className="container section"><div className="notice"><h2>{packages?.question ?? "Want to customise a plan?"}</h2>{packages && <p>{packages.answer}</p>}<WhatsAppLink message={PLAN_INQUIRY} className="text-link">Ask about a custom meal plan</WhatsAppLink></div></div>
  </>;
}
