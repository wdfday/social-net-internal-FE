import { useState, useEffect } from 'react';
import { fileService } from '../../../services';
import type { FileResponse } from '../../../shared';

interface UseConversationFilesOptions {
  conversationId: string | null;
  enabled?: boolean;
}

export const useConversationFiles = ({ conversationId, enabled = true }: UseConversationFilesOptions) => {
  const [files, setFiles] = useState<FileResponse[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [page, setPage] = useState(0);

  const fetchFiles = async (pageNum: number = 0) => {
    if (!conversationId || !enabled) return;

    setIsLoading(true);
    setError(null);

    try {
      const response = await fileService.getFilesByTargetId(conversationId, pageNum, 20);
      
      if (response.data) {
        const { content, totalPages } = response.data;
        
        if (pageNum === 0) {
          setFiles(content);
        } else {
          setFiles(prev => [...prev, ...content]);
        }
        
        // Check if there are more pages
        setHasMore(pageNum + 1 < totalPages);
        setPage(pageNum);
      }
    } catch (err: any) {
      console.error('[useConversationFiles] Error fetching files:', err);
      setError(err.message || 'Failed to load files');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (conversationId && enabled) {
      fetchFiles(0);
    }
  }, [conversationId, enabled]);

  const loadMore = () => {
    if (!isLoading && hasMore) {
      fetchFiles(page + 1);
    }
  };

  const refresh = () => {
    fetchFiles(0);
  };

  return {
    files,
    isLoading,
    error,
    hasMore,
    loadMore,
    refresh
  };
};
