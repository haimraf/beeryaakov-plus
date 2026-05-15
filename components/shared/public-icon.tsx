import type { ReactNode, SVGProps } from "react";

export type PublicIconName =
  | "award"
  | "badge-check"
  | "check"
  | "clock"
  | "external-link"
  | "gift"
  | "globe"
  | "heart-handshake"
  | "help-circle"
  | "home"
  | "info"
  | "layout-grid"
  | "mail"
  | "map-pin"
  | "message-circle"
  | "navigation"
  | "phone"
  | "plus-circle"
  | "search"
  | "send"
  | "shield-check"
  | "shopping-bag"
  | "sparkles"
  | "tags"
  | "users"
  | "whatsapp";

type PublicIconProps = SVGProps<SVGSVGElement> & {
  name: PublicIconName;
};

export default function PublicIcon({
  name,
  className,
  ...props
}: PublicIconProps) {
  if (name === "whatsapp") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className={className}
        fill="none"
        {...props}
      >
        <path
          d="M5.2 18.8 6 15.7a7.3 7.3 0 1 1 2.8 2.6l-3.6.5Z"
          className="fill-current opacity-20"
        />
        <path
          d="M8.9 8.2c.2-.4.4-.4.7-.4h.5c.2 0 .4.1.5.4l.8 1.8c.1.3.1.5-.1.7l-.4.5c-.1.2-.2.3 0 .5.4.8 1.1 1.5 2 2 .2.1.4.1.5-.1l.6-.7c.2-.2.4-.2.7-.1l1.8.8c.3.1.4.3.4.6 0 .6-.4 1.6-1.1 1.9-.7.4-2.1.3-3.8-.6-2.3-1.2-4.1-3.1-5.1-5.1-.6-1.2-.4-2.1-.1-2.7Z"
          className="fill-current"
        />
        <path
          d="M5.2 18.8 6 15.7a7.3 7.3 0 1 1 2.8 2.6l-3.6.5Z"
          className="stroke-current"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      {iconPaths[name]}
    </svg>
  );
}

const iconPaths: Record<Exclude<PublicIconName, "whatsapp">, ReactNode> = {
  award: (
    <>
      <circle cx="12" cy="8" r="5" />
      <path d="m8.8 12.1-1 7 4.2-2.5 4.2 2.5-1-7" />
    </>
  ),
  "badge-check": (
    <>
      <path d="M12 3.2 14 4.4l2.3-.2 1.1 2 2 1.1-.2 2.3 1.1 2-1.1 2 .2 2.3-2 1.1-1.1 2-2.3-.2-2 1.2-2-1.2-2.3.2-1.1-2-2-1.1.2-2.3-1.1-2 1.1-2-.2-2.3 2-1.1 1.1-2 2.3.2L12 3.2Z" />
      <path d="m8.4 12 2.3 2.3 4.9-5" />
    </>
  ),
  check: <path d="m5 12.5 4.1 4.1L19 6.8" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 1.8" />
    </>
  ),
  "external-link": (
    <>
      <path d="M14 5h5v5" />
      <path d="m10 14 9-9" />
      <path d="M19 14.5V19a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h4.5" />
    </>
  ),
  gift: (
    <>
      <path d="M4.5 10h15v9a1 1 0 0 1-1 1h-13a1 1 0 0 1-1-1v-9Z" />
      <path d="M3.8 6.5h16.4V10H3.8z" />
      <path d="M12 6.5V20" />
      <path d="M12 6.5H8.7a2 2 0 1 1 2-2c0 1.1 1.3 2 1.3 2Z" />
      <path d="M12 6.5h3.3a2 2 0 1 0-2-2c0 1.1-1.3 2-1.3 2Z" />
    </>
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M3.8 12h16.4" />
      <path d="M12 3.5c2.1 2.2 3.2 5 3.2 8.5S14.1 18.3 12 20.5C9.9 18.3 8.8 15.5 8.8 12S9.9 5.7 12 3.5Z" />
    </>
  ),
  "heart-handshake": (
    <>
      <path d="M7.5 12.8 5 10.3a2.4 2.4 0 0 1 3.4-3.4l.8.8.8-.8a2.4 2.4 0 0 1 3.4 0" />
      <path d="m9 14.4 2.2 2.1a1.4 1.4 0 0 0 2 0l5.6-5.6a2.4 2.4 0 0 0-3.4-3.4L12 10.9" />
      <path d="m3.5 15.5 3 3 2-2" />
      <path d="m20.5 15.5-3 3-2-2" />
    </>
  ),
  "help-circle": (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M9.8 9.2a2.4 2.4 0 0 1 4.4 1.3c0 1.8-2.2 2-2.2 3.5" />
      <path d="M12 17h.01" />
    </>
  ),
  home: (
    <>
      <path d="m4 11 8-7 8 7" />
      <path d="M6 9.5V19a1 1 0 0 0 1 1h3v-5h4v5h3a1 1 0 0 0 1-1V9.5" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 10.8v5" />
      <path d="M12 7.5h.01" />
    </>
  ),
  "layout-grid": (
    <>
      <rect x="4" y="4" width="6.2" height="6.2" rx="1.4" />
      <rect x="13.8" y="4" width="6.2" height="6.2" rx="1.4" />
      <rect x="4" y="13.8" width="6.2" height="6.2" rx="1.4" />
      <rect x="13.8" y="13.8" width="6.2" height="6.2" rx="1.4" />
    </>
  ),
  mail: (
    <>
      <rect x="4" y="6" width="16" height="12" rx="2" />
      <path d="m5 7.5 7 5 7-5" />
    </>
  ),
  "map-pin": (
    <>
      <path d="M19 10.2c0 5-7 10.3-7 10.3S5 15.2 5 10.2a7 7 0 1 1 14 0Z" />
      <circle cx="12" cy="10.2" r="2.2" />
    </>
  ),
  "message-circle": (
    <>
      <path d="M20 11.5a7.7 7.7 0 0 1-8.2 7.7 8.8 8.8 0 0 1-3.8-.9L4 19.5l1.3-3.7a7.7 7.7 0 1 1 14.7-4.3Z" />
    </>
  ),
  navigation: (
    <>
      <path d="m5 12.5 14-7.5-5.5 14-2-6.5-6.5-2Z" />
    </>
  ),
  phone: (
    <>
      <path d="M7.1 5.2 9 4.3a1.5 1.5 0 0 1 1.9.7l1 2.1a1.5 1.5 0 0 1-.3 1.7l-1 1c.8 1.7 2 3 3.7 3.7l1-1a1.5 1.5 0 0 1 1.7-.3l2.1 1a1.5 1.5 0 0 1 .7 1.9l-.9 1.9c-.5 1.1-1.7 1.7-2.9 1.5-5.2-.9-9.4-5.1-10.3-10.3-.2-1.2.4-2.4 1.5-2.9Z" />
    </>
  ),
  "plus-circle": (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 8v8" />
      <path d="M8 12h8" />
    </>
  ),
  search: (
    <>
      <circle cx="10.8" cy="10.8" r="6.5" />
      <path d="m16 16 4 4" />
    </>
  ),
  send: (
    <>
      <path d="m4 11.8 16-7.3-7.2 16-2-6.6L4 11.8Z" />
      <path d="m10.8 13.9 4.1-4.1" />
    </>
  ),
  "shield-check": (
    <>
      <path d="M12 3.5 19 6v5.2c0 4.4-2.7 7.4-7 9.3-4.3-1.9-7-4.9-7-9.3V6l7-2.5Z" />
      <path d="m8.7 12 2 2 4.6-4.7" />
    </>
  ),
  "shopping-bag": (
    <>
      <path d="M6 8.5h12l-1 11H7L6 8.5Z" />
      <path d="M9 8.5a3 3 0 0 1 6 0" />
    </>
  ),
  sparkles: (
    <>
      <path d="M12 3.5 13.6 8l4.4 1.6-4.4 1.6L12 15.5l-1.6-4.3L6 9.6 10.4 8 12 3.5Z" />
      <path d="m18 15 .7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7.7-2Z" />
      <path d="m5 14 .6 1.6 1.4.6-1.4.6L5 18.4l-.6-1.6-1.4-.6 1.4-.6L5 14Z" />
    </>
  ),
  tags: (
    <>
      <path d="M4.5 10.2V5.5h4.7l9 9a2 2 0 0 1 0 2.8l-1.9 1.9a2 2 0 0 1-2.8 0l-9-9Z" />
      <path d="M8 8h.01" />
      <path d="m13.5 5.5 6.2 6.2a2 2 0 0 1 0 2.8" />
    </>
  ),
  users: (
    <>
      <path d="M16.5 19c0-2.3-2-4-4.5-4s-4.5 1.7-4.5 4" />
      <circle cx="12" cy="9" r="3" />
      <path d="M4.5 17.5c0-1.6 1.2-2.9 3-3.4" />
      <path d="M16.5 14.1c1.8.5 3 1.8 3 3.4" />
      <path d="M6.8 8.3a2.3 2.3 0 0 0 0 4.4" />
      <path d="M17.2 8.3a2.3 2.3 0 0 1 0 4.4" />
    </>
  ),
};
