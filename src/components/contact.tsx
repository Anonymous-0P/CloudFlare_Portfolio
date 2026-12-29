"use client";
import { useEffect, useState, useRef } from "react";
import { Copy, Check, Globe2 } from "lucide-react";
import { profile } from "@/data/portfolio";
export function LocalTime() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const format = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
    });
    const refresh = () => setTime(format.format(new Date()));
    refresh();
    const timer = setInterval(refresh, 15000);
    return () => clearInterval(timer);
  }, []);
  return (
    <span className="local-time">
      <Globe2 size={16} strokeWidth={1.5} />
      {profile.location} <span>/</span> <span>{time} IST</span>
    </span>
  );
}
export function CopyEmail() {
  const [message, setMessage] = useState("");
  const timer = useRef<number>(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  async function copy() {
    try {
      await navigator.clipboard.writeText(profile.email);
      setMessage("Copied");
    } catch {
      const range = document.createRange();
      range.selectNodeContents(document.getElementById("address")!);
      const selection = getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
      setMessage("Email selected. Copy manually.");
    }
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setMessage(""), 3600);
  }
  return (
    <button className="copy js-only" onClick={copy} aria-label="Copy email">
      {message === "Copied" ? <Check /> : <Copy size={18} />}
      <span role="status">{message}</span>
    </button>
  );
}
