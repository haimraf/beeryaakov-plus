import type { NextConfig } from "next";

// Requests that would make Vercel draw a share image again although it is
// cached: it caches every percent-encoded spelling of a path separately, and
// skips the cache for these two headers (`experimentalBypassFor` in
// .next/prerender-manifest.json). No real image request looks like this; the
// addresses consist of a-z, 0-9, "-", "." and "/".
const SHARE_IMAGE_CACHE_BYPASSES = [
  { source: "/share/business/:path(.*%.*)" },
  {
    source: "/share/business/:path*",
    has: [{ type: "header" as const, key: "next-action" }],
  },
  {
    source: "/share/business/:path*",
    has: [
      {
        type: "header" as const,
        key: "content-type",
        value: "[mM][uU][lL][tT][iI][pP][aA][rR][tT]/.*",
      },
    ],
  },
];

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
      ...SHARE_IMAGE_CACHE_BYPASSES.map((rule) => ({
        ...rule,
        destination: "/og.jpg",
        permanent: false,
      })),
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