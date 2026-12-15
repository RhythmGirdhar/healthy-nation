import type { Metadata } from "next";
import Link from "next/link";
import { business } from "@/data/business";
import { WhatsAppLink } from "@/components/whatsapp-link";
import styles from "../content.module.css";

export const metadata: Metadata = {
  title: "About us",
  description: "Get to know the kitchen at Healthy Nation and find our café at Vijay Orovia, Hiranandani Estate.",
};

export default function AboutPage() {
  return (
    <div className={styles.page}>
      <span className={styles.eyebrow}>About us</span>
      <h1 className={styles.title}>Our kitchen</h1>
      <p className={styles.lede}>
        Healthy Nation started with a love of cooking and a simple wish: to make
        healthy food the kind of lunch you look forward to.
      </p>

      <p className={styles.lede}>Some days that means a paneer wrap. Other days it’s a hummus bowl or a chicken meal.
        Pick one dish or plan a week of lunches. If you’d like yours a little different, tell us when you order.</p>
      <Link href="/kitchen/" className="text-link">See photos from our kitchen</Link>

      <aside className={styles.contactCard}>
        <h2>Find the café</h2>
        <address>{business.address}</address>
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
