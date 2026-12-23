import { MouseEventHandler } from "react";

export interface CarProps {
  id: string;
  name: string;
  badge: string;
  generation: string;
  year_begin: number | null;
  year_end: number | null;
  body: string;
  engine: string;
  power_hp: number | null;
  power_kw: number | null;
  cylinders: number | null;
  displacement: number | null;
  drive: string;
  fuel_type: string;
  make: string;
  model: string;
  transmission: string;
  year: number;
  city_mpg: number | null;
  highway_mpg: number | null;
  combination_mpg: number | null;
  specs: Record<string, unknown>;
}

export interface FilterProps {
  manufacturer?: string;
  year?: number;
  model?: string;
  fuel?: string;
}

export interface HomeProps {
  searchParams: Promise<{
    manufacturer?: string;
    year?: string;
    model?: string;
    fuel?: string;
  }>;
}

export interface CarCardProps {
  model: string;
  make: string;
  mpg: number;
  transmission: string;
  year: number;
  drive: string;
  cityMPG: number;
}

export interface CustomButtonProps {
  isDisabled?: boolean;
  btnType?: "button" | "submit";
  containerStyles?: string;
  textStyles?: string;
  title: string;
  rightIcon?: string;
  handleClick?: MouseEventHandler<HTMLButtonElement>;
}

export interface OptionProps {
  title: string;
  value: string;
}

export interface CustomFilterProps {
  title: string;
  options: OptionProps[];
  value: string;
  onChange: (value: string) => void;
}

export interface SearchManuFacturerProps {
  manufacturer: string;
  setManuFacturer: (manufacturer: string) => void;
}
