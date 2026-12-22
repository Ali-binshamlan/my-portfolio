import { projects } from "../../components/MyProjectsData";
import { useOS } from "../system";

export default function ProjectsPage() {
  const { go } = useOS();
  return (
    <div className="thin-scroll h-full overflow-y-auto px-4 md:px-9 py-4 md:py-5 flex flex-col">
      <h1 className="font-display text-[1.9rem] md:text-[2.2rem] leading-none">Projects</h1>
      <ul className="mt-4 md:my-auto grid grid-cols-2 md:grid-cols-5 gap-x-3 gap-y-4 md:gap-x-6 md:gap-y-5">
        {projects.map((p) => (
          <li key={p.id}>
            <button data-ali={`card-${p.id}`} onClick={() => go(`/projects/${p.id}`)} className="group block w-full text-left rounded-lg">
              <span className="block overflow-hidden rounded-lg ring-1 ring-line aspect-[1.62] md:aspect-[1.72] bg-chrome">
                <img src={`/shots/${p.id}-thumb.webp`} alt="" draggable={false} className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105" />
              </span>
              <span className="mt-1.5 block font-semibold leading-snug truncate group-hover:underline underline-offset-4 decoration-2 decoration-clay">{p.title.replace(" Dashboard", "")}</span>
              <span className="block text-[0.85rem] md:text-[0.9rem] leading-snug text-ink/70">{p.category}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
