import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/business/btal-hhlkot-vknologih",
        destination: "/business/bat-el-hachlakot",
        permanent: true,
      },
      {
        source: "/business/betal-hachlakot",
        destination: "/business/bat-el-hachlakot",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;