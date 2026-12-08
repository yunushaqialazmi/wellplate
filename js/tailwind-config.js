// Satu-satunya tempat definisi token warna dan font WellPlate
const wellplateColors = {
  primary: { DEFAULT: '#0A7EA4', dark: '#0A6C8F', light: '#E6F4F9' },
  accent: '#16B38A',
  warn: '#F6B93B',
  danger: '#E5533D',
  surface: '#F4F9FC',
  ink: '#1B3A4B',
  muted: '#4B6475',
  line: '#DCE8EF',
};

tailwind.config = {
  theme: {
    extend: {
      colors: wellplateColors,
      fontFamily: {
        heading: ['Lexend', 'sans-serif'],
        body: ['"DM Sans"', 'sans-serif'],
      },
    },
  },
};

// Ekspor token warna ke CSS custom properties agar diagram Isi Piringku tidak perlu menulis hex di HTML
(function syncColorVariables() {
  const root = document.documentElement;
  if (!root) return;
  root.style.setProperty('--wp-primary', wellplateColors.primary.DEFAULT);
  root.style.setProperty('--wp-primary-dark', wellplateColors.primary.dark);
  root.style.setProperty('--wp-primary-light', wellplateColors.primary.light);
  root.style.setProperty('--wp-accent', wellplateColors.accent);
  root.style.setProperty('--wp-warn', wellplateColors.warn);
  root.style.setProperty('--wp-danger', wellplateColors.danger);
  root.style.setProperty('--wp-surface', wellplateColors.surface);
  root.style.setProperty('--wp-ink', wellplateColors.ink);
  root.style.setProperty('--wp-muted', wellplateColors.muted);
  root.style.setProperty('--wp-line', wellplateColors.line);
})();
