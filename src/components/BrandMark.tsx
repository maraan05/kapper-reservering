/**
 * Placeholder minimal barber shears logo mark.
 * Swap this SVG with `<img src="/logo.svg" alt="" className={className} />`
 * once Andrea's final logo is ready.
 */
export function BrandMark({ className = 'h-[18px] w-[18px]' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.65}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <circle cx="6.5" cy="6.5" r="2.75" />
      <circle cx="6.5" cy="17.5" r="2.75" />
      <path d="M20 5 8.6 15.6" />
      <path d="M8.6 8.4 12.2 11.7" />
      <path d="M14.7 14 20 19" />
    </svg>
  );
}
