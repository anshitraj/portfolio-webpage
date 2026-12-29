import { Home } from '@/components/site/Home';
import { SiteShell } from '@/components/site/SiteShell';
import { searchIndex } from '@/lib/search-index';

export default function EngineeringHome() {
  return <SiteShell index={searchIndex} home><Home /></SiteShell>;
}
