This is a [Next.js](https://nextjs.org/) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

## Getting Started

Set `RAPID_API_KEY` in `.env.local` to a key for the free RapidAPI “Cars by API-Ninjas” Basic plan. The app also accepts the existing `NEXT_PUBLIC_RAPID_API_KEY` variable for local compatibility. Car results are capped at 10 per search to limit image requests.

Set the server-only `HYKE_API_KEY` to a Hyke Studio publishable key (`hyke_pub_…`). The app proxies image requests through a Next.js route, so this key is never sent to the browser. Do not use the `hyke_sec_…` secret key here; that key is for catalogue, usage, and diagnostic endpoints. The free plan includes 150 full image requests and up to 7,500 simplified image requests per month. It does not create missing vehicle models on the free plan, and its images are AI-generated representations that can differ from the exact model.

Vehicle image requests include each record’s make, model, year, and a normalized body style when available. Drivetrain suffixes such as `FWD` are removed from the image lookup only. Hyke serves held images from its library; eligible misses can be queued for generation. The app accepts exact and nearest-year matches, the same model in another body style, and Hyke’s shape-matched or plain stand-in when it has no model image. The image route uses a local fallback illustration only when Hyke has no usable image.

Successful images are cached by vehicle and angle in the running server process. Exact matches and stand-ins with no pending generation are reused for up to seven days. If Hyke reports that a stand-in is waiting for a generated image, the route checks again after five minutes so the new image can replace it. The process cache clears when the server restarts; browser and deployment CDN caches can continue serving their own cached responses.

The image proxy includes `X-Car-Image-Match` and `X-Car-Image-Asset` response headers so the served match can be checked in the browser network panel.

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/basic-features/font-optimization) to automatically optimize and load Inter, a custom Google Font.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js/) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/deployment) for more details.
