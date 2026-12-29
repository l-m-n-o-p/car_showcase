import { NextRequest } from "next/server";
import { createHash } from "node:crypto";

export const runtime = "nodejs";

const allowedAngles = new Set([
  "front",
  "front-3q",
  "side",
  "rear-3q",
  "rear",
  "side-right",
  "hero-front",
]);
const allowedBodies = new Set([
  "sedan",
  "hatchback",
  "suv",
  "wagon",
  "minivan",
  "pickup",
  "van",
  "bus",
]);
const acceptedMatchLevels = new Set([
  "exact",
  "nearest-years",
  "other-body-style",
  "stand-in-body-shape",
  "stand-in-generic",
]);

const imageCacheTtlSeconds = 7 * 24 * 60 * 60;
const queuedImageCacheTtlSeconds = 5 * 60;
const maximumCachedImages = 64;

interface CachedImage {
  body: ArrayBuffer;
  contentType: string;
  expiresAt: number;
  matchLevel?: string;
  assetId?: string;
}

type ImageCacheGlobal = typeof globalThis & {
  __carImageCache?: Map<string, CachedImage>;
  __carImageFetches?: Map<string, Promise<Response>>;
};

const globalCache = globalThis as ImageCacheGlobal;
const imageCache = (globalCache.__carImageCache ??= new Map());
const imageFetches = (globalCache.__carImageFetches ??= new Map());

const noStoreHeaders = { "Cache-Control": "no-store" };

function getCachedImage(key: string) {
  const cached = imageCache.get(key);
  if (!cached) return undefined;

  if (cached.expiresAt <= Date.now()) {
    imageCache.delete(key);
    return undefined;
  }

  return cached;
}

function cacheImage(key: string, cached: CachedImage, ttlSeconds: number) {
  if (imageCache.size >= maximumCachedImages && !imageCache.has(key)) {
    const oldestKey = imageCache.keys().next().value;
    if (oldestKey) imageCache.delete(oldestKey);
  }

  imageCache.set(key, cached);
  const expiryTimer = setTimeout(() => {
    if (imageCache.get(key) === cached) imageCache.delete(key);
  }, ttlSeconds * 1000);
  expiryTimer.unref();
}

function getCacheControl(expiresAt: number) {
  const maxAgeSeconds = Math.max(0, Math.floor((expiresAt - Date.now()) / 1000));
  return `public, max-age=${maxAgeSeconds}, s-maxage=${maxAgeSeconds}`;
}

export async function GET(request: NextRequest) {
  const apiKey = process.env.HYKE_API_KEY;
  if (!apiKey) {
    return new Response("Car image service is not configured.", {
      status: 503,
      headers: noStoreHeaders,
    });
  }

  const { searchParams } = request.nextUrl;
  const make = searchParams.get("make")?.trim();
  const model = searchParams.get("model")?.trim();
  const year = searchParams.get("year")?.trim();
  const body = searchParams.get("body")?.trim().toLowerCase();
  const requestedAngle = searchParams.get("angle") ?? "front-3q";

  if (
    !make ||
    !model ||
    make.length > 80 ||
    model.length > 100 ||
    !year ||
    !/^\d{4}$/.test(year) ||
    (body && !allowedBodies.has(body)) ||
    !allowedAngles.has(requestedAngle)
  ) {
    return new Response("Invalid car image request.", {
      status: 400,
      headers: noStoreHeaders,
    });
  }

  const imageUrl = new URL("https://api.hykestudio.com/v1/vehicle");
  imageUrl.searchParams.set("key", apiKey);
  imageUrl.searchParams.set("make", make);
  imageUrl.searchParams.set("model", model);
  imageUrl.searchParams.set("year", year);
  if (body) imageUrl.searchParams.set("body", body);
  imageUrl.searchParams.set("angle", requestedAngle);

  const cacheKey = createHash("sha256")
    .update(
      JSON.stringify([
        apiKey,
        make.toLowerCase(),
        model.toLowerCase(),
        year,
        body ?? "",
        requestedAngle,
      ])
    )
    .digest("hex");

  const cachedImage = getCachedImage(cacheKey);
  if (cachedImage) {
    const headers = new Headers({
      "Content-Type": cachedImage.contentType,
      "Cache-Control": getCacheControl(cachedImage.expiresAt),
    });
    if (cachedImage.matchLevel) headers.set("X-Car-Image-Match", cachedImage.matchLevel);
    if (cachedImage.assetId) headers.set("X-Car-Image-Asset", cachedImage.assetId);

    return new Response(cachedImage.body.slice(0), {
      headers,
    });
  }

  let pendingFetch = imageFetches.get(cacheKey);
  if (!pendingFetch) {
    pendingFetch = fetch(imageUrl, { cache: "no-store" });
    imageFetches.set(cacheKey, pendingFetch);
  }

  try {
    const upstream = (await pendingFetch).clone();

    if (!upstream.ok) {
      console.error(`Hyke image request failed with HTTP ${upstream.status}.`);
      return new Response(`Hyke rejected the image request (HTTP ${upstream.status}).`, {
        status: upstream.status,
        headers: noStoreHeaders,
      });
    }

    const contentType = upstream.headers.get("content-type") ?? "";
    if (!contentType.startsWith("image/")) {
      console.error(`Hyke returned an unexpected content type: ${contentType || "missing"}.`);
      return new Response("Hyke did not return image data.", {
        status: 502,
        headers: noStoreHeaders,
      });
    }

    const matchLevel = upstream.headers.get("Hyke-Match")?.toLowerCase();
    if (!matchLevel || !acceptedMatchLevels.has(matchLevel)) {
      const fallbackImage =
        body === "suv"
          ? "/suv-fallback.svg"
          : body === "minivan" || body === "van"
            ? "/minivan-fallback.svg"
            : "/car-fallback.svg";

      return new Response(null, {
        status: 307,
        headers: {
          ...noStoreHeaders,
          Location: new URL(fallbackImage, request.url).toString(),
        },
      });
    }

    const generationStatus = upstream.headers.get("Hyke-Generation")?.toLowerCase() ?? "";
    const isWaitingForImage = matchLevel !== "exact" && generationStatus.startsWith("queued");
    const cacheTtlSeconds = isWaitingForImage
      ? queuedImageCacheTtlSeconds
      : imageCacheTtlSeconds;
    const bodyBytes = await upstream.arrayBuffer();
    const assetId = upstream.headers.get("Hyke-Asset")?.trim() || undefined;

    const storedImage = {
      body: bodyBytes,
      contentType,
      expiresAt: Date.now() + cacheTtlSeconds * 1000,
      matchLevel,
      assetId,
    };
    cacheImage(cacheKey, storedImage, cacheTtlSeconds);

    const headers = new Headers({
      "Content-Type": contentType,
      "Cache-Control": getCacheControl(storedImage.expiresAt),
      "X-Car-Image-Match": matchLevel,
    });
    if (assetId) headers.set("X-Car-Image-Asset", assetId);

    return new Response(bodyBytes.slice(0), {
      headers,
    });
  } catch {
    console.error("Unable to reach the Hyke image service.");
    return new Response("Unable to reach the car image service.", {
      status: 502,
      headers: noStoreHeaders,
    });
  } finally {
    if (imageFetches.get(cacheKey) === pendingFetch) imageFetches.delete(cacheKey);
  }
}
