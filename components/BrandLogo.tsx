type BrandLogoProps = {
  tone?: "light" | "dark";
};

const BrandLogo = ({ tone = "light" }: BrandLogoProps) => (
  <span className={`brand-logo brand-logo--${tone}`} aria-hidden="true">
    <svg className="brand-logo__mark" viewBox="0 0 40 40" fill="none">
      <rect x="1" y="1" width="38" height="38" rx="12" fill="#315CF5" />
      <path
        d="m7.2 24.5 2.1-.8 2.4-5.8a3.4 3.4 0 0 1 3.1-2h8.6c1.4 0 2.6.6 3.4 1.7l3.1 4.3h1.3c.8 0 1.4.6 1.4 1.4v4H7.2z"
        fill="#fff"
      />
      <path
        d="m12.7 17.7-1.5 3.8h5.8v-3.8zm6 0v3.8h8.1l-1.8-2.5a3.1 3.1 0 0 0-2.5-1.3z"
        fill="#315CF5"
      />
      <circle cx="13.2" cy="27" r="2.7" fill="#172238" />
      <circle cx="26.8" cy="27" r="2.7" fill="#172238" />
      <path
        d="M14 33h12"
        stroke="#fff"
        strokeDasharray="2 2.5"
        strokeLinecap="round"
        strokeOpacity=".8"
        strokeWidth="1.5"
      />
    </svg>
    <span className="brand-logo__wordmark">
      <span className="brand-logo__prefix">AUTO</span>
      <strong>STYX</strong>
    </span>
  </span>
);

export default BrandLogo;
