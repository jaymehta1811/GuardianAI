'use client';
import Logo from '../icons/logo';
import SidebarNav from './sidebar-nav';

export default function Sidebar() {
  return (
    <aside className="hidden md:flex flex-col w-64 border-r bg-card">
      <div className="h-16 flex items-center px-6 border-b">
        <Logo />
      </div>
      <SidebarNav />
    </aside>
  );
}
