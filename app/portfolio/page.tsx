import PublicHeader from '../public-header';
import ReferenceProjects from '../reference-projects';
import PublicFooter from '../public-footer';

export default function PortfolioPage() {
  return <div className="reference-public-site"><PublicHeader active="projects" /><ReferenceProjects /><PublicFooter /></div>;
}
