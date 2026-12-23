"use client";

import Image from "next/image";
import React, { useState } from "react";

import SearchManufacturer from "./SearchManufacturer";

interface SearchBarProps {
  initialManufacturer: string;
  initialModel: string;
  onSearch: (manufacturer: string, model: string) => void;
}

const SearchButton = () => (
  <button type='submit' className='searchbar__submit' aria-label='Search cars'>
    <svg aria-hidden='true' viewBox='0 0 24 24'>
      <circle cx='10.8' cy='10.8' r='6.3' />
      <path d='m15.5 15.5 4.3 4.3' />
    </svg>
  </button>
);

const SearchBar = ({
  initialManufacturer,
  initialModel,
  onSearch,
}: SearchBarProps) => {
  const [manufacturer, setManuFacturer] = useState(initialManufacturer);
  const [model, setModel] = useState(initialModel);

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (manufacturer.trim() === "" && model.trim() === "") {
      return alert("Please provide some input");
    }

    onSearch(manufacturer.trim(), model.trim());
  };

  return (
    <form className='searchbar' onSubmit={handleSearch}>
      <div className='searchbar__item'>
        <SearchManufacturer
          manufacturer={manufacturer}
          setManuFacturer={setManuFacturer}
        />
      </div>
      <div className='searchbar__item'>
        <Image
          src='/model-icon.png'
          width={25}
          height={25}
          className='absolute w-[20px] h-[20px] ml-4'
          alt='car model'
        />
        <input
          type='text'
          name='model'
          value={model}
          onChange={(e) => setModel(e.target.value)}
          placeholder='Tiguan...'
          className='searchbar__input'
        />
      </div>
      <SearchButton />
    </form>
  );
};

export default SearchBar;
