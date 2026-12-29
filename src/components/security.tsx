"use client";
import { useState } from "react";
import { LockKeyhole } from "lucide-react";
const signals = [
  { label: "Repeated pattern", bits: 18, level: "Low" },
  { label: "Mixed character set", bits: 52, level: "Moderate" },
  { label: "Long random sequence", bits: 96, level: "High" },
];
export function SecuritySignal() {
  const [active, setActive] = useState(1);
  const signal = signals[active];
  return (
    <section className="security section-pad">
      <div className="wrap">
        <div className="eyebrow section-label">04 / Security engineering</div>
        <div className="split">
          <div>
            <h2 data-reveal>
              Who gets <br />
              access<span className="period">?</span>
            </h2>
            <p>
              At Eyesec, I worked on two sides of that question. I built tools
              to check for compromised credentials and analysed network traffic
              to help spot vulnerabilities.
            </p>
            <p>
              Here’s one part of that work in isolation. Select a sample pattern
              to see how its predictability changes the illustrative entropy
              score.
            </p>
          </div>
          <div className="signal-panel">
            <div className="eyebrow">Credential analysis / Illustration</div>
            <div className="rings">
              <svg viewBox="0 0 420 260" fill="none" aria-hidden="true">
                {[0, 1, 2].map((i) => (
                  <g key={i}>
                    <circle
                      cx="210"
                      cy="136"
                      r={84 + i * 17}
                      stroke="#464b42"
                      strokeWidth={i === 2 ? 12 : 3}
                      strokeDasharray={i === 2 ? "1.7 4.48" : "2 3"}
                    />
                    <circle
                      cx="210"
                      cy="136"
                      r={84 + i * 17}
                      transform="rotate(-90 210 136)"
                      className="gauge"
                      strokeWidth={i === active ? 5 : 1}
                      pathLength="100"
                      strokeDasharray="100"
                      strokeDashoffset={100 - signal.bits}
                    />
                  </g>
                ))}
                <path
                  d="M0 116H53L73 136H88M332 136H369L391 158H420"
                  stroke="#a49c88"
                />
                <circle cx="53" cy="116" r="3" fill="currentColor" />
                <circle cx="369" cy="136" r="3" fill="currentColor" />
              </svg>
              <div className="signal-value" aria-live="polite">
                <LockKeyhole size={18} />
                <strong>
                  {signal.bits}
                  <small> bits</small>
                </strong>
                <span>{signal.level} complexity</span>
              </div>
            </div>
            <div
              className="signal-controls"
              role="group"
              aria-label="Synthetic credential patterns"
            >
              {signals.map(({ label }, i) => (
                <button
                  key={label}
                  aria-pressed={active === i}
                  onClick={() => setActive(i)}
                >
                  {label}
                </button>
              ))}
            </div>
            <p>Fixed examples only. No credentials are collected or tested.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
