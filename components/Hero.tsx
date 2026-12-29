"use client";

import Image from "next/image";

import { CustomButton } from "@components";

const Hero = () => {
  const handleScroll = () => {
    document.getElementById("discover")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero__inner">
        <div className="hero__content">
          <p className="hero__eyebrow">
            <span className="hero__eyebrow-dot" aria-hidden="true" />
            The Auto Styx collection
          </p>

          <h1 className="hero__title" id="hero-title">
            Find your car.
            <br />
            <span>Find your road.</span>
          </h1>

          <p className="hero__subtitle">
            Explore the details, compare the options, and discover a drive that
            feels like yours.
          </p>

          <div className="hero__actions">
            <CustomButton
              title="Explore cars"
              containerStyles="hero__button"
              handleClick={handleScroll}
            />
            <span className="hero__action-note">
              Browse by make, model, or year
            </span>
          </div>
        </div>

        <div className="hero__visual">
          <div className="hero__visual-panel" aria-hidden="true" />
          <div className="hero__visual-orbit" aria-hidden="true" />
          <div className="hero__visual-mark" aria-hidden="true">
            <span>01</span>
            <span>THE DRIVE</span>
          </div>

          <div className="hero__image">
            <Image
              src="/hero.png"
              alt="White Toyota Fortuner, front three-quarter view"
              fill
              sizes="(max-width: 760px) 100vw, 58vw"
              className="object-contain"
              preload
              fetchPriority="high"
            />
          </div>

          <div className="hero__model-card">
            <span className="hero__model-kicker">Featured model</span>
            <strong>Toyota Fortuner</strong>
            <span className="hero__model-detail">Built for the long way around</span>
          </div>
        </div>
      </div>

      <div className="hero__bottom-line" aria-hidden="true">
        <span>Find · Compare · Drive</span>
        <span>Scroll to explore ↓</span>
      </div>
    </section>
  );
};

export default Hero;
