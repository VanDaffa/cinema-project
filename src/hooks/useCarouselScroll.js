import { useCallback, useEffect, useRef, useState } from 'react';

// Mengelola carousel horizontal: deteksi ujung kiri/kanan, resize layar, dan geser lewat tombol.
// itemCount dipakai agar batas scroll dihitung ulang saat jumlah item berubah.
export default function useCarouselScroll(itemCount) {
  const ref = useRef(null);
  const [isLeftEnd, setIsLeftEnd] = useState(true);
  const [isRightEnd, setIsRightEnd] = useState(true);

  const update = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    setIsLeftEnd(scrollLeft <= 2);
    setIsRightEnd(Math.ceil(scrollLeft + clientWidth) >= scrollWidth - 2);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    const rafId = window.requestAnimationFrame(update);

    let observer;
    if ('ResizeObserver' in window) {
      observer = new ResizeObserver(update);
      observer.observe(el);
    } else {
      window.addEventListener('resize', update);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      if (observer) {
        observer.disconnect();
      } else {
        window.removeEventListener('resize', update);
      }
    };
  }, [itemCount, update]);

  const scrollBy = useCallback((left) => {
    ref.current?.scrollBy({ left, behavior: 'smooth' });
  }, []);

  const resetScroll = useCallback(() => {
    if (ref.current) {
      ref.current.scrollLeft = 0;
    }
    window.requestAnimationFrame(update);
  }, [update]);

  return { ref, isLeftEnd, isRightEnd, update, scrollBy, resetScroll };
}