'use client';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import "./globals.css";

function ClientLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (isClient) {
      const token = localStorage.getItem('token');
      const user = JSON.parse(localStorage.getItem('user'));

      if ((!token || user?.role !== 'admin') && pathname !== '/login') {
        router.push('/login');
      }
    }
  }, [pathname, isClient, router]);

  if (!isClient) {
    return null; 
  }

  // Layout สำหรับหน้า Dashboard
  const dashboardLayout = (
    <div className="layout-container">
      <aside className="sidebar">
        <h2>Admin Panel</h2>
        <nav>
          <ul>
            <li><a href="/" className={pathname === '/' ? 'active' : ''}>Dashboard</a></li>
            <li><a href="/waste-data" className={pathname === '/waste-data' ? 'active' : ''}>Waste Data</a></li>
            <li><a href="/user-management" className={pathname === '/user-management' ? 'active' : ''}>User Management</a></li>
            <li><a href="/data-verification" className={pathname === '/data-verification' ? 'active' : ''}>Data Verification</a></li>
          </ul>
        </nav>
      </aside>
      <main className="main-content">
        {children}
      </main>
    </div>
  );

  return pathname === '/login' ? children : dashboardLayout;
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <ClientLayout>{children}</ClientLayout>
      </body>
    </html>
  );
}