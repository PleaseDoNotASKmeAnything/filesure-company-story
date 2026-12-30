import { Moon, Sun } from "lucide-react";

export function ThemeToggle() {
  return <>
    <label className="theme-toggle" title="Toggle dark mode">
      <input id="theme-switch" type="checkbox" aria-label="Dark mode" />
      <Moon className="theme-moon" size={19} aria-hidden="true" />
      <Sun className="theme-sun" size={19} aria-hidden="true" />
    </label>
    <script dangerouslySetInnerHTML={{ __html: `document.getElementById('theme-switch').checked=document.documentElement.dataset.theme==='dark'` }} />
  </>;
}
