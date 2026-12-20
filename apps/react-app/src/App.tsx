import { WalkthroughLayout } from '@/components/walkthrough/WalkthroughLayout';
import { apps, noteHref, topics } from '@/lib/walkthrough-data';

export function App() {
  return <WalkthroughLayout apps={apps} topics={topics} noteHref={noteHref} />;
}
