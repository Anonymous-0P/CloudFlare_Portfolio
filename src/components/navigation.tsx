"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, X } from "lucide-react";
import { mark } from "@/lib/mark";
import { profile } from "@/data/portfolio";

const links = [
  ["work", "Selected work"],
  ["about", "Approach"],
  ["experience", "Experience"],
  ["contact", "Let’s talk"],
];
export function Logo() {
  return (
    <svg
      width="52"
      height="32"
      viewBox="0 0 53 32"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d={mark} fillRule="evenodd" />
    </svg>
  );
}
export function Navigation() {
  const [active, setActive] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const sections = links.map(([id]) => document.getElementById(id));
    function update() {
      const current = sections
        .filter((s) => s && s.getBoundingClientRect().top < innerHeight * 0.4)
        .pop();
      setActive(
        sections[3] &&
          scrollY + innerHeight >= document.documentElement.scrollHeight - 3
          ? "contact"
          : current?.id || "",
      );
    }
    function resize() {
      if (innerWidth >= 800) dialog.current?.close();
      update();
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", resize);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", resize);
    };
  }, []);
  const menu = links.map(([id, label]) => (
    <a
      key={id}
      className={"nav-" + id}
      href={"/#" + id}
      aria-current={active === id ? "location" : undefined}
      onClick={() => dialog.current?.close()}
    >
      {label}
      {id === "work" && <sup>04</sup>}
      {id === "contact" && <ArrowUpRight size={16} />}
    </a>
  ));
  return (
    <header className="navigation">
      <div className="wrap nav-inner">
        <a href="/" className="brand" aria-label="Prakash Karekar home">
          <Logo />
          {profile.name}
        </a>
        <nav aria-label="Main navigation" className="nav-links">
          {menu}
        </nav>
        <button
          className="menu-toggle"
          aria-label="Open menu"
          aria-haspopup="dialog"
          onClick={() => dialog.current?.showModal()}
        >
          Menu <span />
        </button>
        <dialog ref={dialog} className="mobile-menu" aria-label="Site menu">
          <div className="menu-heading">
            <Logo />
            <button
              onClick={() => dialog.current?.close()}
              aria-label="Close menu"
            >
              <X />
            </button>
          </div>
          <nav aria-label="Mobile navigation">{menu}</nav>
          <a className="text-link" href={`mailto:${profile.email}`}>
            {profile.email}
            <ArrowUpRight size={18} />
          </a>
        </dialog>
      </div>
      <noscript>
        <nav className="plain-menu">{menu}</nav>
      </noscript>
    </header>
  );
}
