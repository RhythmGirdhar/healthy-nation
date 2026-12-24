import Link from "next/link";
import { Clock, Leaf, Soup, Sun } from "lucide-react";
import { business } from "@/data/business";
import { getPublicCatalog } from "@/lib/catalog";
import { isBestseller } from "@/lib/highlights";
import { MealCard } from "@/components/meal-card";
import { ReviewCarousel } from "@/components/review-carousel";
import { WhatsAppLink, CATERING_INQUIRY, DELIVERY_INQUIRY } from "@/components/whatsapp-link";
import { MealImage } from "@/components/meal-image";
import { kitchenPhotos } from "@/data/kitchen";
import { googleReviews } from "@/data/reviews";

export default function HomePage() {
  const catalog = getPublicCatalog();
  const featured = catalog.meals.filter((meal) => meal.featured).slice(0, 3);
  const listingRating = Number.isInteger(googleReviews.rating) ? `${googleReviews.rating}.0` : String(googleReviews.rating);
  const quotedCount = googleReviews.reviews.length;
  const reviewLead = quotedCount === googleReviews.reviewCount
    ? `${listingRating} from ${googleReviews.reviewCount} Google reviews.`
    : `${listingRating} from ${googleReviews.reviewCount} Google reviews. These ${quotedCount} quotes are complete. Read the rest on Google.`;
  const bestsellerCount = catalog.meals.filter(isBestseller).length;
  const hero = kitchenPhotos.find((photo) => photo.id === "kitchen-036") || kitchenPhotos.find((photo) => photo.category === "Bowls" && !featured.some((meal) => meal.image?.src === photo.src)) || kitchenPhotos[0];
  const gallery = ["Salads", "Wraps", "Meals"].map((category) => kitchenPhotos.find((photo) => photo.category === category)).filter((photo) => photo !== undefined);
  return <>
    <section className="container hero">
      <div className="hero-copy">
        <span className="eyebrow">Healthy Nation</span>
        <h1>Eat well.<br /><em>Feel good.</em><br />Every day.</h1>
        <p>Salads, wraps, bowls and meals for your everyday appetite. Pick individual dishes or save big on monthly meal plans, then chat with our team on WhatsApp.</p>
        <div className="button-row"><Link href="/menu/" className="button">Browse the menu <span aria-hidden="true">↗</span></Link><Link href="/plans/" className="button secondary">Check out meal plans <span aria-hidden="true">↗</span></Link></div>
        <p className="hero-hours"><Clock size={16} aria-hidden="true" /><span><strong>{business.orderingHours}.</strong> Feel free to message us on WhatsApp anytime.</span></p>
        <p className="service-context">Monthly meal plans start at ₹212/meal with free delivery. Check your delivery area, timing and charges before choosing a meal.{catalog.isPreview ? " This menu contains examples only." : ""}</p>
        <WhatsAppLink message={DELIVERY_INQUIRY} className="text-link">Check delivery availability</WhatsAppLink>
      </div>
      {hero && <figure className="hero-art">
        <MealImage className="hero-meal" meal={{ name: hero.alt, image: { src: hero.src, alt: hero.alt, kind: "photo", width: hero.width } }} width={hero.width} height={hero.height} priority />
        <figcaption>From our kitchen. Check the menu for dishes and prices.</figcaption>
      </figure>}
    </section>
    <section className="values-band" aria-label="Our guiding ambitions"><div className="container values-inner">
      <div><Soup aria-hidden="true" /><p><strong>Flavor</strong><span>Food you want to eat regularly.</span></p></div>
      <div><Leaf aria-hidden="true" /><p><strong>Choice</strong><span>Salads, wraps, bowls, meals and more.</span></p></div>
      <div><Sun aria-hidden="true" /><p><strong>Affordability</strong><span>Monthly plans from ₹212/meal with free delivery.</span></p></div>
    </div></section>
    <section className="container section" aria-labelledby="featured-heading">
      <div className="section-intro">
        <div>
          <span className="eyebrow">{catalog.isPreview ? "Individual meals" : "Crowd favorites"}</span>
          <h2 id="featured-heading">{catalog.isPreview ? "Sample meals" : "Kitchen bestsellers"}</h2>
        </div>
        <Link href={bestsellerCount > 0 ? "/menu/?bestsellers=1" : "/menu/"} className="text-link">
          {catalog.isPreview ? "View the sample menu" : bestsellerCount > 0 ? `See all ${bestsellerCount} bestsellers` : "View the menu"} <span aria-hidden="true">↗</span>
        </Link>
      </div>
      <div className="meal-grid">{featured.map((meal) => <MealCard key={meal.id} meal={meal} />)}</div>
      {catalog.isPreview && <p className="small-note section-note">Sample dishes, not an available menu. Recipes, dietary labels, portions, nutrition, availability, and pricing await confirmation.</p>}
    </section>
          <section className="review-band" aria-labelledby="reviews-heading">
            <div className="container review-band-inner">
              <div className="review-intro">
                <span className="eyebrow">Google reviews</span>
                <h2 id="reviews-heading">Trusted by customers</h2>
                <p>{reviewLead}</p>
                <a className="text-link" href={googleReviews.sourceUrl} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">Read all {googleReviews.reviewCount} reviews on Google <span aria-hidden="true">↗</span></a>
              </div>
              <ReviewCarousel reviews={googleReviews.reviews} />
              <p className="small-note">{googleReviews.dateNote}</p>
            </div>
          </section>
    <section className="container"><div className="how-panel" aria-labelledby="how-heading">
      <div><span className="eyebrow">Ordering through WhatsApp</span><h2 id="how-heading">How requests work</h2></div>
      <ol className="how-steps">
        <li><span aria-hidden="true">01</span><h3>Find your favorites</h3><p>Browse the menu and add the dishes you want to your request.</p></li>
        <li><span aria-hidden="true">02</span><h3>Start a conversation</h3><p>Review your selection, open WhatsApp and send the message when you are ready.</p></li>
        <li><span aria-hidden="true">03</span><h3>Confirm with the team</h3><p>Agree availability, delivery, and final price. A message draft is not an order.</p></li>
      </ol>
    </div></section>
    <section className="container section kitchen-teaser" aria-labelledby="kitchen-heading">
      <div className="section-intro"><div><span className="eyebrow">A closer look</span><h2 id="kitchen-heading">From our kitchen.</h2><p>Food photos from Healthy Nation. Check the menu for dishes and prices.</p></div><Link href="/kitchen/" className="text-link">See all kitchen photos <span aria-hidden="true">↗</span></Link></div>
      <div className="kitchen-grid">{gallery.map((photo) => <figure key={photo.id} className="kitchen-photo"><MealImage meal={{ name: photo.alt, image: { src: photo.src, alt: photo.alt, kind: "photo", width: photo.width } }} width={photo.width} height={photo.height} sizes="(max-width: 760px) 50vw, 33vw" /><figcaption>{photo.category}</figcaption></figure>)}</div>
    </section>
    <section className="container"><div className="plan-teaser">
      <div>
        <span className="eyebrow">Best value · Free delivery included</span>
        <h2>Save more with a monthly meal plan</h2>
        <p>Pay <strong>₹212/meal with free delivery</strong> on our monthly plans (starting at ₹5,500), compared to ₹280+ a la carte. Pick anything from the menu, and ask us about 150 g or 200 g customisations anytime.</p>
      </div>
      <Link href="/plans/" className="button light">Check out meal plans <span aria-hidden="true">↗</span></Link>
    </div></section>
    <section className="container section faq-teaser" aria-labelledby="home-faq-heading">
      <div><span className="eyebrow">Menu, delivery & ingredients</span><h2 id="home-faq-heading">FAQs</h2><Link href="/faq/" className="text-link">Read all FAQs <span aria-hidden="true">↗</span></Link></div>
      <div className="faq-list">
        <details><summary>Is this an available menu?</summary><p>{catalog.isPreview ? "Our current dishes and plans are illustrative samples. Recipes, pricing, portions, and availability need approval." : "Review each meal’s published details. Availability, delivery, and the final price still need to be confirmed with the team."} You can ask our team about the current offering through WhatsApp.</p></details>
        <details><summary>Where do you deliver?</summary><p>We are open daily from 10 AM to 10 PM, and you can message us on WhatsApp anytime. Subscription prices include delivery. For individual orders, the charge depends on your area.</p></details>
        <details><summary>Can I check ingredients and allergens?</summary><p>The supplied menu lists dish names and prices, not complete recipes or allergen information. Confirm ingredients, allergens, and cross-contact with the team before ordering.</p></details>
      </div>
    </section>
    <section className="container catering-teaser"><div><h2>Catering</h2><p>Ask about food for your team or event. Menus, availability, service area, and pricing need confirmation.</p><Link href="/catering/" className="text-link">View catering information <span aria-hidden="true">↗</span></Link></div><WhatsAppLink message={CATERING_INQUIRY} className="button secondary">Ask about catering</WhatsAppLink></section>
  </>;
}
