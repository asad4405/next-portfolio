"use client";

import { Reveal } from "@/components/Reveal";
import { SectionHeading } from "@/components/SectionHeading";
import { DynamicLucideIcon } from "@/components/DynamicIcon";
import { gradientText } from "@/data/portfolio";
import type { ProfileDTO } from "@/lib/homepage-types";

const COLOR_STYLES: Record<string, string> = {
  rose: "bg-rose-500/10 text-rose-500",
  emerald: "bg-emerald-500/10 text-emerald-500",
  indigo: "bg-indigo-500/10 text-indigo-500",
  sky: "bg-sky-500/10 text-sky-500",
  amber: "bg-amber-500/10 text-amber-500",
  fuchsia: "bg-fuchsia-500/10 text-fuchsia-500",
};

const COL_SPAN_CLASSES: Record<number, string> = {
  1: "md:col-span-1",
  2: "md:col-span-2",
  3: "md:col-span-3",
  4: "md:col-span-4",
  5: "md:col-span-5",
  6: "md:col-span-6",
};

export function About({ profile }: { profile: ProfileDTO }) {
  const { about, hero } = profile;
  const card =
    "bg-card group relative overflow-hidden rounded-3xl border p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl";

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="mx-auto w-full max-w-6xl scroll-mt-20 px-6 py-24"
    >
      <SectionHeading
        id="about-heading"
        eyebrow={about.eyebrow || "01 / About"}
        title={about.title}
      />

      <div className="grid gap-4 md:grid-cols-6">
        <Reveal className="md:col-span-4">
          <div className={`${card} h-full`}>
            <div className="absolute -top-16 -right-16 size-48 rounded-full bg-sky-500/10 blur-2xl transition-all duration-500 group-hover:bg-sky-500/20" />
            <p className="relative text-lg leading-relaxed sm:text-xl">
              {about.primaryParagraph.includes(hero.name) ? (
                <>
                  {about.primaryParagraph.split(hero.name)[0]}
                  <strong className={gradientText}>{hero.name}</strong>
                  {about.primaryParagraph
                    .split(hero.name)
                    .slice(1)
                    .join(hero.name)}
                </>
              ) : (
                about.primaryParagraph
              )}
            </p>
            {about.secondaryParagraph && (
              <p className="text-muted-foreground relative mt-4 text-lg leading-relaxed">
                {about.secondaryParagraph}
              </p>
            )}
          </div>
        </Reveal>

        {about.cards.map((item, idx) => {
          const spanClass =
            COL_SPAN_CLASSES[item.colSpan] || "md:col-span-2";
          const iconTint = COLOR_STYLES[item.color] || COLOR_STYLES.sky;
          const isPlane = item.icon === "Plane";

          return (
            <Reveal
              key={`${item.title}-${idx}`}
              delay={(idx % 3) * 100}
              className={spanClass}
            >
              <div className={`${card} h-full`}>
                <div
                  className={`mb-4 grid size-11 place-items-center rounded-2xl ${iconTint}`}
                >
                  <DynamicLucideIcon
                    name={item.icon}
                    className={
                      isPlane
                        ? "size-5 transition-transform duration-500 group-hover:translate-x-2 group-hover:-translate-y-2"
                        : "size-5"
                    }
                  />
                </div>
                <h3 className="font-bold">{item.title}</h3>
                <p className="text-muted-foreground mt-1">{item.value}</p>
              </div>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}

export default About;
