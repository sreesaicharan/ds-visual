import { useEffect, useState, type ComponentType, type ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { motion } from "framer-motion";
import { Command, Flame, FlaskConical, GraduationCap, ScanSearch, SquareTerminal, Sun, Moon, Monitor } from "lucide-react";
import { API_BASE_URL } from "../../lib/ai/client";
import { getStoredTheme, storeTheme, applyTheme } from "../../lib/theme";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "../../components/ui/dropdown-menu";
import "./AppHeader.css";

interface Props {
  /** Streak count — renders the (only) pill in the status group when > 0. */
  streak?: number;
  /** Optional page title shown after the nav (e.g. the pattern on /visualize). */
  title?: string;
  /** Extra actions rendered at the far right, after the status group. */
  right?: ReactNode;
}

function NavLink({
  href,
  label,
  icon: Icon,
  active,
}: {
  href: string;
  label: string;
  icon: ComponentType<{ size?: number; "aria-hidden"?: boolean | "true" | "false" }>;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      className={`app-nav-link${active ? " app-nav-link-active" : ""}`}
      aria-label={label}
      aria-current={active ? "page" : undefined}
    >
      <Icon size={14} aria-hidden="true" />
      <span className="app-nav-label">{label}</span>
      {active && (
        <motion.span
          layoutId="app-nav-underline"
          className="app-nav-underline"
          transition={{ type: "spring", stiffness: 500, damping: 40 }}
        />
      )}
    </Link>
  );
}

/**
 * Shared app header: logo + primary nav on the left, quiet API status +
 * streak pill on the right. Used by Analyze, Visualizer, and Compiler.
 * The API indicator polls /api/healthz on mount, then every 30s.
 */
export function AppHeader({ streak, title, right }: Props) {
  const [location] = useLocation();
  const [apiOnline, setApiOnline] = useState<boolean | null>(null);
  const [wakingElapsed, setWakingElapsed] = useState(false);
  const [themeChoice, setThemeChoice] = useState(getStoredTheme);

  useEffect(() => {
    const t = window.setTimeout(() => setWakingElapsed(true), 4000);
    return () => window.clearTimeout(t);
  }, []);

  function chooseTheme(choice: "light" | "dark" | "system") {
    storeTheme(choice);
    applyTheme(choice);
    setThemeChoice(choice);
  }

  useEffect(() => {
    let cancelled = false;
    const check = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/healthz`);
        if (!cancelled) setApiOnline(res.ok);
      } catch {
        if (!cancelled) setApiOnline(false);
      }
    };
    check();
    const id = window.setInterval(check, 30_000);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, []);

  const analyzeActive = location === "/" || location === "/visualize";
  const compilerActive = location === "/compiler";
  const learnActive = location.startsWith("/learn");
  const labActive = location === "/lab";

  return (
    <header className="app-header">
      <div className="app-header-left">
        <Link href="/" className="app-logo" aria-label="dsa-trace home">
          dsa<span className="app-logo-dot">.</span>trace
        </Link>
        <nav className="app-nav" aria-label="Primary">
          <NavLink href="/" label="Analyze" icon={ScanSearch} active={analyzeActive} />
          <NavLink href="/learn" label="Learn" icon={GraduationCap} active={learnActive} />
          <NavLink href="/lab" label="Lab" icon={FlaskConical} active={labActive} />
          <NavLink href="/compiler" label="Compiler" icon={SquareTerminal} active={compilerActive} />
        </nav>
        {title && (
          <h1 className="app-header-title" title={title}>
            {title}
          </h1>
        )}
      </div>

      <div className="app-header-spacer" />

      <div className="app-header-status">
        <button
          type="button"
          className="palette-trigger"
          aria-label="Open command palette (Ctrl or Cmd + K)"
          onClick={() => window.dispatchEvent(new CustomEvent("dsa-trace:palette"))}
        >
          <Command size={13} aria-hidden="true" />
          <span className="palette-trigger-hint">Ctrl K</span>
        </button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="app-theme-toggle"
              aria-label="Toggle theme"
              aria-haspopup="menu"
            >
              {themeChoice === "light" ? (
                <Sun size={14} aria-hidden="true" />
              ) : themeChoice === "dark" ? (
                <Moon size={14} aria-hidden="true" />
              ) : (
                <Monitor size={14} aria-hidden="true" />
              )}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="app-theme-menu">
            <DropdownMenuItem onClick={() => chooseTheme("light")} aria-label="Light theme">
              Light
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => chooseTheme("dark")} aria-label="Dark theme">
              Dark
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => chooseTheme("system")} aria-label="System theme">
              System
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <span
          className="app-api"
          role="status"
          title={
            apiOnline === null
              ? "Checking API server…"
              : apiOnline
                ? "API server online (/api/healthz)"
                : "API server offline — is the API server running?"
          }
        >
          <span
            className={`app-api-dot ${
              apiOnline === null ? "app-api-dot-waking" : apiOnline ? "app-api-dot-online" : "app-api-dot-offline"
            }`}
          />
          <span className="app-api-label">
            {apiOnline === null
              ? wakingElapsed
                ? "API waking up…"
                : "API waking"
              : apiOnline
                ? "API online"
                : "API offline"}
          </span>
        </span>

        {streak !== undefined && streak > 0 && (
          <span className="app-streak" title={`${streak} day streak`}>
            <Flame size={11} aria-hidden="true" />
            {streak}
          </span>
        )}

        {right}
      </div>
    </header>
  );
}
