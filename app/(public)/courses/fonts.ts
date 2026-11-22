import localFont from 'next/font/local';

/**
 * Plus Jakarta Sans, bundled locally (no build-time network call).
 * Used only for the courses hero + app picker so the page matches the approved design.
 */
export const coursesFont = localFont({
  src: [
    { path: '../../fonts/plus-jakarta-sans-latin-500-normal.woff2', weight: '500', style: 'normal' },
    { path: '../../fonts/plus-jakarta-sans-latin-600-normal.woff2', weight: '600', style: 'normal' },
    { path: '../../fonts/plus-jakarta-sans-latin-700-normal.woff2', weight: '700', style: 'normal' },
    { path: '../../fonts/plus-jakarta-sans-latin-800-normal.woff2', weight: '800', style: 'normal' },
    { path: '../../fonts/plus-jakarta-sans-latin-800-italic.woff2', weight: '800', style: 'italic' },
  ],
  variable: '--font-courses',
  display: 'swap',
});
