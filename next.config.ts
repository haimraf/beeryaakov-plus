import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Read from disk at runtime, so they must ship with the function.
  outputFileTracingIncludes: {
    "/share/business/*/*": ["./public/fonts/*.ttf"],
  },

  async rewrites() {
    return {
      beforeFiles: [
        {
          source: "/:indexNowKey([A-Za-z0-9-]{8,128}).txt",
          destination: "/internal/indexnow/:indexNowKey",
        },
      ],
    };
  },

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
      {
        source: "/business/hpla-shl-hgt",
        destination: "/business/pele-hagat",
        permanent: true,
      },
      {
        source: "/business/ailnit-hsrt-shiar-bliizr-vshizof-bhtzh",
        destination: "/business/ilanit-laser-tan",
        permanent: true,
      },
      {
        source: "/business/dnh-khn-grshon-bniit-atrim-vdpi-nhith",
        destination: "/business/dana-cohen-websites",
        permanent: true,
      },
      {
        source: "/business/nsaolm-shl-itzirh-btzba",
        destination: "/business/ns-paint-creation",
        permanent: true,
      },
      {
        source: "/business/nopr-loi",
        destination: "/business/nofar-levi",
        permanent: true,
      },
      {
        source: "/business/korin-alihv",
        destination: "/business/korin-eliyahu",
        permanent: true,
      },
      {
        source: "/business/hmsprh-shl-dodshli",
        destination: "/business/dodsheli-barbershop",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;