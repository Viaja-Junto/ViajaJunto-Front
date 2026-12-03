import { Outlet } from 'react-router';
import TopBar from '@/components/TopBar';

const AppLayout = () => (
  <div className="flex min-h-screen flex-col">
    <TopBar />
    <main className="flex-1 pb-3xl">
      <Outlet />
    </main>
  </div>
);

export default AppLayout;
