import Link from "next/link";
import { ArrowRight, FolderKanban } from "lucide-react";
import { Reveal } from "@/components/Reveal";
import { SectionHeading } from "@/components/SectionHeading";
import { ProjectCard } from "@/components/projects/ProjectCard";
import type { ProjectDTO } from "@/services/project.service";

export function ProjectSection({ projects }: { projects: ProjectDTO[] }) {
  if (projects.length === 0) {
    return null;
  }

  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="mx-auto w-full max-w-6xl scroll-mt-20 px-6 py-24"
    >
      <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
        <SectionHeading
          id="projects-heading"
          eyebrow="03 / Projects"
          title="Featured Projects & Selected Work"
        />
        <Link
          href="/projects"
          className="bg-card hover:bg-accent group inline-flex h-11 shrink-0 items-center gap-2 rounded-full border px-5 text-sm font-semibold transition-all hover:-translate-y-0.5"
        >
          <FolderKanban className="size-4 text-sky-500" />
          View All Projects
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {projects.map((project, i) => (
          <Reveal key={project._id} delay={i * 100}>
            <ProjectCard project={project} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export default ProjectSection;
