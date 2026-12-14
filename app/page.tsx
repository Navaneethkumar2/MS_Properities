'use client';
import ReferenceHome from './reference-home';
import WhatsAppButton from './whatsapp-button';
import PublicHeader from './public-header';
import PublicFooter from './public-footer';
export default function HomePage() {
  return <div className="reference-public-site">
    <PublicHeader active="home" />
    <ReferenceHome /><PublicFooter /><WhatsAppButton />
  </div>;
}
