export const metadata = {
  title: 'ريتيك',
  description: 'وحدات جاهزة في مصر، من المالك مباشرة.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="ar" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
