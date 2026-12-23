import { Fragment, useState } from "react";
import Image from "next/image";

import { Dialog, Transition } from "@headlessui/react";
import { CarProps } from "@types";
import { generateCarImageUrl } from "@utils";

const galleryAngles = [
  { angle: "side", label: "Side view" },
  { angle: "rear-3q", label: "Rear view" },
  { angle: "front", label: "Front view" },
];
const initialMainImage = { angle: "front-3q", label: "Front three-quarter view" };

interface CarDetailsProps {
  isOpen: boolean;
  closeModal: () => void;
  car: CarProps;
}

const formatCarValue = (value: unknown) => {
  if (typeof value === "string" && /premium subscribers only/i.test(value)) {
    return "Unavailable";
  }

  if (value === null || value === undefined || value === "") {
    return "Not available";
  }

  return String(value);
};

const CarDetails = ({ isOpen, closeModal, car }: CarDetailsProps) => {
  const [gallery, setGallery] = useState({
    main: initialMainImage,
    thumbnails: galleryAngles,
  });

  const swapWithMain = (thumbnailIndex: number) => {
    setGallery((currentGallery) => {
      const clickedImage = currentGallery.thumbnails[thumbnailIndex];
      const thumbnails = [...currentGallery.thumbnails];
      thumbnails[thumbnailIndex] = currentGallery.main;

      return { main: clickedImage, thumbnails };
    });
  };

  const transmission = car.transmission
    ? car.transmission
        .replaceAll("_", " ")
        .replace(/\b\w/g, (letter) => letter.toUpperCase())
    : "";
  const yearRange = car.year_begin
    ? car.year_end && car.year_end !== car.year_begin
      ? `${car.year_begin}–${car.year_end}`
      : car.year_end
        ? String(car.year_begin)
        : `${car.year_begin}–present`
    : String(car.year);
  const power = car.power_hp
    ? `${car.power_hp} hp`
    : car.power_kw
      ? `${car.power_kw} kW`
      : null;

  const details = [
    { label: "Fuel type", value: car.fuel_type },
    { label: "Transmission", value: transmission },
    { label: "Drivetrain", value: car.drive?.toUpperCase() },
    { label: "Body style", value: car.body },
    { label: "Generation", value: car.generation },
    { label: "Production years", value: yearRange },
    { label: "Variant", value: car.name || car.badge },
    { label: "Engine", value: car.engine },
    { label: "Power", value: power },
    {
      label: "City economy",
      value: car.city_mpg === null ? null : `${car.city_mpg} MPG`,
    },
    {
      label: "Highway economy",
      value: car.highway_mpg === null ? null : `${car.highway_mpg} MPG`,
    },
    {
      label: "Combined economy",
      value: car.combination_mpg === null ? null : `${car.combination_mpg} MPG`,
    },
    { label: "Cylinders", value: car.cylinders },
    {
      label: "Engine size",
      value: car.displacement === null ? null : `${car.displacement} L`,
    },
  ];

  return (
    <Transition appear show={isOpen} as={Fragment}>
      <Dialog as="div" className="car-details" onClose={closeModal}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-200"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-150"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="car-details__backdrop" />
        </Transition.Child>

        <div className="car-details__viewport">
          <div className="car-details__positioner">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-200"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-150"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className="car-details__panel">
                <button
                  type="button"
                  className="car-details__close"
                  onClick={closeModal}
                  aria-label="Close vehicle details"
                >
                  <Image
                    src="/close.svg"
                    alt=""
                    width={18}
                    height={18}
                    className="object-contain"
                  />
                </button>

                <div className="car-details__gallery">
                  <div className="car-details__main-image">
                    <Image
                      src={generateCarImageUrl(car, gallery.main.angle)}
                      alt={`${car.year} ${car.make} ${car.model}, ${gallery.main.label.toLowerCase()}`}
                      fill
                      sizes="(max-width: 700px) 100vw, 420px"
                      className="object-contain"
                    />
                  </div>
                  <div className="car-details__thumbnails">
                    {gallery.thumbnails.map(({ angle, label }, index) => (
                      <button
                        className="car-details__thumbnail"
                        key={angle}
                        type="button"
                        aria-label={`Swap ${label.toLowerCase()} photo with the main view`}
                        onClick={() => swapWithMain(index)}
                      >
                        <Image
                          src={generateCarImageUrl(car, angle)}
                          alt={`${car.make} ${car.model}, ${label.toLowerCase()}`}
                          fill
                          sizes="(max-width: 700px) 30vw, 130px"
                          className="object-contain"
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="car-details__content">
                  <div className="car-details__title-row">
                    <div>
                      <p className="car-details__eyebrow">Vehicle overview</p>
                      <Dialog.Title className="car-details__title">
                        {car.make} {car.model}
                      </Dialog.Title>
                    </div>
                    <span className="car-details__year">{yearRange}</span>
                  </div>

                  <p className="car-details__description">
                    Key specifications for this model.
                  </p>

                  <dl className="car-details__spec-grid">
                    {details.map(({ label, value }) => (
                      <div className="car-details__spec" key={label}>
                        <dt>{label}</dt>
                        <dd>{formatCarValue(value)}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
};

export default CarDetails;
