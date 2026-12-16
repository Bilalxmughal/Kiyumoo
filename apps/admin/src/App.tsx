import {
  FolderTree, History, LayoutDashboard, LogOut, Megaphone, PanelLeft, ShieldCheck, ShoppingBag,
  Store, UserCheck, Users as UsersIcon,
} from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { BrowserRouter, Navigate, NavLink, Route, Routes } from 'react-router-dom';
import { can, useGet, useSession, type Me } from '@/lib';
import { Button } from '@/ui';
import { Applications } from '@/pages/Applications';
import { Audit } from '@/pages/Audit';
import { Brands } from '@/pages/Brands';
import { Categories } from '@/pages/Categories';
import { Cms } from '@/pages/Cms';
import { Dashboard } from '@/pages/Dashboard';
import { Login } from '@/pages/Login';
import { Products } from '@/pages/Products';
import { Roles } from '@/pages/Roles';
import { Users } from '@/pages/Users';

interface Section {
  path: string;
  label: string;
  icon: ReactNode;
  allowed: boolean;
  element: ReactNode;
}

function sections(me: Me): Section[] {
  return [
    { path: '/dashboard', label: 'Dashboard', icon: <LayoutDashboard size={18} />, allowed: can(me, 'dashboard:view'), element: <Dashboard /> },
    { path: '/applications', label: 'Applications', icon: <UserCheck size={18} />, allowed: can(me, 'applications:view'), element: <Applications me={me} /> },
    { path: '/brands', label: 'Brands', icon: <Store size={18} />, allowed: can(me, 'brands:view'), element: <Brands me={me} /> },
    { path: '/products', label: 'Products', icon: <ShoppingBag size={18} />, allowed: can(me, 'catalogue:view'), element: <Products me={me} /> },
    { path: '/categories', label: 'Categories', icon: <FolderTree size={18} />, allowed: can(me, 'categories:view'), element: <Categories me={me} /> },
    { path: '/cms', label: 'CMS', icon: <Megaphone size={18} />, allowed: can(me, 'cms:view'), element: <Cms me={me} /> },
    { path: '/users', label: 'Users', icon: <UsersIcon size={18} />, allowed: can(me, 'users:view'), element: <Users me={me} /> },
    { path: '/roles', label: 'Roles', icon: <ShieldCheck size={18} />, allowed: me.superadmin, element: <Roles /> },
    { path: '/audit', label: 'Audit log', icon: <History size={18} />, allowed: can(me, 'audit:view'), element: <Audit /> },
  ].filter(s => s.allowed);
}

export function App() {
  const { token, setToken } = useSession();
  const qc = useQueryClient();
  const me = useGet<Me>('/admin/me', !!token);
  const [collapsed, setCollapsed] = useState(false);

  const logout = () => {
    setToken(null);
    qc.clear();
  };

  if (!token) return <Login />;
  if (me.error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4">
        <p className="text-sm">{me.error.message === 'Forbidden' ? 'This account does not have admin access.' : me.error.message}</p>
        <Button onClick={logout}>Sign out</Button>
      </div>
    );
  }
  if (!me.data) return <p className="p-10 text-sm text-neutral-500">Loading…</p>;

  const items = sections(me.data);
  return (
    <BrowserRouter>
      <div className="flex min-h-screen">
        <aside className={`flex shrink-0 flex-col border-r border-neutral-200 bg-white p-3 transition-[width] ${collapsed ? 'w-16' : 'w-16 lg:w-56'}`}>
          <div className="mb-4 flex items-center justify-between px-1">
            {!collapsed && <span className="hidden font-semibold lg:block">Kiyumoo Admin</span>}
            <button onClick={() => setCollapsed(!collapsed)} aria-label="Toggle sidebar" className="rounded-lg p-1.5 hover:bg-neutral-100"><PanelLeft size={18} /></button>
          </div>
          <nav className="flex flex-1 flex-col gap-1">
            {items.map(s => (
              <NavLink key={s.path} to={s.path} title={s.label} className={({ isActive }) => `flex items-center gap-3 rounded-lg px-2.5 py-2 text-sm font-medium ${isActive ? 'bg-lime-brand' : 'hover:bg-neutral-100'}`}>
                {s.icon}
                {!collapsed && <span className="hidden lg:block">{s.label}</span>}
              </NavLink>
            ))}
          </nav>
          {!collapsed && <p className="mb-2 hidden px-2.5 text-xs text-neutral-500 lg:block">{me.data.superadmin ? 'Super admin' : me.data.role}</p>}
          <button onClick={logout} title="Sign out" className="flex items-center gap-3 rounded-lg px-2.5 py-2 text-sm font-medium hover:bg-neutral-100">
            <LogOut size={18} />
            {!collapsed && <span className="hidden lg:block">Sign out</span>}
          </button>
        </aside>
        <main className="min-w-0 flex-1 p-6">
          <Routes>
            {items.map(s => <Route key={s.path} path={s.path} element={s.element} />)}
            <Route path="*" element={items[0] ? <Navigate to={items[0].path} replace /> : <p className="text-sm">Your role has no sections assigned.</p>} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
