import { useSyncExternalStore, type ImgHTMLAttributes } from 'react';

function subscribe(update: () => void) {
  const observer = new MutationObserver(update);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  return () => observer.disconnect();
}
const darkTheme = () => document.documentElement.dataset.theme === 'dark';

export default function ThemedProjectImage({ src, darkSrc, srcSet, darkSrcSet, ...props }: ImgHTMLAttributes<HTMLImageElement> & { darkSrc?: string; darkSrcSet?: string }) {
  const dark = useSyncExternalStore(subscribe, darkTheme, () => false);
  return <img {...props} src={dark && darkSrc ? darkSrc : src} srcSet={dark && darkSrc ? darkSrcSet : srcSet} />;
}
