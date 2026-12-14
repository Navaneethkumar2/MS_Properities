import Link from 'next/link';
import { MapPin, Phone, Mail, Clock, MessageCircle, Globe, Camera } from 'lucide-react';

export default function PublicFooter() {
  return (
    <footer className="public-footer-reference">
      <div className="public-footer-inner">
        <div className="public-footer-grid">
          <section className="public-footer-brand">
            <img src="/marketing/nav-logo.webp" alt="MS Properties Logo" />
            <p className="public-footer-tagline">“Your Property, Your Future, Our Commitment.”</p>
            <p>MAGIC SPACE Properties Associates (MS Properties) provides trusted land, open plots, residential layouts, and farmland solutions across Telangana with complete legal transparency and verifiable ownership records.</p>
            <div className="public-footer-social">
              <a href="https://www.facebook.com/share/19kXM8uVYw/" target="_blank" rel="noreferrer" aria-label="Facebook"><Globe /></a>
              <a href="https://www.instagram.com/msproperties_ts" target="_blank" rel="noreferrer" aria-label="Instagram"><Camera /></a>
              <a className="footer-whatsapp" href="https://wa.me/918341488183?text=Hello%20MS%20Properties" target="_blank" rel="noreferrer" aria-label="WhatsApp"><MessageCircle /></a>
            </div>
          </section>
          <section><h2>Quick Routes</h2><Link href="/">Home</Link><Link href="/about">About Us</Link><Link href="/portfolio">Explore Properties</Link><Link href="/contact">Schedule Visit</Link></section>
          <section><h2>Contact &amp; Advisory</h2><a href="tel:+918341488183"><Phone />+91 83414 88183</a><a href="mailto:mspropertiesassociates@gmail.com"><Mail />mspropertiesassociates@gmail.com</a><p className="public-footer-hours"><Clock /><span><b>Wed – Mon: 10:00 AM – 7:00 PM</b><small>Tuesday: Closed (IST)</small></span></p></section>
          <section><h2>Corporate Office</h2><p>H. No. 14-81/60/6B, ICRISAT Colony Phase 2, Mallikarjuna Nagar, Beeramguda, Ameenpur, Patancheruvu, Telangana 502032, India</p><a className="public-footer-map" href="https://www.google.com/maps/search/?api=1&query=MS%20Properties%20Ameenpur" target="_blank" rel="noreferrer"><MapPin />Open in Google Maps</a></section>
        </div>
        <div className="public-footer-bottom"><span>© 2025 MAGIC SPACE Properties Associates. All legal documentation &amp; rights reserved.</span><span>RERA &amp; DTCP Registered Developments</span></div>
      </div>
    </footer>
  );
}
