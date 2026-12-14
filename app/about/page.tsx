'use client';
import ReferenceAbout from '../reference-about';
import PublicHeader from '../public-header';
import PublicFooter from '../public-footer';
export default function AboutPage() {
  return <div className="reference-public-site"><PublicHeader active="about" /><ReferenceAbout /><PublicFooter /></div>;
}
