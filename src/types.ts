/** Modelo reutilizável do manual. Outro anfitrião troca os dados, não o layout. */

export type Inline =
  | string
  | { br: true }
  | { ph: string }
  | { b: string }
  | { sug: string }
  | { tel: string; label: string }
  | { href: string; label: string };

export type SectionIcon =
  | "home"
  | "clock"
  | "key"
  | "peak"
  | "rules"
  | "check"
  | "pin"
  | "alert"
  | "heart";

export type RuleIcon =
  | "guests"
  | "no-pets"
  | "no-smoke"
  | "quiet"
  | "no-party"
  | "no-photo"
  | "lock"
  | "no-candle";

export type Block =
  | { type: "p"; variant?: "lead" | "sug"; parts: Inline[] }
  | { type: "note" | "tip" | "warn"; parts: Inline[] }
  | { type: "signoff"; parts: Inline[]; extra?: Inline[] }
  | {
      type: "cards";
      items: { k: string; v: Inline[]; d?: Inline[]; dHref?: string }[];
    }
  | { type: "facts"; title?: string; rows: { label: string; value: Inline[] }[] }
  | { type: "steps"; items: Inline[][] }
  | { type: "amenities"; items: { title: string; text: string }[] }
  | {
      type: "howto";
      title?: string;
      items: { k: string; body: Inline[]; sug?: string }[];
    }
  | { type: "rules"; items: { icon: RuleIcon; title: string; text?: string }[] }
  | { type: "checks"; items: { parts: Inline[]; suggested?: boolean }[] }
  | {
      type: "table";
      title?: string;
      headers: string[];
      rows: { cells: Inline[][] }[];
    }
  | { type: "emergency"; items: { tel: string; number: string; label: string }[] }
  | {
      type: "toc";
      title?: string;
      items: { id: string; n: string; title: string; page: string }[];
    };

export interface Section {
  id: string;
  nav: string;
  /** Número curto, como "02". A capa de boas-vindas pode omitir. */
  number?: string;
  /** Texto acima do título. Se faltar, o layout usa `number`. */
  kicker?: string;
  title: string;
  icon: SectionIcon;
  blocks: Block[];
}

export interface ManualContent {
  property: {
    badge: string;
    eyebrow: string;
    name: string;
    subtitle: string;
    guide: string;
    location: string;
    tagline: string;
    /** Ilustração da paisagem, opcional. Sem ela, o hero desenha as montanhas. */
    scene?: string;
  };
  sections: Section[];
  footer: string;
}
