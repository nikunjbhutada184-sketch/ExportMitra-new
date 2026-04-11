'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, ShieldCheck, FileText, BarChart3,
  Bell, Settings, ChevronLeft, ChevronRight, Users,
  FolderOpen, UserPlus, Activity, Building2, User,
  Lock, Ship, Anchor
} from 'lucide-react';

const businessNav = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Compliance', href: '/compliance', icon: ShieldCheck, gated: true },
  { label: 'Logistics', href: '/logistics', icon: Ship, gated: true },
  { label: 'Documents', href: '/documents', icon: FileText },
  { label: 'BI Tools', href: '/bi-tools', icon: BarChart3, gated: true },
  { label: 'Profile', href: '/profile', icon: User },
  { label: 'Updates', href: '/updates', icon: Bell },
  { label: 'Settings', href: '/settings', icon: Settings },
];

const caNav = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Clients', href: '/ca-clients', icon: Users },
  { label: 'Documents', href: '/ca-portal', icon: FolderOpen },
  { label: 'Updates', href: '/updates', icon: Bell },
  { label: 'Settings', href: '/settings', icon: Settings },
];

const adminNav = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Consultant', href: '/admin/ca', icon: Building2 },
  { label: 'User', href: '/admin/users', icon: Users },
  { label: 'Assign Consultant', href: '/admin/ca-assign', icon: UserPlus },
  { label: 'CHA Assignments', href: '/admin/cha-assignments', icon: Anchor },
  { label: 'Recent Activities', href: '/admin/activities', icon: Activity },
  { label: 'Updates', href: '/admin/updates', icon: Bell },
  { label: 'Settings', href: '/settings', icon: Settings },
];

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
  userRole?: string;
  profilePercent?: number;
}

export default function Sidebar({ collapsed, onToggle, userRole, profilePercent = 100 }: SidebarProps) {
  const pathname = usePathname();
  const navItems = userRole === 'admin' ? adminNav : userRole === 'ca' ? caNav : businessNav;

  return (
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
      <div className="sidebar-logo">
        <div className="logo-icon">E</div>
        <span className="logo-text">ExportMitra</span>
      </div>

      <nav className="sidebar-nav">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
          const isLocked = (item as any).gated && userRole === 'business' && profilePercent < 100;
          
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`sidebar-link ${isActive ? 'active' : ''} ${isLocked ? 'locked' : ''}`}
              title={collapsed ? item.label : undefined}
            >
              <span className="link-icon">
                <Icon size={20} />
              </span>
              <span className="link-label" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                {item.label}
                {isLocked && !collapsed && <Lock size={14} style={{ opacity: 0.5 }} />}
              </span>
            </Link>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <button className="sidebar-toggle" onClick={onToggle} title={collapsed ? 'Expand' : 'Collapse'}>
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </div>
    </aside>
  );
}
