import { Outlet, Link, useLocation } from 'react-router-dom';
import { Home, FileText, Settings, Plug, LogOut, Mic } from 'lucide-react';
import { useAuthStore } from '../store/authStore';

function Layout() {
  const location = useLocation();
  const { user, logout } = useAuthStore();

  const navItems = [
    { path: '/', icon: Home, label: 'Dashboard' },
    { path: '/transcripts', icon: FileText, label: 'Transcripts' },
    { path: '/integrations', icon: Plug, label: 'Integrations' },
    { path: '/settings', icon: Settings, label: 'Settings' },
  ];

  return (
    <div className="flex h-screen bg-gray-50">
      <aside className="w-64 bg-white shadow-lg">
        <div className="p-6">
          <div className="flex items-center gap-2 mb-8">
            <Mic className="w-8 h-8 text-primary" />
            <h1 className="text-xl font-bold">AI Meeting</h1>
          </div>
          
          <nav className="space-y-2">
            {navItems.map(({ path, icon: Icon, label }) => (
              <Link
                key={path}
                to={path}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  location.pathname === path
                    ? 'bg-primary text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{label}</span>
              </Link>
            ))}
          </nav>
        </div>

        <div className="absolute bottom-0 w-64 p-6 border-t">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center">
              {user?.name?.[0]?.toUpperCase() || 'U'}
            </div>
            <div className="flex-1">
              <p className="font-medium text-sm">{user?.name || 'User'}</p>
              <p className="text-xs text-gray-500 truncate">{user?.email || ''}</p>
            </div>
          </div>
          <button
            onClick={() => {
              try {
                logout();
              } catch (error) {
                console.error('Logout error:', error);
              }
            }}
            className="flex items-center gap-2 text-red-600 hover:text-red-700 text-sm"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}

export default Layout;
