import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';

const pageTitles = {
  '/dashboard': { title: 'Dashboard', subtitle: 'Overview of attendance metrics' },
  '/students': { title: 'Students', subtitle: 'Manage student records' },
  '/classes': { title: 'Classes', subtitle: 'Manage classes and sections' },
  '/attendance': { title: 'Attendance', subtitle: 'Mark daily attendance' },
  '/reports': { title: 'Reports', subtitle: 'Attendance reports and analytics' },
};

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const page = pageTitles[location.pathname] || { title: 'Smart Attendance' };

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header
          title={page.title}
          subtitle={page.subtitle}
          onMenuClick={() => setSidebarOpen(true)}
        />
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
