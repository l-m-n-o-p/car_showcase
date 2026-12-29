import Link from "next/link";

import BrandLogo from "./BrandLogo";

const Footer = () => (
  <footer className="site-footer">
    <div className="site-footer__inner">
      <div className="site-footer__brand">
        <Link href="/" aria-label="Auto Styx home">
          <BrandLogo tone="dark" />
        </Link>
        <p>Browse by make, model, fuel, and year.</p>
      </div>

      <nav className="site-footer__group" aria-label="Browse by fuel type">
        <h2>Explore</h2>
        <ul>
          <li><Link href="/#discover">All cars</Link></li>
          <li><Link href="/?fuel=electric#discover">Electric</Link></li>
          <li><Link href="/?fuel=hybrid#discover">Hybrid</Link></li>
          <li><Link href="/?fuel=gasoline#discover">Gasoline</Link></li>
        </ul>
      </nav>

      <nav className="site-footer__group" aria-label="Browse by manufacturer">
        <h2>Popular makes</h2>
        <ul>
          <li><Link href="/?manufacturer=Toyota#discover">Toyota</Link></li>
          <li><Link href="/?manufacturer=BMW#discover">BMW</Link></li>
          <li><Link href="/?manufacturer=Honda#discover">Honda</Link></li>
          <li><Link href="/?manufacturer=Ford#discover">Ford</Link></li>
        </ul>
      </nav>
    </div>

    <div className="site-footer__bottom">
      <p>© Auto Styx. All rights reserved.</p>
      <Link href="/">
        Back to top <span aria-hidden="true">↑</span>
      </Link>
    </div>
  </footer>
);

export default Footer;
