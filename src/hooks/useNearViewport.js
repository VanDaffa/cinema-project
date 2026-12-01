import { useEffect, useRef, useState } from 'react';

// true begitu elemen yang diberi `ref` mendekati layar (dalam jarak rootMargin).
// Dipakai untuk menunda pengambilan data sampai bagian halaman itu benar-benar mendekat.
export default function useNearViewport(rootMargin = '600px 0px') {
  const ref = useRef(null);
  const [isNear, setIsNear] = useState(() => typeof IntersectionObserver === 'undefined');

  useEffect(() => {
    if (isNear) return undefined;
    const element = ref.current;
    if (!element) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsNear(true);
          observer.disconnect();
        }
      },
      { rootMargin },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [isNear, rootMargin]);

  return [ref, isNear];
}
