import { World } from "@/components/world";
import { ArrowDown, ArrowUp, ArrowUpRight, Download } from "lucide-react";
import { profile, technologies, certifications } from "@/data/portfolio";
import { Navigation, Logo } from "@/components/navigation";
import { MotionShell } from "@/components/motion-shell";
import { HeroCore } from "@/components/hero-core";
import { ProjectUniverse } from "@/components/project-universe";
import { Engineering } from "@/components/engineering";
import { SecuritySignal } from "@/components/security";
import { CopyEmail, LocalTime } from "@/components/contact";
import { origin, pageMetadata } from "@/lib/site";

export const metadata = pageMetadata(
  "Prakash Karekar — Software Developer in Bengaluru",
  "Explore Prakash Karekar’s work in backend engineering, REST APIs, Flutter integration, cloud deployment and cybersecurity, including Rotra Logistics and CertifyPro.",
);
const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  jobTitle: "Software Developer",
  url: origin + "/",
  sameAs: [profile.linkedin],
  address: {
    "@type": "PostalAddress",
    addressLocality: "Bengaluru",
    addressCountry: "IN",
  },
  knowsAbout: [
    "Backend engineering",
    "REST APIs",
    "Mobile integration",
    "Cloud deployment",
    "Cybersecurity",
  ],
};
const achievements = [
  ["10,000+", "Certificates generated", "CertifyPro"],
  ["500+", "Clients served", "CertifyPro"],
  ["14M+", "Compromised records supported", "Eyesec"],
  ["12+", "Technical workshops delivered", "Across India"],
];
const roles = [
  ["Tech Team Lead", "BelPy 2024 International Python Conference"],
  ["Technical Head", "AITM ACM Student Chapter"],
  ["Karnataka Regional Student Coordinator", "ACM India Council"],
  [
    "Invited technical talks",
    "Bagalkot Engineering College and HSIT Nidasoshi",
  ],
];
function Hero() {
  return (
    <section className="hero wrap" aria-label="Introduction">
      <div className="hero-content">
        <div className="hero-copy">
          <div className="hero-kicker eyebrow">Software developer</div>
          <h1 aria-label="Building what happens behind the screen.">
            {["BUILDING", "WHAT HAPPENS", "BEHIND THE", "SCREEN"].map(
              (line, i) => (
                <span key={line} className="hero-line">
                  <span>
                    {line}
                    {i === 3 && <span className="period">.</span>}
                  </span>{" "}
                </span>
              ),
            )}
          </h1>
          <p className="hero-intro">
            I’m <strong>Prakash Karekar</strong>, a software developer building
            backend systems, connected applications, and reliable production
            infrastructure.
          </p>
          <div className="actions">
            <a className="primary" href="#work">
              Explore selected work <ArrowDown size={18} />
            </a>
            <a className="text-link" href="#contact">
              Get in touch <ArrowUpRight size={17} />
            </a>
          </div>
        </div>
        <HeroCore />
      </div>
      <div className="hero-footer eyebrow">
        <a href="#work">
          <ArrowDown size={16} />
          Scroll to explore
        </a>
        <World />
        <LocalTime />
      </div>
    </section>
  );
}
function Experience() {
  return (
    <section id="experience" className="wrap section-pad">
      <div className="eyebrow section-label">03 / Experience</div>
      <div className="split">
        <h2 data-reveal>
          In production<span className="period">.</span>
        </h2>
        <div className="timeline">
          <div className="timeline-line" />
          <article>
            <span className="eyebrow">APR 2025 — PRESENT</span>
            <h3>Theta Dynamics Pvt. Ltd.</h3>
            <span className="role">Software Developer</span>
            <p>
              Developing and maintaining Django and Node.js backend services for
              production client applications.
            </p>
            <ul>
              <li>
                Built <a href="/work/rotra-logistics/">Rotra Logistics</a> APIs
                and integrated a Flutter mobile application.
              </li>
              <li>
                Designed and deployed the{" "}
                <a href="/work/merlin-hydraulics/">Merlin Hydraulics</a>{" "}
                business website.
              </li>
              <li>
                Managed Linux VPS deployments, Nginx/Gunicorn, environments,
                logs, and production troubleshooting.
              </li>
              <li>
                Improved deployment workflows through process documentation and
                structured debugging.
              </li>
            </ul>
          </article>
          <article>
            <span className="eyebrow">SEP 2024 — MAR 2025</span>
            <h3>Eyesec Cybersecurity Solutions</h3>
            <span className="role">Cybersecurity Intern</span>
            <p>
              Built practical security tooling, from compromised-credential
              lookups to network-level analysis.
            </p>
            <ul>
              <li>
                Developed breach detection tooling supporting 14M+ compromised
                password records.
              </li>
              <li>Built a Python entropy-based password strength engine.</li>
              <li>
                Integrated Nmap and Wireshark for vulnerability assessment.
              </li>
              <li>
                Reported approximately 60% less audit effort and 30% better
                compliance reporting accuracy.
              </li>
            </ul>
          </article>
        </div>
      </div>
    </section>
  );
}
function Background() {
  return (
    <>
      <section className="wrap section-pad impact">
        <h2 className="eyebrow section-label">05 / Impact and leadership</h2>
        <div className="metrics" data-reveal>
          {achievements.map(([value, title, context]) => (
            <div key={value}>
              <strong data-count={value}>{value}</strong>
              <p>{title}</p>
              <span>{context}</span>
            </div>
          ))}
        </div>
        <p className="source">Figures reported in my résumé.</p>
        <div className="split leadership">
          <h3>In the community</h3>
          <dl>
            {roles.map(([role, org]) => (
              <div key={role}>
                <dt>{role}</dt>
                <dd>{org}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
      <section className="background">
        <div className="wrap section-pad">
          <h2 className="eyebrow section-label">06 / Toolkit and education</h2>
          <div className="split">
            <div>
              <h3>Technologies</h3>
              <dl>
                {technologies.map(([group, ...tools]) => (
                  <div key={group}>
                    <dt>{group}</dt>
                    <dd>
                      {tools.map((tool, i) => (
                        <span key={tool}>
                          {i > 0 ? " · " : ""}
                          {tool === "Django" ||
                          tool === "Django REST Framework" ? (
                            <a
                              href={
                                tool === "Django"
                                  ? "/work/certifypro/"
                                  : "/work/rotra-logistics/"
                              }
                            >
                              {tool}
                            </a>
                          ) : (
                            tool
                          )}
                        </span>
                      ))}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
            <div>
              <h3>B.E. Computer Science &amp; Engineering</h3>
              <p>Angadi Institute of Technology and Management</p>
              <strong>8.7 / 10 CGPA</strong>
              <h4>Certifications listed in my résumé</h4>
              <ul>
                {certifications.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
function Contact() {
  return (
    <footer className="contact wrap" id="contact">
      <div className="eyebrow section-label">07 / Contact</div>
      <div className="closing">
        <h2 data-reveal>
          LET’S BUILD
          <br />
          WHAT’S NEXT<span className="period">.</span>
        </h2>
        <img
          width="1296"
          height="1080"
          alt=""
          loading="lazy"
          src="/core/assembled.webp"
        />
      </div>
      <div className="contact-actions">
        <div className="email">
          <a href={"mailto:" + profile.email}>
            <span id="address">{profile.email}</span>
            <ArrowUpRight />
          </a>
          <CopyEmail />
        </div>
        <a
          href={profile.linkedin}
          className="text-link"
          target="_blank"
          rel="noopener noreferrer"
        >
          LinkedIn <ArrowUpRight size={18} />
        </a>
        <a className="text-link" href="/Prakash-Karekar.pdf" download>
          Résumé <Download size={17} />
        </a>
      </div>
      <div className="footer-bar eyebrow">
        <span>
          <Logo />© {new Date().getFullYear()} {profile.name}
        </span>
        <LocalTime />
        <a href="#main">
          Back to top <ArrowUp size={17} />
        </a>
      </div>
    </footer>
  );
}
export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(person).replace(/</g, "\\u003c"),
        }}
      />
      <Navigation />
      <MotionShell>
        <main id="main">
          <Hero />
          <ProjectUniverse />
          <Engineering />
          <Experience />
          <SecuritySignal />
          <Background />
        </main>
        <Contact />
      </MotionShell>
    </>
  );
}
