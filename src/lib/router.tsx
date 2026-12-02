import { useEffect, useState } from 'react';

/** Minimal hash router: #/library/topic/conditionals */
export function currentPath(): string {
  const h = window.location.hash.replace(/^#/, '');
  return h === '' ? '/' : h;
}

export function navigate(path: string): void {
  window.location.hash = path;
}

export function useRoute(): { path: string; segments: string[] } {
  const [path, setPath] = useState(currentPath());
  useEffect(() => {
    const on = () => setPath(currentPath());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return { path, segments: path.split('/').filter(Boolean) };
}

export function Link({ to, children, className }: { to: string; children: React.ReactNode; className?: string }) {
  return (
    <a href={`#${to}`} className={className}>
      {children}
    </a>
  );
}
