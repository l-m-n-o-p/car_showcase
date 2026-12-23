import Image from "next/image";
import Link from "next/link";

import { footerLinks } from "@constants";

const Footer = () => (
  <footer className="site-footer">
    <div className="site-footer__inner">
      <div className="site-footer__brand">
        <Link href="/" aria-label="Auto Styx home">
          <Image
            src="/logo.png"
            alt="Auto Styx"
            width={132}
            height={32}
            className="site-footer__logo"
          />
        </Link>
        <p>Explore cars and find the details that matter to you.</p>
      </div>

      <nav className="site-footer__nav" aria-label="Footer navigation">
        {footerLinks.map((group) => (
          <div key={group.title} className="site-footer__group">
            <h2>{group.title}</h2>
            {group.links.map((link) => (
              <Link key={link.title} href={link.url}>
                {link.title}
              </Link>
            ))}
          </div>
        ))}
      </nav>
    </div>

    <div className="site-footer__bottom">
      <p>© Auto Styx. All rights reserved.</p>
      <div className="site-footer__legal">
        <Link href="/">Privacy policy</Link>
        <Link href="/">Terms and conditions</Link>
      </div>
    </div>
  </footer>
);

export default Footer;
