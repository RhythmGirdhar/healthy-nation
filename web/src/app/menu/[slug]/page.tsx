import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getPublicCatalog, getMeal } from "@/lib/catalog";
import { formatDietLabel, formatPrice } from "@/lib/format";
import { MealDetailBadges } from "@/components/high-demand";
import { BackToMenu } from "@/components/menu-browser";
import { AddMealForm } from "@/components/selection-controls";
import { WhatsAppLink } from "@/components/whatsapp-link";
import { MealImage } from "@/components/meal-image";

export const dynamicParams = false;
export function generateStaticParams() { return getPublicCatalog().meals.map((meal) => ({ slug: meal.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const meal = getMeal(slug);
  return meal ? { title: meal.name, description: meal.description || `${meal.name} on the Healthy Nation menu. Request availability and confirm your order on WhatsApp.` } : { title: "Meal not found" };
}

export default async function MealPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const catalog = getPublicCatalog();
  const meal = getMeal(slug);
  if (!meal) notFound();
  return <div className="container meal-detail-page">
    <Suspense fallback={<Link href="/menu/" className="text-link">← Back to the menu</Link>}><BackToMenu /></Suspense>
    <div className="meal-detail">
      <figure className={`detail-figure accent-${meal.accent}${!meal.image ? " no-photo" : meal.image.kind !== "illustration" ? " has-photo" : ""}`}><MealImage meal={meal} width={600} height={495} priority />{meal.image && <figcaption>{meal.image.kind === "illustration" ? "Original illustration, not actual food photography." : meal.image.alt}</figcaption>}</figure>
      <div className="detail-info">
        <MealDetailBadges meal={meal} meals={catalog.meals} />
        <span className="eyebrow">{meal.category}{meal.diet !== "Not specified" ? ` · ${formatDietLabel(meal.diet)}` : ""}{meal.isSample ? " · sample dish" : ""}</span><h1>{meal.name}</h1>{meal.description && <p>{meal.description}</p>}
        <p className="detail-price">{formatPrice(meal.price)}</p><p className="small-note">{meal.portion}</p>
        <AddMealForm meal={meal} />
        <WhatsAppLink message={meal.isSample ? undefined : `Hi Healthy Nation! I'd like to ask about ${meal.name}. Is it available today? Thanks!`} className="text-link">Ask about this meal</WhatsAppLink>
      </div>
    </div>
    <section className="ingredient-section" aria-labelledby="ingredients-heading">
      <div><span className="eyebrow">Before ordering</span><h2 id="ingredients-heading">{meal.isSample ? "Illustrative ingredients" : "Ingredients"}</h2>{meal.ingredients.length ? <ul>{meal.ingredients.map((ingredient) => <li key={ingredient}>{ingredient}</li>)}</ul> : <p>The supplied menu does not list ingredients. Ask the team before ordering.</p>}</div>
      <div><h2>Allergens & suitability</h2>{meal.allergens.length ? <ul>{meal.allergens.map((allergen) => <li key={allergen}>{allergen}</li>)}</ul> : <p>Allergen information is not provided. This does not mean the dish is allergen-free.</p>}<p className="notice">{meal.isSample ? "Recipe, allergen, cross-contact, portion, and nutrition verification is pending. Do not use this sample to assess dietary suitability." : "Confirm the complete ingredients, preparation, cross-contact information, and any needs directly with the team before ordering."}</p></div>
    </section>
  </div>;
}
