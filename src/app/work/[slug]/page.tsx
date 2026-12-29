import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, ArrowRight } from "lucide-react";
import { projectUniverseData as projects } from "@/lib/project-data";
import { Navigation } from "@/components/navigation";
import { ProjectVisual } from "@/components/project-visual";
import { pageMetadata } from "@/lib/site";

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}
type Props = { params: Promise<{ slug: string }> };
async function projectFor({ params }: Props) {
  const { slug } = await params;
  return projects.find((p) => p.slug === slug) ?? notFound();
}
export async function generateMetadata(props: Props) {
  const p = await projectFor(props);
  return pageMetadata(
    `${p.name} — ${p.tag} | Prakash Karekar`,
    p.description,
    p.slug,
  );
}
export default async function CaseStudy(props: Props) {
  const p = await projectFor(props);
  const next = projects[(p.index + 1) % projects.length];
  return (
    <>
      <Navigation />
      <main className={`case-study wrap ${p.slug}`} id="main">
        <div className="case-nav">
          <a href="/#work">
            <ArrowLeft size={17} />
            All selected work
          </a>
          <span className="eyebrow">0{p.index + 1} / 04</span>
        </div>
        <header className="case-head">
          <div>
            <div className="eyebrow">{p.category}</div>
            <h1>
              {p.name}
              <span className="period">.</span>
            </h1>
          </div>
          <p>{p.description}</p>
        </header>
        <ProjectVisual project={p} priority />
        <section className="split section-pad">
          <div>
            <div className="section-label eyebrow">01 / The brief</div>
            <h2>{p.title}</h2>
          </div>
          <div className="narrative">
            <h3>The challenge</h3>
            <p>{p.problem}</p>
            <h3>My contribution</h3>
            <p>{p.contribution}</p>
            <div className="stack">
              {p.stack.map((item) => (
                <span key={item}>{item}</span>
              ))}
            </div>
          </div>
        </section>
        <section className="implementation">
          <h2 className="eyebrow section-label">
            02 / {p.index === 3 ? "Design to deployment" : "System flow"} ·
            Concept illustration
          </h2>
          <ol className="workflow">
            {p.flow.map((step, i) => (
              <li key={step}>
                <span className="eyebrow">0{i + 1}</span>
                {step}
                {i !== 3 && <ArrowRight />}
              </li>
            ))}
          </ol>
          <div className="split">
            {p.decisions.map(([title, body]) => (
              <div key={title}>
                <h3>{title}</h3>
                <p>{body}</p>
              </div>
            ))}
          </div>
        </section>
        <section className="section-pad outcome">
          <h2 className="eyebrow section-label">03 / Outcome</h2>
          {p.slug === "certifypro" ? (
            <>
              <div className="case-numbers">
                <p>
                  <strong>10,000+</strong> certificates generated
                </p>
                <p>
                  <strong>500+</strong> clients served
                </p>
              </div>
              <p className="source">Figures reported in my résumé.</p>
            </>
          ) : (
            <p>{p.outcome}</p>
          )}
          <div className="actions">
            <a
              className="primary"
              href={p.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              Visit live website <ArrowUpRight size={18} />
            </a>
            <a className="text-link" href="/#contact">
              Get in touch <ArrowUpRight size={18} />
            </a>
          </div>
        </section>
        <footer className="next-project">
          <span className="eyebrow">Next project</span>
          <a href={`/work/${next.slug}/`}>
            {next.name}
            <ArrowRight strokeWidth={1.5} />
          </a>
        </footer>
      </main>
    </>
  );
}
