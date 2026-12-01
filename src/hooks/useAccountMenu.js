import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import { signInWithPopup, signOut } from 'firebase/auth';
import { auth, provider } from '../firebase';
import { getFriendlyAuthError } from '../utils/errorHandler';

// Menu akun di navbar: buka/tutup menu pengguna, login Google, dan logout.
export default function useAccountMenu() {
  const location = useLocation();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const userMenuRef = useRef(null);

  // Tutup menu saat berpindah halaman
  useEffect(() => {
    setShowUserMenu(false);
  }, [location.pathname, location.search]);

  // Tutup menu saat klik di luar area
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Tutup menu dengan tombol Escape
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setShowUserMenu(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const toggleUserMenu = () => setShowUserMenu((prev) => !prev);

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, provider);
      toast.success('Login berhasil! Selamat datang kembali.');
    } catch (error) {
      console.error('Login error:', error);
      const friendlyMessage = getFriendlyAuthError(error);
      if (friendlyMessage) {
        toast.error(friendlyMessage);
      }
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setShowUserMenu(false);
      toast.success('Logout berhasil! Sampai jumpa lagi.');
    } catch (error) {
      console.error('Logout error:', error);
      toast.error('Gagal melakukan logout.');
    }
  };

  return { showUserMenu, userMenuRef, toggleUserMenu, handleLogin, handleLogout };
}
