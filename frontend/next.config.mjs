/** @type {import('next').NextConfig} */
const nextConfig = {
  // Strict mode runs every useEffect twice during development.
  // It is off here so the API Inspector shows each request only once.
  reactStrictMode: false,
  // Only on Vercel: use the online backend. On your own computer the local backend is used.
  env: process.env.VERCEL
    ? { NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || "https://campusfix-api-eight.vercel.app/api" }
    : {},
};

export default nextConfig;
