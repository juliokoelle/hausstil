"use client";
import { useEffect, useState } from "react";

type Mode = "system" | "light" | "dark";
const LABELS: Record<Mode, string> = { system: "System", light: "Light", dark: "Dark" };

export function ThemeToggle() {
  const [mode, setMode] = useState<Mode>("system");
  useEffect(() => {
    // Storage can be blocked (private modes, strict settings); the toggle then simply does not remember.
    try {
      setMode((localStorage.getItem("theme") as Mode | null) ?? "system");
    } catch {
      setMode("system");
    }
  }, []);
  const choose = (m: Mode) => {
    setMode(m);
    try {
      localStorage.setItem("theme", m);
    } catch {
      // not remembered, still applied
    }
    if (m === "system") document.documentElement.removeAttribute("data-theme");
    else document.documentElement.setAttribute("data-theme", m);
  };
  return (
    <div className="seg" role="group" aria-label="Theme">
      {(Object.keys(LABELS) as Mode[]).map((m) => (
        <button key={m} type="button" aria-pressed={mode === m} onClick={() => choose(m)}>
          {LABELS[m]}
        </button>
      ))}
    </div>
  );
}

/** Runs before paint so the chosen theme never flashes. */
export const themeScript = `try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark")document.documentElement.setAttribute("data-theme",t)}catch(e){}`;
