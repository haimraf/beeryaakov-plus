import type { NextConfig } from "next";

// Only a plain image address, without Next's own request headers, may reach the
// share image route. On Vercel anything else that resolves to the route is
// cached apart from the image, or not at all, and draws it again: encoded
// spellings, suffixes such as ".rsc" and ".segments/x.segment.rsc", headers that
// Vercel turns into those suffixes, and headers that skip the cache
// (`experimentalBypassFor` in .next/prerender-manifest.json). Redirects run
// before all of that. `next start` does not behave this way.
const SHARE_IMAGE_REJECTIONS = [
  {
    source:
      "/share/business/:path((?![a-z0-9-]+/(?:og|square|story)\\.png$).*)",
  },
  ...[
    { key: "rsc" },
    { key: "next-router-prefetch" },
    { key: "next-router-segment-prefetch" },
    { key: "next-action" },
    { key: "x-nextjs-data" },
    { key: "content-type", value: "[mM][uU][lL][tT][iI][pP][aA][rR][tT]/.*" },
  ].map((header) => ({
    source: "/share/business/:path*",
    has: [{ type: "header" as const, ...header }],
  })),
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
      ...SHARE_IMAGE_REJECTIONS.map((rule) => ({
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