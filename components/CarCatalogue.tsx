"use client";

import { useEffect, useRef, useState } from "react";

import { fuels, yearsOfProduction } from "@constants";
import { CarProps } from "@types";
import CarCard from "./CarCard";
import CustomFilter from "./CustomFilter";
import SearchBar from "./Searchbar";

interface CatalogueFilters {
  manufacturer: string;
  model: string;
  fuel: string;
  year: string;
}

interface CarsResponse {
  cars?: CarProps[];
  totalCount?: number;
  error?: string;
}

interface CarCatalogueProps {
  initialCars: CarProps[];
  initialError: string | null;
  initialTotalCount: number;
  initialFilters: CatalogueFilters;
}

export default function CarCatalogue({
  initialCars,
  initialError,
  initialTotalCount,
  initialFilters,
}: CarCatalogueProps) {
  const [cars, setCars] = useState(initialCars);
  const [totalCount, setTotalCount] = useState(initialTotalCount);
  const [filters, setFilters] = useState(initialFilters);
  const [error, setError] = useState(initialError);
  const [isLoading, setIsLoading] = useState(false);
  const [searchResetVersion, setSearchResetVersion] = useState(0);
  const requestController = useRef<AbortController | null>(null);

  useEffect(
    () => () => {
      requestController.current?.abort();
    },
    []
  );

  const updateFilters = async (nextFilters: CatalogueFilters) => {
    setFilters(nextFilters);

    const urlParams = new URLSearchParams();
    if (nextFilters.manufacturer) {
      urlParams.set("manufacturer", nextFilters.manufacturer);
    }
    if (nextFilters.model) urlParams.set("model", nextFilters.model);
    if (nextFilters.fuel) urlParams.set("fuel", nextFilters.fuel);
    if (nextFilters.year) urlParams.set("year", nextFilters.year);

    const query = urlParams.toString();
    window.history.replaceState(
      null,
      "",
      query ? `${window.location.pathname}?${query}` : window.location.pathname
    );

    requestController.current?.abort();
    const controller = new AbortController();
    requestController.current = controller;
    setIsLoading(true);
    setError(null);

    const requestParams = new URLSearchParams(urlParams);

    try {
      const response = await fetch(`/api/cars?${requestParams.toString()}`, {
        cache: "no-store",
        signal: controller.signal,
      });
      const result = (await response.json()) as CarsResponse;

      if (!response.ok) {
        throw new Error(result.error || `Car request failed (${response.status}).`);
      }
      if (!Array.isArray(result.cars) || typeof result.totalCount !== "number") {
        throw new Error("Car service returned an unexpected response.");
      }

      setCars(result.cars);
      setTotalCount(result.totalCount);
    } catch (requestError) {
      if (controller.signal.aborted) return;
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to load cars."
      );
    } finally {
      if (!controller.signal.aborted) setIsLoading(false);
    }
  };

  const hasActiveFilters = Object.values(filters).some((value) => value.trim());

  const clearFilters = () => {
    setSearchResetVersion((version) => version + 1);
    void updateFilters({ manufacturer: "", model: "", fuel: "", year: "" });
  };

  return (
    <section className="catalogue" aria-labelledby="catalogue-heading">
      <div className="catalogue__heading">
        <div className="home__text-container">
          <p className="catalogue__eyebrow">
            <span aria-hidden="true" />
            Auto Styx collection
          </p>
          <h2 id="catalogue-heading">Find your next drive</h2>
          <p>Browse the details and compare the cars that catch your eye.</p>
        </div>
        <p className="catalogue__result-count" aria-live="polite">
          {isLoading
            ? "Updating results…"
            : cars.length < totalCount
              ? `${cars.length} of ${totalCount} cars`
              : `${totalCount} ${totalCount === 1 ? "car" : "cars"}`}
        </p>
      </div>

      <div className="home__filters">
        <SearchBar
          key={searchResetVersion}
          initialManufacturer={filters.manufacturer}
          initialModel={filters.model}
          onSearch={(manufacturer, model) =>
            updateFilters({ ...filters, manufacturer, model })
          }
        />

        <div className="home__filter-container">
          <CustomFilter
            title="fuel"
            options={fuels}
            value={filters.fuel}
            onChange={(fuel) => updateFilters({ ...filters, fuel })}
          />
          <CustomFilter
            title="year"
            options={yearsOfProduction}
            value={filters.year}
            onChange={(year) => updateFilters({ ...filters, year })}
          />
          <button
            className="filters-clear"
            type="button"
            onClick={clearFilters}
            disabled={!hasActiveFilters}
          >
            Clear filters
          </button>
        </div>
      </div>

      <section aria-busy={isLoading}>
        {isLoading && (
          <p className="mt-8 text-grey" aria-live="polite">
            Updating cars…
          </p>
        )}

        {error ? (
          <div className="home__error-container">
            <h2>Unable to load cars</h2>
            <p>{error}</p>
          </div>
        ) : cars.length > 0 ? (
          <div className="home__cars-wrapper">
            {cars.map((car) => (
              <CarCard key={car.id} car={car} />
            ))}
          </div>
        ) : (
          <div className="home__error-container">
            <h2>We couldn’t find a match</h2>
            <p>Try changing the search filters.</p>
          </div>
        )}

      </section>
    </section>
  );
}
