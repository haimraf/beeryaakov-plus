This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## IndexNow

Set the server-only `INDEXNOW_KEY` environment variable in Vercel for Production
(and Preview only if that deployment has a public canonical domain). The key must
be 8-128 characters and use only letters, numbers, or hyphens. It is never
committed or exposed through a `NEXT_PUBLIC_` variable.

The application serves the protocol verification file dynamically at:

```
https://beeryaakovplus.co.il/<INDEXNOW_KEY>.txt
```

After deployment, open that URL and confirm that its plain-text body is exactly
the configured key. The app submits canonical `/business/<slug>` URLs only after
each transition from draft to published, a public-content update, a published slug correction
(old and new URLs), or removal from publication. See the [official IndexNow documentation](https://www.indexnow.org/documentation).
