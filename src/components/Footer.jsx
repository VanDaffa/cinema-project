import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Footer = () => {
  const { user } = useAuth();
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#060911] border-t border-white/10 text-slate-400 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Brand & Deskripsi Singkat */}
          <div className="text-center md:text-left">
            <Link
              to="/"
              className="text-[#F1F5F9] font-extrabold text-xl tracking-wider"
            >
              CINE<span className="text-red-500">MAXII</span>
            </Link>
            <p className="text-xs text-slate-500 mt-1.5 max-w-sm">
              Platform eksplorasi katalog film, trailer resmi, profil pemeran,
              dan pengelolaan daftar tontonan personal.
            </p>
          </div>

          {/* Navigasi Cepat */}
          <div className="flex items-center gap-6 text-sm font-medium">
            <Link to="/" className="hover:text-[#F1F5F9] transition-colors">
              Home
            </Link>
            <Link to="/search" className="hover:text-[#F1F5F9] transition-colors">
              Explore
            </Link>
            {user && (
              <Link
                to="/watchlist"
                className="hover:text-[#F1F5F9] transition-colors"
              >
                Watchlist
              </Link>
            )}
          </div>
        </div>

        <div className="border-t border-white/10 mt-8 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>&copy; {currentYear} CINEMAXII. All rights reserved.</p>

          <div className="flex flex-col sm:flex-row items-center gap-3">
            <img
              src="/tmdb-logo.svg"
              alt="TMDB"
              className="h-4 w-auto shrink-0"
            />
            <p className="text-center sm:text-right max-w-md">
              This product uses TMDB and the TMDB APIs but is not endorsed,
              certified, or otherwise approved by TMDB. Data ketersediaan
              tayangan oleh JustWatch.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
