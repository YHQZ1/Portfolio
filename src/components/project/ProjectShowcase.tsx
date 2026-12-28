import { Link } from "react-router-dom";
import type { Project } from "../../data/projects";
import ProjectDrawing from "../home/ProjectDrawing";

export default function ProjectShowcase({ projects }: { projects: Project[] }) {
  return (
    <ul className="group/list grid gap-x-8 gap-y-16 pt-4 sm:grid-cols-2 lg:grid-cols-4">
      {projects.map((project) => (
        <li key={project.slug}>
          <Link
            to={`/projects/${project.slug}`}
            state={{ fromProjects: true }}
            className="group flex h-full flex-col text-center transition-opacity duration-500 group-hover/list:not-hover:opacity-40 group-has-focus-visible/list:not-focus-visible:opacity-40"
          >
            <ProjectDrawing
              slug={project.slug}
              className={`h-32 w-full text-(--accent) lg:h-40`}
            />
            <div className="mt-6 flex flex-1 flex-col">
              <h3 className="text-xl leading-[1.3] font-extralight tracking-tight text-fg sm:text-2xl">
                {project.title.split(" | ")[0]}
              </h3>
              <p className="mx-auto mt-3 max-w-md text-sm leading-[1.8] text-muted">
                {project.summary}
              </p>
              <ul className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-faint">
                {project.tags.map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
              </ul>
              <span className="mt-auto flex justify-center pt-5 text-sm text-fg">
                <span className="link-line">Read the write-up</span>
              </span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
