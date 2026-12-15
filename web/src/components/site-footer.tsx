import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { business } from "@/data/business";
import { WhatsAppDisclosure, WhatsAppLink, CATERING_INQUIRY } from "./whatsapp-link";

export function SiteFooter() {
  return <footer className="site-footer">
    <div className="container">
      <div className="footer-top">
        <div className="footer-brand"><Link href="/" aria-label="Healthy Nation home"><Image src="/brand/logo.webp" alt="Healthy Nation" width={680} height={248} unoptimized /></Link><p>Individual meals and team-managed meal plans for everyday eating.</p></div>
        <nav className="footer-nav" aria-label="Footer navigation">
          <div><h2>Explore</h2><Link href="/menu/">The menu</Link><Link href="/kitchen/">Kitchen photos</Link><Link href="/plans/">Meal plans</Link><Link href="/about/">About us</Link></div>
          <div><h2>Let’s talk</h2><p className="footer-hours"><strong>{business.orderingHours}</strong><br />Feel free to message us anytime on WhatsApp.</p><WhatsAppLink className="text-link">{business.phoneDisplay}</WhatsAppLink><Link href="/catering/">Corporate catering</Link><WhatsAppLink message={CATERING_INQUIRY} className="text-link">Ask about catering</WhatsAppLink></div>
          <div>
            <h2>Visit the café</h2>
            <address>
              <a href={business.mapsUrl} className="footer-address-link" target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">
                <span>{business.address}</span>
                <span className="link-hint">Get directions on Google Maps <ArrowUpRight size={15} aria-hidden="true" /></span>
              </a>
            </address>
            {business.social.instagram && <a href={business.social.instagram} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">Follow us on Instagram <ArrowUpRight size={15} aria-hidden="true" /></a>}
            <a href={business.social.google} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">Visited us? Leave a Google review <ArrowUpRight size={15} aria-hidden="true" /></a>
            <Link href="/faq/">FAQs & information</Link>
            <Link href="/request/">Review your request</Link>
          </div>
        </nav>
      </div>
      <div className="footer-bottom"><p>Healthy Nation · Flavorful, balanced everyday eating.</p><p>Delivery is included with meal plans. For individual orders, delivery charges depend on your area.</p></div>
      <WhatsAppDisclosure />
    </div>
  </footer>;
}
