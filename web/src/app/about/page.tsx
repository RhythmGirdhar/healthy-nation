import type { Metadata } from "next";
import Link from "next/link";
import { GraduationCap } from "lucide-react";
import { business } from "@/data/business";
import { WhatsAppLink } from "@/components/whatsapp-link";
import styles from "../content.module.css";

export const metadata: Metadata = {
  title: "About us",
  description: "Shivansh Girdhar studied Culinary Sciences, trained at Marriott and started Healthy Nation to make healthy food an everyday meal.",
};

export default function AboutPage() {
  const { founder } = business;
  return (
    <div className={styles.page}>
      <span className={styles.eyebrow}>About us</span>
      <h1 className={styles.title}>The cook behind Healthy Nation</h1>
      <p className={styles.lede}>
        Shivansh Girdhar wanted to cook long before he started Healthy Nation.
        He has carried that childhood interest from Punjab to Bangalore, and
        then Mumbai.
      </p>

      <section className={`${styles.founder} ${styles.founderTextOnly}`} aria-labelledby="founder-heading">
        <div className={styles.founderCopy}>
          <h2 id="founder-heading">{founder.name}</h2>
          <p className={styles.qualification}>
            <GraduationCap size={22} aria-hidden="true" />
            {founder.qualification}
          </p>
          <p>
            He studied Culinary Sciences, trained at Marriott and has also
            trained in healthy food. Healthy Nation is where he is putting
            that training to work.
          </p>
          <p>
            He started it to make healthy food an everyday meal, and to price
            it like one. On the menu, that means paneer and chicken meals,
            peri peri wraps, hummus bowls, salads and smoothies.
          </p>
          <p>
            Food safety and quality matter to him. If you have an allergy or
            a dietary need, tell the team before you order so they can discuss
            the ingredients and preparation with you.
          </p>
          <p>
            He is also researching how nutritional needs change as we get
            older. That is work for a later stage of Healthy Nation.
          </p>
          <Link href="/kitchen/" className="text-link">See photos from our kitchen</Link>
        </div>
      </section>

      <aside className={styles.contactCard}>
        <h2>See what&apos;s cooking</h2>
        <p>
          Pick dishes from the menu and send your request on WhatsApp.
          The team will confirm availability, delivery and the final price.
        </p>
        <div className={styles.actions}>
          <Link href="/menu/" className="button">View menu</Link>
          <WhatsAppLink>Chat with the team</WhatsAppLink>
        </div>
      </aside>
    </div>
  );
}
