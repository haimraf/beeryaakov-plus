import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/business/btal-hhlkot-vknologih",
        destination: "/business/betal-hachlakot",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;