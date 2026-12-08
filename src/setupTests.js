import '@testing-library/jest-dom/vitest';

/* jsdom no implementa IntersectionObserver y framer-motion lo usa para
   `whileInView` (Reveal del sitio público). Un doble inerte basta: en las
   pruebas no hay scroll, así que nada entra en pantalla. */
if (typeof window !== 'undefined' && !('IntersectionObserver' in window)) {
  class IntersectionObserverInerte {
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords() {
      return [];
    }
  }
  window.IntersectionObserver = IntersectionObserverInerte;
  globalThis.IntersectionObserver = IntersectionObserverInerte;
}
