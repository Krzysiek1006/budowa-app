import type { Metadata } from "next";

export const metadata: Metadata = { title: "Konto pracownika" };

/** Po wylogowaniu i gdy dostęp jest wyłączony: do konta pracownika wchodzi się tylko przez link od szefa. */
export default function WorkerExitPage() {
  return (
    <div className="space-y-3">
      <h1 className="heading text-3xl">Konto pracownika</h1>
      <p className="text-ink-muted">Nie jesteś zalogowany. Żeby wejść, otwórz link od szefa, który przyszedł SMS-em albo WhatsAppem.</p>
      <p className="text-ink-muted">Link nie działa? Poproś szefa o nowy.</p>
    </div>
  );
}
