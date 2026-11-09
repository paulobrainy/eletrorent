import { FormEvent, useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { ApiError } from "../lib/api";
import { useAuth } from "../lib/auth";
import { BrandLockup } from "../components/BrandLockup";
import { Banner } from "../components/ui";

export function LoginPage() {
  const { employee, ready, login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    document.title = "Acesso da equipe | EletroRent";
  }, []);

  if (ready && employee) return <Navigate to="/painel" replace />;

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await login(email, password);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Não foi possível entrar.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid min-h-screen place-items-center bg-ink px-4 py-10">
      <div className="w-full max-w-md">
        <BrandLockup onDark />
        <p className="mt-4 text-sm text-mist">Sua locação. Sob controle.</p>
        <form onSubmit={onSubmit} className="card mt-8 space-y-4 p-6">
          <div>
            <h1 className="text-xl font-bold">Entrar</h1>
            <p className="mt-1 text-sm text-ink/70">Acesso da equipe da loja.</p>
          </div>
          {error ? <Banner tone="error">{error}</Banner> : null}
          <label className="block">
            <span className="label">E-mail</span>
            <input className="field" type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required />
          </label>
          <label className="block">
            <span className="label">Senha</span>
            <input className="field" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required />
          </label>
          <button className="btn-primary w-full" disabled={busy || !ready}>
            {busy ? "Entrando" : "Entrar"}
          </button>
        </form>
      </div>
    </div>
  );
}
