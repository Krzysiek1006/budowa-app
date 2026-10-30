/** Klient otworzył stary albo ucięty link. Nie wiemy, która to firma, więc bez danych wykonawcy. */
export default function ClientLinkNotFound() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-xl flex-col justify-center px-4 py-16">
      <h1 className="heading text-3xl">Ten link jest nieaktualny</h1>
      <p className="mt-2 text-ink-muted">
        Zlecenie mogło zostać anulowane albo link skopiował się tylko w części. Poproś wykonawcę o nowy link do oferty.
      </p>
    </main>
  );
}
