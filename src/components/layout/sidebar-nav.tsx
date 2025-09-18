'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Shield, MessageSquare, BookOpen, UserCheck, Lock, LogOut, ScanSearch, ScreenShare, History } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/use-auth';

const navItems = [
  { href: '/dashboard', icon: Shield, label: 'Dashboard' },
  { href: '/chat', icon: MessageSquare, label: 'Guardian Chat' },
  { href: '/live-threat-scanner', icon: ScreenShare, label: 'Live Threat Scanner' },
  { href: '/analysis-history', icon: History, label: 'Analysis History' },
  { href: '/password-generator', icon: Lock, label: 'Password Generator' },
  { href: '/vulnerability-scanner', icon: ScanSearch, label: 'Vulnerability Scanner' },
  { href: '/awareness-hub', icon: BookOpen, label: 'Awareness Hub' },
];

export default function SidebarNav() {
  const pathname = usePathname();
  const { logOut } = useAuth();

  return (
    <nav className="flex flex-col h-full">
      <div className="flex-1 p-2">
        <ul className="space-y-1">
          {navItems.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary hover:bg-primary/10',
                  {
                    'bg-primary/10 text-primary font-semibold': pathname === item.href,
                  }
                )}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-auto p-4 border-t">
        <button
          onClick={logOut}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary hover:bg-primary/10"
        >
          <LogOut className="h-4 w-4" />
          Log out
        </button>
      </div>
    </nav>
  );
}
