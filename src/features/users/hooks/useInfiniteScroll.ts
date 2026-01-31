import { useEffect, useRef, useCallback } from 'react';

interface UseInfiniteScrollOptions {
  /**
   * Callback function to be called when scrolling reaches the threshold
   */
  onLoadMore: () => void;
  /**
   * Whether currently loading more data
   */
  isLoading: boolean;
  /**
   * Whether there is more data to load
   */
  hasMore: boolean;
  /**
   * Distance from bottom in pixels to trigger load more (default: 200)
   */
  threshold?: number;
  /**
   * Root element for intersection observer (default: window)
   */
  root?: Element | null;
}

/**
 * Custom hook for implementing infinite scroll functionality
 * Triggers onLoadMore callback when user scrolls near the bottom of the page
 */
export const useInfiniteScroll = ({
  onLoadMore,
  isLoading,
  hasMore,
  threshold = 200,
  root = null,
}: UseInfiniteScrollOptions) => {
  const observerTarget = useRef<HTMLDivElement>(null);

  const handleScroll = useCallback(() => {
    if (isLoading || !hasMore) return;

    const scrollElement = root || document.documentElement;
    const scrollTop = root ? (root as Element).scrollTop : window.scrollY;
    const scrollHeight = root ? (root as Element).scrollHeight : document.documentElement.scrollHeight;
    const clientHeight = root ? (root as Element).clientHeight : window.innerHeight;

    // Calculate distance from bottom
    const distanceFromBottom = scrollHeight - (scrollTop + clientHeight);

    // Trigger load more when close to bottom
    if (distanceFromBottom < threshold) {
      onLoadMore();
    }
  }, [isLoading, hasMore, threshold, root, onLoadMore]);

  useEffect(() => {
    const scrollElement = root || window;
    
    scrollElement.addEventListener('scroll', handleScroll as EventListener);
    
    // Check on mount in case content is too short
    handleScroll();

    return () => {
      scrollElement.removeEventListener('scroll', handleScroll as EventListener);
    };
  }, [handleScroll, root]);

  // Alternative: Using Intersection Observer API (more performant)
  useEffect(() => {
    if (!observerTarget.current || !hasMore || isLoading) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !isLoading) {
          onLoadMore();
        }
      },
      {
        root: root,
        rootMargin: `${threshold}px`,
        threshold: 0.1,
      }
    );

    observer.observe(observerTarget.current);

    return () => {
      if (observerTarget.current) {
        observer.unobserve(observerTarget.current);
      }
    };
  }, [hasMore, isLoading, onLoadMore, threshold, root]);

  return { observerTarget };
};


