import "server-only";

import { CarProps, FilterProps } from "@types";

const defaultCatalogueYears = [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023];
const maximumDisplayedCars = 10;
const rapidApiUrl = "https://cars-by-api-ninjas.p.rapidapi.com/v1/cars";

interface RapidApiCar {
  city_mpg?: number | string;
  class?: string;
  combination_mpg?: number | string;
  cylinders?: number | string;
  displacement?: number | string;
  drive?: string;
  fuel_type?: string;
  highway_mpg?: number | string;
  make?: string;
  model?: string;
  transmission?: string;
  year?: number | string;
}

type CarsResult =
  | { cars: CarProps[]; totalCount: number }
  | { error: string };

type CarsForYearResult =
  | { cars: RapidApiCar[] }
  | { error: string };

const toNumberOrNull = (value: number | string | null | undefined) => {
  if (value === null || value === undefined || value === "") return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
};

const normalizeFuel = (fuel: string) => {
  const normalized = fuel.trim().toLowerCase();
  if (normalized === "gas" || normalized === "gasoline") return "gasoline";
  if (normalized === "electricity" || normalized === "ev") return "electric";
  if (normalized === "plug-in hybrid") return "plugin_hybrid";
  return normalized.replaceAll(" ", "_");
};

const toRapidApiFuel = (fuel: string) => {
  const normalized = normalizeFuel(fuel);
  if (normalized === "gasoline") return "Gas";
  if (normalized === "electric") return "Electricity";
  if (normalized === "plugin_hybrid") return "Plug-in Hybrid";
  return normalized.replaceAll("_", " ");
};

const normalizeCar = (car: RapidApiCar, selectedYear?: number): CarProps => {
  const year = toNumberOrNull(car.year) ?? selectedYear ?? 2023;
  const make = car.make?.trim() || "Unknown make";
  const model = car.model?.trim() || "Unknown model";
  const cylinders = toNumberOrNull(car.cylinders);
  const displacement = toNumberOrNull(car.displacement);
  const fuelType = car.fuel_type ? normalizeFuel(car.fuel_type) : "";
  const transmissionCode = car.transmission?.toLowerCase();
  const transmission =
    transmissionCode === "a"
      ? "automatic"
      : transmissionCode === "m"
        ? "manual"
        : car.transmission?.trim() || "";

  return {
    id: [
      make,
      model,
      year,
      transmission,
      car.drive ?? "",
      fuelType,
      displacement ?? "",
      cylinders ?? "",
    ]
      .join("-")
      .toLowerCase(),
    make,
    model,
    name: "",
    badge: "",
    generation: "",
    year,
    year_begin: year,
    year_end: year,
    body: car.class?.trim() || "",
    engine:
      displacement === null
        ? ""
        : `${displacement} L${cylinders === null ? "" : `, ${cylinders} cylinders`}`,
    power_hp: null,
    power_kw: null,
    cylinders,
    displacement,
    transmission,
    drive: car.drive?.trim() || "",
    fuel_type: fuelType,
    city_mpg: toNumberOrNull(car.city_mpg),
    highway_mpg: toNumberOrNull(car.highway_mpg),
    combination_mpg: toNumberOrNull(car.combination_mpg),
    specs: {},
  };
};

const getApiError = (result: unknown, status: number) => {
  if (typeof result === "object" && result !== null) {
    if ("error" in result && typeof result.error === "string") {
      return result.error;
    }
    if ("message" in result && typeof result.message === "string") {
      return result.message;
    }
  }

  return `Car service returned HTTP ${status}.`;
};

async function fetchCarsForYear(
  filters: FilterProps,
  year: number,
  apiKey: string
): Promise<CarsForYearResult> {
  const url = new URL(rapidApiUrl);
  if (filters.manufacturer?.trim()) {
    url.searchParams.set("make", filters.manufacturer.trim());
  }
  if (filters.model?.trim()) {
    url.searchParams.set("model", filters.model.trim());
  }
  if (filters.fuel?.trim()) {
    url.searchParams.set("fuel_type", toRapidApiFuel(filters.fuel));
  }
  url.searchParams.set("year", String(year));

  try {
    const response = await fetch(url, {
      headers: {
        "X-RapidAPI-Key": apiKey,
        "X-RapidAPI-Host": "cars-by-api-ninjas.p.rapidapi.com",
      },
      next: { revalidate: 86400 },
    });
    const result: unknown = await response.json();

    if (!response.ok) {
      return { error: getApiError(result, response.status) };
    }
    if (!Array.isArray(result)) {
      return { error: "Car service returned an unexpected response." };
    }

    return { cars: result as RapidApiCar[] };
  } catch (error) {
    return {
      error:
        error instanceof Error
          ? error.message
          : "Unable to reach the car service.",
    };
  }
}

export async function fetchCars(filters: FilterProps): Promise<CarsResult> {
  const apiKey = process.env.RAPID_API_KEY ?? process.env.NEXT_PUBLIC_RAPID_API_KEY;
  if (!apiKey) {
    return {
      error:
        "Add RAPID_API_KEY or NEXT_PUBLIC_RAPID_API_KEY to .env.local to load the car catalogue.",
    };
  }

  const years = filters.year ? [filters.year] : defaultCatalogueYears;
  const results = await Promise.all(
    years.map((year) => fetchCarsForYear(filters, year, apiKey))
  );
  const successfulResults = results.filter(
    (result): result is { cars: RapidApiCar[] } => "cars" in result
  );
  const allCars = successfulResults.flatMap((result) => result.cars);

  if (allCars.length === 0) {
    const failedResult = results.find(
      (result): result is { error: string } => "error" in result
    );
    if (failedResult) return failedResult;
  }

  const uniqueCars = Array.from(
    new Map(
      allCars.map((car) => {
        const normalizedCar = normalizeCar(car, filters.year);
        return [normalizedCar.id, normalizedCar] as const;
      })
    ).values()
  );

  return {
    cars: uniqueCars.slice(0, maximumDisplayedCars),
    totalCount: uniqueCars.length,
  };
}
