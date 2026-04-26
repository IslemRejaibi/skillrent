import { useEffect, useRef, useCallback } from 'react';

export const useInfiniteScroll = (onLoadMore: () => void, hasMore: boolean, isLoading: boolean) => {
  const observerRef = useRef<IntersectionObserver | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const setSentinel = useCallback((node: HTMLDivElement | null) => {
    if (observerRef.current) observerRef.current.disconnect();
    sentinelRef.current = node;
    if (!node || !hasMore || isLoading) return;

    observerRef.current = new IntersectionObserver(
      (entries) => { if (entries[0].isIntersecting && hasMore && !isLoading) onLoadMore(); },
      { rootMargin: '200px' }
    );
    observerRef.current.observe(node);
  }, [onLoadMore, hasMore, isLoading]);

  useEffect(() => () => observerRef.current?.disconnect(), []);

  return setSentinel;
};
