/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    localPatterns: [
      { pathname: "/api/car-image" },
      { pathname: "/logo.png", search: "" },
      { pathname: "/steering-wheel.svg", search: "" },
      { pathname: "/tire.svg", search: "" },
      { pathname: "/gas.svg", search: "" },
      { pathname: "/close.svg", search: "" },
      { pathname: "/hero.png", search: "" },
      { pathname: "/magnifying-glass.svg", search: "" },
      { pathname: "/model-icon.png", search: "" },
      { pathname: "/car-logo.svg", search: "" },
      { pathname: "/chevron-up-down.svg", search: "" },
      { pathname: "/right-arrow.svg", search: "" },
    ],
  },
};

module.exports = nextConfig;
