"use client";

import { useState } from "react";
import Image from "next/image";

import { generateCarImageUrl } from "@utils";
import { CarProps } from "@types";
import CarDetails from "./CarDetails";

interface CarCardProps {
  car: CarProps;
}

const CarCard = ({ car }: CarCardProps) => {
  const { year, make, model, transmission, drive, fuel_type } = car;
  const [isOpen, setIsOpen] = useState(false);

  const transmissionLabel = transmission
    ? transmission
        .replaceAll("_", " ")
        .replace(/\b\w/g, (letter) => letter.toUpperCase())
    : "N/A";
  const yearLabel = car.year_begin
    ? car.year_end && car.year_end !== car.year_begin
      ? `${car.year_begin}–${car.year_end}`
      : car.year_end
        ? String(car.year_begin)
        : `${car.year_begin}–present`
    : String(year);
  const variant = car.name || car.badge;

  return (
    <article className="car-card">
      <div className="car-card__heading">
        <div className="car-card__name">
          <p>{make}</p>
          <h2>{model}</h2>
        </div>
        <span className="car-card__year">{yearLabel}</span>
      </div>

      {variant && <p className="car-card__variant">{variant}</p>}

      <div className="car-card__image">
        <Image
          src={generateCarImageUrl(car)}
          alt={`${year} ${make} ${model}`}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 360px"
          className="object-contain"
        />
      </div>

      <div className="car-card__specs">
        <div className="car-card__spec">
          <Image src="/steering-wheel.svg" width={19} height={19} alt="" />
          <span>{transmissionLabel}</span>
        </div>
        <div className="car-card__spec">
          <Image src="/tire.svg" width={19} height={19} alt="" />
          <span>{drive ? drive.toUpperCase() : "N/A"}</span>
        </div>
        <div className="car-card__spec">
          <Image src="/gas.svg" width={19} height={19} alt="" />
          <span>{fuel_type ? fuel_type.toUpperCase() : "N/A"}</span>
        </div>
      </div>

      <button
        type="button"
        className="car-card__details-button"
        onClick={() => setIsOpen(true)}
      >
        View details
        <Image src="/right-arrow.svg" width={18} height={18} alt="" />
      </button>

      <CarDetails isOpen={isOpen} closeModal={() => setIsOpen(false)} car={car} />
    </article>
  );
};

export default CarCard;
