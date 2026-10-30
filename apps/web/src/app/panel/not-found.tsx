import Link from "next/link";
import { EmptyState } from "@/components/panel/primitives";
import { buttonClasses } from "@/components/ui";

/** 404 w panelu: zostaje boczne menu, więc łatwo wrócić do pracy. */
export default function PanelNotFound() {
  return (
    <EmptyState
      title="Nie znaleziono"
      action={
        <Link href="/panel/zlecenia" className={buttonClasses("primary", "md", "no-underline")}>
          Wróć do zleceń
        </Link>
      }
    >
      Tego zlecenia albo klienta nie ma w Twojej firmie. Mogło zostać usunięte albo adres jest niepełny.
    </EmptyState>
  );
}
