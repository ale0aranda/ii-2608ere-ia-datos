import { useState, type FormEvent } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "../lib/database.types";

interface LoginPageProps {
  client: SupabaseClient<Database> | null;
  configurationMessage: string;
  initialErrorMessage: string;
}

const signInErrorMessage =
  "No se pudo enviar el enlace. Comprueba que la cuenta fue invitada por administración y que el acceso por correo está habilitado.";

export function LoginPage({
  client,
  configurationMessage,
  initialErrorMessage,
}: LoginPageProps) {
  const [email, setEmail] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [linkSent, setLinkSent] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!client || isSubmitting) return;

    setIsSubmitting(true);
    setErrorMessage("");
    try {
      const { error } = await client.auth.signInWithOtp({
        email: email.trim(),
        options: {
          shouldCreateUser: false,
          emailRedirectTo: window.location.origin,
        },
      });
      if (error) setErrorMessage(signInErrorMessage);
      else setLinkSent(true);
    } catch {
      setErrorMessage(signInErrorMessage);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-5 py-10">
      <section className="w-full max-w-md rounded-2xl bg-white p-7 shadow-sm ring-1 ring-slate-200/70 sm:p-9">
        <img
          className="mx-auto h-16 w-auto object-contain"
          src="/logo.png"
          alt="Universidad Católica Silva Henríquez"
        />
        <div className="mt-8 text-center">
          <h1 className="text-2xl font-semibold tracking-tight text-univ-blue">Iniciar sesión</h1>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            Te enviaremos un enlace de acceso al correo registrado por administración.
          </p>
        </div>

        {configurationMessage ? (
          <div className="mt-7 rounded-xl bg-amber-50 p-4 text-sm leading-6 text-amber-900">
            <p className="font-semibold">Falta conectar Supabase</p>
            <p className="mt-1">{configurationMessage}</p>
            <p className="mt-2">
              Configura las variables de <code>.env.example</code> en <code>.env.local</code> y
              ejecuta el esquema de <code>supabase/schema.sql</code>.
            </p>
          </div>
        ) : (
          <form className="mt-7 space-y-5" onSubmit={handleSubmit}>
            {initialErrorMessage && (
              <p className="rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-800" role="alert">
                {initialErrorMessage}
              </p>
            )}
            {linkSent ? (
              <div
                className="rounded-lg bg-emerald-50 px-4 py-3 text-sm leading-6 text-emerald-900"
                role="status"
              >
                Enviamos un enlace a <strong>{email}</strong>. Ábrelo desde este dispositivo para
                ingresar.
              </div>
            ) : (
              <label className="block text-sm font-medium text-slate-700">
                Correo electrónico
                <input
                  autoComplete="email"
                  autoFocus
                  required
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-normal outline-none transition focus:border-univ-blue"
                  placeholder="nombre@miucsh.cl"
                />
              </label>
            )}

            {errorMessage && (
              <p className="rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-800" role="alert">
                {errorMessage}
              </p>
            )}

            {linkSent ? (
              <button
                type="button"
                onClick={() => setLinkSent(false)}
                className="w-full rounded-lg px-4 py-3 text-sm font-medium text-slate-600 hover:bg-slate-100"
              >
                Usar otro correo
              </button>
            ) : (
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full rounded-lg bg-univ-blue px-4 py-3 text-sm font-medium text-white transition hover:bg-blue-900 disabled:cursor-wait disabled:opacity-60"
              >
                {isSubmitting ? "Enviando enlace..." : "Enviar enlace de acceso"}
              </button>
            )}
          </form>
        )}

        <p className="mt-6 text-center text-xs leading-5 text-slate-400">
          Acceso privado. No se permiten registros desde la web.
        </p>
      </section>
    </main>
  );
}
