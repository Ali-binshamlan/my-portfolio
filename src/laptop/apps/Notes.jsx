import { projects } from "../../components/MyProjectsData";

export default function Notes() {
  return (
    <div className="thin-scroll flex-1 min-h-0 overflow-y-auto flex" data-ali="note">
      {/* m-auto يوسّط المحتوى بدون أن يقصّ أعلاه عند ضيق الشاشة */}
      <div className="m-auto w-full grid grid-cols-1 md:grid-cols-[19rem_1fr] gap-4 md:gap-14 p-5 md:px-14 md:py-8">
      <img src="/profile.jpg" alt="Ali Bin Shamlan" className="w-24 md:w-full aspect-square md:aspect-[0.82] object-cover object-[50%_15%] rounded-lg" />
      <div className="self-center">
        <h2 className="font-display text-[1.75rem] md:text-[3.1rem] leading-[1.02]">Three years of shipping web apps</h2>
        <p className="mt-3 md:mt-5 text-[1rem] md:text-[1.3rem] leading-relaxed">
          Software Engineer with 3+ years of experience building production-level web applications. I have delivered AI platforms, admin dashboards, and consumer websites for clients remotely and in a full-time role at an environmental consulting firm.
        </p>
        <dl className="mt-4 md:mt-7 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1.5 text-[1rem] md:text-[1.15rem]">
          <dt className="text-ink/70">Based in</dt>
          <dd className="font-medium">Riyadh, Saudi Arabia</dd>
          <dt className="text-ink/70">Main stack</dt>
          <dd className="font-medium">Next.js, React, TypeScript</dd>
          <dt className="text-ink/70">Projects here</dt>
          <dd className="font-medium">{projects.length}</dd>
        </dl>
      </div>
      </div>
    </div>
  );
}
