import type { Metadata } from "next";
import Link from "next/link";
import { Check, Clock, SlidersHorizontal, Sparkles, Truck } from "lucide-react";
import { business } from "@/data/business";
import { getPublicCatalog } from "@/lib/catalog";
import { formatPrice } from "@/lib/format";
import { SelectPlanButton } from "@/components/selection-controls";
import { WhatsAppLink, PLAN_INQUIRY, PROTEIN_150_INQUIRY, PROTEIN_200_INQUIRY } from "@/components/whatsapp-link";
import { MealImage } from "@/components/meal-image";

export const metadata: Metadata = {
  title: "Meal plans",
  description: "Save with Healthy Nation monthly meal plans at ₹212/meal with free delivery, compared to ₹280+ a la carte. Choose anything from the menu and customise portions on WhatsApp.",
};

function getPlanBadge(planId: string, featured: boolean): string {
  if (featured) return "★ Most popular";
  if (planId === "monthly-one-a-day") return "Best starter · Save ₹68+/meal";
  if (planId === "monthly-three-a-day") return "Full-day value · Save ₹68+/meal";
  return "Try for a week";
}

export default function PlansPage() {
  const catalog = getPublicCatalog();
  const mealCount = catalog.meals.length;
  const orderingHours = business.orderingHours ?? "Open daily, 10 AM to 10 PM";
  const orderedPlans = [
    ...catalog.plans.filter((plan) => plan.featured),
    ...catalog.plans.filter((plan) => !plan.featured && plan.id.startsWith("monthly-")),
    ...catalog.plans.filter((plan) => !plan.featured && !plan.id.startsWith("monthly-")),
  ];
  const firstWeeklyId = orderedPlans.find((plan) => !plan.id.startsWith("monthly-"))?.id;
  return <>
    <section className="plans-hero-band">
      <div className="container">
        <div className="plans-hero-card">
          <div className="plans-hero-copy">
            <span className="plans-hero-pill">Weekly & monthly subscriptions · Free delivery included</span>
            <h1>Eat well all month.<br /><em>Save on every meal.</em></h1>
            <p>
              Pick any dish from our <Link href="/menu/" className="plans-hero-link">{mealCount}-dish menu</Link>,
              skip daily delivery charges, and keep healthy eating effortless. Our kitchen is{" "}
              <strong>{orderingHours.toLowerCase()}</strong>, and you can message us on WhatsApp anytime.
            </p>
          </div>
          <div className="savings-showcase" aria-label="Per-meal savings comparison">
            <span className="savings-kicker">Per-meal savings</span>
            <p className="savings-headline">
              <strong>₹212/meal with free delivery</strong>, compared to ₹280+ a la carte
            </p>
            <div className="savings-tiers">
              <div className="savings-tier tier-alacarte">
                <span className="tier-label">A la carte</span>
                <strong>₹280+<span>/meal</span></strong>
                <small>Plus delivery charge per order</small>
              </div>
              <div className="savings-tier tier-weekly">
                <span className="tier-label">Weekly · 6 meals</span>
                <strong>₹250<span>/meal</span></strong>
                <small>₹1,500 total · free delivery</small>
              </div>
              <div className="savings-tier tier-monthly">
                <span className="tier-save-tag">Save ₹68+/meal</span>
                <span className="tier-label">Monthly · 26 to 78 meals</span>
                <strong>₹212<span>/meal</span></strong>
                <small>From ₹5,500 · free delivery</small>
              </div>
            </div>
          </div>
        </div>

        <div className="plans-perks-strip" aria-label="Included with every meal plan">
          <div>
            <Sparkles size={20} aria-hidden="true" />
            <p><strong>Full menu freedom</strong><span>Salads, bowls, wraps, gravies and smoothies.</span></p>
          </div>
          <div>
            <Truck size={20} aria-hidden="true" />
            <p><strong>Free delivery included</strong><span>No per-order delivery fee on any plan.</span></p>
          </div>
          <div>
            <SlidersHorizontal size={20} aria-hidden="true" />
            <p><strong>Customised on WhatsApp</strong><span>Swap dishes, pick timings, or upgrade protein.</span></p>
          </div>
        </div>
      </div>
    </section>

    <section className="container plans-list-section" aria-labelledby="compare-plans-heading">
      <div className="plans-list-head">
        <div>
          <span className="eyebrow">Choose your rhythm</span>
          <h2 id="compare-plans-heading">Compare weekly and monthly plans</h2>
        </div>
        <p>Every monthly plan drops your meal cost to <strong>₹212/meal</strong> with free delivery, saving ₹38/meal over weekly and ₹68+/meal over a la carte.</p>
      </div>

      <nav className="plans-jump-links" aria-label="Jump to meal plan tiers">
        <a href="#compare-plans-heading">Monthly plans</a>
        {firstWeeklyId && <a href={`#plan-${firstWeeklyId}`}>Weekly plan</a>}
        <a href="#protein-upgrades">Protein upgrades</a>
      </nav>

      <div className="plan-grid">
        {orderedPlans.map((plan) => {
          const perMeal = plan.price !== null && plan.meals > 0 ? Math.round(plan.price / plan.meals) : null;
          const isMonthly = plan.id.startsWith("monthly-");
          const badge = getPlanBadge(plan.id, plan.featured);
          return (
            <article key={plan.id} id={`plan-${plan.id}`} className={`plan-card${isMonthly ? " monthly-plan" : ""}${plan.featured ? " featured-plan" : ""}`}>
              <div className="plan-card-top">
                <span className="eyebrow">{plan.eyebrow}</span>
                <span className={`plan-tier-badge${plan.featured ? " is-popular" : isMonthly ? " is-savings" : ""}`}>{badge}</span>
              </div>
              <h2>{plan.name}</h2>
              <p className="plan-desc">{plan.description}</p>
              <div className="plan-price-block">
                <p className="plan-price">{formatPrice(plan.price)}</p>
                <div className="plan-rate-pills">
                  {perMeal !== null && <span className="plan-rate-pill">₹{perMeal}/meal</span>}
                  <span className="plan-delivery-pill">Free delivery</span>
                </div>
              </div>
              <ul className="plan-checks">
                <li><Check size={16} aria-hidden="true" /><span>{plan.meals} fresh meals over {plan.days} days</span></li>
                <li><Check size={16} aria-hidden="true" /><span>Choose any dish from our {mealCount}-dish menu</span></li>
                <li><Check size={16} aria-hidden="true" /><span>Flexible delivery schedule via WhatsApp</span></li>
              </ul>
              <SelectPlanButton planId={plan.id} isSample={plan.isSample} light={plan.featured} />
              {plan.isSample && <p className="small-note">Sample plan · local preview only</p>}
            </article>
          );
        })}
      </div>

      <p className="notice plan-notice">
        Agree on delivery dates and times with the café before you start. Ask about changes, cancellations or refunds before confirming. Plans do not renew automatically.
      </p>
    </section>

    {catalog.weeklyMenu.days.length > 0 && <section className="weekly-section"><div className="container">
      <div className="section-intro"><div><span className="eyebrow">Meal rotation</span><h2>{catalog.weeklyMenu.days.length && catalog.weeklyMenu.isSample ? "Sample weekly menu" : "Weekly menu"}</h2><p>{catalog.weeklyMenu.label}</p>{catalog.weeklyMenu.days.length > 0 && catalog.weeklyMenu.isSample && <p className="small-note">An example rotation, not scheduled or available meals.</p>}</div></div>
      <div className="weekly-grid">{catalog.weeklyMenu.days.map((day) => {
        const meal = catalog.meals.find((entry) => entry.id === day.mealId);
        return meal ? <article className="week-day" key={day.day}><span className="eyebrow">{day.day}</span><MealImage meal={meal} width={180} height={149} decorative /><div><h3>{meal.name}</h3><Link href={`/menu/${meal.slug}/`} className="text-link">Explore meal <span aria-hidden="true">↗</span></Link></div></article> : null;
      })}</div>
    </div></section>}

    <section id="protein-upgrades" className="container plans-custom-section" aria-labelledby="protein-upgrades-heading">
      <div className="plans-custom-card">
        <div className="plans-custom-copy">
          <span className="eyebrow">Higher protein & customisations</span>
          <h2 id="protein-upgrades-heading">Upgrade to 150 g or 200 g protein portions</h2>
          <p>
            Training hard or hitting a daily protein target? Upgrade our monthly 1-meal-a-day plan with measured
            150 g or 200 g protein portions, or message us to customise macros, ingredients, or meal timings on any plan.
          </p>
          <p className="plans-custom-hours">
            <Clock size={16} aria-hidden="true" />
            <span><strong>{business.orderingHours}.</strong> Feel free to message us anytime on WhatsApp!</span>
          </p>
          <WhatsAppLink message={PLAN_INQUIRY} className="button">Ask about a custom meal plan</WhatsAppLink>
        </div>
        <div className="upgrade-cards">
          <article className="upgrade-card">
            <span className="upgrade-tag">Monthly · 26 meals</span>
            <h3>150 g Protein Package</h3>
            <p className="upgrade-price">₹6,670</p>
            <p className="upgrade-meta">₹257/meal · Free delivery included</p>
            <p className="upgrade-note">Extra lean paneer or chicken portion in every meal for 26 days.</p>
            <WhatsAppLink message={PROTEIN_150_INQUIRY} className="button secondary compact upgrade-cta">Ask about 150 g plan</WhatsAppLink>
          </article>
          <article className="upgrade-card upgrade-card-pro">
            <span className="upgrade-tag">Monthly · 26 meals</span>
            <h3>200 g Protein Package</h3>
            <p className="upgrade-price">₹7,840</p>
            <p className="upgrade-meta">₹302/meal · Free delivery included</p>
            <p className="upgrade-note">Maximum protein portion for strength goals, delivered free for 26 days.</p>
            <WhatsAppLink message={PROTEIN_200_INQUIRY} className="button light compact upgrade-cta">Ask about 200 g plan</WhatsAppLink>
          </article>
        </div>
      </div>
    </section>
  </>;
}
