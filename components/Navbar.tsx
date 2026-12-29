import Link from "next/link";

import BrandLogo from "./BrandLogo";

const NavBar = () => (
  <header className="site-header">
    <nav className="site-header__nav" aria-label="Main navigation">
      <Link href="/" className="site-header__brand" aria-label="Auto Styx home">
        <BrandLogo />
      </Link>

      <div className="site-header__actions">
        <span className="site-header__note">A better way to find your drive</span>
        <Link href="#discover" className="site-header__link">
          Browse collection
          <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </nav>
  </header>
);

export default NavBar;
