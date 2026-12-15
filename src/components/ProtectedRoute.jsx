import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children }) {
  const auth = useAuth();
  const location = useLocation();

  // Mendukung penamaan properti user maupun currentUser dari AuthContext
  const activeUser = auth?.user ?? auth?.currentUser ?? null;
  const isLoading = Boolean(auth?.loading ?? auth?.authLoading);

  // Tahan render selama Firebase memulihkan sesi pengguna
  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div
          className="w-9 h-9 border-2 border-red-600 border-t-transparent rounded-full animate-spin"
          aria-label="Memeriksa sesi pengguna"
        />
      </div>
    );
  }

  // Alihkan ke beranda jika belum login sambil menyimpan rute asal
  if (!activeUser) {
    return (
      <Navigate
        to="/"
        replace
        state={{ from: location, requireAuth: true }}
      />
    );
  }

  return children;
}