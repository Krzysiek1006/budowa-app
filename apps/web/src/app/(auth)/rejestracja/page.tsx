import type { Metadata } from "next";
import { RegisterForm } from "../auth-forms";

export const metadata: Metadata = {
  title: "Załóż konto · BUDOWA",
};

export default function RegisterPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="heading text-3xl">Załóż konto firmy</h1>
        <p className="mt-2 text-ink-muted">
          Konto dostaje właściciel. Ekipy i klientów dodasz w programie.
        </p>
      </div>
      <div className="rounded-lg border border-line bg-surface p-5 sm:p-6">
        <RegisterForm />
      </div>
    </div>
  );
}
