import type { ReactNode } from "react";
import type { RuleIcon, SectionIcon } from "../types";

function Glyph({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      {children}
    </svg>
  );
}

export function SectionIcon({ name }: { name: SectionIcon }) {
  switch (name) {
    case "home":
      return (
        <Glyph>
          <path d="M3 11l9-7 9 7" />
          <path d="M5 10v10h14V10" />
          <path d="M10 20v-6h4v6" />
        </Glyph>
      );
    case "clock":
      return (
        <Glyph>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </Glyph>
      );
    case "key":
      return (
        <Glyph>
          <circle cx="8" cy="14" r="4" />
          <path d="M11 11l9-9" />
          <path d="M17 5l2 2" />
          <path d="M15 7l2 2" />
        </Glyph>
      );
    case "peak":
      return (
        <Glyph>
          <path d="M3 20L9 8l4 7 2-3 6 8z" />
          <circle cx="17" cy="6" r="2" />
        </Glyph>
      );
    case "rules":
      return (
        <Glyph>
          <path d="M9 4h6l1 3h3v13H5V7h3z" />
          <path d="M9 12l2 2 4-4" />
        </Glyph>
      );
    case "check":
      return (
        <Glyph>
          <path d="M4 12l5 5L20 6" />
        </Glyph>
      );
    case "pin":
      return (
        <Glyph>
          <path d="M12 21s-6-5.3-6-10a6 6 0 0 1 12 0c0 4.7-6 10-6 10z" />
          <circle cx="12" cy="11" r="2.2" />
        </Glyph>
      );
    case "alert":
      return (
        <Glyph>
          <path d="M12 3l9 16H3z" />
          <path d="M12 9v4" />
          <path d="M12 16.5v.5" />
        </Glyph>
      );
    case "heart":
      return (
        <Glyph>
          <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />
        </Glyph>
      );
  }
}

export function RuleIcon({ name }: { name: RuleIcon }) {
  switch (name) {
    case "guests":
      return (
        <Glyph>
          <circle cx="9" cy="8" r="3" />
          <path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" />
          <circle cx="17" cy="9" r="2.5" />
          <path d="M16 14.2c2.9.4 5 2.8 5 5.8" />
        </Glyph>
      );
    case "no-pets":
      return (
        <Glyph>
          <circle cx="12" cy="12" r="9" />
          <path d="M6 6l12 12" />
        </Glyph>
      );
    case "no-smoke":
      return (
        <Glyph>
          <circle cx="12" cy="12" r="9" />
          <path d="M6 6l12 12" />
          <path d="M8 14h7v2H8z" />
        </Glyph>
      );
    case "quiet":
      return (
        <Glyph>
          <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" />
        </Glyph>
      );
    case "no-party":
      return (
        <Glyph>
          <circle cx="12" cy="12" r="9" />
          <path d="M6 6l12 12" />
          <path d="M9 15l1.5-5 4 1.5z" />
        </Glyph>
      );
    case "no-photo":
      return (
        <Glyph>
          <circle cx="12" cy="12" r="9" />
          <path d="M6 6l12 12" />
          <path d="M8 9h8v6H8z" />
        </Glyph>
      );
    case "lock":
      return (
        <Glyph>
          <circle cx="8" cy="14" r="4" />
          <path d="M11 11l9-9" />
        </Glyph>
      );
    case "no-candle":
      return (
        <Glyph>
          <path d="M12 3c1 3 4 4.5 4 8a4 4 0 0 1-8 0c0-1.5.6-2.5 1.3-3.4C9.6 9 11 8 12 3z" />
          <path d="M4 20h16" />
        </Glyph>
      );
  }
}
