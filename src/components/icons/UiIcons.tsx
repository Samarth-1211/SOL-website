import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement>;

const base = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.3,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const;

export const SearchIcon = (p: P) => (
  <svg {...base} {...p}>
    <circle cx="10.5" cy="10.5" r="6.75" />
    <path d="m15.5 15.5 5.25 5.25" />
  </svg>
);

export const UserIcon = (p: P) => (
  <svg {...base} {...p}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4.5 20.75c.9-3.9 3.9-6.25 7.5-6.25s6.6 2.35 7.5 6.25" />
  </svg>
);

export const BagIcon = (p: P) => (
  <svg {...base} {...p}>
    <path d="M5.25 8.25h13.5l-.9 12.5H6.15z" />
    <path d="M9 10.5V7a3 3 0 0 1 6 0v3.5" />
  </svg>
);

export const ArrowRightIcon = (p: P) => (
  <svg {...base} strokeWidth={1.4} {...p}>
    <path d="M4 12h15.5M14 6.5l5.5 5.5-5.5 5.5" />
  </svg>
);

export const MenuIcon = (p: P) => (
  <svg {...base} {...p}>
    <path d="M3.5 6.5h17M3.5 12h17M3.5 17.5h17" />
  </svg>
);

export const CloseIcon = (p: P) => (
  <svg {...base} {...p}>
    <path d="m5.5 5.5 13 13M18.5 5.5l-13 13" />
  </svg>
);

export const PlusIcon = (p: P) => (
  <svg {...base} strokeWidth={1.8} {...p}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);

export const ArrowUpRightIcon = (p: P) => (
  <svg {...base} strokeWidth={1.6} {...p}>
    <path d="M7 17 17 7M8.5 7H17v8.5" />
  </svg>
);


export const HeartIcon = (p: P) => (
  <svg {...base} {...p}>
    <path d="M12 20.25s-7.5-4.6-7.5-10.1A4.15 4.15 0 0 1 12 7.6a4.15 4.15 0 0 1 7.5 2.55c0 5.5-7.5 10.1-7.5 10.1Z" />
  </svg>
);

export const ChevronDownIcon = (p: P) => (
  <svg {...base} strokeWidth={1.5} {...p}>
    <path d="m6 9 6 6 6-6" />
  </svg>
);

export const ChevronLeftIcon = (p: P) => (
  <svg {...base} strokeWidth={1.5} {...p}>
    <path d="m15 6-6 6 6 6" />
  </svg>
);

export const ChevronRightIcon = (p: P) => (
  <svg {...base} strokeWidth={1.5} {...p}>
    <path d="m9 6 6 6-6 6" />
  </svg>
);

export const MinusIcon = (p: P) => (
  <svg {...base} strokeWidth={1.5} {...p}>
    <path d="M5 12h14" />
  </svg>
);

export const CheckIcon = (p: P) => (
  <svg {...base} strokeWidth={1.6} {...p}>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </svg>
);

export const TruckIcon = (p: P) => (
  <svg {...base} {...p}>
    <path d="M2.75 6.25h11v10h-11zM13.75 9.75h4l3.5 3.5v3h-7.5" />
    <circle cx="6.5" cy="17.5" r="1.75" />
    <circle cx="17.5" cy="17.5" r="1.75" />
  </svg>
);

export const ReturnIcon = (p: P) => (
  <svg {...base} {...p}>
    <path d="M9 14 4.5 9.5 9 5" />
    <path d="M4.5 9.5H15a4.75 4.75 0 0 1 0 9.5h-3" />
  </svg>
);

export const LockIcon = (p: P) => (
  <svg {...base} {...p}>
    <rect x="4.75" y="10.25" width="14.5" height="10" rx="1.5" />
    <path d="M8 10.25V7.5a4 4 0 0 1 8 0v2.75" />
  </svg>
);

export const ChatIcon = (p: P) => (
  <svg {...base} {...p}>
    <path d="M20.25 11.6c0 4.2-3.7 7.4-8.25 7.4-1.1 0-2.15-.18-3.1-.52L4 20l1.3-3.55A7 7 0 0 1 3.75 11.6c0-4.2 3.7-7.6 8.25-7.6s8.25 3.4 8.25 7.6Z" />
  </svg>
);

/** A figure turning on the spot — used for "show the back". */
export const TurnIcon = (p: P) => (
  <svg {...base} {...p}>
    <path d="M4 12a8 3.5 0 0 0 14.6 2" />
    <path d="m16.5 12.5 2.3 1.6-1.4 2.4" />
    <path d="M20 12a8 3.5 0 0 0-11-3.2" />
    <circle cx="12" cy="5" r="1.6" />
    <path d="M12 7v9" />
  </svg>
);

export const ZoomInIcon = (p: P) => (
  <svg {...base} {...p}>
    <circle cx="10.5" cy="10.5" r="6.75" />
    <path d="m15.5 15.5 5.25 5.25M10.5 7.75v5.5M7.75 10.5h5.5" />
  </svg>
);

export const ZoomOutIcon = (p: P) => (
  <svg {...base} {...p}>
    <circle cx="10.5" cy="10.5" r="6.75" />
    <path d="m15.5 15.5 5.25 5.25M7.75 10.5h5.5" />
  </svg>
);

export const PhoneIcon = (p: P) => (
  <svg {...base} {...p}>
    <path d="M6.6 3.75h2.6l1.4 4-1.9 1.3a11 11 0 0 0 6.25 6.25l1.3-1.9 4 1.4v2.6a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.6 5.95a2 2 0 0 1 2-2.2z" />
  </svg>
);

export const MailIcon = (p: P) => (
  <svg {...base} {...p}>
    <rect x="3.25" y="5.5" width="17.5" height="13" rx="1.5" />
    <path d="m3.75 6.5 8.25 6.25 8.25-6.25" />
  </svg>
);

export const PinIcon = (p: P) => (
  <svg {...base} {...p}>
    <path d="M12 21s-6.75-6.1-6.75-11.25a6.75 6.75 0 0 1 13.5 0C18.75 14.9 12 21 12 21z" />
    <circle cx="12" cy="9.75" r="2.5" />
  </svg>
);

export const InstagramIcon = (p: P) => (
  <svg {...base} {...p}>
    <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.25" cy="6.75" r="0.6" fill="currentColor" />
  </svg>
);

export const WhatsAppIcon = (p: P) => (
  <svg {...base} {...p}>
    <path d="M4.2 19.8l1.1-3.9A8.25 8.25 0 1 1 8.4 19l-4.2.8z" />
    <path d="M9.1 8.6c.2-.5.6-.5.9-.5h.4c.2 0 .4.1.5.4l.6 1.5c.1.2 0 .4-.1.6l-.5.6c.6 1.1 1.5 2 2.6 2.6l.6-.5c.2-.1.4-.2.6-.1l1.5.6c.3.1.4.3.4.5v.4c0 .3 0 .7-.5.9-.7.4-1.6.5-2.5.1a8 8 0 0 1-4.4-4.4c-.4-.9-.3-1.8.1-2.5z" />
  </svg>
);
