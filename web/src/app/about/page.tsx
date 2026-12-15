import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Clock, Heart, ShieldCheck, Sprout } from "lucide-react";
import { business } from "@/data/business";
import { WhatsAppLink } from "@/components/whatsapp-link";
import styles from "../content.module.css";

export const metadata: Metadata = {
  title: "About us",
  description: "Healthy Nation began with a childhood love of cooking and a belief that nutritious, flavourful food should fit everyday life. Find our café at Vijay Orovia, Hiranandani Estate, Thane West, Thane.",
};

export default function AboutPage() {
  return (
    <div className={styles.page}>
      <span className={styles.eyebrow}>About us</span>
      <h1 className={styles.title}>Healthy food you actually look forward to</h1>
      <p className={styles.lede}>
        Healthy Nation began with a childhood love of cooking and one stubborn
        belief: eating well should never feel like a punishment, and it should
        never be priced like a luxury.
      </p>

      <section className={styles.storySection} aria-labelledby="why-we-cook">
        <div className={styles.storyCopy}>
          <h2 id="why-we-cook">Why we cook the way we do</h2>
          <p>
            Too often, healthy food feels like an afterthought. Boiled, bland,
            and joyless, or priced so high that nobody can stick with it past a
            week. Learning how to cook well, and how to cook healthy food
            properly, taught us something simple: when you care about flavour,
            freshness, and the people you feed, nutritious food becomes the best
            part of your day.
          </p>
          <p>
            We put the same care into a crisp salad or a paneer wrap as we do
            into a loaded hummus bowl or a full chicken meal. We want you to
            finish your plate feeling good, and genuinely looking forward to
            coming back tomorrow.
          </p>
          <p>
            Our dream is to reach as many people as we can who want a healthier
            life through everyday nutrition. Whether you stop by for one lunch
            or let our kitchen take care of your meals all month, we cook for
            real routines and real appetites. Want your meal tweaked to suit
            your taste? Message us on WhatsApp and ask.
          </p>
          <Link href="/kitchen/" className="text-link">See photos from our kitchen</Link>
        </div>
      </section>

      <section aria-labelledby="what-drives-us">
        <h2 className={styles.sectionTitle} id="what-drives-us">What drives our kitchen</h2>
        <div className={styles.values}>
          <article className={styles.value}>
            <ShieldCheck size={24} strokeWidth={1.7} aria-hidden="true" />
            <h3>High standards, no shortcuts</h3>
            <p>
              Clean kitchens, strong food safety habits, and quality ingredients
              come first in everything we serve. If you have an allergy or a
              dietary requirement, tell the team before you order so we can walk
              through the ingredients and preparation with you.
            </p>
          </article>
          <article className={styles.value}>
            <Heart size={24} strokeWidth={1.7} aria-hidden="true" />
            <h3>Built for everyday life</h3>
            <p>
              Good nutrition only sticks when it stays cost-effective and
              approachable. From single dishes to weekly and monthly meal plans,
              we keep everyday healthy eating practical, flexible, and open to
              customisations.
            </p>
          </article>
          <article className={styles.value}>
            <Sprout size={24} strokeWidth={1.7} aria-hidden="true" />
            <h3>Always learning what comes next</h3>
            <p>
              Our passion for good nutrition does not stop with today’s menu. We
              are continuing to study nutritional needs for healthy ageing as we
              shape what comes next for Healthy Nation.
            </p>
          </article>
        </div>
      </section>

      <aside className={styles.contactCard}>
        <h2>Find the café</h2>
        <address className={styles.address}>
          <a href={business.mapsUrl} className={styles.addressLink} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">
            {business.address}
            <ArrowUpRight size={17} aria-hidden="true" />
          </a>
        </address>
        <p className={styles.hoursLine}>
          <Clock size={17} aria-hidden="true" />
          <span><strong>{business.orderingHours}.</strong> Drop by or message us on WhatsApp anytime!</span>
        </p>
        <p>
          Browse the menu, pick your dishes or a meal plan, and send your
          request on WhatsApp. Even if you message outside kitchen hours, feel
          free to write in and our team will reply as soon as we are back in.
        </p>
        <div className={styles.actions}>
          <Link href="/menu/" className="button">View menu</Link>
          <WhatsAppLink className="button secondary">Chat with the team</WhatsAppLink>
          <a href={business.mapsUrl} className="text-link" target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">
            Get directions on Google Maps
            <ArrowUpRight size={17} aria-hidden="true" />
          </a>
        </div>
      </aside>
    </div>
  );
}
