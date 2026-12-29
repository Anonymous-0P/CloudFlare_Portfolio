import { projects } from "@/data/portfolio";
const editorial = [
  {
    title: "A mobile link to the fleet",
    tag: "Backend & mobile",
    visual: "Illustration of a vehicle on a route linking locations",
    problem:
      "A logistics team needed to manage vehicles, users and day-to-day operations from a Flutter app. Each mobile action had to reach the right part of the backend.",
    decisions: [
      [
        "Connect mobile workflows",
        "I built REST APIs with Django REST Framework for vehicle management, user operations and logistics workflows. I then integrated those APIs with the Flutter client.",
      ],
      [
        "Separate environments",
        "I deployed the backend on a Linux VPS with Nginx and Gunicorn. Environment isolation kept production configuration separate.",
      ],
    ],
  },
  {
    title: "From attendance to reporting",
    tag: "Full-stack development",
    visual:
      "Illustrative attendance dial with three tracks for the internship roles",
    problem:
      "An internship programme needs both individual attendance records and a wider view of participation. Interns, supervisors and administrators each need a different level of access.",
    decisions: [
      [
        "Design around roles",
        "I built the platform around three roles and implemented a secure administration panel. Access depends on a person’s role in the programme.",
      ],
      [
        "Make attendance useful",
        "I connected attendance tracking with analytics and reporting dashboards, then deployed the full-stack application to production.",
      ],
    ],
  },
  {
    title: "Certificates by the batch",
    tag: "Document automation",
    visual:
      "Conceptual stack of certificate templates with a seal and verification mark",
    problem:
      "Clients needed to issue certificates in bulk while keeping their own designs. Recipients also needed a way to check the documents they received.",
    decisions: [
      [
        "Separate design from generation",
        "I designed customizable templates backed by Django. A client’s layout could be applied across a batch of certificates.",
      ],
      [
        "Carry verification into the document",
        "I worked on bulk generation and QR verification. The platform supports export so certificates can be distributed and checked after generation.",
      ],
    ],
  },
  {
    title: "Industrial work on any screen",
    tag: "Responsive web design",
    visual:
      "Merlin Hydraulics homepage with a truck unloading at an industrial facility",
    problem:
      "Merlin Hydraulics needed a business website that could present industrial equipment on a desktop and still be easy to browse on a phone.",
    decisions: [
      [
        "Frame the equipment",
        "I designed the responsive interface around the company’s industrial work. The homepage pairs a view of machinery with paths to explore products or make an enquiry.",
      ],
      [
        "Prepare for launch",
        "I optimized the website’s performance for business use and deployed the finished site.",
      ],
    ],
  },
];
export const projectUniverseData = projects.map((p, index) => ({
  ...p,
  ...editorial[index],
  index,
}));
export type ProjectUniverseData = (typeof projectUniverseData)[number];
