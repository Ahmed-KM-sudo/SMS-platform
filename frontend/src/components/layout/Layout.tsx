import React, { ReactNode } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../contexts/ThemeContext';
import { useTranslation } from '../../hooks/useTranslation';
import { usePermissions } from '../../hooks/usePermissions';
import { LogOut, LayoutDashboard, MessageSquare, List, Settings, Users, FileText, Monitor, BarChart2, UserCheck, Sun, Moon, Palette, Clock, Activity, Mail, Menu, X } from 'lucide-react';
import { NavLink } from 'react-router-dom';

interface LayoutProps {
  children: ReactNode;
}

const NavItem = ({ to, icon, children }: { to: string, icon: React.ReactNode, children: React.ReactNode }) => (
  <NavLink
    to={to}
    className={({ isActive }) =>
      `nav-item group ${isActive
        ? 'nav-item-active'
        : 'nav-item-inactive'
      }`
    }
  >
    {icon}
    <span className="ml-3">{children}</span>
  </NavLink>
);

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { user, logout } = useAuth();
  const { theme, setTheme, effectiveTheme } = useTheme();
  const { t } = useTranslation();
  const {
    canCreateCampaigns,
    canViewAnalytics,
    canManageMailingLists,
    canViewMailingLists,
    canCreateTemplates,
    canViewTemplates,
    isAdmin,
    isSupervisor,
  } = usePermissions();

  const [isSidebarOpen, setIsSidebarOpen] = React.useState(false);

  // Close sidebar on route change (mobile)
  React.useEffect(() => {
    setIsSidebarOpen(false);
  }, [window.location.pathname]);

  const cycleTheme = () => {
    const themes: Array<'light' | 'dark' | 'system'> = ['light', 'dark', 'system'];
    const currentIndex = themes.indexOf(theme);
    const nextIndex = (currentIndex + 1) % themes.length;
    setTheme(themes[nextIndex]);
  };

  return (
    <div className="layout-main font-sans selection:bg-primary-500/30">

      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-gray-900/50 backdrop-blur-sm z-40 lg:hidden animate-fade-in"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar with Glassmorphism */}
      <aside className={`
        fixed lg:static inset-y-0 left-0 z-50
        layout-sidebar
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="h-20 flex items-center justify-between px-6 border-b border-white/20 dark:border-gray-700/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary-500 to-accent-500 flex items-center justify-center shadow-lg shadow-primary-500/30 text-white font-display font-bold text-xl relative overflow-hidden group">
              <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 pointer-events-none" />
              S
            </div>
            <span className="font-display font-bold text-xl text-gray-900 dark:text-white tracking-tight">SMS Platform</span>
          </div>
          <button
            onClick={() => setIsSidebarOpen(false)}
            className="lg:hidden p-2 text-gray-500 hover:bg-gray-100 rounded-lg dark:text-gray-400 dark:hover:bg-gray-800"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="nav-main scrollbar-thin flex-1 overflow-y-auto">
          <div className="nav-section-title">{t('dashboard')}</div>
          <NavItem to="/dashboard" icon={<LayoutDashboard size={18} />}>{t('dashboard')}</NavItem>

          {/* Campaign Management */}
          {(canCreateCampaigns() || isSupervisor()) && (
            <>
              <div className="nav-section-title">{t('campaigns')}</div>
              {canCreateCampaigns() && (
                <NavItem to="/campaigns" icon={<MessageSquare size={18} />}>{t('campaigns')}</NavItem>
              )}
            </>
          )}

          {/* Messages */}
          <div className="nav-section-title">{t('messages')}</div>
          <NavItem to="/messages" icon={<Mail size={18} />}>{t('messages')}</NavItem>
          {isSupervisor() && (
            <NavItem to="/message-management" icon={<Activity size={18} />}>Gestion des Messages</NavItem>
          )}

          {/* Analytics */}
          {canViewAnalytics() && (
            <>
              <div className="nav-section-title">{t('analytics')}</div>
              <NavItem to="/analytics" icon={<BarChart2 size={18} />}>{t('analytics')}</NavItem>
            </>
          )}

          {/* Contacts */}
          <div className="nav-section-title">{t('contacts')}</div>
          <NavItem to="/contacts" icon={<Users size={18} />}>{t('contacts')}</NavItem>
          <NavItem to="/contact-lists" icon={<UserCheck size={18} />}>{t('contactLists')}</NavItem>

          {(canViewMailingLists() || canManageMailingLists()) && (
            <NavItem to="/mailing-lists" icon={<List size={18} />}>{t('mailingLists')}</NavItem>
          )}

          {/* Content */}
          {(canViewTemplates() || canCreateTemplates()) && (
            <>
              <div className="nav-section-title">{t('content')}</div>
              <NavItem to="/templates" icon={<FileText size={18} />}>{t('templates')}</NavItem>
            </>
          )}
        </nav>

        <div className="p-4 border-t border-white/20 dark:border-gray-700/50 flex flex-col gap-1 mt-auto bg-white/30 dark:bg-gray-800/30 backdrop-blur-md">
          {isAdmin() && (
            <NavItem to="/admin" icon={<Monitor size={18} />}>{t('admin')}</NavItem>
          )}
          <NavItem to="/settings" icon={<Settings size={18} />}>{t('settings')}</NavItem>
        </div>
      </aside>

      {/* Main content */}
      <div className="layout-content">
        {/* Header with Glassmorphism */}
        <header className="h-16 px-4 lg:px-8 flex items-center justify-between sticky top-0 z-20 transition-all duration-300
                         bg-white/70 dark:bg-gray-950/70 backdrop-blur-md border-b border-white/20 dark:border-gray-800/50 supports-[backdrop-filter]:bg-white/60">

          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden p-2 -ml-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
            >
              <Menu size={24} />
            </button>

            <h2 className="text-sm font-medium text-gray-500 dark:text-gray-400 hidden sm:block">
              {new Date().toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </h2>
          </div>

          <div className="flex items-center space-x-3 lg:space-x-4">
            <button
              onClick={cycleTheme}
              className="p-2.5 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 transition-all text-gray-500 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 active:scale-95"
              title={`Thème actuel: ${theme}`}
            >
              {effectiveTheme === 'dark' ? (
                <Moon size={20} className="text-primary-400 drop-shadow-glow" />
              ) : (
                <Sun size={20} className="text-amber-500 drop-shadow-sm" />
              )}
            </button>

            {user && (
              <div className="flex items-center gap-3 pl-4 border-l border-gray-200 dark:border-gray-800">
                <div className="text-right hidden md:block">
                  <p className="font-display font-bold text-sm text-gray-900 dark:text-white">{user.nom_agent}</p>
                  <p className="text-xs text-primary-500 font-medium">{user.role}</p>
                </div>
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-800 border-2 border-white dark:border-gray-700 shadow-premium flex items-center justify-center text-gray-600 dark:text-gray-300 font-bold relative group cursor-pointer overflow-hidden">
                  <div className="absolute inset-0 bg-primary-500/0 group-hover:bg-primary-500/10 transition-colors duration-300" />
                  {user.nom_agent.charAt(0).toUpperCase()}
                </div>
              </div>
            )}

            <button
              onClick={logout}
              className="p-2.5 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/20 text-gray-400 hover:text-red-500 transition-all ml-2 active:scale-95"
              title={t('logout')}
            >
              <LogOut size={20} />
            </button>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-6 scroll-smooth">
          <div className="max-w-[1600px] mx-auto w-full animate-fade-in-up">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;
