'use client';

import React, { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Sidebar from './Sidebar';
import TopNavbar from './TopNavbar';

interface AppLayoutProps {
  children: React.ReactNode;
}

export default function AppLayout({ children }: AppLayoutProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [user, setUser] = useState<{ name: string; role: string; onboardingComplete?: boolean } | null>(null);
  const pathname = usePathname();
  const router = useRouter();

  const authPages = ['/login', '/signup', '/'];
  const isAuthPage = authPages.includes(pathname);
  const isOnboarding = pathname === '/onboarding';

  useEffect(() => {
    if (!isAuthPage) {
      fetch('/api/auth/me')
        .then((r) => r.json())
        .then((data) => {
          if (data.user) {
            setUser(data.user);
            if (!data.user.onboardingComplete && data.user.role === 'business' && pathname !== '/onboarding') {
              router.push('/onboarding');
            }
          } else {
            router.push('/login');
          }
        })
        .catch(() => router.push('/login'));
    }
  }, [pathname, isAuthPage, router]);

  if (isAuthPage || isOnboarding) {
    return <>{children}</>;
  }

  return (
    <div className="app-layout">
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} userRole={user?.role} profilePercent={(user as any)?.profileCompletionPercent} />
      <TopNavbar collapsed={collapsed} user={user} />
      <main className={`app-main ${collapsed ? 'collapsed' : ''}`}>
        <div className="page-content">
          {children}
        </div>
      </main>
    </div>
  );
}
