import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import useWindowScrolled from '../hooks/useWindowScrolled';
import useNavbarSearch from '../hooks/useNavbarSearch';
import useAccountMenu from '../hooks/useAccountMenu';
import NavLinks from './navbar/NavLinks';
import DesktopSearchBar from './navbar/DesktopSearchBar';
import MobileSearchToggle from './navbar/MobileSearchToggle';
import MobileSearchPanel from './navbar/MobileSearchPanel';
import SearchDropdown from './navbar/SearchDropdown';
import UserMenu from './navbar/UserMenu';

const Navbar = () => {
  const { user } = useAuth();
  const location = useLocation();
  const isScrolled = useWindowScrolled(40);
  const search = useNavbarSearch();
  const account = useAccountMenu();

  const renderSearchDropdown = (isMobile = false) => (
    <SearchDropdown
      isMobile={isMobile}
      show={search.showDropdown}
      searchTerm={search.searchTerm}
      isSearching={search.isSearching}
      searchError={search.searchError}
      mediaResults={search.mediaResults}
      personResults={search.personResults}
      trendingQuick={search.trendingQuick}
      searchHistory={search.searchHistory}
      onPickHistory={search.setSearchTerm}
      onRemoveHistoryItem={search.removeHistoryItem}
      onClearHistory={search.clearHistory}
      onSelectTrending={search.selectTrending}
      onSelectMedia={search.selectMedia}
      onSelectPerson={search.selectPerson}
      onSubmitAll={search.submit}
    />
  );

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        isScrolled || search.showMobileSearch
          ? 'bg-[#0f172a]/95 backdrop-blur-md border-b border-slate-800/80 shadow-lg'
          : 'bg-gradient-to-b from-[#0f172a]/90 via-[#0f172a]/50 to-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-8">
          <Link to="/" className="flex items-center gap-1.5 shrink-0">
            <span className="text-red-500 font-extrabold text-2xl tracking-wider">CINEMAXII</span>
          </Link>

          <NavLinks user={user} pathname={location.pathname} />
        </div>

        <div className="flex items-center gap-3">
          <DesktopSearchBar
            searchRef={search.searchRef}
            inputRef={search.desktopInputRef}
            searchTerm={search.searchTerm}
            onTermChange={search.setSearchTerm}
            onFocus={search.openPanel}
            onSubmit={search.submit}
            onClear={search.clearTerm}
          >
            {renderSearchDropdown(false)}
          </DesktopSearchBar>

          <MobileSearchToggle
            isOpen={search.showMobileSearch}
            onToggle={search.toggleMobileSearch}
          />

          {!user ? (
            <button
              type="button"
              onClick={account.handleLogin}
              className="bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-5 rounded-full transition-colors text-sm shrink-0"
            >
              Login
            </button>
          ) : (
            <UserMenu
              user={user}
              isOpen={account.showUserMenu}
              menuRef={account.userMenuRef}
              onToggle={account.toggleUserMenu}
              onLogout={account.handleLogout}
            />
          )}
        </div>
      </div>

      {search.showMobileSearch && (
        <MobileSearchPanel
          user={user}
          searchTerm={search.searchTerm}
          onTermChange={search.setSearchTerm}
          onSubmit={search.submit}
          onClear={search.clearTermMobile}
        >
          {renderSearchDropdown(true)}
        </MobileSearchPanel>
      )}
    </header>
  );
};

export default Navbar;
