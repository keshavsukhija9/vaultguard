/** @type {import('next').NextConfig} */
const nextConfig = {
  // Dev: Playwright hits 127.0.0.1 while Next may treat assets as cross-origin vs localhost
  allowedDevOrigins: ["127.0.0.1"],
};

export default nextConfig;
