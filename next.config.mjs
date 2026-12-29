/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // The dev badge sits on top of the lens switch. Errors still show without it.
  devIndicators: false,
  images: {
    formats: ['image/avif', 'image/webp'],
    // A resized picture is slow for whoever asks first, so keep it for a month.
    minimumCacheTTL: 2678400,
  },
  async headers() {
    return [
      {
        // Fingerprinted static assets are immutable; everything else revalidates.
        source: '/:all*(png|jpg|jpeg|webp|avif|svg|mp4|pdf)',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
    ];
  },
};

export default nextConfig;
