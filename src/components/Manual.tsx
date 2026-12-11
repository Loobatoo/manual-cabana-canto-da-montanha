import { useEffect, useState } from "react";
import type { ManualContent } from "../types";
import { Blocks } from "./Blocks";
import { SectionIcon } from "./Icons";

export function Manual({ manual }: { manual: ManualContent }) {
  const ids = manual.sections.map((section) => section.id).join("|");
  const active = useActiveSection(ids);
  const firstId = manual.sections[0]?.id ?? "topo";

  useEffect(() => {
    const link = document.getElementById(`nav-${active}`);
    const scroller = link?.parentElement;
    if (!link || !scroller) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const left = link.offsetLeft - (scroller.clientWidth - link.clientWidth) / 2;
    scroller.scrollTo({ left, behavior: reduce ? "auto" : "smooth" });
  }, [active]);

  return (
    <>
      <a className="skip" href={`#${firstId}`}>
        Pular para o conteúdo
      </a>
      <Hero manual={manual} firstId={firstId} />
      <nav className="nav" aria-label="Seções do manual">
        <div className="nav-inner">
          <a className="brand" href="#topo">
            <span className="brand-short">{manual.property.name}</span>
            <span className="brand-full">
              {manual.property.name} {manual.property.subtitle}
            </span>
          </a>
          <div className="nav-links">
            {manual.sections.map((section) => (
              <a
                key={section.id}
                id={`nav-${section.id}`}
                href={`#${section.id}`}
                aria-current={active === section.id ? "true" : undefined}
              >
                {section.nav}
              </a>
            ))}
          </div>
        </div>
      </nav>
      <main>
        {manual.sections.map((section) => (
          <section key={section.id} id={section.id} className="section" tabIndex={-1}>
            <div className="section-inner">
              <header className="sec-head">
                <span className="sec-ico">
                  <SectionIcon name={section.icon} />
                </span>
                <div>
                  <p className="kicker">{section.kicker ?? section.number}</p>
                  <h2>{section.title}</h2>
                </div>
              </header>
              <Blocks blocks={section.blocks} />
            </div>
          </section>
        ))}
      </main>
      <footer className="site-footer">
        <p>{manual.footer}</p>
      </footer>
    </>
  );
}

function Hero({ manual, firstId }: { manual: ManualContent; firstId: string }) {
  const { property } = manual;
  const [sceneOk, setSceneOk] = useState(true);
  const showPhoto = Boolean(property.scene) && sceneOk;

  return (
    <header className="hero" id="topo">
      <p className="badge">{property.badge}</p>
      <div className="hero-copy">
        <p className="eyebrow">{property.eyebrow}</p>
        <h1>
          {property.name}
          <span>{property.subtitle}</span>
        </h1>
        <div className="hero-rule" />
        <p className="sub">{property.guide}</p>
        <p className="loc">{property.location}</p>
        <a className="hero-cta" href={`#${firstId}`}>
          Ler o guia
        </a>
      </div>
      <div className="hero-scene">
        {showPhoto ? (
          <img
            src={property.scene}
            alt=""
            width={1240}
            height={588}
            onError={() => setSceneOk(false)}
          />
        ) : (
          <Mountains />
        )}
        <p className="tag">{property.tagline}</p>
      </div>
    </header>
  );
}

function Mountains() {
  return (
    <svg
      className="mountains"
      viewBox="0 0 210 130"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
    >
      <circle cx="150" cy="38" r="13" fill="#e9d8a6" opacity="0.9" />
      <path
        d="M0 70 L28 44 L46 58 L72 30 L98 56 L118 42 L146 66 L170 48 L210 72 L210 130 L0 130 Z"
        fill="#4f7459"
        opacity="0.75"
      />
      <path
        d="M0 88 L24 70 L52 84 L80 60 L104 80 L132 66 L160 86 L186 72 L210 84 L210 130 L0 130 Z"
        fill="#3a5c44"
      />
      <path
        d="M0 104 L30 92 L60 102 L92 88 L124 102 L156 92 L188 104 L210 96 L210 130 L0 130 Z"
        fill="#27432f"
      />
      <g fill="#1b3123">
        <path d="M18 130 L18 108 L13 108 L20 96 L15 97 L22 86 L29 97 L24 96 L31 108 L26 108 L26 130 Z" />
        <path d="M40 130 L40 114 L36 114 L42 104 L38 105 L44 95 L50 105 L46 104 L52 114 L48 114 L48 130 Z" />
        <path d="M176 130 L176 110 L171 110 L178 98 L173 99 L180 88 L187 99 L182 98 L189 110 L184 110 L184 130 Z" />
        <path d="M192 130 L192 116 L188 116 L194 106 L190 107 L196 97 L202 107 L198 106 L204 116 L200 116 L200 130 Z" />
        <path d="M96 130 L100 112 L104 112 L106 100 L98 100 L106 90 L100 90 L108 80 L116 90 L110 90 L118 100 L110 100 L112 112 L117 112 L121 130 Z" />
      </g>
    </svg>
  );
}

function useActiveSection(idsKey: string) {
  const [active, setActive] = useState("");

  useEffect(() => {
    const ids = idsKey.split("|").filter(Boolean);

    function update() {
      const nav = document.querySelector(".nav");
      const line = (nav?.getBoundingClientRect().height ?? 56) + 36;
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 8;
      if (atBottom) {
        setActive(ids[ids.length - 1] ?? "");
        return;
      }
      let current = "";
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      setActive(current);
    }

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [idsKey]);

  return active;
}
