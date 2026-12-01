import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { tmdbService } from '../services/tmdb';
import {
  getSearchHistory,
  addSearchHistory,
  removeSearchHistoryItem,
  clearSearchHistory,
} from '../utils/history';

// Seluruh logika pencarian di navbar: live search multi-kategori, riwayat, trending,
// pintasan keyboard (Ctrl+K atau "/"), serta panel pencarian desktop & mobile.
export default function useNavbarSearch() {
  const navigate = useNavigate();
  const location = useLocation();

  const [searchTerm, setSearchTerm] = useState('');
  const [mediaResults, setMediaResults] = useState([]);
  const [personResults, setPersonResults] = useState([]);
  const [trendingQuick, setTrendingQuick] = useState([]);
  const [searchHistory, setSearchHistory] = useState([]);

  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [showMobileSearch, setShowMobileSearch] = useState(false);

  const searchRef = useRef(null);
  const desktopInputRef = useRef(null);

  // Muat riwayat pencarian saat komponen dipasang
  useEffect(() => {
    setSearchHistory(getSearchHistory());
  }, []);

  // Tutup dropdown & panel mobile saat berpindah halaman
  useEffect(() => {
    setShowDropdown(false);
    setShowMobileSearch(false);
  }, [location.pathname, location.search]);

  // Tutup dropdown saat klik di luar area
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Muat daftar trending singkat secara lazy saat panel pencarian pertama kali dibuka
  const openPanel = async () => {
    setShowDropdown(true);
    setSearchHistory(getSearchHistory());

    if (trendingQuick.length === 0) {
      try {
        const list = await tmdbService.getTrendingQuick();
        setTrendingQuick(list);
      } catch (err) {
        console.error('Gagal memuat trending cepat:', err);
      }
    }
  };

  // Pintasan Keyboard Global ('/' atau 'Ctrl+K' untuk fokus pencarian, 'Escape' untuk tutup)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setShowDropdown(false);
        setShowMobileSearch(false);
        desktopInputRef.current?.blur();
        return;
      }

      const isCtrlK = (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k';
      const activeTag = document.activeElement?.tagName?.toLowerCase();
      const isTypingElsewhere =
        activeTag === 'input' ||
        activeTag === 'textarea' ||
        activeTag === 'select' ||
        document.activeElement?.isContentEditable;

      if (isCtrlK || (e.key === '/' && !isTypingElsewhere)) {
        e.preventDefault();
        if (window.innerWidth >= 768) {
          desktopInputRef.current?.focus();
          openPanel();
        } else {
          setShowMobileSearch(true);
          openPanel();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [trendingQuick.length]);

  // Live Search Multi-Kategori (Film, Serial TV, dan Pemeran)
  useEffect(() => {
    const trimmed = searchTerm.trim();
    if (!trimmed) {
      setMediaResults([]);
      setPersonResults([]);
      setSearchError('');
      return;
    }

    const delayDebounce = setTimeout(async () => {
      setIsSearching(true);
      setSearchError('');
      setShowDropdown(true);

      try {
        const data = await tmdbService.searchMulti({ query: trimmed, page: 1 });
        setMediaResults((data.mediaResults || []).slice(0, 4));
        setPersonResults((data.personResults || []).slice(0, 3));
      } catch (error) {
        console.error('Live search error:', error);
        setSearchError('Gagal memuat hasil pencarian. Periksa koneksimu.');
      } finally {
        setIsSearching(false);
      }
    }, 320);

    return () => clearTimeout(delayDebounce);
  }, [searchTerm]);

  const recordSearchTerm = (term) => {
    const updated = addSearchHistory(term);
    setSearchHistory(updated);
  };

  const closePanels = () => {
    setShowDropdown(false);
    setShowMobileSearch(false);
  };

  const submit = (e) => {
    e.preventDefault();
    const trimmed = searchTerm.trim();
    if (!trimmed) return;

    recordSearchTerm(trimmed);
    closePanels();

    // Jika hasil hanya ditemukan pada kategori pemeran, langsung arahkan ke tab Pemeran
    const targetType = mediaResults.length === 0 && personResults.length > 0 ? 'person' : 'movie';
    navigate(`/search?type=${targetType}&q=${encodeURIComponent(trimmed)}`);
  };

  const toggleMobileSearch = () => {
    const nextState = !showMobileSearch;
    setShowMobileSearch(nextState);
    if (nextState) openPanel();
  };

  // Tombol silang di kolom pencarian desktop (fokus kembali ke input)
  const clearTerm = () => {
    setSearchTerm('');
    setMediaResults([]);
    setPersonResults([]);
    desktopInputRef.current?.focus();
  };

  // Tombol silang di kolom pencarian mobile
  const clearTermMobile = () => {
    setSearchTerm('');
    setMediaResults([]);
    setPersonResults([]);
  };

  const selectTrending = (item) => {
    closePanels();
    navigate(item.media_type === 'tv' ? `/tv/${item.id}` : `/movie/${item.id}`);
  };

  const selectMedia = (item) => {
    recordSearchTerm(searchTerm.trim());
    closePanels();
    navigate(item.media_type === 'tv' ? `/tv/${item.id}` : `/movie/${item.id}`);
  };

  const selectPerson = (person) => {
    recordSearchTerm(searchTerm.trim());
    closePanels();
    navigate(`/actor/${person.id}`);
  };

  const clearHistory = () => {
    clearSearchHistory();
    setSearchHistory([]);
  };

  const removeHistoryItem = (term) => setSearchHistory(removeSearchHistoryItem(term));

  return {
    searchRef,
    desktopInputRef,
    searchTerm,
    setSearchTerm,
    mediaResults,
    personResults,
    trendingQuick,
    searchHistory,
    isSearching,
    searchError,
    showDropdown,
    showMobileSearch,
    openPanel,
    toggleMobileSearch,
    submit,
    clearTerm,
    clearTermMobile,
    selectTrending,
    selectMedia,
    selectPerson,
    clearHistory,
    removeHistoryItem,
  };
}
