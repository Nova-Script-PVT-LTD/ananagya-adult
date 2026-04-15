import './globals.css';

export const metadata = {
  title: 'Anangaya — Meet New People',
  description: 'A social dating platform to meet, connect and chat with people near you.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
