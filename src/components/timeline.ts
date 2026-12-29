import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger);
export function runMotion(progress: { current: number }) {
  const media = gsap.matchMedia();
  media.add("(prefers-reduced-motion: no-preference)", () => {
    gsap.to(progress, {
      current: 1,
      ease: "none",
      scrollTrigger: {
        trigger: ".hero",
        start: "top top",
        end: "bottom top",
        scrub: 0.35,
      },
    });
    gsap.fromTo(
      ".timeline-line",
      { scaleY: 0 },
      {
        scaleY: 1,
        ease: "none",
        scrollTrigger: {
          trigger: ".timeline",
          start: "top 76%",
          end: "bottom 55%",
          scrub: true,
        },
      },
    );
    gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
      gsap.from(el, {
        y: 22,
        duration: 0.75,
        ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 96%", once: true },
        clearProps: "transform",
      });
    });
    gsap.utils.toArray<HTMLElement>(".art-mask").forEach((el) => {
      gsap.from(el, {
        clipPath: "inset(0 0 9% 0)",
        duration: 0.85,
        ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 94%", once: true },
        clearProps: "clipPath",
      });
    });
  });
  return () => media.revert();
}
