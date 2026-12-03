import { Outlet } from 'react-router';
import TopBar from '@/components/TopBar';

function AppLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <TopBar />
      <main className="flex-1 pb-3xl">
        <Outlet />
      </main>
    </div>
  );
}

export default AppLayout;
