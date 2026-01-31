import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { NotificationDropdown } from '../features/notifications';
import { userService } from '../features/users';
import type { UserResponse } from '../features/users';
import { ThemeToggle, LanguageSwitcher } from '../shared/components';
import { getInitials, getAvatarGradient } from '../shared/utils/avatar';
import { Search, Menu, ChevronDown, LayoutDashboard, RssIcon, CheckSquare, MessageCircle, X } from 'lucide-react';

interface NavbarProps {
  userName?: string;
  userAvatar?: string;
  userEmail?: string;
  userId?: string;
  setShowLogoutModal?: (show: boolean) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  userName = 'User',
  userAvatar,
  userEmail = 'email.example@gmail.com',
  userId = '1',
  setShowLogoutModal
}) => {
  const { t } = useTranslation();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [results, setResults] = useState<UserResponse[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const handleLogout = () => {
    if (setShowLogoutModal) {
      setShowLogoutModal(true);
    }
    setIsProfileOpen(false);
  };

  const toggleProfile = () => {
    setIsProfileOpen(!isProfileOpen);
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const handleSearch = async (value: string) => {
    setQuery(value);
    const q = value.trim();
    if (!q) {
      setResults([]);
      setSearchOpen(false);
      return;
    }
    try {
      setIsSearching(true);
      const resp = await userService.getAllUsers(0, 50);
      const list = resp.data?.content || [];
      const lower = q.toLowerCase();
      const filtered = list.filter((u: any) =>
        (u.fullName || '').toLowerCase().includes(lower) || (u.email || '').toLowerCase().includes(lower)
      );
      setResults(filtered);
      setSearchOpen(true);
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <nav className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl border-b border-gray-200 dark:border-gray-700 fixed top-0 left-0 right-0 z-[1030] w-full h-[4.2rem] shadow-md dark:shadow-purple-900/10">
      <div className="w-full">
        <div className="w-full max-w-[120rem] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12">
          <div className="flex items-center justify-between h-[4.2rem] gap-3">
            {/* Left side - Logo and Search Bar */}
            <div className="flex items-center gap-3 flex-shrink-0">
              <Link to="/newsfeed" className="flex items-center gap-2 flex-shrink-0 no-underline">
                <div className="w-6 h-6 bg-gradient-to-br from-blue-200 via-purple-200 to-pink-200 dark:from-purple-600 dark:via-purple-700 dark:to-purple-800 rounded-lg flex items-center justify-center shadow-sm">
                  <img src="/flowx.svg" alt="FlowX Logo" className="w-3.5 h-3.5" />
                </div>
                <h1 className="text-base font-bold text-gray-900 dark:text-gray-100 leading-normal">FlowX</h1>
              </Link>

              {/* Search Bar - Hidden on small mobile, visible from sm up */}
              <div className="hidden sm:block relative">
                <div className="flex items-center gap-2 min-w-[160px] md:min-w-[200px] lg:min-w-[240px] px-3 py-2 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg transition-all duration-200 focus-within:border-purple-400 dark:focus-within:border-purple-500 focus-within:ring-2 focus-within:ring-purple-100 dark:focus-within:ring-purple-900/30">
                  <Search className="w-3.5 h-3.5 text-gray-400 dark:text-gray-500 flex-shrink-0" />
                  <input
                    value={query}
                    onChange={(e) => handleSearch(e.target.value)}
                    placeholder={t('common.search')}
                    className="w-full bg-transparent border-none outline-none text-sm text-gray-900 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-500"
                  />
                  {query && (
                    <button
                      onClick={() => { setQuery(''); setResults([]); setSearchOpen(false); }}
                      className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 flex-shrink-0 transition-colors duration-200"
                      aria-label="Clear search"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>
                {searchOpen && (
                  <div className="absolute mt-1 w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-50 max-h-80 overflow-auto">
                    {isSearching ? (
                      <div className="p-3 text-sm text-gray-500 dark:text-gray-400">Searching...</div>
                    ) : results.length === 0 ? (
                      <div className="p-3 text-sm text-gray-500 dark:text-gray-400">{t('common.noResults')}</div>
                    ) : (
                      results.map((u) => (
                        <Link
                          key={u.id}
                          to={`/profile/${u.id}`}
                          className="flex items-center px-3 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-200"
                          onClick={() => { setSearchOpen(false); setQuery(''); }}
                        >
                          <div className="w-6 h-6 bg-gray-200 dark:bg-gray-700 rounded-full mr-2 overflow-hidden">
                            {u.avatar && <img src={u.avatar} className="w-6 h-6 object-cover" alt={u.fullName || ''} />}
                          </div>
                          <div className="truncate">
                            <div className="text-gray-900 dark:text-gray-100 truncate">{u.fullName || `User ${u.id}`}</div>
                            <div className="text-gray-500 dark:text-gray-400 truncate text-xs">{u.email}</div>
                          </div>
                        </Link>
                      ))
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Center - Navigation Icons - Hidden on mobile, visible from lg */}
            <div className="hidden lg:flex items-center gap-2">
              <Link
                to="/dashboard"
                title="Dashboard"
                className="flex items-center justify-center w-10 h-10 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-purple-100 dark:hover:bg-purple-900/30 hover:text-purple-600 dark:hover:text-purple-400 transition-all duration-200"
              >
                <LayoutDashboard className="w-4 h-4" />
              </Link>
              <Link
                to="/newsfeed"
                title="Newsfeed"
                className="flex items-center justify-center w-10 h-10 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-purple-100 dark:hover:bg-purple-900/30 hover:text-purple-600 dark:hover:text-purple-400 transition-all duration-200"
              >
                <RssIcon className="w-4 h-4" />
              </Link>
              <Link
                to="/tasks"
                title="Tasks"
                className="flex items-center justify-center w-10 h-10 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-purple-100 dark:hover:bg-purple-900/30 hover:text-purple-600 dark:hover:text-purple-400 transition-all duration-200"
              >
                <CheckSquare className="w-4 h-4" />
              </Link>
            </div>

            {/* Right side - Notifications and Profile */}
            <div className="flex items-center gap-2">
              {/* Notifications */}
              <div className="hidden sm:block">
                <NotificationDropdown />
              </div>

              {/* Profile Dropdown */}
              <div className="relative hidden sm:block">
                <button
                  onClick={toggleProfile}
                  className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-all duration-200 group"
                >
                  <div className={`w-8 h-8 rounded-full bg-gradient-to-br ${getAvatarGradient(userId)} flex items-center justify-center overflow-hidden shadow-sm`}>
                    {userAvatar ? (
                      <img src={userAvatar} alt={userName} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-white font-medium text-sm">
                        {getInitials(userName)}
                      </span>
                    )}
                  </div>
                  <span className="hidden xl:block text-sm font-medium text-gray-900 dark:text-gray-100">{userName}</span>
                  <ChevronDown
                    className={`hidden xl:block w-4 h-4 text-gray-500 dark:text-gray-400 transition-transform duration-200 ${isProfileOpen ? 'rotate-180' : ''}`}
                  />
                </button>

                {/* Profile Dropdown Menu */}
                {isProfileOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 py-1 z-[60] animate-fade-in">
                    <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-700">
                      <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{userName}</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{userEmail}</p>
                    </div>
                    <Link
                      to="/profile"
                      className="block px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200"
                      onClick={() => setIsProfileOpen(false)}
                    >
                      {t('user.profile')}
                    </Link>
                    <a
                      href="#"
                      className="block px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200"
                    >
                      {t('common.settings')}
                    </a>
                    <a
                      href="#"
                      className="block px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200"
                    >
                      {t('common.support')}
                    </a>
                    <hr className="my-1 border-gray-200 dark:border-gray-700" />
                    
                    {/* Language and Theme Settings */}
                    <div className="px-4 py-3 flex items-center justify-center gap-3">
                      <LanguageSwitcher />
                      <ThemeToggle />
                    </div>
                    
                    <hr className="my-1 border-gray-200 dark:border-gray-700" />
                    <button
                      onClick={handleLogout}
                      className="block w-full text-left px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors duration-200"
                    >
                      {t('auth.logout')}
                    </button>
                  </div>
                )}
              </div>

              {/* Mobile menu button */}
              <button
                onClick={toggleMobileMenu}
                className="sm:hidden flex items-center justify-center w-10 h-10 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-all duration-200"
              >
                <span className="sr-only">Open menu</span>
                <Menu className={`w-6 h-6 transition-transform duration-200 ${isMobileMenuOpen ? 'rotate-90' : ''}`} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <div
        className={`sm:hidden fixed top-[4.2rem] left-0 right-0 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 shadow-lg overflow-hidden transition-all duration-300 ${isMobileMenuOpen ? 'max-h-screen opacity-100' : 'max-h-0 opacity-0'
          }`}
      >
        {/* Mobile Search */}
        <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700">
          <div className="relative">
            <div className="flex items-center gap-2 px-3 py-2 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg">
              <Search className="w-4 h-4 text-gray-400 dark:text-gray-500 flex-shrink-0" />
              <input
                value={query}
                onChange={(e) => handleSearch(e.target.value)}
                placeholder="Search..."
                className="w-full bg-transparent border-none outline-none text-sm text-gray-900 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-500"
              />
            </div>
            {searchOpen && (
              <div className="absolute mt-1 w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-50 max-h-60 overflow-auto">
                {isSearching ? (
                  <div className="p-3 text-sm text-gray-500 dark:text-gray-400">{t('common.loading')}</div>
                ) : results.length === 0 ? (
                  <div className="p-3 text-sm text-gray-500 dark:text-gray-400">No results found</div>
                ) : (
                  results.map((u) => (
                    <Link
                      key={u.id}
                      to={`/profile/${u.id}`}
                      className="flex items-center px-3 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-700"
                      onClick={() => { setSearchOpen(false); setQuery(''); setIsMobileMenuOpen(false); }}
                    >
                      <div className="w-6 h-6 bg-gray-200 dark:bg-gray-700 rounded-full mr-2 overflow-hidden">
                        {u.avatar && <img src={u.avatar} className="w-6 h-6 object-cover" alt={u.fullName || ''} />}
                      </div>
                      <div className="truncate">
                        <div className="text-gray-900 dark:text-gray-100 truncate">{u.fullName || `User ${u.id}`}</div>
                        <div className="text-gray-500 dark:text-gray-400 truncate text-xs">{u.email}</div>
                      </div>
                    </Link>
                  ))
                )}
              </div>
            )}
          </div>
        </div>

        {/* Mobile Navigation */}
        <div className="px-2 pt-2 pb-3 space-y-1">
          <Link
            to="/dashboard"
            className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100 hover:bg-purple-50 dark:hover:bg-gray-800 block px-3 py-2 rounded-md text-base font-medium transition-colors duration-200 flex items-center space-x-3"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            <LayoutDashboard className="w-5 h-5" />
            <span>{t('common.dashboard')}</span>
          </Link>

          <Link
            to="/newsfeed"
            className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100 hover:bg-purple-50 dark:hover:bg-gray-800 block px-3 py-2 rounded-md text-base font-medium transition-colors duration-200 flex items-center space-x-3"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            <RssIcon className="w-5 h-5" />
            <span>{t('common.newsfeed')}</span>
          </Link>

          <Link
            to="/tasks"
            className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100 hover:bg-purple-50 dark:hover:bg-gray-800 block px-3 py-2 rounded-md text-base font-medium transition-colors duration-200 flex items-center space-x-3"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            <CheckSquare className="w-5 h-5" />
            <span>{t('common.task')}</span>
          </Link>

          <Link
            to="/messages"
            className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100 hover:bg-purple-50 dark:hover:bg-gray-800 block px-3 py-2 rounded-md text-base font-medium transition-colors duration-200 flex items-center space-x-3"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            <MessageCircle className="w-5 h-5" />
            <span>{t('message.messages')}</span>
          </Link>
        </div>

        {/* Mobile User Section */}
        <div className="pt-4 pb-3 border-t border-gray-200 dark:border-gray-700">
          <div className="flex items-center px-5">
            <div className={`w-10 h-10 bg-gradient-to-br ${getAvatarGradient(userId)} rounded-full flex items-center justify-center overflow-hidden`}>
              {userAvatar ? (
                <img src={userAvatar} alt={userName} className="w-10 h-10 rounded-full object-cover" />
              ) : (
                <span className="text-white font-medium">
                  {getInitials(userName)}
                </span>
              )}
            </div>
            <div className="ml-3 flex-1">
              <div className="text-base font-medium text-gray-800 dark:text-gray-100">{userName}</div>
              <div className="text-sm text-gray-500 dark:text-gray-400">{userEmail}</div>
            </div>
            <div className="flex items-center gap-2">
              <LanguageSwitcher />
              <ThemeToggle />
            </div>
          </div>
          <div className="mt-3 space-y-1 px-2">
            <Link
              to="/profile"
              className="block px-3 py-2 text-base font-medium text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors duration-200"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              {t('user.profile')}
            </Link>
            <a
              href="#"
              className="block px-3 py-2 text-base font-medium text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors duration-200"
            >
              {t('common.settings')}
            </a>
            <button
              onClick={handleLogout}
              className="block w-full text-left px-3 py-2 text-base font-medium text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-md transition-colors duration-200"
            >
              {t('auth.logout')}
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};
