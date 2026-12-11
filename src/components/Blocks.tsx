import { useId, useState } from "react";
import type { Block } from "../types";
import { RuleIcon } from "./Icons";
import { Rich } from "./RichText";

const STORAGE_KEY = "cabana-checkout-checks";

export function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <div className="stack">
      {blocks.map((block, index) => (
        <BlockView key={index} block={block} />
      ))}
    </div>
  );
}

function BlockView({ block }: { block: Block }) {
  switch (block.type) {
    case "p":
      return (
        <p className={block.variant === "lead" ? "lead" : block.variant === "sug" ? "sug-line" : undefined}>
          <Rich parts={block.parts} />
        </p>
      );
    case "note":
      return (
        <aside className="callout note">
          <Rich parts={block.parts} />
        </aside>
      );
    case "tip":
      return (
        <aside className="callout tip">
          <Rich parts={block.parts} />
        </aside>
      );
    case "warn":
      return (
        <aside className="callout warn">
          <Rich parts={block.parts} />
        </aside>
      );
    case "signoff":
      return (
        <p className="signoff">
          <span className="sign">
            <Rich parts={block.parts} />
          </span>
          {block.extra ? (
            <span className="signoff-extra">
              <Rich parts={block.extra} />
            </span>
          ) : null}
        </p>
      );
    case "cards":
      return (
        <ul className="info-grid">
          {block.items.map((item) => (
            <li className="card" key={item.k}>
              <p className="k">{item.k}</p>
              <p className="v">
                <Rich parts={item.v} />
              </p>
              {item.d ? (
                <p className="d">
                  {item.dHref ? (
                    <a href={item.dHref}>
                      <Rich parts={item.d} />
                    </a>
                  ) : (
                    <Rich parts={item.d} />
                  )}
                </p>
              ) : null}
            </li>
          ))}
        </ul>
      );
    case "facts":
      return (
        <div className="card facts">
          {block.title ? <h3>{block.title}</h3> : null}
          {block.rows.map((row) => (
            <p key={row.label}>
              <strong>{row.label}</strong> <Rich parts={row.value} />
            </p>
          ))}
        </div>
      );
    case "steps":
      return (
        <ol className="steps">
          {block.items.map((parts, index) => (
            <li key={index}>
              <span className="step-n" aria-hidden="true">
                {index + 1}
              </span>
              <p>
                <Rich parts={parts} />
              </p>
            </li>
          ))}
        </ol>
      );
    case "amenities":
      return (
        <ul className="amen-grid">
          {block.items.map((item) => (
            <li className="card amen" key={item.title}>
              <p className="amen-title">{item.title}</p>
              <p>{item.text}</p>
            </li>
          ))}
        </ul>
      );
    case "howto":
      return (
        <div>
          {block.title ? <h3>{block.title}</h3> : null}
          <ul className="howto-grid">
            {block.items.map((item) => (
              <li className="card" key={item.k}>
                <p className="k">{item.k}</p>
                <p>
                  <Rich parts={item.body} />
                </p>
                {item.sug ? <p className="sug-line">{item.sug}</p> : null}
              </li>
            ))}
          </ul>
        </div>
      );
    case "rules":
      return (
        <ul className="rules-grid">
          {block.items.map((item) => (
            <li className="card rule" key={item.title}>
              <span className="rule-ico">
                <RuleIcon name={item.icon} />
              </span>
              <span>
                <strong>{item.title}</strong>
                {item.text ? <span className="rule-text">{item.text}</span> : null}
              </span>
            </li>
          ))}
        </ul>
      );
    case "checks":
      return <Checklist items={block.items} />;
    case "table":
      return <DataTable block={block} />;
    case "emergency":
      return (
        <ul className="emerg-grid">
          {block.items.map((item) => (
            <li key={item.tel}>
              <a className="emerg" href={`tel:${item.tel}`}>
                <span className="emerg-n">{item.number}</span>
                <span className="emerg-l">{item.label}</span>
              </a>
            </li>
          ))}
        </ul>
      );
    case "toc":
      return (
        <nav className="toc" aria-label={block.title ?? "Sumário"}>
          {block.title ? <h3>{block.title}</h3> : null}
          <ol>
            {block.items.map((item) => (
              <li key={item.id}>
                <a href={`#${item.id}`}>
                  <span className="toc-n">{item.n}</span>
                  <span className="toc-t">{item.title}</span>
                  <span className="toc-p">{item.page}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
      );
    default: {
      const unreachable: never = block;
      return unreachable;
    }
  }
}

function DataTable({ block }: { block: Extract<Block, { type: "table" }> }) {
  const titleId = useId();
  return (
    <div className="table-block">
      {block.title ? <h3 id={titleId}>{block.title}</h3> : null}
      <div className="table-scroll">
        <table aria-labelledby={block.title ? titleId : undefined}>
          <thead>
            <tr>
              {block.headers.map((header) => (
                <th key={header} scope="col">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.rows.map((row, rowIndex) => (
              <tr key={rowIndex}>
                {row.cells.map((cell, cellIndex) => (
                  <td key={cellIndex}>
                    <span className="cell-label">{block.headers[cellIndex]}</span>
                    <Rich parts={cell} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Checklist({ items }: { items: Extract<Block, { type: "checks" }>["items"] }) {
  const [checked, setChecked] = useState<boolean[]>(() => readChecks(items.length));

  function toggle(index: number) {
    setChecked((current) => {
      const next = items.map((_, itemIndex) =>
        itemIndex === index ? !current[itemIndex] : Boolean(current[itemIndex]),
      );
      try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        /* navegador sem armazenamento: o checklist segue só nesta visita */
      }
      return next;
    });
  }

  return (
    <ul className="checks">
      {items.map((item, index) => (
        <li key={index}>
          <label className={item.suggested ? "check is-sug" : "check"}>
            <input
              type="checkbox"
              checked={Boolean(checked[index])}
              onChange={() => toggle(index)}
            />
            <span className="check-text">
              <Rich parts={item.parts} />
            </span>
          </label>
        </li>
      ))}
    </ul>
  );
}

function readChecks(length: number): boolean[] {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    const values = Array.isArray(parsed) ? parsed : [];
    return Array.from({ length }, (_, index) => values[index] === true);
  } catch {
    return Array.from({ length }, () => false);
  }
}
