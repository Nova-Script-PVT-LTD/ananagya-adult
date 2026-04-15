'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Home, Search, MessageCircle, Bell, LogOut, Settings } from 'lucide-react';
import useAuthStore from '@/store/authStore';

const navItems = [
  { href: '/', icon: Home, label: 'Feed' },
  { href: '/discover', icon: Search, label: 'Discover' },
  { href: '/chat', icon: MessageCircle, label: 'Messages' },
  { href: '/notifications', icon: Bell, label: 'Notifications' },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuthStore();

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-black border-b border-red-600/30 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">

        {/* Logo */}
        <Link href="/" className="flex items-center">
          <img src="/branding/anangaya-logo.png" alt="Anangaya" className="h-12 w-auto object-contain" />
        </Link>

        {/* Nav links */}
        {user && (
          <div className="flex items-center gap-1">
            {navItems.map(({ href, icon: Icon, label }) => (
              <Link
                key={href}
                href={href}
                title={label}
                className={`p-2 rounded-lg transition-colors ${
                  pathname === href
                    ? 'text-red-300 bg-red-950/50'
                    : 'text-gray-300 hover:text-red-300 hover:bg-red-950/40'
                }`}
              >
                <Icon className="w-5 h-5" />
              </Link>
            ))}
          </div>
        )}

        {/* User menu */}
        {user ? (
          <div className="flex items-center gap-2">
            <Link href={`/profile/${user.id}`} className="flex items-center gap-2 hover:opacity-80">
              {user.avatar ? (
                <img src={user.avatar} alt={user.username} className="w-8 h-8 rounded-full object-cover border-2 border-red-400" />
              ) : (
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-red-600 to-red-700 flex items-center justify-center text-white text-sm font-bold">
                  {user.username?.[0]?.toUpperCase()}
                </div>
              )}
              <span className="text-sm font-medium text-gray-100 hidden sm:block">{user.username}</span>
            </Link>
            <Link href="/settings" title="Settings" className="p-2 text-gray-300 hover:text-red-300 rounded-lg hover:bg-red-950/40">
              <Settings className="w-4 h-4" />
            </Link>
            <button onClick={handleLogout} title="Logout" className="p-2 text-gray-300 hover:text-red-300 rounded-lg hover:bg-red-950/40">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="flex gap-2">
            <Link href="/login" className="px-5 py-1.5 text-sm font-semibold text-white border border-red-500/80 rounded-full hover:bg-red-950/40 transition-colors">
              Log In
            </Link>
            <Link href="/register" className="px-5 py-1.5 text-sm font-semibold text-white bg-red-600 rounded-full hover:bg-red-700 transition-all shadow-sm">
              Sign Up
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
}
