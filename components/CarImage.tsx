import Image from "next/image";

import { CarProps } from "@types";
import { generateCarImageUrl } from "@utils";

interface CarImageProps {
  car: CarProps;
  angle?: string;
  alt: string;
  sizes: string;
  className?: string;
}

export default function CarImage({
  car,
  angle = "front-3q",
  alt,
  sizes,
  className,
}: CarImageProps) {
  return (
    <Image
      src={generateCarImageUrl(car, angle)}
      alt={alt}
      fill
      sizes={sizes}
      className={className}
      unoptimized
    />
  );
}
