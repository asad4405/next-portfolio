import type { ReactNode } from "react";

function isSafeUrl(raw: string): boolean {
  const value = raw.trim();
  return (
    value.startsWith("/") ||
    value.startsWith("#") ||
    /^https?:\/\//i.test(value) ||
    /^mailto:/i.test(value)
  );
}

function renderInline(text: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const pattern =
    /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*|!\[[^\]]*\]\([^)]+\)|\[[^\]]+\]\([^)]+\))/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];

    if (token.startsWith("`") && token.endsWith("`")) {
      nodes.push(
        <code
          key={key++}
          className="bg-muted rounded-md border px-1.5 py-0.5 font-mono text-[0.875em] text-sky-600 dark:text-sky-400"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith("**") && token.endsWith("**")) {
      nodes.push(
        <strong key={key++} className="text-foreground font-bold">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith("*") && token.endsWith("*")) {
      nodes.push(
        <em key={key++} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    } else if (token.startsWith("![")) {
      const m = /^!\[([^\]]*)\]\(([^)]+)\)$/.exec(token);
      if (m && isSafeUrl(m[2])) {
        nodes.push(
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            key={key++}
            src={m[2].trim()}
            alt={m[1]}
            className="my-4 w-full rounded-2xl border object-cover"
          />
        );
      } else {
        nodes.push(token);
      }
    } else if (token.startsWith("[")) {
      const m = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
      if (m && isSafeUrl(m[2])) {
        const external = /^https?:\/\//i.test(m[2].trim());
        nodes.push(
          <a
            key={key++}
            href={m[2].trim()}
            target={external ? "_blank" : undefined}
            rel={external ? "noopener noreferrer" : undefined}
            className="font-medium text-sky-600 underline decoration-sky-500/40 underline-offset-4 transition-colors hover:decoration-sky-500 dark:text-sky-400"
          >
            {m[1]}
          </a>
        );
      } else {
        nodes.push(token);
      }
    }

    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

export function BlogContent({ content }: { content: string }) {
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  let i = 0;
  let key = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Fenced code block
    if (trimmed.startsWith("```")) {
      const lang = trimmed.slice(3).trim();
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i += 1;
      }
      i += 1; // skip closing fence
      blocks.push(
        <div
          key={key++}
          className="my-6 overflow-hidden rounded-2xl border bg-slate-950 text-slate-100 shadow-lg"
        >
          {lang && (
            <div className="border-b border-white/10 px-4 py-2 font-mono text-xs uppercase tracking-wider text-slate-400">
              {lang}
            </div>
          )}
          <pre className="overflow-x-auto p-5 font-mono text-sm leading-relaxed">
            <code>{codeLines.join("\n")}</code>
          </pre>
        </div>
      );
      continue;
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,})$/.test(trimmed)) {
      blocks.push(<hr key={key++} className="my-8 border-border" />);
      i += 1;
      continue;
    }

    // Headings
    if (trimmed.startsWith("### ")) {
      blocks.push(
        <h3
          key={key++}
          className="text-foreground mt-8 mb-3 text-xl font-bold tracking-tight sm:text-2xl"
        >
          {renderInline(trimmed.slice(4))}
        </h3>
      );
      i += 1;
      continue;
    }
    if (trimmed.startsWith("## ")) {
      blocks.push(
        <h2
          key={key++}
          className="text-foreground mt-10 mb-4 text-2xl font-extrabold tracking-tight sm:text-3xl"
        >
          {renderInline(trimmed.slice(3))}
        </h2>
      );
      i += 1;
      continue;
    }
    if (trimmed.startsWith("# ")) {
      blocks.push(
        <h2
          key={key++}
          className="text-foreground mt-10 mb-4 text-3xl font-extrabold tracking-tight"
        >
          {renderInline(trimmed.slice(2))}
        </h2>
      );
      i += 1;
      continue;
    }

    // Blockquote
    if (trimmed.startsWith("> ")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith("> ")) {
        quoteLines.push(lines[i].trim().slice(2));
        i += 1;
      }
      blocks.push(
        <blockquote
          key={key++}
          className="text-muted-foreground my-6 rounded-r-2xl border-l-4 border-sky-500 bg-sky-500/5 px-5 py-4 text-base italic leading-relaxed"
        >
          {renderInline(quoteLines.join(" "))}
        </blockquote>
      );
      continue;
    }

    // Unordered list
    if (/^[-*]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ""));
        i += 1;
      }
      blocks.push(
        <ul
          key={key++}
          className="text-foreground/90 my-5 list-disc space-y-2 pl-6 text-base leading-relaxed sm:text-lg"
        >
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ul>
      );
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
        i += 1;
      }
      blocks.push(
        <ol
          key={key++}
          className="text-foreground/90 my-5 list-decimal space-y-2 pl-6 text-base leading-relaxed sm:text-lg"
        >
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ol>
      );
      continue;
    }

    // Standalone image line
    if (/^!\[[^\]]*\]\([^)]+\)$/.test(trimmed)) {
      blocks.push(<div key={key++}>{renderInline(trimmed)}</div>);
      i += 1;
      continue;
    }

    // Paragraph (combine contiguous normal lines)
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !lines[i].trim().startsWith("#") &&
      !lines[i].trim().startsWith("```") &&
      !lines[i].trim().startsWith("> ") &&
      !/^[-*]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim()) &&
      !/^(-{3,}|\*{3,})$/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i += 1;
    }

    blocks.push(
      <p
        key={key++}
        className="text-foreground/90 my-4 text-base leading-8 sm:text-lg"
      >
        {renderInline(paraLines.join(" "))}
      </p>
    );
  }

  return <article className="max-w-none">{blocks}</article>;
}
