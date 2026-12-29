/** R-TECH live — the demo's screens, served from Supabase instead of data.js. */

// GitHub Pages cannot send a header, so the published pages carry their
// policy in a <meta> tag (see the security block at the top of each one).
// This app is served by Next itself, so it sends the real thing — the same
// policy plus the directives a <meta> tag is not allowed to carry
// (frame-ancestors, and the HSTS/nosniff/referrer set).
const CSP = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "form-action 'self' https://wa.me",
  // Next ships its hydration payload as an inline script. A nonce would mean a
  // middleware and a dynamic render for every page; that trade is made when
  // the app moves behind Cloudflare Pages (docs/SECURITY-CHECKLIST.md, ب3).
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com data:",
  "img-src 'self' data: blob: https://zatusueldzfqyhtvhazp.supabase.co",
  "connect-src 'self' https://zatusueldzfqyhtvhazp.supabase.co wss://zatusueldzfqyhtvhazp.supabase.co",
].join('; ');

const SECURITY_HEADERS = [
  { key: 'Content-Security-Policy', value: CSP },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()' },
  { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
];

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async headers() {
    return [{ source: '/:path*', headers: SECURITY_HEADERS }];
  },
  async rewrites() {
    return [
      { source: '/u/:code', destination: '/unit.html?code=:code' },
    ];
  },
};
export default nextConfig;
