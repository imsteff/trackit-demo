
export function MenuBarsIcon({ className = '', strokeWidth = 2 }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <path d="M3 6h14" />
      <path d="M3 10.5h14" />
      <path d="M3 15h7" />
    </svg>
  );
}

export function SearchIcon({ className = '', strokeWidth = 2 }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      focusable="false"
    >

      <circle cx="14.5" cy="9.5" r="6" />

      <path d="M10.9 8.2a4 4 0 0 1 4.6-2.4" strokeWidth={Math.max(1.4, strokeWidth - 0.4)} />

      <path d="M10.2 13.8 4.6 19.4" strokeWidth={strokeWidth + 0.6} />
    </svg>
  );
}

export function FilterIcon({ className = '', strokeWidth = 2 }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <path d="M3 5.5h14" />
      <path d="M5.5 10h9" />
      <path d="M8 14.5h4" />
    </svg>
  );
}

export function ArrowRightIcon({ className = '', strokeWidth = 2 }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <path d="M3 10h13" />
      <path d="M11.5 5.5 16 10l-4.5 4.5" />
    </svg>
  );
}

export default { MenuBarsIcon, SearchIcon, FilterIcon, ArrowRightIcon };
