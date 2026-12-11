import type { Inline } from "../types";

export function Rich({ parts }: { parts: Inline[] }) {
  return (
    <>
      {parts.map((part, index) => (
        <InlineView key={index} part={part} />
      ))}
    </>
  );
}

function InlineView({ part }: { part: Inline }) {
  if (typeof part === "string") return part;
  if ("br" in part) return <br />;
  if ("ph" in part) {
    return (
      <mark className="ph">
        <span className="sr-only">Campo para o anfitrião preencher: </span>
        {part.ph}
      </mark>
    );
  }
  if ("b" in part) return <strong>{part.b}</strong>;
  if ("sug" in part) return <em className="sug">{part.sug}</em>;
  if ("tel" in part) {
    return <a href={`tel:${part.tel}`}>{part.label}</a>;
  }
  return (
    <a href={part.href} target="_blank" rel="noopener noreferrer">
      {part.label}
      <span className="sr-only"> (abre em nova aba)</span>
    </a>
  );
}
