import { NextRequest } from "next/server";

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
  "stand-in-body-shape",
  "stand-in-generic",
]);

const noStoreHeaders = { "Cache-Control": "no-store" };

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

  try {
    const upstream = await fetch(imageUrl, {
      next: { revalidate: 300 },
    });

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

    const cacheControl =
      matchLevel === "exact"
        ? "public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400"
        : "public, max-age=300, s-maxage=300, stale-while-revalidate=60";

    return new Response(upstream.body, {
      headers: {
        "Content-Type": contentType,
        "Cache-Control": cacheControl,
      },
    });
  } catch {
    console.error("Unable to reach the Hyke image service.");
    return new Response("Unable to reach the car image service.", {
      status: 502,
      headers: noStoreHeaders,
    });
  }
}
