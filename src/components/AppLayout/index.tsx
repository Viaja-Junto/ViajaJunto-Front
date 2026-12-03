import { Outlet, ScrollRestoration } from 'react-router';
import NavigationProgress from '@/components/NavigationProgress';
import SkipLink, { MAIN_CONTENT_ID } from '@/components/SkipLink';
import TopBar from '@/components/TopBar';

function AppLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <SkipLink />
      <NavigationProgress />
      <TopBar />
      <main id={MAIN_CONTENT_ID} tabIndex={-1} className="flex-1 pb-3xl outline-none">
        <Outlet />
      </main>
      <ScrollRestoration />
    </div>
  );
}

export default AppLayout;
