import { Link } from 'react-router-dom';
import styles from '../styles/HeroBanner.module.css';

function SearchIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
    >
      <circle
        cx="9"
        cy="9"
        r="6"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="M13.5 13.5L17 17"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function HeroIllustration() {
  return (
    <svg
      width="220"
      height="176"
      viewBox="0 0 220 176"
      fill="none"
      aria-hidden="true"
    >
      {/* Subtle circular backdrop */}
      <circle cx="116" cy="90" r="72" fill="#334155" fillOpacity="0.45" />

      {/* Floating decorative dots */}
      <circle cx="192" cy="34" r="4" fill="#60A5FA" />
      <circle cx="24" cy="144" r="2.5" fill="#93C5FD" />
      <circle cx="48" cy="158" r="2" fill="#2563EB" />

      {/* Tilted report card */}
      <g transform="rotate(-7 104 86)">
        <rect
          x="36"
          y="40"
          width="126"
          height="90"
          rx="14"
          fill="#FFFFFF"
        />
        <rect
          x="48"
          y="52"
          width="102"
          height="46"
          rx="8"
          fill="#E0E7FF"
        />
        <rect
          x="48"
          y="108"
          width="54"
          height="7"
          rx="3.5"
          fill="#DBEAFE"
        />
        <rect
          x="48"
          y="119"
          width="36"
          height="5"
          rx="2.5"
          fill="#EFF6FF"
        />
      </g>

      {/* Overlapping magnifying glass badge */}
      <circle
        cx="148"
        cy="108"
        r="34"
        fill="#2563EB"
        stroke="#FFFFFF"
        strokeWidth="4"
      />
      <circle
        cx="145"
        cy="105"
        r="13"
        fill="#60A5FA"
        fillOpacity="0.25"
        stroke="#FFFFFF"
        strokeWidth="3.5"
      />
      <path
        d="M155 115L168 128"
        stroke="#FFFFFF"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function HeroBanner() {
  return (
    <section className={styles.hero} aria-labelledby="hero-heading">
      <div className={styles.content}>
        <p className={styles.eyebrow}>COMMUNITY LOST &amp; FOUND</p>
        <h1 id="hero-heading" className={styles.title}>
          Barang hilang?
          <br />
          Temukan kembali.
        </h1>
        <p className={styles.subtitle}>
          Hubungkan barang yang hilang dengan pemiliknya. Cari, laporkan, dan
          bantu sesama dalam satu platform.
        </p>
        <div className={styles.actions}>
          <Link to="/items" className={styles.primaryCta}>
            <SearchIcon />
            <span>Cari Barang</span>
          </Link>
          <Link to="/items/new" className={styles.secondaryCta}>
            + Buat Laporan
          </Link>
        </div>
      </div>

      <div className={styles.illustrationWrap}>
        <HeroIllustration />
      </div>
    </section>
  );
}
