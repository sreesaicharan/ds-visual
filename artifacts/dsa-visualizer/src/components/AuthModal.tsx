import { useEffect, useState, type FormEvent } from "react";
import { Loader2, Lock } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import {
  forgotPassword,
  login,
  notifyAuthChanged,
  register,
  resetPassword,
} from "../lib/auth";
import { syncOnLogin } from "../lib/sync";

type Mode = "login" | "register" | "forgot" | "reset" | "check-email";

export function AuthModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [mode, setMode] = useState<Mode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Deep link: /?reset_token=... opens straight into the reset form.
  useEffect(() => {
    if (!open) return;
    const params = new URLSearchParams(window.location.search);
    const token = params.get("reset_token");
    if (token) {
      setResetToken(token);
      setMode("reset");
      setNotice("Enter a new password for your account.");
      params.delete("reset_token");
      const qs = params.toString();
      window.history.replaceState(null, "", `${window.location.pathname}${qs ? `?${qs}` : ""}`);
    }
  }, [open]);

  function switchMode(next: Mode) {
    setMode(next);
    setError(null);
    setNotice(null);
    setPassword("");
  }

  async function handleAuthSuccess() {
    const result = await syncOnLogin();
    notifyAuthChanged();
    onClose();
    if (result === "pulled") {
      toast.success("Signed in — your synced progress was restored");
      window.location.reload();
      return;
    }
    toast.success(result === "pushed" ? "Signed in — local progress uploaded" : "Signed in");
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      if (mode === "login") {
        await login(email.trim(), password);
        await handleAuthSuccess();
      } else if (mode === "register") {
        await register(email.trim(), password, name.trim() || undefined);
        await handleAuthSuccess();
      } else if (mode === "forgot") {
        await forgotPassword(email.trim());
        setMode("check-email");
      } else if (mode === "reset") {
        await resetPassword(resetToken, password);
        switchMode("login");
        setNotice("Password updated — sign in with your new password.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Try again.");
    } finally {
      setBusy(false);
    }
  }

  const titles: Record<Mode, string> = {
    login: "Welcome back",
    register: "Create your account",
    forgot: "Reset your password",
    reset: "Set a new password",
    "check-email": "Check your inbox",
  };
  const descriptions: Record<Mode, string> = {
    login: "Sign in to sync your sheet progress, history, and settings across devices.",
    register: "Free forever. Your progress syncs privately to your account.",
    forgot: "We'll email you a reset link if an account exists for that address.",
    reset: "Choose a new password (at least 8 characters).",
    "check-email": "If an account exists for that email, a reset link is on its way.",
  };

  const inputCls =
    "w-full border rounded-lg px-3 py-2.5 text-sm outline-none transition-colors focus:border-acid placeholder:text-dim";
  const inputStyle = {
    borderColor: "var(--line)",
    background: "var(--ink)",
    color: "var(--fg)",
    caretColor: "var(--acid)",
  } as const;
  const labelCls = "font-mono text-[10px] uppercase tracking-[0.2em] block mb-1.5";

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent
        className="sm:max-w-sm"
        style={{ background: "var(--surface)", borderColor: "var(--line-strong)" }}
        aria-label="Account sign in dialog"
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2" style={{ color: "var(--fg)" }}>
            <Lock size={16} style={{ color: "var(--acid)" }} aria-hidden="true" />
            {titles[mode]}
          </DialogTitle>
          <DialogDescription style={{ color: "var(--dim)" }}>
            {descriptions[mode]}
          </DialogDescription>
        </DialogHeader>

        {notice && (
          <p className="font-mono text-xs rounded-lg border px-3 py-2" style={{ borderColor: "var(--ok)", color: "var(--ok)" }} role="status">
            {notice}
          </p>
        )}
        {error && (
          <p className="font-mono text-xs rounded-lg border px-3 py-2" style={{ borderColor: "var(--bad)", color: "var(--bad)" }} role="alert">
            {error}
          </p>
        )}

        {mode === "check-email" ? (
          <div className="flex flex-col gap-3">
            <button
              type="button"
              onClick={() => switchMode("login")}
              className="font-mono text-xs font-bold px-4 py-2.5 rounded-lg border transition-all hover:brightness-110"
              style={{ background: "var(--acid)", borderColor: "var(--acid)", color: "var(--ink)" }}
            >
              BACK TO SIGN IN
            </button>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="flex flex-col gap-3.5">
            {mode === "register" && (
              <div>
                <label htmlFor="auth-name" className={labelCls} style={{ color: "var(--dim)" }}>Name (optional)</label>
                <input
                  id="auth-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={inputCls}
                  style={inputStyle}
                  autoComplete="name"
                  placeholder="Ada Lovelace"
                />
              </div>
            )}
            {mode !== "reset" && (
              <div>
                <label htmlFor="auth-email" className={labelCls} style={{ color: "var(--dim)" }}>Email</label>
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={inputCls}
                  style={inputStyle}
                  autoComplete="email"
                  placeholder="you@example.com"
                />
              </div>
            )}
            {mode !== "forgot" && (
              <div>
                <label htmlFor="auth-password" className={labelCls} style={{ color: "var(--dim)" }}>
                  {mode === "reset" ? "New password" : "Password"}
                </label>
                <input
                  id="auth-password"
                  type="password"
                  required
                  minLength={mode === "login" ? 1 : 8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={inputCls}
                  style={inputStyle}
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                  placeholder="••••••••"
                />
              </div>
            )}
            <button
              type="submit"
              disabled={busy}
              className="flex items-center justify-center gap-2 font-mono text-xs font-bold px-4 py-2.5 rounded-lg border transition-all hover:brightness-110 disabled:opacity-40"
              style={{ background: "var(--acid)", borderColor: "var(--acid)", color: "var(--ink)" }}
            >
              {busy ? (
                <><Loader2 size={13} className="animate-spin" /> WORKING…</>
              ) : mode === "login" ? (
                "SIGN IN"
              ) : mode === "register" ? (
                "CREATE ACCOUNT"
              ) : mode === "forgot" ? (
                "SEND RESET LINK"
              ) : (
                "UPDATE PASSWORD"
              )}
            </button>
          </form>
        )}

        {mode === "login" && (
          <div className="flex items-center justify-between mt-1">
            <button type="button" onClick={() => switchMode("forgot")} className="font-mono text-[11px] underline" style={{ color: "var(--dim)" }}>
              Forgot password?
            </button>
            <button type="button" onClick={() => switchMode("register")} className="font-mono text-[11px]" style={{ color: "var(--acid)" }}>
              Create account →
            </button>
          </div>
        )}
        {mode === "register" && (
          <button type="button" onClick={() => switchMode("login")} className="font-mono text-[11px] self-center" style={{ color: "var(--acid)" }}>
            ← Back to sign in
          </button>
        )}
        {mode === "forgot" && (
          <button type="button" onClick={() => switchMode("login")} className="font-mono text-[11px] self-center" style={{ color: "var(--acid)" }}>
            ← Back to sign in
          </button>
        )}
      </DialogContent>
    </Dialog>
  );
}
