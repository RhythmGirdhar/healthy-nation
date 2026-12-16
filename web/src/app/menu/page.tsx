import type { Metadata } from "next";
import { Suspense } from "react";
import { business } from "@/data/business";
import { getPublicCatalog } from "@/lib/catalog";
import { MenuBrowser, MenuFallback } from "@/components/menu-browser";
import { WhatsAppLink, DELIVERY_INQUIRY } from "@/components/whatsapp-link";

export const metadata: Metadata = { title: "The menu", description: "Browse Healthy Nation's menu and listed prices. Choose dishes and prepare an order request on WhatsApp." };

export default function MenuPage() {
  const catalog = getPublicCatalog();
  const meals = [...catalog.meals.filter((meal) => meal.category !== "Sides"), ...catalog.meals.filter((meal) => meal.category === "Sides")];
  return <div className="container menu-page">
    <header className="menu-intro"><span className="eyebrow">{catalog.isPreview ? "Sample dishes" : "Healthy Nation menu"}</span><h1>Find your next meal.</h1><p>Search dishes, explore our bestsellers, or add a favorite straight to your request.</p><p className="service-context">{catalog.isPreview ? "Sample dishes, not available offers. " : "Listed prices are shown below. "}{business.orderingHours}. Feel free to message us anytime to confirm availability, delivery timing and charges.</p><WhatsAppLink message={DELIVERY_INQUIRY} className="text-link">Check delivery availability</WhatsAppLink></header>
    <Suspense fallback={<MenuFallback meals={meals} />}><MenuBrowser meals={meals} /></Suspense>
    <p className="small-note section-note">Veg and Chicken &amp; Egg labels follow the supplied menu; unlabeled items are marked &quot;Not specified&quot;. Ingredients, allergens, serving sizes, and nutrition were not listed. Confirm these details before ordering.</p>
  </div>;
}
