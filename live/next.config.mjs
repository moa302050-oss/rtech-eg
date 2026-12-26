/** R-TECH live — the demo's screens, served from Supabase instead of data.js. */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async rewrites() {
    return [
      { source: '/u/:code', destination: '/unit.html?code=:code' },
    ];
  },
};
export default nextConfig;
