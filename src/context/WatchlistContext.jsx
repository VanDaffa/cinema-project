import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { loadFirestore } from '../firebase';
import { useAuth } from './AuthContext';

const WatchlistContext = createContext(null);

const makeKey = (mediaType, id) => `${mediaType}_${id}`;

// ID dokumen format baru: "movie_123" / "tv_456".
// ID dokumen format lama: "123" (khusus film).
const TYPED_ID = /^(movie|tv)_\d+$/;

export function WatchlistProvider({ children }) {
  const { user } = useAuth();
  const uid = user?.uid;

  const [entries, setEntries] = useState(() => new Map());
  const [loading, setLoading] = useState(true);
  const [pendingIds, setPendingIds] = useState([]);

  // Kunci sinkron per item agar klik beruntun tidak memicu penulisan ganda ke Firestore
  const pendingKeysRef = useRef(new Set());
  // Melacak ID dokumen format lama yang benar-benar ada agar tidak melakukan deleteDoc sia-sia
  const legacyMovieIdsRef = useRef(new Set());

  const setKeyPending = useCallback((key, isBusy) => {
    if (isBusy) {
      pendingKeysRef.current.add(key);
    } else {
      pendingKeysRef.current.delete(key);
    }
    setPendingIds(Array.from(pendingKeysRef.current));
  }, []);

  // Satu listener untuk seluruh watchlist milik pengguna.
  // Menggantikan getDoc per kartu yang sebelumnya dipanggil berulang-ulang.
  // Firestore diunduh hanya setelah pengguna login (lihat loadFirestore di firebase.js).
  useEffect(() => {
    if (!uid) {
      setEntries(new Map());
      legacyMovieIdsRef.current.clear();
      pendingKeysRef.current.clear();
      setPendingIds([]);
      setLoading(false);
      return undefined;
    }

    setLoading(true);

    let cancelled = false;
    let unsubscribe = () => {};

    loadFirestore()
      .then(({ db, collection, onSnapshot }) => {
        if (cancelled) return;

        unsubscribe = onSnapshot(
          collection(db, 'users', uid, 'watchlist'),
          (snapshot) => {
            const next = new Map();
            const nextLegacyIds = new Set();

            snapshot.docs.forEach((docItem) => {
              const data = docItem.data();
              const isTyped = TYPED_ID.test(docItem.id);
              const mediaType =
                data.media_type || (isTyped ? docItem.id.split('_')[0] : 'movie');
              const key = isTyped ? docItem.id : makeKey('movie', docItem.id);

              if (!isTyped) {
                nextLegacyIds.add(docItem.id);
              }

              // Dokumen format baru selalu menang atas dokumen format lama
              if (!isTyped && next.has(key)) return;

              next.set(key, {
                ...data,
                id: data.id ?? Number(docItem.id.split('_').pop()),
                media_type: mediaType,
                status: data.status || 'watchlist',
                userRating: Number(data.userRating || 0),
                review: data.review || '',
              });
            });

            legacyMovieIdsRef.current = nextLegacyIds;
            setEntries(next);
            setLoading(false);
          },
          (error) => {
            console.error('Gagal memuat watchlist:', error);
            setEntries(new Map());
            setLoading(false);
          }
        );
      })
      .catch((error) => {
        console.error('Gagal memuat modul Firestore:', error);
        if (!cancelled) {
          setEntries(new Map());
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [uid]);

  // Daftar terurut dari yang terbaru ditambahkan (dipakai WatchlistScreen)
  const items = useMemo(
    () =>
      Array.from(entries.values()).sort((a, b) => {
        const timeA = new Date(a.addedAt || a.savedAt || 0).getTime();
        const timeB = new Date(b.addedAt || b.savedAt || 0).getTime();
        return timeB - timeA;
      }),
    [entries]
  );

  const getEntry = useCallback(
    (mediaType, id) => entries.get(makeKey(mediaType, id)) || null,
    [entries]
  );

  const getStatus = useCallback(
    (mediaType, id) => entries.get(makeKey(mediaType, id))?.status ?? null,
    [entries]
  );

  const isPending = useCallback(
    (mediaType, id) => pendingIds.includes(makeKey(mediaType, id)),
    [pendingIds]
  );

  // Simpan atau perbarui satu entri. Field yang tidak diisi memakai nilai tersimpan.
  const saveEntry = useCallback(
    async (item, { status, userRating, review } = {}) => {
      if (!uid) throw new Error('Belum login');
      if (!item?.id) return;

      const mediaType = item.media_type || (item.first_air_date ? 'tv' : 'movie');
      const key = makeKey(mediaType, item.id);

      // Cegah operasi ganda pada item yang sedang diproses
      if (pendingKeysRef.current.has(key)) return;

      const existing = entries.get(key);
      const nextStatus = status ?? existing?.status ?? 'watchlist';
      const nextRating = Number(userRating ?? existing?.userRating ?? 0);
      const nextReview = String(review ?? existing?.review ?? '').trim();
      const nextTitle = String(
        item.title || item.name || existing?.title || 'Untitled'
      ).slice(0, 300);
      const nextPoster = item.poster_path ?? existing?.poster_path ?? null;
      const nextReleaseDate =
        item.release_date || item.first_air_date || existing?.release_date || '';
      const nextVoteAverage =
        typeof item.vote_average === 'number'
          ? item.vote_average
          : (existing?.vote_average ?? 0);

      // Lewati penulisan Firestore jika tidak ada satu pun data yang berubah
      if (
        existing &&
        existing.status === nextStatus &&
        Number(existing.userRating || 0) === nextRating &&
        (existing.review || '') === nextReview &&
        existing.title === nextTitle &&
        (existing.poster_path ?? null) === nextPoster
      ) {
        return;
      }

      setKeyPending(key, true);
      try {
        const { db, doc, setDoc } = await loadFirestore();
        await setDoc(doc(db, 'users', uid, 'watchlist', key), {
          id: Number(item.id),
          media_type: mediaType,
          title: nextTitle,
          poster_path: nextPoster,
          release_date: nextReleaseDate,
          vote_average: nextVoteAverage,
          status: nextStatus,
          userRating: nextRating,
          review: nextReview,
          // Pertahankan tanggal awal ditambahkan agar urutan tidak berubah saat rating diedit
          addedAt: existing?.addedAt || new Date().toISOString(),
        });
      } finally {
        setKeyPending(key, false);
      }
    },
    [uid, entries, setKeyPending]
  );

  const removeEntry = useCallback(
    async (mediaType, id) => {
      if (!uid) throw new Error('Belum login');

      const key = makeKey(mediaType, id);
      if (pendingKeysRef.current.has(key)) return;

      setKeyPending(key, true);
      try {
        const { db, doc, deleteDoc } = await loadFirestore();
        const jobs = [deleteDoc(doc(db, 'users', uid, 'watchlist', key))];

        // Hapus dokumen format lama hanya jika benar-benar ada di snapshot
        if (mediaType === 'movie' && legacyMovieIdsRef.current.has(String(id))) {
          jobs.push(deleteDoc(doc(db, 'users', uid, 'watchlist', String(id))));
        }

        await Promise.all(jobs);
      } finally {
        setKeyPending(key, false);
      }
    },
    [uid, setKeyPending]
  );

  const value = useMemo(
    () => ({
      items,
      loading,
      getEntry,
      getStatus,
      saveEntry,
      removeEntry,
      isPending,
    }),
    [items, loading, getEntry, getStatus, saveEntry, removeEntry, isPending]
  );

  return <WatchlistContext.Provider value={value}>{children}</WatchlistContext.Provider>;
}

export const useWatchlist = () => {
  const ctx = useContext(WatchlistContext);
  if (!ctx) {
    throw new Error('useWatchlist harus dipakai di dalam <WatchlistProvider>');
  }
  return ctx;
};