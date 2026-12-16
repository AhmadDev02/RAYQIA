import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

export function RayqiaMarkIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      {...props}
    >
      <rect width="40" height="40" rx="10" fill="#065F46" />
      <path
        d="M9 14.5C13 13.4 17 14 20 16C23 14 27 13.4 31 14.5V27.5C27 26.4 23 27 20 29C17 27 13 26.4 9 27.5V14.5Z"
        fill="#FAF8F2"
        stroke="#F4C453"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M20 16V29" stroke="#F4C453" strokeWidth="1.6" />
      <path
        d="M18.5 28.5H21.5V34L20 32.5L18.5 34V28.5Z"
        fill="#F4C453"
      />
      <path
        d="M14.5 9L15.2 10.7L17 11.4L15.2 12.1L14.5 13.8L13.8 12.1L12 11.4L13.8 10.7L14.5 9Z"
        fill="#F4C453"
      />
      <path
        d="M26 10.5L26.5 11.7L27.7 12.2L26.5 12.7L26 13.9L25.5 12.7L24.3 12.2L25.5 11.7L26 10.5Z"
        fill="#F4C453"
      />
    </svg>
  );
}

export function BookOpenIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M2 6.5C5.5 5.2 9 5.8 12 7.8C15 5.8 18.5 5.2 22 6.5V19.5C18.5 18.2 15 18.8 12 20.8C9 18.8 5.5 18.2 2 19.5V6.5Z" />
      <path d="M12 7.8V20.8" />
    </svg>
  );
}

export function HandsPrayIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M7 20V13.5C7 10.5 9 8 11 5.5C11.5 4.8 12.5 4.8 13 5.5C15 8 17 10.5 17 13.5V20" />
      <path d="M12 6V20" />
      <path d="M4 20H20" />
    </svg>
  );
}

export function ClockIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7V12L15.5 14" />
    </svg>
  );
}

export function SearchIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20L16.2 16.2" />
    </svg>
  );
}

export function PlayIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M8 5.8C8 5.2 8.7 4.8 9.2 5.1L18.5 11.3C19 11.6 19 12.4 18.5 12.7L9.2 18.9C8.7 19.2 8 18.8 8 18.2V5.8Z" />
    </svg>
  );
}

export function PauseIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <rect x="6.5" y="5" width="4" height="14" rx="1" />
      <rect x="13.5" y="5" width="4" height="14" rx="1" />
    </svg>
  );
}

export function SkipPrevIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <rect x="5" y="6" width="2.2" height="12" rx="1" />
      <path d="M18 6.5V17.5L9.5 12L18 6.5Z" />
    </svg>
  );
}

export function SkipNextIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <rect x="16.8" y="6" width="2.2" height="12" rx="1" />
      <path d="M6 6.5V17.5L14.5 12L6 6.5Z" />
    </svg>
  );
}

export function BookmarkIcon({ filled = false, ...props }: IconProps & { filled?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M6.5 4.5H17.5V20.5L12 16.8L6.5 20.5V4.5Z" />
    </svg>
  );
}

export function CopyIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15H4C2.9 15 2 14.1 2 13V4C2 2.9 2.9 2 4 2H13C14.1 2 15 2.9 15 4V5" />
    </svg>
  );
}

export function CheckIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M5 12.5L9.5 17L19 7.5" />
    </svg>
  );
}

export function CloseIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M6 6L18 18M18 6L6 18" />
    </svg>
  );
}

export function SunIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2V4M12 20V22M4.9 4.9L6.3 6.3M17.7 17.7L19.1 19.1M2 12H4M20 12H22M4.9 19.1L6.3 17.7M17.7 6.3L19.1 4.9" />
    </svg>
  );
}

export function MoonIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4A8.5 8.5 0 1 0 20 14.5Z" />
    </svg>
  );
}

export function SepiaPageIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <rect x="4" y="3.5" width="16" height="17" rx="2.5" />
      <path d="M8 8.5H16M8 12.5H16M8 16.5H13" />
    </svg>
  );
}

export function RepeatIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M17 2L21 6L17 10" />
      <path d="M3 11V9A3 3 0 0 1 6 6H21" />
      <path d="M7 22L3 18L7 14" />
      <path d="M21 13V15A3 3 0 0 1 18 18H3" />
    </svg>
  );
}

export function CompassIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <circle cx="12" cy="12" r="9" />
      <polygon points="15.5,8.5 13.4,13.4 8.5,15.5 10.6,10.6" />
    </svg>
  );
}

export function PagesIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M4 5.5C7 4.5 9.8 5 12 6.8C14.2 5 17 4.5 20 5.5V18.5C17 17.5 14.2 18 12 19.8C9.8 18 7 17.5 4 18.5V5.5Z" />
      <path d="M12 6.8V19.8" />
    </svg>
  );
}
