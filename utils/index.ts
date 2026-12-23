import { CarProps } from "@types";

export const calculateCarRent = (city_mpg: number | string, year: number) => {
  const mileage = Number(city_mpg);
  if (!Number.isFinite(mileage) || !Number.isFinite(year)) return null;

  const basePricePerDay = 50; // Base rental price per day in dollars
  const mileageFactor = 0.1; // Additional rate per mile driven
  const ageFactor = 0.05; // Additional rate per year of vehicle age

  // Calculate additional rate based on mileage and age
  const mileageRate = mileage * mileageFactor;
  const ageRate = (new Date().getFullYear() - year) * ageFactor;

  // Calculate total rental rate per day
  const rentalRatePerDay = basePricePerDay + mileageRate + ageRate;

  return rentalRatePerDay.toFixed(0);
};

export const updateSearchParams = (type: string, value: string) => {
  // Get the current URL search params
  const searchParams = new URLSearchParams(window.location.search);

  // Set the specified search parameter to the given value
  searchParams.set(type, value);

  // Set the specified search parameter to the given value
  const newPathname = `${window.location.pathname}?${searchParams.toString()}`;

  return newPathname;
};

export const deleteSearchParams = (type: string) => {
  // Set the specified search parameter to the given value
  const newSearchParams = new URLSearchParams(window.location.search);

  // Delete the specified search parameter
  newSearchParams.delete(type.toLocaleLowerCase());

  // Construct the updated URL pathname with the deleted search parameter
  const newPathname = `${window.location.pathname}?${newSearchParams.toString()}`;

  return newPathname;
};

export const generateCarImageUrl = (car: CarProps, angle = "front-3q") => {
  const { make, model, year, body } = car;
  const params = new URLSearchParams({
    make,
    model: normalizeCarImageModel(model),
    year: `${year}`,
    angle,
  });
  const imageBody = normalizeCarImageBody(body);

  if (imageBody) params.set("body", imageBody);

  return `/api/car-image?${params.toString()}`;
};

const normalizeCarImageModel = (model: string) =>
  model
    .trim()
    .replace(/\s+(?:FWD|RWD|AWD|2WD|4WD|4X4)$/i, "")
    .replace(/\s+/g, " ");

const normalizeCarImageBody = (body: string) => {
  const normalized = body.trim().toLowerCase();

  if (
    normalized.includes("sport utility") ||
    normalized.includes("suv") ||
    normalized.includes("crossover")
  ) {
    return "suv";
  }
  if (normalized.includes("pickup") || normalized.includes("truck")) return "pickup";
  if (normalized.includes("minivan") || normalized === "mpv") return "minivan";
  if (normalized.includes("van")) return "van";
  if (normalized.includes("wagon") || normalized.includes("estate")) return "wagon";
  if (normalized.includes("hatchback")) return "hatchback";
  if (normalized.includes("bus")) return "bus";
  if (normalized.includes("sedan") || normalized.includes("saloon")) return "sedan";
  if (
    normalized.includes("midsize car") ||
    normalized.includes("large car") ||
    normalized.includes("compact car") ||
    normalized.includes("subcompact car") ||
    normalized.includes("small car")
  ) {
    return "sedan";
  }

  return undefined;
};
