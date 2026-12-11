// definisi palet warna utama WellPlate
const colors = {
  primary: { DEFAULT: '#0A7EA4', dark: '#0A6C8F', light: '#E6F4F9' },
  accent: '#16B38A',
  warn: '#F6B93B',
  danger: '#E5533D',
  surface: '#F4F9FC',
  ink: '#1B3A4B',
  muted: '#4B6475',
  line: '#DCE8EF',
};

// konfigurasi tema kustom Tailwind (warna & font)
tailwind.config = {
  theme: {
    extend: {
      colors,
      fontFamily: {
        heading: ['Lexend', 'sans-serif'],
        body: ['"DM Sans"', 'sans-serif'],
      },
    },
  },
};

// ekspos variabel warna ke :root agar bisa dipakai di CSS inline
(() => {
  const root = document.documentElement;
  if (!root) return;
  root.style.setProperty('--wp-primary', colors.primary.DEFAULT);
  root.style.setProperty('--wp-primary-dark', colors.primary.dark);
  root.style.setProperty('--wp-primary-light', colors.primary.light);
  root.style.setProperty('--wp-accent', colors.accent);
  root.style.setProperty('--wp-warn', colors.warn);
  root.style.setProperty('--wp-danger', colors.danger);
  root.style.setProperty('--wp-surface', colors.surface);
  root.style.setProperty('--wp-ink', colors.ink);
  root.style.setProperty('--wp-muted', colors.muted);
  root.style.setProperty('--wp-line', colors.line);
})();