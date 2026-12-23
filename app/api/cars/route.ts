import { NextRequest, NextResponse } from "next/server";

import { fetchCars } from "@utils/cars.server";

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const yearValue = params.get("year");
  const manufacturer = params.get("manufacturer") ?? "";
  const model = params.get("model") ?? "";
  const fuel = params.get("fuel") ?? "";
  const year = yearValue ? Number(yearValue) : undefined;

  if (yearValue && !Number.isFinite(year)) {
    return NextResponse.json({ error: "Enter a valid model year." }, { status: 400 });
  }

  const result = await fetchCars({
    manufacturer,
    model,
    fuel,
    year,
  });

  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: 502 });
  }

  return NextResponse.json(result);
}
