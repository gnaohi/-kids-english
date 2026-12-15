/** @type {import('next').NextConfig} */
module.exports = {
  reactStrictMode: true,
  // Pre-render every page to plain HTML in ./out — no server needed (cheap & fast on Vercel's free plan).
  output: 'export',
  // /topic/animals/ -> topic/animals/index.html, so any static host can serve clean URLs.
  trailingSlash: true,
};
