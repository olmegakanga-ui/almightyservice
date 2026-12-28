import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Films du save the date : le dossier porte un numéro de version, donc le
  // téléphone peut les garder et ne pas les retélécharger.
  async headers() {
    return [{
      source: '/films/:path*',
      headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
    }]
  },
};

export default nextConfig;
