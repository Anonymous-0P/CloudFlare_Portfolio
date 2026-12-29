import { projects } from "@/data/portfolio";
const positions = [
  [-14, -10],
  [0, -17],
  [14, -10],
  [14, 10],
  [0, 17],
  [-14, 10],
];
export const destinations = [
  ...projects.map((p) => ({
    name: p.name,
    href: `/work/${p.slug}/`,
    text: p.description,
  })),
  {
    name: "Experience",
    href: "#experience",
    text: "From cybersecurity at Eyesec to software development at Theta Dynamics.",
  },
  {
    name: "Contact",
    href: "#contact",
    text: "Get in touch with Prakash or download his résumé.",
  },
].map((d, i) => ({ ...d, x: positions[i][0], z: positions[i][1] }));
