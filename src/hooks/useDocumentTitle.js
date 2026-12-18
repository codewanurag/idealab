import { useEffect } from 'react';

export function useDocumentTitle(title) {
  useEffect(() => {
    const previous = document.title;
    document.title = title ? `${title} — AccessCheck AI` : 'AccessCheck AI';
    return () => {
      document.title = previous;
    };
  }, [title]);
}
