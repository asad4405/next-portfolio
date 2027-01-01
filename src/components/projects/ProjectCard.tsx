import Link from "next/link";
import { ArrowRight, ExternalLink, FolderKanban, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { GitHubIcon } from "@/components/Icons";
import type { ProjectDTO } from "@/services/project.service";

const STATUS_CLASS: Record<ProjectDTO["status"], string> = {
  Completed:
    "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  "In Progress":
    "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400",
  Archived: "border-border bg-muted text-muted-foreground",
};

export function ProjectCard({ project }: { project: ProjectDTO }) {
  return (
    <Card className="group relative flex h-full flex-col gap-0 overflow-hidden rounded-3xl border py-0 ring-0 transition-all duration-300 hover:-translate-y-1 hover:border-sky-500/40 hover:shadow-xl">
      <Link
        href={`/projects/${project.slug}`}
        className="relative block h-48 w-full overflow-hidden border-b bg-linear-to-br from-sky-500/15 via-indigo-500/10 to-fuchsia-500/15"
      >
        {project.coverImage ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={project.coverImage}
            alt={project.title}
            className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex size-full flex-col items-center justify-center gap-2 p-6 text-center">
            <FolderKanban className="size-8 text-sky-500/80" />
            <p className="text-foreground/80 line-clamp-2 text-lg font-extrabold tracking-tight">
              {project.title}
            </p>
          </div>
        )}

        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {project.featured && (
            <Badge className="border-amber-500/40 bg-background/90 text-amber-600 backdrop-blur-md dark:text-amber-400">
              <Sparkles className="size-3" />
              Featured
            </Badge>
          )}
        </div>

        <Badge
          variant="outline"
          className={`absolute top-3 right-3 backdrop-blur-md ${STATUS_CLASS[project.status]}`}
        >
          {project.status}
        </Badge>
      </Link>

      <div className="flex flex-1 flex-col p-6">
        <div className="flex flex-wrap items-center gap-2">
          <Badge
            variant="secondary"
            className="border-sky-500/30 bg-sky-500/10 text-sky-600 dark:text-sky-400"
          >
            {project.category}
          </Badge>
          {project.duration && (
            <span className="text-muted-foreground text-xs font-medium">
              {project.duration}
            </span>
          )}
        </div>

        <Link href={`/projects/${project.slug}`} className="mt-3 block">
          <h3 className="text-foreground line-clamp-1 text-xl font-bold tracking-tight transition-colors group-hover:text-sky-600 dark:group-hover:text-sky-400">
            {project.title}
          </h3>
        </Link>

        <p className="text-muted-foreground mt-2 line-clamp-3 flex-1 text-sm leading-relaxed">
          {project.summary}
        </p>

        {project.techStack.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {project.techStack.slice(0, 4).map((tech) => (
              <span
                key={tech}
                className="bg-muted text-foreground rounded-md border px-2 py-0.5 font-mono text-[11px] font-medium"
              >
                {tech}
              </span>
            ))}
            {project.techStack.length > 4 && (
              <span className="text-muted-foreground px-1.5 py-0.5 font-mono text-[11px]">
                +{project.techStack.length - 4}
              </span>
            )}
          </div>
        )}

        <div className="mt-5 flex items-center justify-between gap-2 border-t pt-4">
          <div className="flex items-center gap-2">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:bg-muted text-foreground inline-flex h-8 items-center gap-1 rounded-full border px-3 text-xs font-medium transition-colors"
                aria-label={`Live demo of ${project.title}`}
              >
                <ExternalLink className="size-3.5" />
                Live
              </a>
            )}
            {project.repoUrl && (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:bg-muted text-foreground inline-flex h-8 items-center gap-1 rounded-full border px-3 text-xs font-medium transition-colors"
                aria-label={`Source code of ${project.title}`}
              >
                <GitHubIcon className="size-3.5" />
                Code
              </a>
            )}
          </div>

          <Link
            href={`/projects/${project.slug}`}
            className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-sky-600 dark:text-sky-400"
          >
            Details
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </Card>
  );
}
