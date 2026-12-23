import { fetchCars } from "@utils/cars.server";
import { HomeProps } from "@types";
import Hero from "@components/Hero";
import CarCatalogue from "@components/CarCatalogue";

export default async function Home({ searchParams }: HomeProps) {
  const params = await searchParams;
  const requestedFuel = (params.fuel ?? "").toLowerCase();
  const initialFilters = {
    manufacturer: params.manufacturer ?? "",
    model: params.model ?? "",
    fuel:
      requestedFuel === "gas"
        ? "gasoline"
        : requestedFuel === "electricity"
          ? "electric"
          : requestedFuel,
    year: params.year ?? "",
  };

  const allCars = await fetchCars({
    manufacturer: initialFilters.manufacturer,
    year: initialFilters.year ? Number(initialFilters.year) : undefined,
    fuel: initialFilters.fuel,
    model: initialFilters.model,
  });

  const initialCars = "cars" in allCars ? allCars.cars : [];
  const initialTotalCount = "cars" in allCars ? allCars.totalCount : 0;
  const initialError = "error" in allCars ? allCars.error : null;

  return (
    <main className='overflow-hidden'>
      <Hero />

      <div className="catalogue-layout" id="discover">
        <CarCatalogue
          initialCars={initialCars}
          initialError={initialError}
          initialTotalCount={initialTotalCount}
          initialFilters={initialFilters}
        />
      </div>
    </main>
  );
}
