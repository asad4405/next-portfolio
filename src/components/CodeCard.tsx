import type { ProfileDTO } from "@/lib/homepage-types";

export function CodeCard({ data }: { data: ProfileDTO["codeCard"] }) {
  const k = "text-fuchsia-500 dark:text-fuchsia-400";
  const s = "text-emerald-600 dark:text-emerald-400";
  const p = "text-sky-600 dark:text-sky-400";

  return (
    <div className="relative">
      <div className="absolute -inset-2 rounded-3xl bg-linear-to-br from-sky-500/30 via-indigo-500/20 to-fuchsia-500/30 blur-2xl" />
      <div className="bg-card/80 relative overflow-hidden rounded-2xl border shadow-2xl backdrop-blur-md transition-transform duration-500 hover:-translate-y-1 hover:rotate-1">
        <div className="flex items-center gap-2 border-b px-4 py-3">
          <span className="size-3 rounded-full bg-red-400" />
          <span className="size-3 rounded-full bg-amber-400" />
          <span className="size-3 rounded-full bg-emerald-400" />
          <span className="text-muted-foreground ml-3 font-mono text-xs">
            {data.filename || "developer.ts"}
          </span>
        </div>

        <pre className="overflow-x-auto p-5 font-mono text-xs leading-7 sm:text-sm">
          <code>
            <span className={k}>const</span> <span className={p}>developer</span>{" "}
            = {"{"}
            {"\n"}
            {"  "}name: <span className={s}>&quot;{data.name}&quot;</span>,
            {"\n"}
            {"  "}from: <span className={s}>&quot;{data.from}&quot;</span>,{"\n"}
            {"  "}stack: [
            {data.stack.map((item, idx) => (
              <span key={`${item}-${idx}`}>
                <span className={s}>&quot;{item}&quot;</span>
                {idx < data.stack.length - 1 ? ", " : ""}
              </span>
            ))}
            ],{"\n"}
            {"  "}learning: [{"\n"}
            {data.learning.map((item, idx) => (
              <span key={`${item}-${idx}`}>
                {"    "}
                <span className={s}>&quot;{item}&quot;</span>,{"\n"}
              </span>
            ))}
            {"  "}],{"\n"}
            {"  "}goal: <span className={s}>&quot;{data.goal}&quot;</span>,
            {"\n"}
            {data.funFact && (
              <>
                {"  "}funFact:{" "}
                <span className={s}>&quot;{data.funFact}&quot;</span>,{"\n"}
              </>
            )}
            {"}"};
            {data.comment && (
              <>
                {"\n"}
                <span className="text-muted-foreground">{data.comment}</span>
              </>
            )}
          </code>
        </pre>
      </div>
    </div>
  );
}

export default CodeCard;
