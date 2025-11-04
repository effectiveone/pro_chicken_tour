import './globals.css';

export const metadata = {
  title: 'Chicken Race - Wybierz Gracza',
  description: 'Gra wyścigowa w Three.js',
};

export default function RootLayout({ children }) {
  return (
    <html lang="pl">
      <body>{children}</body>
    </html>
  );
}
