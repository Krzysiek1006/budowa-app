# Lista prawna Ekipo

Stan na 2.11.2026, kod z commita 8055cad. Praktyczna lista, nie porada prawna: przed otwarciem rejestracji teksty trzeba dać do sprawdzenia prawnikowi. Powstała z przeglądu danych w aplikacji i przepisów, a potem przeszła dwa niezależne sprawdzenia: prawne i kodu. **Poprawki z tych sprawdzeń (rozdziały na końcu) mają pierwszeństwo przed tekstem listy.** Najważniejsze z nich: rejestr czynności i ograniczenie danych logowania trzeba zrobić już przed pokazem; Vercel Pro (umowa powierzenia) jest potrzebny przed pierwszą prawdziwą firmą, a nie dopiero przed pierwszą opłatą; trwałe ciasteczko logowania na 30 dni wymaga zgody (pole „Zapamiętaj mnie”); dane demo kasują się przy pierwszym wejściu do demo nowego dnia, a nie „raz na dobę”; obietnica wycen AI jest w wielu miejscach strony, nie tylko w cenniku.

## Podsumowanie

Najważniejsze: baner cookies nie jest potrzebny. Strona ustawia tylko jedno niezbędne ciasteczko logowania i nie ma analityki ani skryptów z zewnątrz. Największe ryzyko kod już usunął. Od commita 796f292 (2.11.2026) rejestracja w wersji produkcyjnej jest zamknięta, więc obcy nie wpiszą prawdziwych danych klientów i pracowników. Commit 8055cad zabezpieczył demo: nie da się w nim zmienić danych firmy ani pakietu, usunąć zlecenia, a IP klienta się nie zapisuje.

Przed pokazem demo zostaje 5 rzeczy. Każda kosztuje 0 zł, razem to około jednego dnia pracy z Claude:
1) Sprawdź na żywej stronie, że rejestracja jest zamknięta, i czy nikt obcy nie zdążył założyć konta.
2) Napisz, kto prowadzi stronę, i podaj działający e-mail. Dziś stopka i Kontakt pokazują [NAZWA FIRMY], [ADRES], [NIP], [TELEFON], [E-MAIL].
3) Wstaw krótką politykę prywatności zamiast znacznika i notatek roboczych, które dziś widzi każdy.
4) W demo ostrzeż, że konto jest wspólne. Dodaj krótkie zasady, adres do zgłaszania treści i bezpieczne numery w danych przykładowych.
5) Zdejmij ze strony [CENA] i obietnicę wycen AI, które w internecie są wyłączone.

Kontakt i adres do zgłaszania treści zrób od razu, bo od 6.11.2026 w Polsce działają kary z DSA.

Pełny komplet musi być gotowy, zanim jakakolwiek firma wpisze prawdziwe dane. Dotyczy to także sytuacji, gdy po pokazie założysz konto firmie szefa ręcznie. Komplet to: regulamin z akceptacją, umowa powierzenia, pełna polityka, informacja na stronie klienta, usuwanie danych oraz hosting z umowami powierzenia, najlepiej w UE.

Przed pierwszą opłatą dochodzą jeszcze:
- forma działalności (JDG albo limit działalności nierejestrowanej),
- cennik w regulaminie,
- prawa JDG na prawach konsumenta,
- płatny plan Vercel, bo Hobby jest tylko do użytku niekomercyjnego.

To praktyczna lista, nie porada prawna. Przed otwarciem rejestracji daj teksty do sprawdzenia prawnikowi. Odwołania do kodu dotyczą stanu z commita 8055cad (main). Ktoś równolegle zmienia te pliki, więc numery linii mogą się przesunąć.

## Przed pokazem demo

### 1. Sprawdź na żywej stronie, że rejestracja jest zamknięta i że nikt obcy nie założył konta

Czas: 15–30 min. Koszt: 0 zł.

**Dlaczego**

Kto zakłada konto, zawiera z Tobą umowę o usługę przez internet. Regulamin trzeba mu dać przed zawarciem tej umowy (UŚUDE art. 8). Firma, która wpisuje dane swoich klientów i pracowników, potrzebuje z Tobą umowy powierzenia (RODO art. 28). Dopóki tych tekstów nie ma, obcy nie powinni zakładać kont. W kodzie jest to już zrobione. Commit 796f292 z 2.11.2026 zamyka rejestrację w wersji produkcyjnej, dopóki w Vercelu nie ustawisz REGISTRATION_OPEN=1. Akcja rejestracji odmawia także wtedy, gdy ktoś próbuje obejść stronę. Zostaje sprawdzić, czy wdrożenie naprawdę działa i co zostało z czasu, gdy rejestracja była otwarta.

**Jak u nas**

1) Otwórz https://budowa-app-alpha.vercel.app/rejestracja. Ma się pokazać „Rejestracja jest na razie zamknięta” z przyciskiem do demo. Na /logowanie nie powinno być linku „Załóż konto firmy”, a na stronie głównej zamiast „Załóż konto” ma być „Zobacz konto demo”.
2) W Vercelu (projekt budowa-app, zakładka Deployments) sprawdź, że produkcja stoi na najnowszym commicie z main, co najmniej 796f292. W Settings → Environment Variables nie może być REGISTRATION_OPEN=1. DEMO_LOGIN=1 zostaje.
3) W Turso przejrzyj tabelę users. Szukasz kont innych niż demo@ekipo.local, adresy pracownik-…@konto.invalid i Twoje własne.
4) Jeśli ktoś obcy zdążył się zarejestrować, napisz do niego (pamiętaj, że e-maile nie były potwierdzane). Powiedz, że program jest w testach, i zapytaj, czy konto usunąć. Nie usuwaj go ręcznie jednym kliknięciem. Kod ostrzega, że w Turso ON DELETE może nie działać, więc skasowanie samej firmy może zostawić jej dane w innych tabelach. Usuń konto z Claude, tabela po tabeli.

Źródła: https://api.sejm.gov.pl/eli/acts/DU/2024/1513/text/T/D20241513L.pdf, https://uodo.gov.pl/pl/file/1460

Kod: `apps/web/src/server/registration.ts:3-9`; `apps/web/src/server/actions/auth.ts:43-44`; `apps/web/src/app/(auth)/rejestracja/page.tsx:19-20, 35-59`; `apps/web/src/app/(auth)/auth-forms.tsx:39-46`; `apps/web/src/server/actions/jobs.ts:151-156`; `README.md:94`

### 2. Napisz, kto prowadzi stronę, i podaj działający e-mail

Czas: 30–60 min. Koszt: 0 zł (darmowa skrzynka) albo ok. 10–30 zł/mies. za skrzynkę we własnej domenie.

**Dlaczego**

Kto świadczy usługi przez internet, nawet ubocznie, musi wyraźnie i w łatwo dostępnym miejscu podać: imię i nazwisko albo firmę, adres i e-mail (UŚUDE art. 5). Darmowa beta przyszłego płatnego produktu najpewniej też się w tym mieści. Brak tych danych to wykroczenie (art. 23). Jeśli masz JDG, dochodzą firma, NIP i adres (Prawo przedsiębiorców art. 20 ust. 3).

Niezależnie od tego RODO (art. 13) wymaga, żeby było wiadomo, kto jest administratorem danych. A strona już zbiera dane: e-mail i IP przy nieudanym logowaniu oraz wpisy w demo. Od 6.11.2026 w Polsce można karać za brak punktu kontaktowego z DSA (art. 11–12).

Dziś stopka pokazuje [NAZWA FIRMY], [ADRES] i „NIP: [NIP]”, a sekcja Kontakt [TELEFON] i [E-MAIL]. Formularz kontaktowy działa tylko w trybie demo, więc nie da się do Ciebie napisać.

**Jak u nas**

1) Zdecyduj, kto jest stroną. Jeśli masz już JDG (np. w wykończeniach), Ekipo prowadzisz w niej. Działalność nierejestrowana odpada, gdy w ostatnich 60 miesiącach prowadziłeś firmę. Jeśli JDG nie masz, stroną jesteś Ty jako osoba prywatna.
2) W apps/web/src/content/site.ts wpisz:
- company.name = [IMIĘ I NAZWISKO / FIRMA],
- company.address = [ADRES] (czy bez JDG wystarczy adres do korespondencji, sprawdzi prawnik),
- company.nip = [NIP], tylko jeśli masz JDG,
- contact.email = [E-MAIL KONTAKTOWY].
Najlepiej załóż osobną skrzynkę dla Ekipo zamiast podawać prywatną. Telefon jest opcjonalny.
3) Jeśli nie masz NIP, zmień site-footer.tsx tak, żeby linia „NIP:” znikała przy pustym polu. Dziś zawsze pokazuje „NIP: [NIP]”. Jeśli nie podajesz telefonu, w contact.tsx ukryj jego wiersz zamiast chipu [TELEFON].
4) W stopce dopisz jedno zdanie: „Kontakt w sprawie strony, danych osobowych i zgłaszania nielegalnych treści: [E-MAIL]. Piszemy po polsku i angielsku.”

Źródła: https://api.sejm.gov.pl/eli/acts/DU/2024/1513/text/T/D20241513L.pdf, https://api.sejm.gov.pl/eli/acts/DU/2025/1480/text.pdf, https://uodo.gov.pl/pl/file/1460, https://api.sejm.gov.pl/eli/acts/DU/2026/1296/text.pdf

Kod: `apps/web/src/content/site.ts:11-15, 26-30`; `apps/web/src/components/site-footer.tsx:18-24, 41-45`; `apps/web/src/components/contact.tsx:18-53`; `apps/web/src/components/contact-form.tsx:86-93, 172-179`

### 3. Wstaw krótką politykę prywatności na okres testów i usuń z niej notatki robocze

Czas: 2–4 h (szkic z Claude plus czytanie). Koszt: 0 zł (prawnik później, przed otwarciem rejestracji).

**Dlaczego**

RODO (art. 12–13) wymaga, żeby w chwili zbierania danych powiedzieć ludziom prostym językiem:
- kto zbiera dane,
- po co i na jakiej podstawie,
- jak długo je trzyma,
- komu je przekazuje (Vercel i Turso w USA),
- jakie mają prawa i że mogą złożyć skargę do Prezesa UODO.

Strona już zbiera dane. Przy nieudanym logowaniu zapisuje wpisany e-mail i adres IP. Ustawia ciasteczko logowania. Vercel zapisuje adresy IP w logach, a demo przechowuje to, co wpiszą odwiedzający.

Tymczasem /polityka-prywatnosci pokazuje tylko „[TREŚĆ POLITYKI PRYWATNOŚCI]” i Twoje notatki „Przed publikacją strony uzupełnij…”, które widzi każdy. Prawnik dużej firmy zauważy to od razu. Za brak informacji grozi skarga do UODO, a teoretycznie kara do 20 mln euro albo 4% obrotu (art. 83 ust. 5).

**Jak u nas**

1) W apps/web/src/app/polityka-prywatnosci/page.tsx zastąp znacznik i oba akapity notatek (linie 28–40) tekstem według planu polityki poniżej. Sekcję o AI pomiń, dopóki AI jest wyłączone. Konta firm opisz krótko. Szkic przygotuje Claude, a Ty go przeczytaj. Na górze wpisz „Wersja z [DATA]”.
2) Pisz tylko to, co kod robi naprawdę. Przykład: nieudane logowania kasują się dziś dopiero przy kolejnej nieudanej próbie (server/limits.ts:84). Albo dodaj codzienne czyszczenie, albo napisz ostrożnie „zwykle do 24 godzin”.
3) Podstawę przekazania danych do USA wpisz dopiero po sprawdzeniu u dostawców. Vercel deklaruje Data Privacy Framework, a dla Turso trzeba to sprawdzić.
4) Dodaj link „Polityka prywatności” tam, gdzie zbierasz dane: na stronach logowania (app/(auth)/layout.tsx), pod przyciskiem demo, w menu panelu (dla gości demo), w stopce strony klienta i w aplikacji pracownika.

Źródła: https://uodo.gov.pl/pl/file/1460, https://uodo.gov.pl/pl/404/539, https://api.sejm.gov.pl/eli/acts/DU/2024/1221/text.pdf, https://vercel.com/kb/guide/is-vercel-certified-under-dpf

Kod: `apps/web/src/app/polityka-prywatnosci/page.tsx:27-40`; `apps/web/src/server/limits.ts:54-91`; `apps/web/src/server/auth.ts:11-12, 52-74`; `apps/web/src/app/(auth)/layout.tsx:14-23`; `apps/web/src/app/(auth)/logowanie/page.tsx:23-36`; `apps/web/src/app/panel/layout.tsx:18-78`; `apps/web/src/app/klient/[token]/page.tsx:446-451`; `apps/web/src/app/pracownik/layout.tsx:6-25`; `apps/web/vercel.json:3`

### 4. Demo: ostrzeżenie o wspólnym koncie, krótkie zasady, zgłaszanie treści i bezpieczne dane przykładowe

Czas: 1–3 h. Koszt: 0 zł.

**Dlaczego**

Demo to jedno konto dla wszystkich. To, co ktoś wpisze (klienci, pracownicy, godziny, notatki, imię przy akceptacji oferty), widzą do resetu wszyscy następni goście. Strona logowania mówi tylko, że dane odświeżają się raz na dobę.

- Prawdziwe dane: jeśli ktoś wpisze dane innej osoby, Twój program ujawni je obcym. RODO (art. 5 ust. 1 lit. f i art. 25) wymaga, żeby program był od początku zaprojektowany tak, by do tego nie dochodziło.
- Treści bezprawne: odpowiadasz za nie jak dostawca hostingu. Potrzebujesz zasad usuwania treści i sposobu ich zgłaszania (DSA art. 14 i 16, kary w Polsce od 6.11.2026).
- Zasady: wejście przyciskiem „Wejdź do konta demo” to też usługa przez internet. Krótkie zasady demo pełnią więc rolę regulaminu (UŚUDE art. 8).
- Numery telefonów: dane przykładowe mają numery w prawdziwym formacie (600 000 001…, 600 100 00x, 600 200 00x, 71 000 00 xx, firma demo 600 000 000). Przyciski SMS i WhatsApp otwierają wiadomość na te numery, więc gość może napisać do obcej osoby.
- Reset: kasuje tylko wiersz firmy i liczy, że baza sama usunie resztę (kaskada). Kod ostrzega, że w Turso ON DELETE może nie działać. To, że demo działa dzień po dniu, sugeruje, że kaskada działa, bo adres demo jest unikalny. Sprawdź to jednak, zanim napiszesz w polityce „kasujemy codziennie”.

Commit 8055cad już blokuje w demo zmianę danych firmy i pakietu oraz usuwanie zleceń. Tych spraw nie rozwiązuje.

**Jak u nas**

1) W ramce demo na /logowanie (logowanie/page.tsx:25-28) i na stronie zamkniętej rejestracji napisz: „Konto demo jest wspólne: to, co wpiszesz, widzą wszyscy odwiedzający. Nie wpisuj prawdziwych danych osób. Dane kasujemy raz na dobę. Nielegalne treści zgłoś na [E-MAIL]. Wchodząc, akceptujesz Zasady konta demo.”
2) W panelu (panel/layout.tsx) pokaż gościom demo cienki pasek z pierwszym zdaniem tego tekstu.
3) Dodaj krótkie „Zasady konta demo”, jako sekcję na stronie polityki albo małą stronę /regulamin. Wystarczy kilka punktów:
- usługa pokazowa, bezpłatna, bez gwarancji,
- potrzebna przeglądarka z JavaScriptem i cookies,
- zakaz wpisywania prawdziwych danych osób i treści bezprawnych,
- możemy usuwać wpisy i blokować dostęp, a decyduje człowiek,
- reset raz na dobę,
- z demo możesz wyjść w każdej chwili,
- zgłoszenia i reklamacje na [E-MAIL], odpowiedź w 14 dni.
4) W server/sample-data.ts (linie 69-70, 97-98, 121-126) i server/actions/auth.ts:146 usuń numery albo wpisz wyraźnie fikcyjne, których nie da się wybrać. Potem sprawdź, że SMS i WhatsApp nie otwierają prawdziwego numeru. Te same dane trafią do nowych kont, bo pole „Dodaj przykładowe dane” jest domyślnie zaznaczone.
5) Poproś Claude o jedno zapytanie w Turso: czy po resecie zostają wiersze bez firmy (clients, jobs, workers, sessions). Jeśli tak, przerób reset (actions/auth.ts:135-139) na jawne kasowanie wszystkich tabel firmy w jednej paczce, tak jak robi to deleteJob w jobs.ts.
6) W dniu pokazu wejdź do demo przed spotkaniem i przejrzyj, czy ktoś czegoś nie dopisał. Przy akceptacji oferty w demo wpisuj zmyślone imię, nie prawdziwe imię szefa.

Źródła: https://uodo.gov.pl/pl/file/1460, https://api.sejm.gov.pl/eli/acts/DU/2026/1296/text.pdf, https://czasopismo.legeartis.org/2026/10/koordynator-spraw-uslug-cyfrowych-urzad-komunikacji-elektronicznej-rozporzadzenie-dsa/, https://czasopismo.legeartis.org/2024/04/obowiazki-wynikajace-rozporzadzenia-dsa-wdrozenie-akt-uslugach-cyfrowych-dostawca-uslug-posrednich/, https://api.sejm.gov.pl/eli/acts/DU/2024/1513/text/T/D20241513L.pdf

Kod: `apps/web/src/app/(auth)/logowanie/page.tsx:23-36`; `apps/web/src/app/(auth)/rejestracja/page.tsx:35-59`; `apps/web/src/app/panel/layout.tsx:18-78`; `apps/web/src/server/actions/auth.ts:125-173`; `apps/web/src/server/sample-data.ts:69-70, 97-98, 121-126`; `apps/web/src/app/(auth)/auth-forms.tsx:104-110`; `apps/web/src/components/panel/share-link.tsx:16-21, 81-101`; `apps/web/src/server/actions/jobs.ts:151-180`; `apps/web/src/db/index.ts:41-55`; `apps/web/src/db/schema.ts:32-52`

### 5. Zdejmij ze strony placeholdery i obietnice, które dziś nie działają

Czas: 30–60 min. Koszt: 0 zł.

**Dlaczego**

To nie jest osobny przepis o danych osobowych, ale szef dużej firmy i jego prawnik przeczytają stronę dokładnie. „[CENA] zł miesięcznie”, „Ceny [netto / brutto]” i zdanie, że wyceny AI są w każdym pakiecie, choć w internecie są wyłączone, wyglądają na ofertę niedokończoną albo mylącą.

Druga sprawa to zasady Vercela. Plan Hobby jest tylko do niekomercyjnego użytku osobistego, a reklamowanie sprzedaży produktu albo usługi Vercel uznaje już za użycie komercyjne. Cennik „zł miesięcznie” to ryzyko zwiększa. Napis „bezpłatnie w okresie testów” go nie usuwa, ale zmniejsza. Pełne rozwiązanie to plan Pro (zobacz kolejne etapy).

**Jak u nas**

1) components/pricing.tsx:43-46: gdy ceny nie ma, zamiast chipu [CENA] pokaż „Bezpłatnie w okresie testów”. Linie 77-81 zamień na „Ceny podamy przed końcem testów. Do tego czasu program jest bezpłatny.”
2) Przy wycenach AI (pricing.tsx:26, sekcja components/ai-quotes.tsx i FAQ w components/faq.tsx:13-16) dopisz „W wersji testowej wyceny AI są wyłączone, włączymy je wkrótce”. Odpowiedź o zdjęciach zacznij od „Gdy funkcja będzie włączona…”.
3) Formularz kontaktowy zostaw w trybie demo, bo uczciwie mówi, że nic nie wysyła. Gdy wpiszesz e-mail w site.ts, jego komunikat „dane kontaktowe są w tej sekcji” zacznie być prawdą. Jeśli później podłączysz np. Formspree, dopisz go w polityce jako odbiorcę danych.

Źródła: https://vercel.com/docs/limits/fair-use-guidelines

Kod: `apps/web/src/components/pricing.tsx:26, 43-46, 77-81`; `apps/web/src/components/ai-quotes.tsx`; `apps/web/src/components/faq.tsx:13-16`; `apps/web/src/content/site.ts:17-24, 32-38`; `apps/web/src/components/contact-form.tsx:172-179`

## Przed otwarciem rejestracji

### 1. Regulamin usługi z obowiązkową akceptacją przy zakładaniu konta

Czas: 1–2 dni na tekst + 2–3 h kodu z Claude. Koszt: 0 zł za własny szkic albo przegląd prawnika, orientacyjnie 2 000–6 000 zł netto za komplet: regulamin, polityka i umowa powierzenia.

**Dlaczego**

Zakładając konto, firma zawiera z Tobą umowę o świadczenie usług drogą elektroniczną. Regulamin musisz udostępnić za darmo przed zawarciem umowy, w formie, którą da się zapisać. Postanowienia, których nie pokazałeś, użytkownika nie wiążą (UŚUDE art. 8, KC art. 384). Bez regulaminu nie działa więc żadne ograniczenie odpowiedzialności, zastrzeżenie, że to wersja testowa, ani prawo do zablokowania konta.

Regulamin musi też opisać:
- zasady usuwania treści i blokowania kont,
- sposób zgłaszania nielegalnych treści,
- uzasadnianie decyzji o usunięciu treści albo blokadzie (DSA art. 14, 16 i 17).
Od 6.11.2026 karze za to w Polsce Prezes UKE. Przy braku obrotu kara wynosi do równowartości 6000 euro.

Wiele firm wykończeniowych to JDG, które mogą mieć część praw konsumenta (KC art. 385⁵). Zapisy muszą więc być jasne i uczciwe.

**Jak u nas**

1) Dodaj nową stronę apps/web/src/app/regulamin/page.tsx z sekcjami z planu regulaminu poniżej, plus wersję PDF do pobrania. Link do niej daj w stopce (site-footer.tsx) i na stronach logowania i rejestracji (app/(auth)/layout.tsx).
2) W RegisterForm (auth-forms.tsx:51-124) dodaj obowiązkowe pole „Akceptuję Regulamin i Umowę powierzenia przetwarzania danych”, z linkami do obu. Pole „Umowa ma dla mnie charakter zawodowy” dla JDG może być tylko dobrowolne.
3) W akcji register (actions/auth.ts:43-78) odrzucaj formularz bez zaznaczonego pola i zapisuj wersję oraz datę akceptacji (nowe kolumny w users albo osobna tabela w db/schema.ts).
4) Dopiero potem otwórz rejestrację, ustawiając w Vercelu REGISTRATION_OPEN=1.

Źródła: https://api.sejm.gov.pl/eli/acts/DU/2024/1513/text/T/D20241513L.pdf, https://api.sejm.gov.pl/eli/acts/DU/2026/795/text.pdf, https://api.sejm.gov.pl/eli/acts/DU/2026/1296/text.pdf, https://czasopismo.legeartis.org/2024/04/obowiazki-wynikajace-rozporzadzenia-dsa-wdrozenie-akt-uslugach-cyfrowych-dostawca-uslug-posrednich/, https://api.sejm.gov.pl/eli/acts/DU/2026/1244/text.pdf, https://prawakonsumenta.uokik.gov.pl/pytania-i-odpowiedzi/zagadnienia-ogolne/

Kod: `apps/web/src/app/(auth)/auth-forms.tsx:51-124`; `apps/web/src/server/actions/auth.ts:34-78`; `apps/web/src/server/registration.ts:7-9`; `apps/web/src/app/(auth)/layout.tsx:14-23`; `apps/web/src/components/site-footer.tsx:26-39`; `apps/web/src/db/schema.ts:32-52`

### 2. Umowa powierzenia (DPA) z każdą firmą i rejestr czynności przetwarzania

Czas: 1 dzień na tekst + 1–2 h na rejestr. Koszt: 0 zł (w pakiecie z przeglądem prawnika, jeśli go zamawiasz).

**Dlaczego**

Dane klientów, pracowników i podwykonawców, które wpisuje firma, są jej danymi. To ona jest administratorem, a Ty podmiotem przetwarzającym. RODO (art. 28) wymaga między wami umowy na piśmie, przy czym wystarczy forma elektroniczna. Umowa musi określać m.in.:
- na czyje polecenie przetwarzasz dane i jakie to dane,
- zabezpieczenia i dalszych przetwarzających,
- pomoc przy prawach osób i zgłaszanie naruszeń,
- usunięcie danych po zakończeniu umowy i audyty.

Bez takiej umowy obu stronom grozi kara do 10 mln euro albo 2% obrotu (art. 83 ust. 4), a duża firma nie może legalnie zacząć korzystać z programu. UODO karze za jej brak także małe podmioty.

Rejestr czynności przetwarzania prowadzisz w dwóch rolach: jako administrator i jako podmiot przetwarzający. Zwolnienie dla firm poniżej 250 osób Cię nie obejmuje, bo przetwarzasz dane stale (art. 30 ust. 5).

**Jak u nas**

1) Umowę powierzenia daj jako załącznik do regulaminu (np. /regulamin/umowa-powierzenia, plus PDF). Akceptacja tym samym polem przy rejestracji, z zapisem wersji i daty. Dużej firmie zaproponuj tę samą umowę do podpisu.
2) Rodzaje danych wypisz zgodnie z bazą:
- klienci: imię i nazwisko, telefon, e-mail, adres, notatki, oferty, decyzje z imieniem, datą, IP i przeglądarką,
- pracownicy: imię i nazwisko, telefon, branża, stawka, godziny, zaliczki, wypłaty, link dostępu,
- podwykonawcy: nazwa, NIP, telefon, e-mail, kwoty.
3) Dalsi przetwarzający: Vercel Inc. i ChiselStrike Inc. (Turso), a Anthropic dopiero po włączeniu AI. Zmiany zapowiadasz e-mailem, a firma może się sprzeciwić.
4) Rejestr czynności prowadź w zwykłym arkuszu, niepublicznie: jakie dane, czyje, po co, jak długo, komu, w jakim kraju.

Źródła: https://uodo.gov.pl/pl/file/1460, https://uodo.gov.pl/pl/138/4538, https://grantthornton.pl/publikacja/sprawdzenie-procesora-a-koniecznosc-zawarcia-umowy-powierzenia-danych-osobowych/

Kod: `apps/web/src/db/schema.ts:68-120, 297-409`; `apps/web/src/server/actions/portal.ts:20-32`; `README.md:77`

### 3. Hosting i baza z umowami powierzenia (Vercel Pro, plan Turso z DPA), najlepiej w UE

Czas: 2–4 h + ok. pół dnia na przeniesienie bazy z Claude. Koszt: Vercel Pro ok. 20 USD/mies. za osobę (ok. 80 zł); płatny plan Turso z DPA orientacyjnie ok. 25–30 USD/mies. Sprawdź aktualne cenniki..

**Dlaczego**

Vercel i Turso przetwarzają dane Twoich firm, więc z nimi też musisz mieć umowy powierzenia (RODO art. 28 ust. 2 i 4). Dane są dziś w USA: funkcje w regionie iad1, baza w US East. Potrzebna jest więc podstawa przekazania danych: EU-US Data Privacy Framework albo standardowe klauzule umowne, czyli SCC (art. 44–46). Brak umowy albo podstawy grozi karą do 20 mln euro albo 4% obrotu.

Vercel: według jego warunków DPA obejmuje tylko plany Pro i Enterprise, a Hobby jest wyłącznie do niekomercyjnego użytku osobistego.

Turso: udostępnia DPA w panelu „subskrybentom”. W 2024 r. dotyczyło to planów Scaler, Pro i Enterprise. Publicznej informacji o DPF albo SCC dla Turso nie znaleziono.

README samo zaleca przeniesienie bazy i serwerów do Europy przed wpuszczeniem prawdziwych klientów.

**Jak u nas**

1) Vercel: przejdź na Pro, zaakceptuj DPA (vercel.com/legal/dpa) i zapisz się na powiadomienia o zmianach podwykonawców.
2) Turso: sprawdź w panelu sekcję Documents. Konto założone przez integrację Vercel Marketplace może mieć inny dostęp. Przejdź na plan z DPA albo wybierz bazę z regionem w UE i z DPA.
3) Przenieś bazę do regionu w UE, jeśli Turso go oferuje. Potem w apps/web/vercel.json zmień region funkcji z iad1 na ten sam obszar, np. fra1 (Frankfurt) albo dub1 (Irlandia). Funkcje i baza muszą stać blisko siebie (README:103).
4) W polityce i w załączniku do umowy powierzenia wypisz: Vercel Inc. i ChiselStrike Inc. (Turso), kraj USA i mechanizm przekazania (DPF albo SCC). DPF obowiązuje, ale odwołanie C-703/25 P jest w toku, więc warto mieć też SCC.
5) Linki /klient/… i /pracownik/wejscie/… trafiają razem z kluczem dostępu do logów Vercela. Sprawdź, jak długo Vercel trzyma logi na Twoim planie, i wpisz to do polityki.
6) GitHub zostaje bez zmian, bo trzyma tylko kod i fikcyjne dane.

Źródła: https://vercel.com/legal/dpa, https://vercel.com/kb/guide/is-vercel-certified-under-dpf, https://vercel.com/docs/limits/fair-use-guidelines, https://vercel.com/docs/functions/configuring-functions/region, https://turso.tech/terms-of-use, https://turso.tech/privacy-policy, https://turso.tech/blog/secure-compliant-and-ready-for-the-pros, https://www.lewissilkin.com/insights/2025/09/03/transatlantic-trouble-not-this-time-latombes-challenge-to-eu-us-data-transfers-fails, https://digitalpolicyalert.org/event/35459-latombe-filed-appeal-against-general-court-dismissal-of-challenge-to-european-unionunited-states-data-protection-framework-adequacy-decision-in-latombe-v-commission, https://uodo.gov.pl/pl/file/1460

Kod: `apps/web/vercel.json:3`; `apps/web/src/db/index.ts:19-23`; `README.md:101-105`

### 4. Pełna polityka prywatności i jasna informacja przy rejestracji

Czas: 3–4 h. Koszt: 0 zł.

**Dlaczego**

Przy zakładaniu konta zbierasz nowe dane: imię, e-mail, hasło i dane firmy. Informacja z RODO (art. 13) musi więc być dostępna właśnie tam, a nie tylko w stopce.

W kodzie jest też haczyk. E-mail logowania jest po cichu kopiowany jako e-mail firmy, a ten widać publicznie na każdej stronie klienta i w tekście o odstąpieniu od umowy. Użytkownik dowiaduje się o tym dopiero w Ustawieniach. Zasada przejrzystości (art. 12–13) wymaga, żeby wiedział wcześniej.

Okresy przechowywania wpisz realne: konto do jego usunięcia, a potem do przedawnienia roszczeń. Dla roszczeń z działalności to 3 lata, liczone do końca roku (KC art. 118).

**Jak u nas**

1) Rozszerz politykę z etapu demo. Dopisz konta firm, Twoje dwie role (administrator i podmiot przetwarzający) oraz okresy przechowywania. Jeśli podłączysz formularz kontaktowy (np. Formspree), dopisz go jako odbiorcę. AI dopisz dopiero wtedy, gdy je włączysz.
2) Pod przyciskiem „Załóż konto” (auth-forms.tsx:112-114) dodaj: „Zakładając konto, akceptujesz Regulamin. Administratorem Twoich danych jest [IMIĘ I NAZWISKO / FIRMA]. Szczegóły w Polityce prywatności.”
3) Przy polu e-mail (auth-forms.tsx:82-92) dodaj podpowiedź: „Ten adres pokażemy Twoim klientom jako kontakt do firmy. Zmienisz go w Ustawieniach.” Możesz też przestać go kopiować (actions/auth.ts:66).

Źródła: https://uodo.gov.pl/pl/file/1460, https://api.sejm.gov.pl/eli/acts/DU/2026/795/text.pdf

Kod: `apps/web/src/app/polityka-prywatnosci/page.tsx`; `apps/web/src/app/(auth)/auth-forms.tsx:82-92, 112-114`; `apps/web/src/server/actions/auth.ts:66`; `apps/web/src/app/klient/[token]/page.tsx:115-120, 437-442`; `apps/web/src/app/panel/ustawienia/page.tsx:30`; `apps/web/src/content/site.ts:32-38`

### 5. Strona klienta: pełna informacja o tym, co zapisujesz, i miejsce na klauzulę firmy

Czas: 3–5 h. Koszt: 0 zł.

**Dlaczego**

Pod formularzami stoi zdanie „Zapisujemy imię i nazwisko, datę i godzinę akceptacji”. Poza demo kod zapisuje jednak też adres IP i przeglądarkę, więc ta informacja jest niepełna (RODO art. 13). Przy odrzuceniu oferty, pracach dodatkowych i uwagach do odbioru nie ma żadnej informacji. Nigdzie nie pada też, że administratorem danych jest firma.

Przeglądarka jest zapisywana, ale nigdzie się nie wyświetla, czyli zbierasz ją bez potrzeby (zasada minimalizacji, art. 5 ust. 1 lit. c). Protokół do druku pokazuje IP klienta każdemu, kto ma link.

Swoich klientów muszą informować firmy (art. 13–14). Bez miejsca na to w programie nie zrobią tego zgodnie z prawem. Mikroprzedsiębiorca może to zrobić m.in. przez swoją stronę internetową (ustawa o prawach konsumenta art. 4a).

**Jak u nas**

1) W portal-forms.tsx:43-45 i 119-121 zmień tekst na: „Zapisujemy imię i nazwisko, datę, godzinę i adres IP jako potwierdzenie Twojej decyzji. Administratorem danych jest [nazwa firmy z ustawień]. Więcej informacji: [link]”. To samo krótkie zdanie dodaj w RejectQuoteForm (50-62), DecideChangeOrderForm (64-91) i HandoverRemarksForm (126-154).
2) W server/actions/portal.ts:30 przestań zapisywać przeglądarkę (userAgent: null) albo dopisz ją do informacji.
3) W danych firmy (Ustawienia, actions/company.ts, tabela companies) dodaj pole „Informacja o danych osobowych (RODO)” z gotowym wzorem do uzupełnienia. Pokaż je jako link w stopce strony klienta (klient/[token]/page.tsx:446-451) i w aplikacji pracownika.
4) Protokół (protokol/page.tsx:110-114): rozważ pokazywanie IP tylko w panelu firmy, a nie na publicznej stronie. Zapytaj o to prawnika.

Źródła: https://uodo.gov.pl/pl/file/1460, https://api.sejm.gov.pl/eli/acts/DU/2026/1244/text.pdf

Kod: `apps/web/src/app/klient/[token]/portal-forms.tsx:43-45, 50-91, 119-121, 126-154`; `apps/web/src/server/actions/portal.ts:20-32`; `apps/web/src/app/klient/[token]/page.tsx:446-451`; `apps/web/src/app/klient/[token]/protokol/page.tsx:110-114, 126-128`; `apps/web/src/server/actions/company.ts:118-138`; `apps/web/src/db/schema.ts:19-30`

### 6. Usuwanie konta i danych, eksport i automatyczne czyszczenie

Czas: 1–2 dni z Claude. Koszt: 0 zł.

**Dlaczego**

Dane wolno trzymać tylko tak długo, jak są potrzebne (RODO art. 5 ust. 1 lit. e). Ludzie mają prawo do usunięcia i przeniesienia danych (art. 17 i 20). Jako podmiot przetwarzający musisz pomagać firmom w realizacji tych praw, a po zakończeniu umowy usunąć albo oddać dane (art. 28 ust. 3 lit. e i g). Użytkownik musi też móc w każdej chwili przestać korzystać z usługi (UŚUDE art. 7).

Dziś:
- nie da się usunąć konta ani klienta,
- pracownika można tylko wyłączyć,
- wygasłe sesje i liczniki AI nigdy się nie kasują,
- nieudane logowania kasują się tylko przy kolejnej nieudanej próbie,
- link klienta działa bez końca, dopóki zlecenie nie zostanie anulowane.

**Jak u nas**

1) W Ustawieniach (ustawienia/page.tsx:33-47) dodaj „Pobierz wszystkie dane” (CSV albo ZIP) i „Usuń konto firmy” z potwierdzeniem. Usuwaj jawnie, tabela po tabeli w jednej paczce, tak jak deleteJob, a nie przez ON DELETE. Dopóki tego nie ma, wpisz w regulaminie usuwanie na wniosek e-mailem w 14 dni.
2) Dodaj usuwanie klienta i pracownika po rozliczeniu.
3) Dodaj codzienne sprzątanie przez Vercel Cron (trasa, np. app/api/cron/…). Ma usuwać wygasłe sesje, nieudane logowania starsze niż 24 h, wpisy ai_requests starsze niż np. 30 dni i resztki demo.
4) Dodaj przycisk „Wyłącz link klienta” po rozliczeniu albo wygasanie linku po [X] miesiącach (queries.ts:422-427).
5) Okresy przechowywania wpisz do polityki i do umowy powierzenia.

Źródła: https://uodo.gov.pl/pl/file/1460, https://api.sejm.gov.pl/eli/acts/DU/2024/1513/text/T/D20241513L.pdf

Kod: `apps/web/src/app/panel/ustawienia/page.tsx:33-47`; `apps/web/src/server/auth.ts:52-74`; `apps/web/src/server/limits.ts:50, 81-91`; `apps/web/src/server/queries.ts:422-427`; `apps/web/src/server/actions/team.ts:84-95`; `apps/web/src/server/actions/jobs.ts:151-180`; `apps/web/src/server/actions/auth.ts:135-139`

### 7. Teksty dla klientów-konsumentów na stronie oferty: odstąpienie, formularz, potwierdzenie umowy

Czas: 1–2 dni + prawnik. Koszt: w ramach przeglądu u prawnika.

**Dlaczego**

Gdy klient firmy jest konsumentem i zawiera umowę przez link albo po wizycie u siebie w domu, firma musi mu dać:
- pełną informację o odstąpieniu od umowy,
- wzór formularza odstąpienia,
- potwierdzenie umowy na trwałym nośniku, np. w PDF
(ustawa o prawach konsumenta art. 12, 21, 27–30 i załącznik nr 2).

Bez tego klient może odstąpić od umowy nawet o 12 miesięcy dłużej (art. 29) i nie płacić za prace już wykonane (art. 36). Obowiązek ma firma, ale tekst daje Twój program. Błąd we wzorze powtórzy się więc u wszystkich firm, a one mogą mieć pretensje do Ciebie.

Pole o wcześniejszym rozpoczęciu prac jest już zrobione dobrze: jest domyślnie niezaznaczone i ma pouczenie.

**Jak u nas**

1) W klient/[token]/page.tsx:435-443 dodaj sposób i termin odstąpienia oraz link do wzoru formularza odstąpienia (strona do druku albo PDF).
2) Przed wysłaniem oferty wymagaj pełnych danych firmy: nazwy, adresu, NIP albo numeru w CEIDG lub KRS, e-maila i telefonu (actions/company.ts i wysyłka wyceny).
3) Po akceptacji daj klientowi do pobrania „Potwierdzenie zawarcia umowy” z treścią oferty, tymi informacjami i prośbą o wcześniejszy start.
4) Uwzględnij 30 dni na odstąpienie, gdy umowę zawarto podczas nieumówionej wizyty (art. 27 ust. 2).
5) Linku do platformy ODR nie dodawaj, bo platformę zamknięto.
6) Całość daj do sprawdzenia prawnikowi, o co prosi już README.

Źródła: https://api.sejm.gov.pl/eli/acts/DU/2026/1244/text.pdf, https://api.sejm.gov.pl/eli/acts/DU/2026/795/text.pdf, https://cms.law/en/bel/legal-updates/the-odr-platform-is-closing-what-businesses-need-to-know

Kod: `apps/web/src/app/klient/[token]/page.tsx:435-443`; `apps/web/src/app/klient/[token]/portal-forms.tsx:10-48`; `apps/web/src/server/actions/company.ts:118-138`; `README.md:109`

### 8. Bezpieczeństwo minimum i procedura na wypadek wycieku

Czas: 1–3 dni z Claude. Koszt: 0 zł na start (wysyłka e-maili zwykle ma darmowy próg; kopie zapasowe zależą od planu bazy).

**Dlaczego**

RODO (art. 32) wymaga zabezpieczeń dopasowanych do ryzyka, a w bazie są wypłaty pracowników i adresy klientów. Naruszeniem jest np. wyciek bazy, przejęcie konta albo link klienta wysłany do złej osoby. Jako administrator masz wtedy 72 godziny na zgłoszenie do Prezesa UODO (art. 33). Jako podmiot przetwarzający musisz bez zbędnej zwłoki zawiadomić firmy (art. 33 ust. 2; UODO przypomniało o tym 12.08.2026). Każde naruszenie zapisujesz w rejestrze (art. 33 ust. 5).

README samo wymienia braki: reset hasła, potwierdzanie e-maila, ochronę przed masowym zakładaniem kont i kopie zapasowe. Po incydencie UODO albo klient zapyta najpierw właśnie o to.

**Jak u nas**

1) Dodaj potwierdzanie e-maila i reset hasła. Do tego potrzebny jest dostawca wysyłki e-maili. Dopisz go jako odbiorcę danych w polityce i w umowie powierzenia.
2) Dodaj limit rejestracji z jednego IP, tak jak przy logowaniu (server/limits.ts).
3) Ustaw kopie zapasowe bazy w Turso i raz zrób próbne odtworzenie.
4) Włącz weryfikację dwuetapową (2FA) na kontach Vercel, Turso i GitHub oraz na skrzynce e-mail.
5) Spisz jedną stronę procedury: kto i co sprawdza, termin 72 h, wzór zawiadomienia dla firm (co się stało, czyje dane, ile osób, co zrobiono).
6) Załóż arkusz „rejestr naruszeń”.

Źródła: https://uodo.gov.pl/pl/file/1460, https://uodo.gov.pl/pl/138/4538

Kod: `README.md:107-115`; `apps/web/src/server/limits.ts:54-91`; `apps/web/src/server/actions/auth.ts:43-78`; `apps/web/src/server/auth.ts:14-74`

### 9. Aplikacja pracownika: informacja dla pracowników i mniej cudzych danych

Czas: 2–3 h. Koszt: 0 zł.

**Dlaczego**

Informować pracowników ma firma jako pracodawca i administrator (RODO art. 13). Twój program powinien jej to umożliwić, a regulamin i umowa powierzenia powinny mówić, że to obowiązek firmy.

Dziś pracownik nie dostaje żadnej informacji, a jego telefon zostaje zalogowany na 30 dni. Według opinii WP29 trwałe ciasteczko logowania warto zapowiedzieć.

Lista zleceń przy wpisywaniu godzin pokazuje każdemu pracownikowi wszystkie otwarte zlecenia firmy z nazwiskami klientów, a nie tylko te, przy których pracuje (zasada minimalizacji, art. 5 ust. 1 lit. c).

**Jak u nas**

1) W pracownik/wejscie/[token]/page.tsx, nad przyciskiem „Wejdź”, dodaj: „Po wejściu ten telefon zostanie zapamiętany na 30 dni (plik cookie). Twoje dane przetwarza [nazwa firmy]: [link do informacji firmy].”
2) Ten sam link daj w pracownik/layout.tsx.
3) W pracownik/page.tsx:59 i queries.ts (listOpenJobs) pokazuj tylko zlecenia przypisane pracownikowi albo jego ekipie, ewentualnie bez nazwiska klienta.

Źródła: https://uodo.gov.pl/pl/file/1460, https://ec.europa.eu/justice/article-29/documentation/opinion-recommendation/files/2012/wp194_en.pdf

Kod: `apps/web/src/app/pracownik/wejscie/[token]/page.tsx:56-72`; `apps/web/src/app/pracownik/page.tsx:38-60`; `apps/web/src/app/pracownik/layout.tsx:6-25`; `apps/web/src/server/queries.ts:62-70`; `apps/web/src/server/actions/worker-app.ts:21-35`

## Przed pierwszą opłatą

### 1. Ustal formę działalności: JDG albo limit działalności nierejestrowanej

Czas: 1 dzień formalności + rozmowa z księgowym. Koszt: wpis do CEIDG 0 zł; ZUS, podatki i księgowość według księgowego (biuro rachunkowe orientacyjnie od ok. 150–300 zł/mies.).

**Dlaczego**

Bez rejestracji firmy możesz zarabiać tylko wtedy, gdy spełniasz dwa warunki (Prawo przedsiębiorców art. 5):
- przez ostatnie 60 miesięcy nie prowadziłeś działalności gospodarczej,
- przychód w żadnym kwartale nie przekracza 225% płacy minimalnej, czyli w 2026 r. 10 813,50 zł.
Po przekroczeniu limitu masz 7 dni na wpis do CEIDG.

Jeśli już masz JDG, np. w wykończeniach, Ekipo prowadzisz w jej ramach. Przy sprzedaży przez internet na stronie muszą być co najmniej firma, NIP i adres (art. 20 ust. 3). Od tego, kto jest stroną umowy, zależą też polityka, regulamin i umowa powierzenia.

**Jak u nas**

1) Po decyzji zaktualizuj apps/web/src/content/site.ts (company.name, address, nip), stopkę, politykę, regulamin i umowę powierzenia. Wszędzie ma być ta sama strona umowy.
2) Zanim wystawisz pierwszą fakturę, ustal z księgowym PIT, VAT, faktury i KSeF dla opłat za Ekipo.

Źródła: https://api.sejm.gov.pl/eli/acts/DU/2025/1480/text.pdf, https://api.sejm.gov.pl/eli/acts/DU/2025/1242/text.pdf, https://api.sejm.gov.pl/eli/acts/DU/2024/1513/text/T/D20241513L.pdf

Kod: `apps/web/src/content/site.ts:26-30`; `apps/web/src/components/site-footer.tsx:18-24`

### 2. Płatny plan hostingu, bo na Vercel Hobby nie wolno zarabiać

Czas: 15 min. Koszt: ok. 20 USD/mies. za osobę w zespole (ok. 80 zł) plus ewentualne zużycie ponad limit.

**Dlaczego**

Według zasad Vercela plan Hobby jest wyłącznie do niekomercyjnego użytku osobistego. Pobieranie opłat od odwiedzających i reklamowanie sprzedaży usługi Vercel uznaje za użycie komercyjne. Na Hobby grozi więc zablokowanie projektu, a wtedy program przestaje działać wszystkim firmom naraz. Na Hobby nie ma też umowy powierzenia z Vercelem, bo jego DPA obejmuje tylko plany Pro i Enterprise.

**Jak u nas**

Jeśli nie zrobiłeś tego przed otwarciem rejestracji, najpóźniej teraz przejdź na Vercel Pro (Settings → Billing). Sprawdź też limit czasu funkcji (wycena AI potrzebuje do 120 s, README:105) i limity ruchu w nowym planie.

Źródła: https://vercel.com/docs/limits/fair-use-guidelines, https://vercel.com/legal/dpa

Kod: `apps/web/vercel.json:3`; `README.md:101-105`

### 3. Cennik i warunki opłat w regulaminie i na stronie

Czas: 1 dzień + prawnik. Koszt: 0 zł (plus prowizje operatora płatności).

**Dlaczego**

Warunki płatności są częścią umowy, więc muszą być w regulaminie, który użytkownik akceptuje (UŚUDE art. 8, KC art. 384). Zmiana cen w trakcie umowy wiąże użytkownika tylko wtedy, gdy go uprzedzisz i może wypowiedzieć umowę (KC art. 384¹). Wobec JDG z prawami konsumenta zapisy jednostronne albo niejasne nie wiążą (KC art. 385¹–385³). Ceny na stronie muszą jasno mówić, czy są netto, czy brutto, i czy opłata jest za firmę, czy za użytkownika.

**Jak u nas**

1) W site.ts uzupełnij pricing (monthlyPrice, tax, basis). Wtedy znikną chipy [CENA] i [netto / brutto] w pricing.tsx.
2) W regulaminie dodaj sekcję „Opłaty”: okres rozliczeniowy, faktury, co się dzieje przy braku płatności (najpierw przypomnienie i dostęp tylko do odczytu, bez kasowania danych), zmiany cen z wyprzedzeniem, np. 30 dni.
3) Przy zmianie pakietu w Ustawieniach (ustawienia/page.tsx:49-55) pokaż cenę i poproś o potwierdzenie. Dziś zmiana jest darmowa i działa od razu.
4) Operatora płatności dopisz do polityki prywatności jako odbiorcę danych. Danych kart nie trzymaj u siebie.

Źródła: https://api.sejm.gov.pl/eli/acts/DU/2024/1513/text/T/D20241513L.pdf, https://api.sejm.gov.pl/eli/acts/DU/2026/795/text.pdf, https://api.sejm.gov.pl/eli/acts/DU/2026/1244/text.pdf, https://prawakonsumenta.uokik.gov.pl/pytania-i-odpowiedzi/zagadnienia-ogolne/

Kod: `apps/web/src/content/site.ts:17-24`; `apps/web/src/components/pricing.tsx:43-46, 77-81`; `apps/web/src/app/panel/ustawienia/page.tsx:49-55`

### 4. Prawa JDG „na prawach konsumenta”: 14 dni na odstąpienie i zgodność usługi z umową

Czas: 1 dzień + prawnik. Koszt: w ramach przeglądu u prawnika.

**Dlaczego**

Firma jednoosobowa, dla której umowa nie ma charakteru zawodowego, ma część praw konsumenta (ustawa o prawach konsumenta art. 7aa, KC art. 385⁵). Przy płatnym pakiecie kupionym online chodzi o 14 dni na odstąpienie, wzór formularza odstąpienia i ochronę, gdy usługa cyfrowa nie działa zgodnie z umową. Bez informacji o odstąpieniu termin wydłuża się o 12 miesięcy (art. 29), więc ktoś mógłby żądać zwrotu opłat nawet po roku. Nie wolno też uzależniać zawarcia umowy od tego, czy JDG oświadczy, że umowa ma dla niej charakter zawodowy (KC art. 385⁵ § 1¹).

**Jak u nas**

1) Przy zakupie płatnego pakietu pokaż informację o 14 dniach, wzór formularza odstąpienia i prośbę o start usługi od razu, z pouczeniem o skutkach.
2) Pole „Umowa ma dla mnie charakter zawodowy” przy rejestracji (auth-forms.tsx) może być tylko dobrowolne.
3) W regulaminie nie wyłączaj wobec takich JDG odpowiedzialności za zgodność usługi z umową. Czy firma wykończeniowa na JDG kupuje Ekipo zawodowo, oceni prawnik.

Źródła: https://api.sejm.gov.pl/eli/acts/DU/2026/1244/text.pdf, https://api.sejm.gov.pl/eli/acts/DU/2014/827, https://api.sejm.gov.pl/eli/acts/DU/2026/795/text.pdf, https://prawakonsumenta.uokik.gov.pl/pytania-i-odpowiedzi/zagadnienia-ogolne/

Kod: `apps/web/src/app/(auth)/auth-forms.tsx:51-124`; `apps/web/src/app/panel/ustawienia/page.tsx:49-55`

### 5. Osobna zgoda na e-maile sprzedażowe, jeśli chcesz je wysyłać

Czas: 2–3 h. Koszt: 0 zł.

**Dlaczego**

Oferty płatnych pakietów i newslettery wysyłane e-mailem albo SMS-em, także na adresy firmowe, wymagają wcześniejszej zgody (Prawo komunikacji elektronicznej art. 398). Taka wiadomość musi być oznaczona jako informacja handlowa i wskazywać nadawcę (UŚUDE art. 9). Bez zgody grozi zarzut czynu nieuczciwej konkurencji i skargi do UKE albo UODO. Wiadomości serwisowe, np. reset hasła, zmiana regulaminu czy informacja o incydencie, zgody nie wymagają.

**Jak u nas**

1) W rejestracji albo w Ustawieniach dodaj osobne, domyślnie odznaczone pole „Chcę dostawać e-mailem informacje o nowościach i ofertach Ekipo”. Nie łącz go z akceptacją regulaminu.
2) Zapisuj datę i treść zgody (nowe kolumny w users).
3) W każdej wiadomości dawaj link do wypisania się.

Źródła: https://api.sejm.gov.pl/eli/acts/DU/2024/1221/text.pdf, https://api.sejm.gov.pl/eli/acts/DU/2024/1513/text/T/D20241513L.pdf

Kod: `apps/web/src/app/(auth)/auth-forms.tsx:104-110`; `apps/web/src/db/schema.ts:32-52`

## Na razie niepotrzebne

- **Baner zgody na cookies**
  - why: Strona ustawia jeden plik cookie, budowa_session, i to dopiero po zalogowaniu, wejściu do demo albo wejściu pracownika z linku. Nie ma analityki, pikseli, map ani zewnętrznych skryptów, a czcionki idą z Twojej domeny. Zapis konieczny do usługi, o którą prosi użytkownik, nie wymaga zgody (Prawo komunikacji elektronicznej art. 399 ust. 3 pkt 2). Wystarczy akapit w polityce prywatności. Baner będzie potrzebny dopiero po dodaniu analityki, czatu albo osadzonych map, i to przed ich uruchomieniem. Opcjonalnie, zgodnie z opinią WP29 o trwałych ciasteczkach logowania: dodaj pole „Zapamiętaj mnie” albo krótką informację o 30 dniach przy wejściu pracownika.
- **Osobna polityka cookies**
  - why: Wystarczy krótka sekcja w polityce prywatności: nazwa ciasteczka, cel (utrzymanie zalogowania), czas (do 30 dni albo do wylogowania) i jak je usunąć.
- **Pełny regulamin i umowa powierzenia już na pokaz demo**
  - why: Dopóki rejestracja jest zamknięta, a w demo są tylko dane przykładowe, nikt nie zawiera z Tobą umowy o konto i nie powierza Ci danych swoich klientów. Na pokaz wystarczą krótkie zasady konta demo i polityka prywatności. Pełny komplet musi być gotowy przed pierwszą prawdziwą firmą, także przed kontem założonym ręcznie.
- **Pole „wyrażam zgodę na przetwarzanie danych osobowych”**
  - why: Konto i usługa opierają się na umowie (RODO art. 6 ust. 1 lit. b), a ochrona logowania i dowód akceptacji oferty na prawnie uzasadnionym interesie (lit. f), nie na zgodzie. Zgoda, którą można w każdej chwili wycofać, byłaby tu złą podstawą. Potrzebne są informacja (polityka, klauzula) i akceptacja regulaminu. Osobna zgoda jest potrzebna tylko na marketing.
- **Inspektor ochrony danych (IOD)**
  - why: Nie jest obowiązkowy, bo nie monitorujesz ludzi na dużą skalę i nie przetwarzasz danych szczególnych kategorii, np. o zdrowiu (RODO art. 37). W polityce wystarczy zdanie, że IOD nie wyznaczono, i Twój e-mail.
- **Zgłaszanie bazy danych do UODO**
  - why: Od 25.05.2018, czyli od wejścia RODO, takiego obowiązku nie ma. Zamiast tego prowadzisz własny rejestr czynności przetwarzania i nikomu go nie wysyłasz, dopóki UODO o niego nie poprosi.
- **Opis wycen AI i Anthropic w polityce i umowie powierzenia**
  - why: Dopóki w internecie nie ma klucza ANTHROPIC_API_KEY, nic nie trafia do Anthropic. Usuń tylko roboczą notatkę o AI ze strony polityki. Przed włączeniem AI dopisz Anthropic jako odbiorcę i opisz przekazanie danych do USA. Przyjmij też warunki komercyjne Anthropic z DPA. Pamiętaj, że użytkownicy będą wklejać wiadomości klientów i wysyłać zdjęcia ich mieszkań.
- **Link do unijnej platformy ODR**
  - why: Platformę zamknięto 20.07.2025, więc nie trzeba jej podawać ani w regulaminie, ani na stronie klienta.
- **Deklaracja dostępności (Europejski akt o dostępności)**
  - why: Polska ustawa (Dz.U. 2024 poz. 731) obejmuje usługi dla konsumentów i nie dotyczy mikroprzedsiębiorców. Ekipo działa B2B i prowadzi je jedna osoba. Wystarczą dobre praktyki: kontrast i podpisane pola formularzy.
- **Raporty przejrzystości i obowiązki platform z DSA**
  - why: Mikro- i małe firmy są z nich zwolnione (DSA art. 15 i 19). Ciebie dotyczą tylko: punkt kontaktowy, zasady moderacji w regulaminie, zgłaszanie nielegalnych treści i uzasadnienie blokady.
- **Umowa powierzenia z GitHubem**
  - why: Repozytorium ma tylko kod i fikcyjne dane przykładowe, a pliki .env i lokalna baza są w .gitignore. Dopóki tak zostaje, GitHub nie przetwarza danych użytkowników aplikacji.
- **Nowa JDG tylko po to, żeby pokazać demo**
  - why: Dopóki nic nie zarabiasz, demo nie wymaga rejestrowania firmy, ale na stronie i tak musisz podać, kto ją prowadzi. Jeśli już masz JDG, prowadź Ekipo w niej. O formie działalności decydujesz przed pierwszą opłatą (limit działalności nierejestrowanej).

## Do prawnika albo księgowego

- Dane na stronie: czy jako osoba prywatna bez JDG musisz publikować adres zamieszkania (UŚUDE art. 5 ust. 2 pkt 2), czy wystarczy adres do korespondencji. Czy darmowa beta to już „działalność zarobkowa” w rozumieniu art. 2 pkt 6 UŚUDE i „usługa społeczeństwa informacyjnego” w rozumieniu DSA.
- Komplet tekstów przed otwarciem rejestracji: polityka prywatności, regulamin z zasadami moderacji (DSA art. 14, 16, 17), umowa powierzenia z załącznikami i wzór klauzuli informacyjnej dla firm.
- Strona klienta i dowód akceptacji: czy wpisanie imienia, zaznaczenie pola i zapis daty i IP wystarczą jako dowód akceptacji oferty, zwłaszcza przy robotach budowlanych (art. 648 § 1 KC).
- Strona klienta i odstąpienie: czy to umowa na odległość, czy zawarta poza lokalem firmy, czyli 14 czy 30 dni na odstąpienie i tryb z art. 15 czy 21 u.p.k. Do sprawdzenia też wzór formularza odstąpienia, potwierdzenie umowy na trwałym nośniku i tekst protokołu odbioru.
- Kto jest administratorem danych technicznych o klientach i pracownikach firm (IP przy akceptacji, wejścia z linków): Ty czy firma. Jak długo trzymać IP i dane przeglądarki. Czy IP może być widoczne na publicznym protokole.
- JDG jako użytkownik: czy umowa z Ekipo ma dla firmy wykończeniowej na JDG charakter zawodowy (art. 385⁵ KC, art. 7aa u.p.k.). Które zapisy są wobec niej bezpieczne (limit odpowiedzialności, zmiana cen, zawieszenie konta) i czy przy płatnych pakietach dawać jej 14 dni na odstąpienie.
- Umowa powierzenia: termin zgłoszenia naruszenia firmie (24 czy 48 h), termin usunięcia danych po zamknięciu konta, retencja kopii zapasowych w Turso, sposób ogłaszania zmian dalszych przetwarzających i zasady audytu (audytu nie można wyłączyć).
- Przekazywanie danych do USA: czy umowy Vercel Pro (DPA, SCC, DPF) i Turso (DPA z panelu, brak publicznej informacji o SCC i DPF) wystarczą, czy lepiej przenieść bazę i serwery do UE.
- Przed włączeniem wycen AI: zdjęcia z mieszkań i wklejane wiadomości klientów to dane osób trzecich. Czy potrzebna jest ocena skutków (DPIA), co wynika z AI Act (art. 50) i co sprawdzić w warunkach Anthropic (https://www.anthropic.com/legal/data-processing-addendum).
- Jeśli po pokazie duża firma chce od razu zacząć: wersja umowy powierzenia do podpisu i odpowiedź na jej ankietę bezpieczeństwa albo audyt.
- Z księgowym, nie z prawnikiem: działalność nierejestrowana czy JDG, PIT, VAT, faktury i KSeF przed pierwszą opłatą.

## Plan polityki prywatności

- Kto jest administratorem: [IMIĘ I NAZWISKO / FIRMA], [ADRES], [E-MAIL KONTAKTOWY]. Inspektora ochrony danych nie wyznaczono.
- Nasze dwie role: dane kont firm, logowań, demo i kontaktu przetwarzamy jako administrator. Dane klientów, pracowników i podwykonawców wpisane przez firmę przetwarzamy na jej polecenie, a ich administratorem jest firma (umowa powierzenia).
- Odwiedziny strony: Vercel zapisuje w logach serwera adres IP, przeglądarkę, adres strony i czas. Cel: działanie i bezpieczeństwo serwisu (prawnie uzasadniony interes). Okres: według ustawień Vercel, do sprawdzenia.
- Konto firmy: imię, e-mail logowania, hasło (tylko jako skrót scrypt), nazwa firmy, NIP, adres, telefon i e-mail firmy. Dane firmy widzą jej klienci na stronie oferty. Podstawa: umowa. Okres: do usunięcia konta, potem do przedawnienia roszczeń (3 lata, art. 118 KC).
- Ochrona logowania: przy nieudanej próbie zapisujemy wpisany e-mail, adres IP i czas. Po 5 nieudanych próbach na jeden adres albo 20 z jednego IP w ciągu 15 minut logowanie jest blokowane. Podstawa: prawnie uzasadniony interes (ochrona kont). Usuwamy po 24 h.
- Konto demo: jedno konto, wspólne dla wszystkich odwiedzających. To, co wpiszesz, widzą inni, aż do codziennego kasowania. Nie wpisuj prawdziwych danych osób. W demo nie zapisujemy adresu IP ani przeglądarki przy decyzjach na stronie klienta.
- Strona zlecenia dla klienta (/klient): przy decyzjach o ofercie, pracach dodatkowych i odbiorze zapisujemy wpisane imię i nazwisko, datę, godzinę, adres IP [i przeglądarkę, jeśli zostanie] oraz uwagi. Administratorem jest firma, która wysłała link, a dane służą jej jako dowód decyzji. Link działa do anulowania zlecenia [albo do wygaśnięcia].
- Aplikacja pracownika (/pracownik): imię i nazwisko, telefon, stawkę, godziny, zaliczki i wypłaty wpisuje firma, która jest ich administratorem. Wejście przez osobisty link; telefon pozostaje zalogowany do 30 dni.
- Formularz kontaktowy: dziś nic nie wysyła. Po włączeniu zbiera imię, e-mail albo telefon i wiadomość, tylko po to, żeby odpowiedzieć (prawnie uzasadniony interes). Obsługuje go [DOSTAWCA FORMULARZA]. Dane trzymamy do zakończenia sprawy.
- Komu przekazujemy dane: Vercel Inc. (hosting, USA), ChiselStrike Inc. / Turso (baza danych, USA), [dostawca poczty e-mail] i organy uprawnione z mocy prawa. Anthropic (model AI) dopiero po włączeniu wycen AI.
- Przekazywanie danych poza EOG: dane są w USA. Podstawa: EU-US Data Privacy Framework albo standardowe klauzule umowne [wpisz po sprawdzeniu u każdego dostawcy]. Kopię zabezpieczeń można dostać na prośbę wysłaną na [E-MAIL].
- Okresy przechowywania w jednej tabeli: konto, sesja (30 dni albo do wylogowania), nieudane logowania (24 h), demo (do resetu raz na dobę), korespondencja (do zakończenia sprawy i przedawnienia roszczeń), logi hostingu.
- Pliki cookies: jeden plik budowa_session. Utrzymuje zalogowanie, działa do 30 dni albo do wylogowania i jest niezbędny. Nie ma cookies analitycznych ani reklamowych. Jak go usunąć; bez niego logowanie nie działa.
- Twoje prawa: dostęp, sprostowanie, usunięcie, ograniczenie, przeniesienie danych (przy umowie) i sprzeciw (przy prawnie uzasadnionym interesie). Jak złożyć wniosek (e-mail, termin odpowiedzi). Prawo skargi do Prezesa UODO.
- Czy musisz podać dane: bez e-maila i hasła nie założysz konta. Bez imienia i nazwiska nie potwierdzisz decyzji na stronie klienta.
- Brak profilowania: nie podejmujemy decyzji automatycznie i nie profilujemy (art. 22 RODO).
- Wyceny AI (sekcja dopiero po włączeniu funkcji): co trafia do Anthropic (zdjęcia, opis, dane zlecenia, katalog stawek), że program nie zapisuje zdjęć, na jakiej podstawie i że dane trafiają do USA.
- Bezpieczeństwo i incydenty: hasła przechowujemy tylko jako skróty, połączenie jest szyfrowane, linki są losowe. Podejrzenie wycieku zgłoś na [E-MAIL].
- Zmiany polityki: wersja z [DATA] i krótka historia zmian.

## Plan regulaminu

- Usługodawca i kontakt: [IMIĘ I NAZWISKO / FIRMA], [ADRES], [NIP, jeśli JDG], [E-MAIL]. Punkt kontaktowy dla użytkowników i organów (DSA art. 11–12); kontakt po polsku i angielsku.
- Definicje: Ekipo, Firma (użytkownik), Klient firmy, Pracownik, link klienta i link pracownika, Konto demo.
- Rodzaj i zakres usług: panel firmy, wyceny i strona oferty dla klienta, prace dodatkowe, protokół odbioru, kalendarz, pracownicy i lista płac, podwykonawcy, konto demo. Wyceny AI są obecnie wyłączone.
- Okres testów (beta): bezpłatnie, bez gwarancji dostępności, funkcje mogą się zmieniać. O płatnościach uprzedzimy z wyprzedzeniem; nie ma automatycznego przejścia na płatny plan.
- Wymagania techniczne i zagrożenia: przeglądarka z JavaScriptem i cookies oraz e-mail. Każdy, kto ma link klienta albo pracownika, widzi jego treść, więc wysyłaj go tylko właściwej osobie. Używaj silnego hasła i uważaj na phishing.
- Zawarcie umowy: kroki rejestracji, akceptacja regulaminu i umowy powierzenia (z zapisem wersji i daty), poprawianie błędów we wpisanych danych, język polski, regulamin do pobrania w PDF.
- Konto demo: wspólne i publiczne, kasowane raz na dobę. Nie wolno w nim wpisywać prawdziwych danych osób ani treści bezprawnych.
- Obowiązki firmy: wpisuje dane zgodnie z prawem i informuje swoich klientów i pracowników (klauzula RODO firmy). Odpowiada za treść ofert, warunków i protokołów oraz za obowiązki wobec klientów-konsumentów. Wzory tekstów w programie to pomoc, nie porada prawna.
- Treści bezprawne i moderacja (DSA art. 14, 16, 17, 18): kiedy usuwamy treść albo blokujemy konto. Nie ma decyzji automatycznych, każdą sprawdza człowiek. Jak zgłosić nielegalną treść (e-mail, co napisać). Uzasadnienie decyzji przychodzi e-mailem. Gdy treść grozi czyjemuś życiu albo bezpieczeństwu, zawiadamiamy organy.
- Dane, kopie zapasowe, eksport i usunięcie: eksport danych przed zamknięciem konta, usunięcie na wniosek w [14] dni, kopie zapasowe kasowane po [X] dniach.
- Reklamacje: e-mail, co opisać, odpowiedź w 14 dni.
- Odpowiedzialność: ograniczenia tylko w granicach prawa, bez klauzul niedozwolonych wobec JDG na prawach konsumenta. Nie odpowiadamy za treści wpisane przez firmę.
- Opłaty (po okresie testów): cennik (netto albo brutto), okres rozliczeniowy, faktury, skutki braku płatności, zmiany cen z wyprzedzeniem. JDG na prawach konsumenta ma 14 dni na odstąpienie.
- Rozwiązanie umowy: użytkownik może zakończyć umowę w każdej chwili, usuwając konto. Usługodawca tylko z ważnych powodów i z terminem wypowiedzenia. Co dzieje się wtedy z danymi.
- Zmiany regulaminu: zawiadomienie e-mailem z wyprzedzeniem (np. 14 dni) i prawo wypowiedzenia umowy (art. 384¹ KC).
- Prawo właściwe: prawo polskie; sąd według przepisów ogólnych, bez narzucania sądu daleko od użytkownika.
- Załącznik 1, umowa powierzenia (art. 28 RODO):
- przedmiot, czas trwania, charakter i cel przetwarzania;
- rodzaje danych (klienci, pracownicy, podwykonawcy, dane decyzji z IP) i kategorie osób;
- przetwarzanie tylko na polecenie firmy, także przy przekazaniu danych do USA;
- poufność i środki bezpieczeństwa;
- dalsi przetwarzający (Vercel Inc., ChiselStrike Inc./Turso, Anthropic tylko z AI), z zapowiedzią zmian i prawem sprzeciwu;
- pomoc przy prawach osób;
- zgłaszanie naruszeń firmie w [24–48] h, z informacjami potrzebnymi do jej zgłoszenia;
- usunięcie albo zwrot danych po zakończeniu umowy w [X] dni;
- audyty;
- zakaz używania danych do własnych celów.
- Załącznik 2, środki bezpieczeństwa: hasła scrypt, tokeny sesji zapisane tylko jako skróty, HTTPS, ciasteczko httpOnly i Secure, limity logowań, losowe linki z możliwością unieważnienia, kopie zapasowe, 2FA na kontach dostawców, dostęp do bazy tylko dla operatora.
- Załącznik 3: wzór klauzuli informacyjnej dla klientów i pracowników firmy, do uzupełnienia w Ustawieniach.

## Poprawki ze sprawdzenia prawnego

### 1. [wrong] Przed pokazem demo, nr 4 („Demo: ostrzeżenie…”): „Treści bezprawne: odpowiadasz za nie jak dostawca hostingu.”

Problem: This gets the liability rule wrong. Under DSA art. 6 a hosting provider is NOT liable for content users store, unless it knows about illegal content and does not act quickly. From 6.11.2026 Poland repeals its own liability exemptions (UŚUDE chapter 3, art. 12–15), so DSA art. 6 is the only basis left. The duties in art. 14 and 16 are separate from liability.

Dowód: https://www.eu-digital-services-act.com/Digital_Services_Act_Article_6.html (text of Reg. 2022/2065 art. 6; EUR-Lex blocked these fetches): „the service provider shall not be liable for the information stored”; https://api.sejm.gov.pl/eli/acts/DU/2026/1296/text.pdf (art. 1 pkt 5): „uchyla się rozdział 3”

Poprawka: Zamień na: „Treści bezprawne: za wpisy gości nie odpowiadasz, dopóki o nich nie wiesz. Gdy dostaniesz zgłoszenie albo sam je zauważysz, musisz je szybko usunąć lub zablokować (DSA art. 6). Niezależnie od tego jako dostawca hostingu musisz mieć zasady moderacji w regulaminie i sposób zgłaszania treści (DSA art. 14 i 16). Od 6.11.2026 za ich brak karze Prezes UKE.”

### 2. [missing] Podsumowanie („Pełny komplet… hosting z umowami powierzenia” dopiero przed prawdziwą firmą) oraz Przed pokazem demo, nr 3, krok 3

Problem: The checklist requires DPAs with Vercel/Turso and a legal basis for transfers to the US only once firms enter real data. But the operator is already a controller of personal data that Vercel and Turso process for him in the US: the e-mail and IP of every failed login stored in Turso (server/limits.ts:83), Vercel server logs with IPs, and whatever demo visitors type. RODO art. 28 ust. 3 has no minimum threshold. Vercel's DPA covers only Pro/Enterprise, Turso's only paid plans, and there is no public DPF/SCC basis for Turso (art. 44–46). So the gap exists before the demo, not only before registration.

Dowód: https://vercel.com/legal/dpa: „for Customers who are on Enterprise and Pro plans”; https://turso.tech/blog/secure-compliant-and-ready-for-the-pros: „Users on Scaler, Pro and custom Enterprise plans”; code apps/web/src/server/limits.ts:83 insert(loginAttempts).values({ id, email, ip })

Poprawka: Dopisz do „Przed pokazem demo”: „Już dziś jesteś administratorem danych, które Vercel i Turso przetwarzają dla Ciebie w USA: e-mail i IP przy każdym nieudanym logowaniu (tabela login_attempts), logi serwera z adresami IP i wpisy gości w demo. RODO art. 28 ust. 3 wymaga na to umowy powierzenia, a art. 44–46 podstawy przekazania do USA. Na Vercel Hobby takiej umowy nie ma, a na darmowym planie Turso też jej nie ma. Najlepiej przed pokazem przejdź na Vercel Pro (DPA z SCC, Vercel ma też DPF) i na plan Turso z DPA. Jeśli to teraz niemożliwe, ogranicz dane: w login_attempts zapisuj skrót HMAC (z tajnym kluczem) e-maila i IP zamiast wartości jawnych, kasuj wpisy po 15 minutach i opisz to w rejestrze czynności. Jeśli Turso da tylko SCC, przed przekazaniem zrób krótką ocenę przekazania (TIA).”

### 3. [wrong] Podsumowanie („Przed pierwszą opłatą dochodzą jeszcze: … płatny plan Vercel”) i Przed pierwszą opłatą, „Płatny plan hostingu…”: „Jeśli nie zrobiłeś tego przed otwarciem rejestracji, najpóźniej teraz przejdź na Vercel Pro”

Problem: This puts Vercel Pro at the first payment, or lets it slip past opening registration. That deadline is too late. Vercel's DPA exists only on Pro/Enterprise, and RODO art. 28 ust. 2 and 4 require a sub-processor contract before the first real firm's data, including an account created by hand for the boss's firm. Separately, Vercel counts any deployment for financial gain, including advertising the sale of a service, as commercial use. The landing page with a price list arguably already does this. This last point comes from Vercel's contract, not from statute.

Dowód: https://vercel.com/docs/limits/fair-use-guidelines: „Hobby teams are restricted to non-commercial personal use only.”; https://vercel.com/legal/dpa: „for Customers who are on Enterprise and Pro plans”

Poprawka: W podsumowaniu przenieś „płatny plan Vercel” do kompletu „zanim jakakolwiek firma wpisze prawdziwe dane”. W punkcie „Płatny plan hostingu” zamień pierwsze zdanie na: „Vercel Pro musisz mieć już przed pierwszą prawdziwą firmą, bo tylko na Pro jest umowa powierzenia (RODO art. 28). Przy pierwszej opłacie sprawdź już tylko limity i koszty planu.”

### 4. [wrong] Przed otwarciem rejestracji, „Hosting i baza…”: „Brak umowy albo podstawy grozi karą do 20 mln euro albo 4% obrotu.”

Problem: This mixes two fine levels. A missing DPA (art. 28) falls under art. 83 ust. 4 lit. a: up to EUR 10 mln or 2% of turnover. Only a transfer without a legal basis (art. 44–49) falls under art. 83 ust. 5 lit. c: up to EUR 20 mln or 4%.

Dowód: https://uodo.gov.pl/pl/file/1460 (consolidated RODO text, art. 83 ust. 4 lit. a): „obowiązków administratora i podmiotu przetwarzającego, o których mowa w art. 8, 11, 25–39”

Poprawka: „Brak umowy powierzenia z Vercelem lub Turso grozi karą do 10 mln euro albo 2% obrotu (art. 83 ust. 4 lit. a). Przekazanie danych do USA bez podstawy grozi karą do 20 mln euro albo 4% obrotu (art. 83 ust. 5 lit. c).”

### 5. [overstated] Nie potrzeba teraz, „Baner zgody na cookies” (WP29 jako „Opcjonalnie”); plan polityki („jest niezbędny”); Aplikacja pracownika („trwałe ciasteczko logowania warto zapowiedzieć”)

Problem: No banner is needed; that part is correct (PKE art. 399 ust. 3 pkt 2). But the cookie is not a session cookie: startSession sets expires = now + 30 days for every login, demo entry and worker link (server/auth.ts:12, 54, 62). The WP29 opinion the checklist itself cites says persistent login cookies are NOT exempt, and that a 'remember me' checkbox is the way to get consent. So this is required, not optional, and the cookie is not 'niezbędny' for 30 days.

Dowód: https://ec.europa.eu/justice/article-29/documentation/opinion-recommendation/files/2012/wp194_en.pdf (pkt 3.2): „Persistent login cookies which store an authentication token across browser sessions are not exempted”

Poprawka: Zamień „Opcjonalnie…” na: „Baner nie jest potrzebny, ale ciasteczko budowa_session jest dziś trwałe (30 dni). Według opinii WP29 (WP194, pkt 3.2) trwałe ciasteczko logowania nie jest zwolnione ze zgody. Domyślnie ustaw je jako sesyjne (bez expires). Na 30 dni zapisuj je tylko po zaznaczeniu pola „Zapamiętaj mnie na 30 dni (plik cookie)” przy logowaniu albo po kliknięciu „Zapamiętaj ten telefon na 30 dni” przy wejściu pracownika. W demo zawsze sesyjne.” W planie polityki napisz: „sesyjne; na 30 dni tylko, gdy wybierzesz Zapamiętaj mnie”. W punkcie o pracownikach zamień „warto zapowiedzieć” na „trzeba uzyskać zgodę (przycisk)”.

### 6. [missing] Przed otwarciem rejestracji: brak punktu o Data Act (dotyczy regulaminu oraz usuwania i eksportu danych)

Problem: Data Act chapter VI (in force since 12.09.2025) covers data processing services and in practice includes SaaS; a lawyer should confirm this for Ekipo. Chapter VI has no SME exemption; a lighter regime exists only in the Digital Omnibus proposal, which is still being negotiated. A production SaaS must put switching and export terms in the written contract (art. 25): at most 2 months' notice, a 30-day transition, at least 30 days to retrieve data, a list of exportable data, and erasure. It must also give information (art. 26), publish where its infrastructure is and which jurisdiction applies (art. 28), and charge no switching fees from 12.01.2027 (art. 29). A free non-production test version for a limited time is exempt (art. 31 ust. 2), but customers must be told before the contract which obligations do not apply (art. 31 ust. 3).

Dowód: https://www.springlex.eu/en/packages/data-act/data-act-regulation/article-31/ (text of Reg. 2023/2854; EUR-Lex https://eur-lex.europa.eu/eli/reg/2023/2854/oj blocked these fetches): „provided as a non-production version for testing and evaluation purposes”

Poprawka: Dodaj punkt: „Data Act (rozp. 2023/2854, rozdz. VI) obejmuje też programy SaaS (do potwierdzenia przez prawnika). W okresie testów napisz w regulaminie, że Ekipo to bezpłatna wersja testowa na ograniczony czas, i wymień obowiązki z rozdziału VI, których nie stosujesz (art. 31 ust. 2–3). Przed wersją produkcyjną dopisz do regulaminu:
- prawo firmy do przeniesienia danych do innego dostawcy albo ich usunięcia,
- wypowiedzenie najwyżej 2 miesiące,
- okres przejściowy 30 dni,
- co najmniej 30 dni na pobranie danych,
- listę danych do eksportu (art. 25),
- informacje z art. 26 i 28,
- od 12.01.2027 brak opłat za zmianę dostawcy (art. 29).
Proponowany Digital Omnibus może to złagodzić dla MŚP, więc sprawdź jego stan przed startem.”

### 7. [missing] Przed otwarciem rejestracji, „Teksty dla klientów-konsumentów…” (i zdanie „Pole o wcześniejszym rozpoczęciu prac jest już zrobione dobrze”)

Problem: The item lists only withdrawal information, the withdrawal form, the confirmation and the firm's details. Art. 12 ust. 1 u.p.k. requires more before acceptance: total price with taxes (pkt 5), payment terms (pkt 7), time of performance and complaint procedure (pkt 8), costs if the client withdraws after an early start (pkt 11), loss of withdrawal after full performance (pkt 12), statutory liability for conformity (pkt 13), and out-of-court dispute resolution (pkt 21). KC art. 66¹ § 2 adds information duties for offers made electronically: the technical steps, how to correct input errors, languages, and how the contract is stored. This applies to firms' offers in the portal and to Ekipo's own sign-up if the operator is a przedsiębiorca. For contracts concluded away from the firm's premises, the early-start request must be on a durable medium (art. 15 ust. 3 pkt 1). The checkbox alone does not meet this.

Dowód: https://api.sejm.gov.pl/eli/acts/DU/2026/1244/text.pdf (art. 12 ust. 1 pkt 13): „przewidzianej przez prawo odpowiedzialności przedsiębiorcy za zgodność świadczenia z umową”; https://api.sejm.gov.pl/eli/acts/DU/2026/795/text.pdf (art. 66¹ § 2 pkt 1): „czynnościach technicznych składających się na procedurę zawarcia umowy”

Poprawka: Dopisz: „Przed akceptacją strona oferty musi pokazać wszystkie informacje z art. 12 ust. 1 u.p.k., m.in.:
- łączną cenę z podatkami (pkt 5),
- sposób i termin zapłaty (pkt 7),
- termin wykonania i procedurę reklamacji (pkt 8),
- obowiązek zapłaty za prace wykonane do odstąpienia (pkt 11),
- utratę prawa odstąpienia po pełnym wykonaniu usługi (pkt 12, art. 38 ust. 1 pkt 1),
- ustawową odpowiedzialność za zgodność świadczenia z umową (pkt 13),
- pozasądowe sposoby rozwiązywania sporów (pkt 21).
Dodaj też informacje z art. 66¹ § 2 KC: jak przebiega akceptacja, jak poprawić błąd w imieniu, w jakim języku zawierana jest umowa i jak dostać jej kopię. Przy umowie zawartej poza lokalem prośba o wcześniejszy start musi być na trwałym nośniku (art. 15 ust. 3 pkt 1), więc wyślij ją klientowi w PDF albo e-mailem.” Zdanie o polu zamień na: „Pole ma dobre pouczenie, ale brakuje potwierdzenia na trwałym nośniku.” W regulaminie Ekipo, w części „Zawarcie umowy”, dopisz też skutki potwierdzenia rejestracji i to, że nie stosujesz kodeksów etycznych (art. 66¹ § 2 pkt 2 i 6 KC).

### 8. [missing] Nie potrzeba teraz, „Raporty przejrzystości…”: „Ciebie dotyczą tylko: punkt kontaktowy, zasady moderacji w regulaminie, zgłaszanie nielegalnych treści i uzasadnienie blokady.”

Problem: The 'tylko' list is incomplete. Hosting providers, with no micro-enterprise exemption, must also: report suspected crimes that threaten someone's life or safety to police or prosecutors (art. 18); comply with orders from authorities (art. 9–10); and confirm receipt of each notice and tell the person who sent it what was decided (art. 16 ust. 4–5). The Polish act fines breaches of art. 9, art. 16 ust. 1, 2 and 4–6, and art. 18.

Dowód: https://api.sejm.gov.pl/eli/acts/DU/2026/1296/text.pdf (art. 22zzn ust. 2 UŚUDE): „Dostawca usługi hostingu, który nie wypełnia obowiązków, o których mowa w:” … „3) art. 18”; https://www.eu-digital-services-act.com/Digital_Services_Act_Article_18.html: „it shall promptly inform the law enforcement or judicial authorities”

Poprawka: „Ciebie dotyczą:
- punkt kontaktowy dla organów i użytkowników (art. 11–12),
- zasady moderacji w regulaminie (art. 14),
- zgłaszanie nielegalnych treści, z potwierdzeniem odbioru i informacją o decyzji dla zgłaszającego (art. 16),
- uzasadnienie blokady (art. 17),
- zawiadomienie policji lub prokuratury o podejrzeniu przestępstwa zagrażającego życiu lub bezpieczeństwu (art. 18),
- wykonywanie nakazów organów (art. 9–10).”

### 9. [missing] Przed otwarciem rejestracji, „Bezpieczeństwo minimum i procedura na wypadek wycieku” („UODO przypomniało o tym 12.08.2026”)

Problem: Two problems. First, the item leaves out art. 34: telling affected people about a high-risk breach. It also leaves out that art. 33 ust. 1 does not require notifying UODO when a risk is unlikely. Second, the cited UODO note describes something else. It concerns the MyDr leak and reminds controllers that they must report a breach that happened at their processor and notify affected people. It does not discuss the processor's duty under art. 33 ust. 2.

Dowód: https://uodo.gov.pl/pl/138/4538 (12.08.2026), title: „Administrator musi zgłosić wyciek, do którego doszło w podmiocie przetwarzającym”; https://uodo.gov.pl/pl/file/1460 (art. 34 ust. 1): „administrator bez zbędnej zwłoki zawiadamia osobę, której dane dotyczą”

Poprawka: Dopisz: „Gdy naruszenie może powodować wysokie ryzyko, administrator bez zbędnej zwłoki zawiadamia też osoby, których dane dotyczą (art. 34). Zgłoszenie do UODO nie jest potrzebne, gdy ryzyko jest mało prawdopodobne, ale wpis do rejestru naruszeń robisz zawsze.” Nawias zamień na: „(art. 33 ust. 2; UODO 12.08.2026, przy wycieku z MyDr, przypomniało firmom, że wyciek u podmiotu przetwarzającego zgłaszają one same, więc musisz im szybko przekazać wszystkie informacje)”.

### 10. [missing] Przed otwarciem rejestracji, „Umowa powierzenia (DPA)… i rejestr czynności przetwarzania”

Problem: The checklist's own reasoning applies already. The art. 30 ust. 5 exemption is lost because processing is not occasional, and that is true today for the operator as controller: failed logins are logged continuously, plus sessions, the demo and Vercel logs. So the controller's register is due now, not only before registration.

Dowód: https://uodo.gov.pl/pl/file/1460 (art. 30 ust. 5): „nie ma charakteru sporadycznego”

Poprawka: Przenieś do „Przed pokazem demo”: „Załóż rejestr czynności jako administrator: logowanie i ochrona logowania, sesje, konto demo, kontakt, logi hostingu. To około 30 minut w arkuszu. Rejestr jako podmiot przetwarzający dodaj przed pierwszą firmą.”

### 11. [overstated] Przed otwarciem rejestracji, „Regulamin…”: „Przy braku obrotu kara wynosi do równowartości 6000 euro.”

Problem: The EUR 6,000 cap applies only when the provider had no turnover in the previous 3 financial years. Otherwise the cap is 6% of worldwide turnover. Turnover means all of the provider's revenue: if Ekipo runs inside an existing interior-finishing JDG, the whole JDG's turnover counts.

Dowód: https://api.sejm.gov.pl/eli/acts/DU/2026/1296/text.pdf (art. 22zzo ust. 4 UŚUDE): „nie osiągnął obrotu w okresie trzyletnim”

Poprawka: „Kara wynosi do 6% rocznego obrotu (art. 22zzn ust. 5 UŚUDE). Limit równowartości 6000 euro działa tylko wtedy, gdy przez ostatnie 3 lata nie było żadnego obrotu (art. 22zzo ust. 3–4). Jeśli prowadzisz Ekipo w swojej JDG wykończeniowej, liczy się obrót całej JDG.”

### 12. [overstated] Przed pokazem demo, nr 2: „Kto świadczy usługi przez internet, nawet ubocznie, musi … podać: imię i nazwisko albo firmę, adres i e-mail (UŚUDE art. 5).”

Problem: This drops the statutory condition. A 'usługodawca' is someone who provides online services while running a gainful or professional activity, even as a side activity (art. 2 pkt 6). That condition is exactly what the checklist later sends to a lawyer. For a natural person the law also requires 'miejsce zamieszkania'.

Dowód: https://api.sejm.gov.pl/eli/acts/DU/2024/1513/text/T/D20241513L.pdf (art. 2 pkt 6): „która prowadząc, chociażby ubocznie, działalność zarobkową lub zawodową świadczy usługi drogą elektroniczną”

Poprawka: „Kto, prowadząc choćby ubocznie działalność zarobkową lub zawodową, świadczy usługi przez internet (UŚUDE art. 2 pkt 6), musi w sposób wyraźny, jednoznaczny i bezpośrednio dostępny podać adres e-mail oraz imię, nazwisko, miejsce zamieszkania i adres albo firmę, siedzibę i adres (art. 5 ust. 2).”

### 13. [nit] Przed pokazem demo, nr 2, krok 2: „Telefon jest opcjonalny.”

Problem: DSA art. 12 ust. 1 requires letting users choose the means of communication, and recital 43 gives a telephone number as an example. A single e-mail address may not give them that choice.

Dowód: https://www.eu-digital-services-act.com/Digital_Services_Act_Article_12.html: „including by allowing recipients of the service to choose the means of communication”

Poprawka: „Podaj co najmniej dwa kanały do wyboru: e-mail oraz telefon albo działający formularz (DSA art. 12 ust. 1). Jeśli nie chcesz podawać prywatnego numeru, podłącz formularz kontaktowy i dopisz jego dostawcę w polityce.”

### 14. [nit] Przed otwarciem rejestracji, „Umowa powierzenia (DPA)…”: „UODO karze za jej brak także małe podmioty.”

Problem: The sources do not back this claim. The cited UODO link (pl/138/4538) is the 12.08.2026 note about the MyDr breach and says nothing about DPA fines. The cited Grant Thornton article reports a PLN 2,500 fine on a public cultural centre, where low public-sector caps apply, not on a small private firm.

Dowód: https://uodo.gov.pl/pl/138/4538: „Administrator musi zgłosić wyciek, do którego doszło w podmiocie przetwarzającym”

Poprawka: Zamień na: „UODO nakładało kary za brak umowy powierzenia, np. 2 500 zł na ośrodek kultury (opis: Grant Thornton, 10.10.2022).” Usuń link uodo.gov.pl/pl/138/4538 z tego punktu i przenieś go do punktu o naruszeniach.

### 15. [nit] Pełna polityka prywatności (okresy przechowywania) i plan polityki: „do przedawnienia roszczeń (3 lata, art. 118 KC)”

Problem: The 3-year period applies only to claims connected with running a business. If a private person without a JDG runs Ekipo, his own claims become time-barred after 6 years. Once payments start, invoices and billing data must also be kept for 5 years from the end of the year in which the tax payment deadline passed. That period is missing from the retention table.

Dowód: https://api.sejm.gov.pl/eli/acts/DU/2026/795/text.pdf (art. 118): „roszczeń związanych z prowadzeniem działalności gospodarczej – trzy lata”; https://api.sejm.gov.pl/eli/acts/DU/2026/622/text.pdf (art. 70 § 1): „przedawnia się z upływem 5 lat, licząc od końca roku kalendarzowego”

Poprawka: „Konto: do usunięcia, potem do przedawnienia roszczeń: 3 lata (do końca roku), gdy roszczenie wiąże się z działalnością gospodarczą, w innym razie 6 lat (art. 118 KC). Po wprowadzeniu opłat: faktury i dane rozliczeniowe 5 lat od końca roku, w którym minął termin płatności podatku (art. 70 § 1 i art. 86 § 1 Ordynacji podatkowej).”

### 16. [nit] Przed pokazem demo, nr 4, krok 3: „Zasady konta demo, jako sekcję na stronie polityki albo małą stronę /regulamin”

Problem: Putting the terms inside the privacy policy mixes a contract with the RODO notice. UŚUDE art. 8 ust. 3 sets minimum content for terms of service, art. 6 requires information on specific risks, and DSA art. 14 requires the moderation rules to be in the terms. The proposed points do not say how use of the demo begins (how the contract is concluded) or list the specific risks.

Dowód: https://api.sejm.gov.pl/eli/acts/DU/2024/1513/text/T/D20241513L.pdf (art. 8 ust. 3): „Regulamin określa w szczególności: 1) rodzaje i zakres usług świadczonych drogą elektroniczną”

Poprawka: „Zasady umieść na osobnej stronie /regulamin, nie w polityce prywatności. Dodaj, jak zaczyna się korzystanie (kliknięcie „Wejdź do konta demo”) i jak się kończy. Dodaj też szczególne zagrożenia, np. że wpisy w demo widzą wszyscy, a link klienta lub pracownika otworzy każdy, kto go ma (UŚUDE art. 6 pkt 1 i art. 8 ust. 3).”

### 17. [nit] Przed pokazem demo, nr 5: „To nie jest osobny przepis o danych osobowych, ale … wyglądają na ofertę niedokończoną albo mylącą.”

Problem: There is a legal basis here too. The page advertises „Wyceny AI … są w każdym z nich” (components/pricing.tsx:26) while AI is switched off online. That can be misleading advertising, which is an act of unfair competition that competitors can pursue.

Dowód: https://api.sejm.gov.pl/eli/acts/DU/2022/1233/text.pdf (UZNK art. 16 ust. 1 pkt 2): „reklama wprowadzająca klienta w błąd i mogąca przez to wpłynąć na jego decyzję”

Poprawka: Dopisz: „Reklama funkcji, która nie działa, może być reklamą wprowadzającą w błąd, czyli czynem nieuczciwej konkurencji (art. 16 ust. 1 pkt 2 UZNK). Zanim pokażesz stronę, zdejmij wyceny AI z opisu pakietów albo opisz je jako wyłączone.”

### 18. [nit] Przed otwarciem rejestracji, „Hosting…”, krok 1: „przejdź na Pro, zaakceptuj DPA (vercel.com/legal/dpa)”

Problem: No separate acceptance step exists. Vercel's DPA binds automatically once you are on the Pro agreement. Its transfer mechanism is the 2021 SCCs; the DPA does not mention DPF.

Dowód: https://vercel.com/legal/dpa (Last Updated 17.03.2026): „shall become legally binding upon Customer entering into the Agreement”

Poprawka: „Przejdź na Pro: DPA Vercela (z SCC 2021/914) wiąże wtedy automatycznie. Zapisz PDF z datą wersji do dokumentacji i wpisz w polityce: Vercel Inc., USA, SCC oraz certyfikat DPF.”

### 19. [nit] Przed otwarciem rejestracji, „Strona klienta…”: „Przeglądarka jest zapisywana, ale nigdzie się nie wyświetla, czyli zbierasz ją bez potrzeby (art. 5 ust. 1 lit. c)”

Problem: Data minimisation asks whether data is necessary for the purpose, here proof of the client's decision, not whether it is displayed. The browser string can legitimately be part of that proof, so 'bez potrzeby' is assumed rather than shown.

Dowód: https://uodo.gov.pl/pl/file/1460 (art. 5 ust. 1 lit. c): „ograniczone do tego, co niezbędne do celów, w których są przetwarzane”

Poprawka: „Przeglądarka nie służy do wyświetlania, ale może być częścią dowodu decyzji. Zdecyduj: jeśli nie jest Ci potrzebna jako dowód, przestań ją zapisywać; jeśli jest, wpisz ją do informacji dla klienta i do umowy powierzenia (art. 5 ust. 1 lit. c, art. 13).”

### 20. [nit] Nie potrzeba teraz, „Nowa JDG tylko po to, żeby pokazać demo”: „Dopóki nic nie zarabiasz, demo nie wymaga rejestrowania firmy”

Problem: This holds only if he has not run a JDG in the last 60 months (art. 5 PP). If he closed a JDG within that period, art. 5 does not apply. It is then an open question whether a free beta of a planned paid product already counts as gainful activity (art. 3).

Dowód: https://api.sejm.gov.pl/eli/acts/DU/2025/1480/text.pdf (art. 5 ust. 1): „która w okresie ostatnich 60 miesięcy nie wykonywała działalności gospodarczej”

Poprawka: „Dopóki nic nie zarabiasz i w ostatnich 60 miesiącach nie miałeś JDG, demo nie wymaga rejestracji firmy (art. 5 Prawa przedsiębiorców). Jeśli zamknąłeś JDG w tym okresie, zapytaj księgowego, czy darmowa beta to już działalność gospodarcza (art. 3).”

### 21. [nit] Przed pierwszą opłatą, „Osobna zgoda na e-maile sprzedażowe”

Problem: The item does not say to update the privacy notice. When processing rests on consent, art. 13 ust. 2 lit. c requires telling people they can withdraw it at any time, and art. 7 ust. 3 requires withdrawing to be as easy as giving consent.

Dowód: https://uodo.gov.pl/pl/file/1460 (art. 13 ust. 2 lit. c): „informacje o prawie do cofnięcia zgody w dowolnym momencie”

Poprawka: Dopisz krok: „W polityce dodaj cel „informacje o nowościach i ofertach Ekipo”, podstawę (zgoda, art. 6 ust. 1 lit. a) i prawo cofnięcia zgody w każdej chwili (art. 13 ust. 2 lit. c). Wycofanie ma być tak proste jak zapis: link w każdej wiadomości i przełącznik w Ustawieniach (art. 7 ust. 3).”

Potwierdzone bez zastrzeżeń (16):

- DSA in Poland: ustawa z 4.09.2026 (Dz.U. 2026 poz. 1296), published 6.10.2026, in force 6.11.2026 with no transition period. Prezes UKE is the digital services coordinator (art. 15b UŚUDE) and, for B2B matters, the competent authority (art. 15a ust. 1 pkt 3). Fines cover DSA art. 11, 12, 14 ust. 1–4, 16 ust. 1, 2 and 4–6, 17 and 18 (art. 22zzn). The cap is EUR 6,000 when there was no turnover over 3 years (art. 22zzo ust. 4).
- Cookies: the checklist cites the current law, Prawo komunikacji elektronicznej (Dz.U. 2024 poz. 1221) art. 399 ust. 3 pkt 2, not the old Prawo telekomunikacyjne art. 173. The code confirms one cookie only (budowa_session), no analytics and no external scripts, with fonts self-hosted through next/font.
- Marketing: PKE art. 398 ust. 1 requires prior consent for e-mail/SMS commercial messages, firms included, and ust. 4 makes sending without consent an act of unfair competition. UŚUDE art. 9 (marking commercial information) is current. UŚUDE art. 10 is repealed and the checklist correctly does not cite it.
- UŚUDE (Dz.U. 2024 poz. 1513) checks out: art. 5 ust. 2 (provider details), art. 23 (petty offence, fine), art. 7 pkt 2 (user can stop using the service at any time), art. 8 ust. 1–3 (terms given free before the contract; terms not provided do not bind), plus KC art. 384 § 4 (terms in a storable form).
- Prawo przedsiębiorców (Dz.U. 2025 poz. 1480): from 1.01.2026, art. 5 sets the limit at 225% of the minimum wage per quarter, requires no business activity in the last 60 months, and gives 7 days to register in CEIDG. With the 2026 minimum wage of 4806 zł (Dz.U. 2025 poz. 1242) the limit is 10 813,50 zł. Art. 20 ust. 3 requires firma, NIP and siedziba or adres in online offers.
- KC art. 385⁵ § 1¹ and u.p.k. art. 7aa ust. 2 (in force since 27.11.2025, ustawa Dz.U. 2025 poz. 1172) forbid making the contract conditional on the JDG's declaration about professional character, so the checkbox may only be optional. Art. 7aa ust. 1 extends u.p.k. chapters 4, 5a and 5b to such JDG.
- u.p.k. (t.j. Dz.U. 2026 poz. 1244): art. 4a (a micro-entrepreneur may meet art. 13 RODO duties via its premises or website), art. 27 ust. 2 (30 days after an unannounced visit), art. 29 (period extended by 12 months), art. 30 and załącznik nr 2 (withdrawal form), art. 36 (consumer bears no costs).
- KC (t.j. Dz.U. 2026 poz. 795): art. 118 (3 years for business claims, running to the end of the calendar year) and art. 384¹ (changed terms bind only if the other side does not terminate) match the checklist.
- RODO checks out: art. 28 ust. 9 (written form, including electronic); art. 30 ust. 5 (the under-250 exemption does not apply to non-occasional processing); art. 33 ust. 2 (processor notifies the controller without undue delay); art. 37 (no DPO needed); art. 83 ust. 4 lit. a for a missing DPA with firms (EUR 10 mln / 2%); art. 83 ust. 5 for missing art. 13 information (EUR 20 mln / 4%); no database registration with UODO since 25.05.2018; account and service based on art. 6 ust. 1 lit. b/f, not consent.
- Vercel: Hobby is restricted to non-commercial personal use, and 'Advertising the sale of a product or service' counts as commercial (fair-use page, 14.09.2026). The DPA covers only Pro and Enterprise customers (version of 17.03.2026, 2021 SCCs). Vercel says it is DPF-certified (KB, 8.09.2026).
- Turso: the contracting entity is CHISELSTRIKE INC. (terms of use). Subscribers get the DPA through the 'Documents' section; in 2024 this meant Scaler, Pro and Enterprise. Neither the terms nor the privacy policy says anything about SCC or DPF.
- The DPF is in force. Latombe's appeal C-703/25 P against the General Court judgment T-553/23 (3.09.2025) is pending.
- The ODR platform closed on 20.07.2025 (Reg. 2024/3228), so no ODR link is needed.
- The accessibility act (Dz.U. 2024 poz. 731), art. 4 pkt 1, excludes services offered by micro-entrepreneurs.
- DSA art. 15 ust. 2 and art. 19 ust. 1 exempt micro and small enterprises from transparency reports and online-platform duties. Art. 11 ust. 3 requires naming the contact languages, and Polish plus English satisfies it.
- All Dziennik Ustaw items cited in the checklist exist and say what the checklist claims: 2024/1513, 2024/1221, 2025/1480, 2025/1242, 2026/795, 2026/1244, 2026/1296.

## Poprawki ze sprawdzenia kodu

### 1. [wrong] beforeDemo „Demo: ostrzeżenie o wspólnym koncie…” – why, punkt „Reset” (i howInOurApp 5)

Problem: The checklist says the demo has worked 'day after day', which would suggest the cascade works. That cannot be true yet. The daily reset and the Vercel deployment both date from the evening of 2026-11-01, so by 2026-11-02 at most one reset can have run. The checklist also leaves out the visible symptom of a failed cascade.

Dowód: git: ae08306 (2026-11-01 19:51) added the reset (actions/auth.ts:125-139). 379cca2 (19:19) and e52e23c (19:42) prepared Vercel and Turso. If ON DELETE does not fire, the old users row stays, and the insert at actions/auth.ts:151-159 then violates users_email_unique (db/schema.ts:48). Each click also leaves one more 'Firma demo' row (actions/auth.ts:143-150). In Node, @libsql/client sends libsql:// over HTTP (node_modules/@libsql/client/lib-esm/node.js:10-11, node_modules/@libsql/core/lib-esm/config.js:74-77), so the PRAGMA foreign_keys from db/index.ts:49 is not guaranteed for later queries.

Poprawka: Zastąp zdanie: „Demo działa w internecie dopiero od wieczora 1.11.2026, więc reset mógł się wykonać najwyżej raz, przy pierwszym wejściu 2.11. Nie wiemy jeszcze, czy kaskada działa. Gdyby nie działała, przycisk „Wejdź do konta demo” kończyłby się błędem, bo w tabeli users zostałby stary adres demo@ekipo.local, a każde kliknięcie dokładałoby pustą „Firmę demo”.” W kroku 5 dopisz zapytania: SELECT count(*) FROM companies WHERE email = 'demo@ekipo.local' (ma być 1) oraz liczbę wierszy w users, clients, jobs, workers bez istniejącej firmy i w sessions bez istniejącego użytkownika (ma być 0).

### 2. [missing] beforeOpenRegistration „Regulamin usługi…” – howInOurApp 4 (oraz beforeDemo „Sprawdź na żywej stronie…” – why: „dopóki w Vercelu nie ustawisz REGISTRATION_OPEN=1”)

Problem: Setting REGISTRATION_OPEN=1 in Vercel is not enough to open registration. The pages are prerendered at build time, and Vercel applies env changes only to new deployments.

Dowód: registration.ts:7-9 and server/auth.ts:177-179 read process.env. The local production build lists /, /logowanie and /rejestracja as PARTIALLY_STATIC in .next/prerender-manifest.json. .next/server/app/rejestracja.html already contains the text „Rejestracja jest na razie zamknięta”. hero.tsx:20 and pricing.tsx:18 call registrationOpen() during that prerender.

Poprawka: „Dopiero potem otwórz rejestrację: w Vercelu ustaw REGISTRATION_OPEN=1 (środowisko Production) i zrób Redeploy w zakładce Deployments. Bez nowego wdrożenia strona główna, /logowanie i /rejestracja dalej pokażą stan z chwili budowania. To samo dotyczy DEMO_LOGIN.”

### 3. [missing] beforeDemo „Sprawdź na żywej stronie, że rejestracja jest zamknięta…” – howInOurApp 2

Problem: The step checks only the current production deployment. Every older Vercel deployment from before 796f292 still runs its own code with open registration and the same Turso credentials. If Deployment Protection is off, a stranger can still register through its hash URL.

Dowód: The gate exists only in code from 796f292 (2026-11-02 10:28): registration.ts:7-9 and actions/auth.ts:44. `git show 796f292 -- apps/web/src/server/actions/auth.ts` shows the check was added there. Every deployment since 379cca2 (2026-11-01 19:19) uses the same TURSO_DATABASE_URL and TURSO_AUTH_TOKEN (db/index.ts:22-23).

Poprawka: Dopisz: „W Settings → Deployment Protection sprawdź, że włączone jest Vercel Authentication (Standard Protection). Inaczej stare wdrożenia sprzed 796f292 pod adresami budowa-app-…vercel.app z hashem nadal pozwalają założyć konto w tej samej bazie. Najprościej usuń w Deployments wszystkie wdrożenia sprzed 796f292.”

### 4. [missing] beforeDemo „Demo: ostrzeżenie o wspólnym koncie…” – howInOurApp 4

Problem: Editing sample-data.ts or the demo company phone does not change today's demo. The demo company is rebuilt only on the first demo click of a new day, so on the day of the show visitors would still see the old numbers.

Dowód: actions/auth.ts:135-139 rebuilds the demo only when isoInPoland(createdAt) differs from today. Otherwise the existing company and its rows are reused (actions/auth.ts:162-170).

Poprawka: Dopisz: „Nowe dane przykładowe trafią do demo dopiero przy pierwszym wejściu następnego dnia. Wdróż zmianę najpóźniej dzień przed pokazem albo usuń firmę demo z bazy (z Claude, tabela po tabeli), żeby powstała od nowa, i dopiero wtedy sprawdź SMS, WhatsApp i linki „zadzwoń”.”

### 5. [overstated] summary („…więc obcy nie wpiszą prawdziwych danych klientów i pracowników”)

Problem: Strangers can no longer register, but they can still type real client and worker data into the shared demo, where every later visitor sees it.

Dowód: The demo blocks only company data, plan changes and job deletion (actions/company.ts:129, 143; actions/jobs.ts:159-161). Adding clients and workers has no demo check (actions/jobs.ts:182-190, actions/team.ts:42-63). One account is shared by everyone (server/auth.ts:174-175).

Poprawka: „Od commita 796f292 obcy nie założą już własnego konta. Nadal mogą jednak wpisać prawdziwe dane do wspólnego konta demo, a tam zobaczą je wszyscy kolejni goście aż do resetu (punkt 4).”

### 6. [overstated] beforeDemo „Demo…” – howInOurApp 1 („Dane kasujemy raz na dobę”) i 3 („reset raz na dobę”); privacyPolicyOutline („Konto demo”, „Okresy przechowywania – demo”); termsOutline („Konto demo… kasowane raz na dobę”)

Problem: There is no scheduled job. The reset runs only when someone clicks the demo button on a new calendar day in Poland. Without a click the data stays. A visitor with a 30-day session keeps seeing and adding to the old data until that click.

Dowód: The reset exists only inside demoLogin (actions/auth.ts:125-139). apps/web/vercel.json has no crons. Sessions last 30 days (server/auth.ts:12). The app's own text in logowanie/page.tsx:27-28 makes the same simplification.

Poprawka: Wszędzie zamiast „raz na dobę” pisz: „Dane konta demo kasujemy przy pierwszym wejściu do demo każdego nowego dnia (czasu polskiego). Jeśli nikt nie wejdzie, zostają dłużej.” Popraw też tekst w logowanie/page.tsx:27-28. Albo dodaj codzienny Vercel Cron, który kasuje firmę demo, i dopiero wtedy pisz „codziennie”.

### 7. [missing] beforeDemo „Zdejmij ze strony placeholdery i obietnice…” – howInOurApp 2

Problem: The step lists only pricing.tsx:26, ai-quotes.tsx and faq.tsx:13-16. The AI promise also appears in the plan cards, hero, header menu, features list and the page's meta description, so after this step the site would still promise AI.

Dowód: lib/plans.ts:27 „Wyceny z katalogu stawek i wyceny AI” (shown in pricing.tsx:54-70 and in the plan picker). hero.tsx:16 „Wycenę zaczynasz od zdjęć i opisu”. hero-preview.tsx:79 and 90 „Szkic z AI”. features.tsx:62. site-header.tsx:11 menu item „Wyceny AI”. faq.tsx:6-12 and 35. brand.ts:9 „Wyceny także z AI ze zdjęć i opisu”, used as the page description in app/layout.tsx:22.

Poprawka: Dopisz do kroku 2: „Tę samą informację dodaj w: lib/plans.ts:27 (np. „Wyceny z katalogu stawek, wyceny AI wkrótce”), hero.tsx:16, przy plakietce „Szkic z AI” w hero-preview.tsx:90 („wkrótce”), features.tsx:62, menu w site-header.tsx:11 („Wyceny AI (wkrótce)”), pytaniach w faq.tsx:6-12 i 35 oraz w opisie strony brand.ts:9 (np. „Wyceny z katalogu stawek, a wkrótce także z AI ze zdjęć i opisu”).”

### 8. [overstated] privacyPolicyOutline („Ochrona logowania… Usuwamy po 24 h”, „Okresy przechowywania – nieudane logowania (24 h)”); beforeDemo „Wstaw krótką politykę…” – howInOurApp 2; beforeOpenRegistration „Usuwanie konta…” – why

Problem: The outline states 'Usuwamy po 24 h' as fact, but the code has no scheduled cleanup. Also, 'kasują się tylko przy kolejnej nieudanej próbie' leaves out that a successful login deletes all attempts for that e-mail.

Dowód: server/limits.ts:84 deletes rows older than 24 h only inside recordFailedLogin, that is on anyone's next failed login. server/limits.ts:88-91 (clearFailedLogins, called at actions/auth.ts:111) deletes them after a successful login. There is no cron in apps/web/vercel.json.

Poprawka: W planie polityki: „Wpisy usuwamy po udanym zalogowaniu na ten adres, a pozostałe po upływie doby, przy kolejnej nieudanej próbie logowania w serwisie.” Dopiero po dodaniu codziennego czyszczenia (Vercel Cron) pisz „usuwamy po 24 h”. W kroku 2 i w „Usuwanie konta”: „…kasują się przy kolejnej nieudanej próbie kogokolwiek (limits.ts:84) albo po udanym logowaniu na ten sam adres (limits.ts:88-91).”

### 9. [overstated] privacyPolicyOutline („Okresy przechowywania… sesja (30 dni albo do wylogowania)”)

Problem: This is true only for the cookie. The sessions row in the database is never deleted after it expires, only ignored.

Dowód: The cookie lasts 30 days (server/auth.ts:12, 57-63). Rows are deleted only at logout (server/auth.ts:66-74) and when a worker link changes (actions/team.ts:131, 146). getCurrentUser just filters out expired rows (server/auth.ts:118). The checklist itself says elsewhere that 'wygasłe sesje ... nigdy się nie kasują'.

Poprawka: „Sesja: ciasteczko działa do 30 dni albo do wylogowania. Wpis o sesji w bazie usuwamy przy wylogowaniu, a wygasłe wpisy raz na dobę.” Ostatnią część pisz dopiero po dodaniu trasy app/api/cron/… z wpisem crons w apps/web/vercel.json i sprawdzaniem nagłówka z CRON_SECRET. Do tego czasu: „wygasłe wpisy zostają do usunięcia konta”.

### 10. [missing] beforeOpenRegistration „Teksty dla klientów-konsumentów…” – howInOurApp 2

Problem: Requiring full company data (including NIP) before an offer is sent would mean no offer can be sent in the shared demo. The demo company has no NIP, and since 8055cad its data cannot be edited. The step also does not say where sending happens.

Dowód: Offers are sent in sendQuote (actions/quotes.ts:100-113). The demo company is created without a NIP (actions/auth.ts:143-150). updateCompany refuses changes in the demo (actions/company.ts:129).

Poprawka: „Wymóg dodaj w sendQuote (actions/quotes.ts:100-113), ale pomiń go dla konta demo (user.email === DEMO_EMAIL). Inaczej w demo nie da się wysłać żadnej oferty, bo firma demo nie ma NIP, a jej danych nie da się zmienić.”

### 11. [missing] beforeOpenRegistration „Aplikacja pracownika…” – howInOurApp 3

Problem: Changing listOpenJobs would also restrict the owner's own forms. Filtering only the list is cosmetic, because the server action still accepts any open job of the firm.

Dowód: The owner panel also uses listOpenJobs: app/panel/pracownicy/page.tsx:47 and app/panel/pracownicy/[id]/page.tsx:52. addOwnTimeEntry checks only that the job belongs to the company and is open (actions/worker-app.ts:64-71).

Poprawka: „Nie zmieniaj listOpenJobs, bo używa jej też panel szefa. Dodaj osobną funkcję, np. listOpenJobsForWorker(companyId, workerId, crewId), opartą na terminach (jak assignmentsForWorker w lib/worker-app.ts:16-22). Użyj jej w pracownik/page.tsx:41 i tę samą regułę sprawdzaj w addOwnTimeEntry (actions/worker-app.ts:64-71).”

### 12. [missing] beforeOpenRegistration „Umowa powierzenia (DPA)…” – howInOurApp 2 (rodzaje danych „zgodnie z bazą”)

Problem: The list of data types misses several tables and fields that hold personal data.

Dowód: crews: member names and phone (db/schema.ts:288-291). jobs: work address and notes (db/schema.ts:96, 107). Client payments (db/schema.ts:466-489). The client's remarks on handover (db/schema.ts:271). Notes on worker hours (db/schema.ts:339). The job history stores the deciding person's name as free text (actions/portal.ts:85-90, 113, 139-144, 184, 209, into job_events.message, db/schema.ts:502). Change orders store the IP only, without the browser (db/schema.ts:239).

Poprawka: Dopisz: „ekipy: nazwa, skład z imionami, telefon; zlecenia: adres prac, notatki, rodzaj lokalu, metraż; wpłaty klientów: kwota, data, metoda; uwagi klienta do odbioru; uwagi przy godzinach pracowników; historia zlecenia z imieniem i nazwiskiem osoby, która podjęła decyzję.” W „Usuwanie konta i danych” dopisz: „Przy usuwaniu danych klienta czyść też historię zlecenia (job_events).”

### 13. [nit] beforeDemo „Demo…” – why („Numery telefonów… Przyciski SMS i WhatsApp otwierają wiadomość na te numery”) i howInOurApp 4

Problem: Only client numbers sit behind SMS and WhatsApp buttons, and in the demo they appear at once as dashboard reminders. Subcontractor numbers and the demo company number are call (tel:) links. Crew numbers are not clickable. The check 'SMS i WhatsApp nie otwierają prawdziwego numeru' misses the tel: links and the dashboard reminders.

Dowód: ShareLink with the client phone: app/panel/zlecenia/[id]/page.tsx:75-77, wycena/page.tsx:89, prace-dodatkowe/page.tsx:47-49, odbior/page.tsx:88-90. Dashboard reminders: app/panel/page.tsx:375-381 through reminder-buttons.tsx:35, 47-55. A sample offer was sent 6 days ago (server/sample-data.ts:181, 221) and the reminder threshold is 3 days (lib/reminders.ts:5). tel: links: podwykonawcy/[id]/page.tsx:55, klient/[token]/page.tsx:110, pracownik/page.tsx:152.

Poprawka: „Przyciski SMS i WhatsApp (w zleceniu i w przypomnieniach na pulpicie demo, widocznych od razu) otwierają wiadomość na numery klientów 600 000 00x i 71 000 00 xx, a linki „zadzwoń” wybierają numery podwykonawców 600 200 00x i firmy demo 600 000 000. Najprościej ustaw phone: null w sample-data.ts:69-70, 97-98, 121-126 i w actions/auth.ts:146. Wtedy SMS i WhatsApp otworzą się bez odbiorcy, a linki „zadzwoń” znikną.”

### 14. [nit] beforeDemo „Demo…” – howInOurApp 4 (bezpieczne dane przykładowe)

Problem: Besides the phone numbers, the sample data uses a real-looking business name and real Wrocław addresses, which could point at existing companies or buildings.

Dowód: server/sample-data.ts:98 „Elektro-Max”; :124 „Wspólnota Mieszkaniowa Długa 20”, „ul. Długa 20, Wrocław”; :125 „Rynek 5, Wrocław”. The demo company already uses „ul. Przykładowa 1” (actions/auth.ts:148).

Poprawka: Dopisz: „Przy okazji zmień nazwy i adresy na wyraźnie zmyślone, np. „Elektro Przykład”, „Wspólnota Mieszkaniowa Przykładowa 20”, „ul. Przykładowa 20, Wrocław”, tak jak „ul. Przykładowa 1” w danych firmy demo.”

### 15. [nit] beforeDemo „Sprawdź na żywej stronie…” – howInOurApp 4 i beforeDemo „Demo…” – howInOurApp 5 („tabela po tabeli”)

Problem: Deleting 'table by table' via company_id would miss the tables that have no company_id, and would leave the e-mail in login_attempts.

Dowód: These tables have no company_id: sessions (db/schema.ts:54-66, linked through users), quote_lines (db/schema.ts:174-188, through quotes) and quote_template_lines (db/schema.ts:204-218, through quote_templates). login_attempts keeps e-mails (db/schema.ts:633-642).

Poprawka: Dopisz: „Przy ręcznym usuwaniu firmy pamiętaj o tabelach bez company_id: sessions (przez users), quote_lines (przez quotes) i quote_template_lines (przez quote_templates). W login_attempts usuń wpisy z adresem e-mail tej osoby.”

### 16. [nit] beforeDemo „Zdejmij ze strony placeholdery…” – howInOurApp 1

Problem: Replacing only the [CENA] chip leaves 'zł miesięcznie' after it, giving 'Bezpłatnie w okresie testów zł miesięcznie'. The sentence in lines 77-81 also has a second chip.

Dowód: components/pricing.tsx:44 holds the chip, and :45 holds <span>zł miesięcznie</span> outside the condition. :79 holds the Placeholder „za całą firmę / za użytkownika”.

Poprawka: „Gdy price === null, pokaż samo „Bezpłatnie w okresie testów” i ukryj też <span>zł miesięcznie</span> z linii 45. Zdanie z linii 77-81 (z chipami [netto / brutto] i [za całą firmę / za użytkownika]) zamień w całości.”

### 17. [nit] beforeDemo „Napisz, kto prowadzi stronę…” – howInOurApp 3 (bez telefonu)

Problem: If no phone is published, hiding the phone row is not enough, because the section and the form still tell visitors to call.

Dowód: components/contact.tsx:16 „Zadzwoń, napisz albo zostaw kontakt”; components/contact-form.tsx:176 „Zadzwoń albo napisz”; :190 „Spróbuj ponownie albo zadzwoń.”

Poprawka: „Jeśli nie podajesz telefonu, zmień też: contact.tsx:16 na „Napisz albo zostaw kontakt, a odezwiemy się.”, contact-form.tsx:176-177 na „Napisz, adres e-mail jest w tej sekcji.” i contact-form.tsx:190 na „Spróbuj ponownie albo napisz e-mail.”

### 18. [nit] beforeDemo „Demo…” – howInOurApp 2 (pasek w panel/layout.tsx); beforeDemo „Wstaw krótką politykę…” – howInOurApp 4 (link w menu panelu dla gości demo)

Problem: PanelLayout is a synchronous component and the app uses cacheComponents, so reading the user directly in the layout breaks the build. It has to follow the existing Suspense pattern.

Dowód: app/panel/layout.tsx:18 is a synchronous layout. :32-34 and :85-96 show CompanyBox calling requireUser inside Suspense. next.config.ts:4 sets cacheComponents: true. node_modules/next/dist/docs/01-app/01-getting-started/08-caching.md:191 says a runtime API used without Suspense blocks the route.

Poprawka: „Pasek i link zrób jako osobny async komponent (np. DemoNotice) w <Suspense fallback={null}>, tak jak CompanyBox, i pokazuj go, gdy user.email === DEMO_EMAIL (DEMO_EMAIL z server/auth.ts:175).”

### 19. [nit] beforeOpenRegistration „Regulamin…” – howInOurApp 3; „Strona klienta…” – howInOurApp 3; beforeFirstPayment „Osobna zgoda na e-maile…” – howInOurApp 2 (nowe kolumny)

Problem: Adding columns to db/schema.ts alone does not change the production database. A Drizzle migration has to be generated and committed.

Dowód: Migrations are read from apps/web/drizzle and applied automatically on first connection (db/index.ts:50-52, next.config.ts:6-9). The generator is the db:generate script (drizzle-kit generate) in apps/web/package.json.

Poprawka: Dopisz: „Po dodaniu kolumn w db/schema.ts uruchom npm run db:generate w apps/web i zatwierdź nowy plik w apps/web/drizzle. Bez tego produkcyjna baza nie dostanie nowych kolumn i zapis się nie uda.”

### 20. [nit] beforeOpenRegistration „Hosting i baza…” – howInOurApp 3

Problem: Moving to an EU database also means pointing the app at it. The step mentions only vercel.json.

Dowód: db/index.ts:22-23: DATABASE_URL and DATABASE_AUTH_TOKEN take precedence over the TURSO_DATABASE_URL and TURSO_AUTH_TOKEN that the integration sets.

Poprawka: Dopisz: „Po przeniesieniu bazy ustaw w Vercelu DATABASE_URL i DATABASE_AUTH_TOKEN nowej bazy (mają pierwszeństwo przed TURSO_*), zmień region w apps/web/vercel.json i zrób nowe wdrożenie.”

### 21. [nit] beforeOpenRegistration „Strona klienta…” – howInOurApp 1 i 3

Problem: The forms are client components that receive only the token, so '[nazwa firmy z ustawień]' needs a prop. A new GDPR (RODO) field will not appear on the client page or in the worker app unless the queries select it.

Dowód: klient/[token]/portal-forms.tsx:1 is 'use client', with props at :10, 50, 64, 93 and 126. Company columns come from getClientPortal (server/queries.ts:429). The worker app reads the company through getCurrentUser (server/auth.ts:83-91, 99-113).

Poprawka: Dopisz: „Nazwę firmy przekaż do formularzy jako prop z klient/[token]/page.tsx (company.name). Nowe pole RODO dodaj do kolumn firmy w getClientPortal (queries.ts:429) i do getCurrentUser (server/auth.ts:99-113), żeby było widać je na stronie klienta i w aplikacji pracownika.”

### 22. [nit] beforeOpenRegistration „Usuwanie konta…” – why („link klienta działa bez końca, dopóki zlecenie nie zostanie anulowane”) i howInOurApp 4; privacyPolicyOutline („Strona zlecenia dla klienta… Link działa do anulowania”)

Problem: The client link also stops working when the firm deletes the job. An expiry added only in queries.ts would still let the portal actions accept the token.

Dowód: deleteJob removes the job and its link (actions/jobs.ts:157-180, lib/job-deletion.ts:26). The token is checked separately in getClientPortal (server/queries.ts:422-427) and in jobByToken (actions/portal.ts:34-50).

Poprawka: „Link klienta działa, dopóki zlecenie nie zostanie anulowane albo usunięte.” W kroku 4: „Wygasanie dodaj w obu miejscach: queries.ts:422-427 i actions/portal.ts:34-50.”

### 23. [nit] notNeededNow „Opis wycen AI i Anthropic w polityce i umowie powierzenia”

Problem: ANTHROPIC_AUTH_TOKEN also switches AI on, not only ANTHROPIC_API_KEY.

Dowód: server/ai.ts:19-21: aiConfigured() checks ANTHROPIC_API_KEY || ANTHROPIC_AUTH_TOKEN. The quote page uses it at app/panel/zlecenia/[id]/wycena/page.tsx:91.

Poprawka: „Dopóki w Vercelu nie ma ANTHROPIC_API_KEY ani ANTHROPIC_AUTH_TOKEN, nic nie trafia do Anthropic.”

### 24. [nit] termsOutline („Załącznik 2, środki bezpieczeństwa: … losowe linki z możliwością unieważnienia”)

Problem: Only worker links can be revoked. Client links have no revoke action.

Dowód: Worker links: actions/team.ts:121-155 (disable or new link). Client links: there is no regenerate or revoke action. clientToken is set only at actions/jobs.ts:103 and sample-data.ts:166. A client link ends only when the job is cancelled (server/queries.ts:426) or deleted (actions/jobs.ts:157-180).

Poprawka: „losowe linki (128 bitów); link pracownika można w każdej chwili wyłączyć albo wymienić, link klienta przestaje działać po anulowaniu albo usunięciu zlecenia”.

### 25. [nit] privacyPolicyOutline („Aplikacja pracownika… wpisuje firma”)

Problem: Workers also enter their own hours and notes.

Dowód: actions/worker-app.ts:45-91 (addOwnTimeEntry, including note); app/pracownik/worker-forms.tsx:56-64.

Poprawka: „Imię i nazwisko, telefon, stawkę, zaliczki i wypłaty wpisuje firma, a godziny i uwagi do nich także sam pracownik w aplikacji.”

### 26. [nit] termsOutline („Rodzaj i zakres usług”)

Problem: The list of services leaves out functions the app already has.

Dowód: Worker app: app/pracownik/*. Quote templates: db/schema.ts:191-218. Client reminders: app/panel/page.tsx:375-381. Payroll CSV download: app/panel/pracownicy/eksport/route.ts.

Poprawka: Dopisz: „aplikacja pracownika przez osobisty link, szablony wycen, przypomnienia dla klientów, pobieranie listy płac (CSV)”.

### 27. [nit] summary („Commit 8055cad zabezpieczył demo: … a IP klienta się nie zapisuje”)

Problem: IP hiding in the demo came in with 08e976b. 8055cad only changed how the demo is recognised.

Dowód: git: 08e976b (2026-11-01 23:27) „Nie zapisuj adresu IP klienta w publicznym demo”. 8055cad changed demo detection to the owner account (actions/portal.ts:43-49).

Poprawka: „Commity 08e976b i 8055cad zabezpieczyły demo: IP i przeglądarka klienta się nie zapisują, a od 8055cad nie da się też zmienić danych firmy ani pakietu ani usunąć zlecenia.”

Potwierdzone bez zastrzeżeń (21):

- Rejestracja jest zamknięta w produkcji, gdy nie ma REGISTRATION_OPEN=1: registration.ts:7-9. Akcja register odmawia: actions/auth.ts:44. /rejestracja pokazuje „Rejestracja jest na razie zamknięta” z przyciskiem demo: rejestracja/page.tsx:20, 35-59. Na logowaniu nie ma „Załóż konto firmy”: auth-forms.tsx:39-46, logowanie/page.tsx:21. Strona główna ma „Zobacz konto demo”: hero.tsx:20-28. Cennik ma „Zobacz w koncie demo”: pricing.tsx:47-52. README.md:94.
- Jest tylko jedno ciasteczko, budowa_session (httpOnly, SameSite=Lax, Secure w produkcji, 30 dni): server/auth.ts:11-12, 52-64. Ustawia je tylko startSession, wywoływane przy rejestracji, logowaniu i wejściu do demo (actions/auth.ts:76, 112, 171) oraz po kliknięciu „Wejdź” przez pracownika (actions/worker-app.ts:21-30, pracownik/wejscie/[token]/page.tsx:63-68). Kod nie używa localStorage ani sessionStorage.
- Brak analityki, pikseli, iframe i zewnętrznych skryptów (grep w src). Zbudowane .next/server/app/index.html, logowanie.html i rejestracja.html nie mają zewnętrznych src ani href. Czcionki z next/font/google idą z własnej domeny (app/layout.tsx:2-18). Google Maps i WhatsApp to tylko linki (pracownik/page.tsx:77, zlecenia/[id]/page.tsx:119, share-link.tsx:19).
- Nieudane logowanie zapisuje wpisany e-mail i IP (actions/auth.ts:106-108, server/limits.ts:81-85). Limity: 5 prób na e-mail i 20 na IP w ciągu 15 minut (limits.ts:54-56, 64-79). Wpisy starsze niż 24 h kasuje tylko recordFailedLogin (limits.ts:84).
- W demo IP zastępuje „ukryty w demo”, a przeglądarka to null. Demo jest rozpoznawane po koncie demo@ekipo.local (actions/portal.ts:20-32, 43-49), we wszystkich 5 akcjach strony klienta.
- W demo zablokowane są: zmiana danych firmy (actions/company.ts:129), zmiana pakietu (:143) i usuwanie zlecenia (actions/jobs.ts:159-161). Adres demo jest zarezerwowany przy rejestracji (actions/auth.ts:55).
- Reset demo kasuje tylko wiersz companies i liczy na kaskadę (actions/auth.ts:135-139). Kod ostrzega, że ON DELETE w Turso może nie działać (actions/jobs.ts:151-156, README.md:54). deleteJob kasuje jawnie, w jednym db.batch (jobs.ts:166-178).
- Numery w danych przykładowych: ekipy 600 100 001/002 (sample-data.ts:69-70), podwykonawcy 600 200 001/002 (:97-98), klienci 600 000 001-006 oraz 71 000 00 20/05 (:121-126), firma demo 600 000 000 (actions/auth.ts:146). Pole „Dodaj przykładowe dane” jest domyślnie zaznaczone (auth-forms.tsx:104-110).
- Stopka pokazuje [NAZWA FIRMY], [ADRES] i zawsze „NIP: [NIP]” (site-footer.tsx:18-24). Kontakt pokazuje [TELEFON] i [E-MAIL] (contact.tsx:18-53). Wszystkie pola w site.ts mają wartość null (site.ts:11-38). Formularz kontaktowy bez endpointu niczego nie wysyła i mówi o tym (contact-form.tsx:56-59, 86-93, 172-179).
- /polityka-prywatnosci pokazuje [TREŚĆ POLITYKI PRYWATNOŚCI] i dwa akapity roboczych notatek, widoczne dla każdego (polityka-prywatnosci/page.tsx:28-40). Link do polityki jest tylko w stopce i pod formularzem kontaktowym (site-footer.tsx:29, contact-form.tsx:197).
- Cennik pokazuje „[CENA] zł miesięcznie” (pricing.tsx:43-46), „Ceny [netto / brutto], opłata [za całą firmę / za użytkownika]” (:77-81) oraz „Wyceny AI i strona oferty dla klienta są w każdym z nich” (:26). FAQ mówi o zdjęciach i Anthropic (faq.tsx:13-16).
- Bez klucza na produkcji wycena AI jest wyłączona. Panel pokazuje tylko informację, bez formularza (wycena/page.tsx:91, ai-quote-panel.tsx:73-79), a akcja kończy się przed wywołaniem API (actions/ai.ts:53-59).
- E-mail logowania jest kopiowany jako e-mail firmy (actions/auth.ts:66). Widać go w nagłówku strony klienta (klient/[token]/page.tsx:115-120) i w tekście o odstąpieniu (:437-442). Ustawienia mówią, że klient widzi dane firmy (ustawienia/page.tsx:30).
- Formularze strony klienta mówią tylko o imieniu i nazwisku, dacie i godzinie (portal-forms.tsx:43-45, 119-121). Odrzucenie oferty, prace dodatkowe i uwagi do odbioru nie mają żadnej informacji (:50-62, 64-91, 126-154). Przeglądarka jest zapisywana (portal.ts:30, 75, 109, 169, 205), ale nigdzie się nie wyświetla. Protokół do druku pokazuje IP (protokol/page.tsx:110-114, 126-128).
- Pole „rozpoczęcie prac przed upływem 14 dni” jest domyślnie niezaznaczone i ma pouczenie (portal-forms.tsx:32-38).
- Nie da się usunąć konta ani klienta. Pracownika można tylko wyłączyć (actions/team.ts:84-95). Wygasłe sesje i wpisy ai_requests nie są nigdzie kasowane. Link klienta działa do anulowania zlecenia (server/queries.ts:422-427).
- Aplikacja pracownika: sesja trwa 30 dni, ekran wejścia nie ma informacji o danych (pracownik/wejscie/[token]/page.tsx:56-72), a lista pokazuje wszystkie otwarte zlecenia firmy z nazwiskami klientów (pracownik/page.tsx:41, 59; queries.ts:62-70). Konta pracowników mają adresy pracownik-…@konto.invalid (actions/team.ts:112).
- Zmiana pakietu jest darmowa i działa od razu (plan-picker.tsx:63-66, actions/company.ts:140-150).
- Region funkcji to iad1 (apps/web/vercel.json:3). Baza jest brana z DATABASE_URL albo TURSO_* (db/index.ts:19-23). README.md:77, 101-105, 107-115 i 109 zgadzają się z opisem w checkliście.
- Repozytorium śledzi tylko kod, migracje, dokumenty i .env.example (git ls-files). Pliki .env* i katalog /.data/ są w .gitignore (apps/web/.gitignore, .gitignore).
- Numery linii w checkliście zgadzają się ze stanem HEAD 8055cad (drzewo robocze czyste, gałąź main).

## Załącznik A: jakie dane zbiera aplikacja

### Dane

- **Owner login account: first name ('Twoje imię'), login e-mail (never verified), salted scrypt password hash, role, created_at**
  - whose: firm owner account
  - whereStored: Turso DB, table users
  - purpose: Account creation and login
  - retention: Indefinite. Real accounts cannot be deleted: the only delete(companies) in the code is the daily demo reset (actions/auth.ts:135). Settings has no delete-account or export option.
  - evidence: apps/web/src/db/schema.ts:32-52; apps/web/src/server/actions/auth.ts:33-40, 58-66; apps/web/src/server/auth.ts:26-30; apps/web/src/app/panel/ustawienia/page.tsx:33-47
- **Company profile: name, NIP, address, phone, e-mail, plan, offer counter. At registration the e-mail is filled in automatically with the owner's login e-mail. For a sole trader (JDG) these identify the owner personally.**
  - whose: firm owner account
  - whereStored: Turso DB, table companies
  - purpose: Shown on offers, on public client pages, on the printable protocol and in the worker app
  - retention: Indefinite (no deletion path)
  - evidence: schema.ts:19-30; actions/auth.ts:64 (email: address); actions/company.ts:118-135; app/klient/[token]/page.tsx:98-121, 439, 445-449; app/klient/[token]/protokol/page.tsx:70-77; app/panel/ustawienia/page.tsx:30
- **Session: SHA-256 hash of the cookie token, user id, expires_at (+30 days), created_at (= time of each login)**
  - whose: firm owner account, worker, demo visitor (one shared demo user)
  - whereStored: Turso DB, table sessions (the raw token exists only in the cookie)
  - purpose: Keeping the user logged in
  - retention: The row is deleted on logout and when a worker's access is revoked or regenerated. Expired rows are never purged: no code deletes by expires_at, and there is no cron. Rows therefore stay until the user is deleted, which never happens for real users. Demo sessions disappear with the demo reset only through ON DELETE CASCADE.
  - evidence: schema.ts:54-66; server/auth.ts:11-12, 48-74; server/actions/team.ts:131, 146
- **Failed login attempt: whatever e-mail was typed (it can be a typo or someone else's address), client IP (first x-forwarded-for hop or x-real-ip), timestamp**
  - whose: website visitor / owner trying to log in
  - whereStored: Turso DB, table login_attempts
  - purpose: Brute-force protection: 5 failures per e-mail or 20 per IP within 15 minutes block login
  - retention: Not a guaranteed 24 h. Rows older than 24 h are deleted only as a side effect when the next failed login (for any address) is recorded. All rows for an e-mail are deleted when that e-mail logs in successfully. There is no scheduled cleanup, so on a quiet site old rows can stay indefinitely.
  - evidence: schema.ts:632-642; server/limits.ts:54-91 (purge at :84, per-email clear at :88-91); server/actions/auth.ts:88-109
- **Client record: name (person or company), phone, e-mail, address, free-text notes (up to 4000 chars)**
  - whose: firm's client
  - whereStored: Turso DB, table clients
  - purpose: Firm's CRM; offers; SMS/WhatsApp/e-mail buttons
  - retention: Indefinite. There is no delete action for clients anywhere, and deleting a job leaves the client row in place.
  - evidence: schema.ts:68-83; server/actions/jobs.ts:47-63, 83-90, 138-144, 179-205 (no delete(clients) in src)
- **Job: title, address of the works (usually the client's home), property type, usable area, notes (4000 chars), public client_token (the key in the client link)**
  - whose: firm's client
  - whereStored: Turso DB, table jobs
  - purpose: Job management. The token gives access to /klient/[token] without login.
  - retention: Until the firm deletes the job. That deletes the quote, extra work, protocol, costs, payments and history in one batch. The client link never expires; only cancelling the job turns it off.
  - evidence: schema.ts:85-120; actions/jobs.ts:39-45, 93-104, 151-177; server/ids.ts:8-11; server/queries.ts:422-427
- **Client decisions on the client page: the name the person types, date/time, IP address, browser user-agent (first 300 chars; offers and handover only), the 'start before 14 days' request, handover remarks (up to 2000 chars). The typed name is also copied into the job history text.**
  - whose: firm's client (or anyone holding the link)
  - whereStored: Turso DB: quotes.decided_*, change_orders.decided_*, handovers.decided_* and client_comment, job_events.message
  - purpose: Evidence that the offer was accepted or rejected, extra work approved, handover confirmed; job history
  - retention: Until the job is deleted. Handover decision fields are cleared when the firm re-sends the protocol. In the public demo the IP is replaced by 'ukryty w demo' and the user-agent by null. The user-agent is stored but never displayed anywhere. The IP is shown to the firm in the panel and printed on the public protocol page.
  - evidence: schema.ts:157-165, 235-239, 264-271; server/actions/portal.ts:20-32, 61-84, 100-107, 126-138, 160-178, 196-203; server/actions/handovers.ts:52-54; app/klient/[token]/protokol/page.tsx:109-113; wycena/quote-editor.tsx:760; prace-dodatkowe/page.tsx:103; odbior/page.tsx:57
- **Money and history per job: client payments (amount, method: transfer/cash/BLIK/card, date, note), costs, quote lines and terms, extra work, history messages (free text that can contain names)**
  - whose: firm's client / firm
  - whereStored: Turso DB: payments, costs, quotes, quote_lines, change_orders, job_events
  - purpose: Settling the job
  - retention: Until the single row or the job is deleted
  - evidence: schema.ts:138-188, 220-243, 442-508; server/actions/work.ts:154-225; server/actions/jobs.ts:151-177; server/job-access.ts:25-29
- **Worker: full name, phone, trade, hourly rate, crew, active flag, personal access token. Also a login account with the synthetic e-mail pracownik-<id>@konto.invalid and a random password hash.**
  - whose: worker
  - whereStored: Turso DB, tables workers and users
  - purpose: Payroll, scheduling, login to the worker app through a link
  - retention: Indefinite. A worker can only be marked inactive (which revokes access); there is no delete.
  - evidence: schema.ts:297-322; server/actions/team.ts:21-63, 84-95, 99-155 (synthetic e-mail at :112)
- **Worker hours and pay: work date, minutes, hourly rate at the time, job, note; advances and payouts (amount, month, date, note); payroll CSV export**
  - whose: worker
  - whereStored: Turso DB, tables time_entries and worker_payments; the CSV is downloaded to the owner's device
  - purpose: Payroll
  - retention: Indefinite unless the owner deletes single entries. Time entries survive job deletion (job_id is set to null).
  - evidence: schema.ts:325-368; server/actions/team.ts:159-316; server/actions/worker-app.ts:45-109; server/actions/jobs.ts:164; app/panel/pracownicy/eksport/route.ts:10-26
- **Crew: name, members (free-text names), phone**
  - whose: worker
  - whereStored: Turso DB, table crews
  - purpose: Scheduling (Firma plan)
  - retention: Until the owner deletes it
  - evidence: schema.ts:281-295; server/actions/company.ts:65-114
- **Subcontractor: name (often a sole trader's full name), trade, NIP, phone, e-mail, notes. Also agreed scopes and amounts, and payments stored as costs named '<subcontractor>: <scope>'.**
  - whose: firm's subcontractor
  - whereStored: Turso DB: subcontractors, subcontracts, costs, assignments
  - purpose: Managing subcontracted work
  - retention: Until deleted. Deletion is blocked while the subcontractor is linked to any job, and cost rows keep the name until their job is deleted.
  - evidence: schema.ts:370-409, 442-464; server/actions/subcontractors.ts:19-74, 150-158
- **Schedule: who works where and when (worker, crew or subcontractor; job; dates; note)**
  - whose: worker / subcontractor
  - whereStored: Turso DB, table assignments
  - purpose: Calendar and the worker app
  - retention: Until the entry or its job is deleted
  - evidence: schema.ts:415-440; server/actions/work.ts:77-150
- **AI quote input: up to 6 photos (compressed in the browser), a free-text description (the UI invites pasting the client's message), job title, property type, area, job notes, the price catalogue. The app itself stores only a counter row: company id, number of photos, timestamp.**
  - whose: firm's client (photos of their home, pasted messages, notes), firm
  - whereStored: Photos and text are not stored: they are handled in memory and sent to Anthropic. The counter goes to Turso table ai_requests.
  - purpose: AI quote draft; daily cost limits
  - retention: Photos and text are not kept by the app (Anthropic's retention follows its own terms). ai_requests rows are never purged. Online the feature is OFF (no ANTHROPIC_API_KEY), so nothing is sent today.
  - evidence: server/actions/ai.ts:42-70; server/ai.ts:19-64; lib/ai-quote.ts:77-103 (job notes at :91); app/panel/zlecenia/[id]/wycena/ai-quote-panel.tsx:185, 367-370; schema.ts:618-630; server/limits.ts:28-52
- **Contact form: first name, e-mail or phone, message**
  - whose: website visitor
  - whereStored: Nowhere today. The endpoint is null, so the form only shows a demo message. If an endpoint is set, the browser POSTs the data straight to that third party (the code comment suggests Formspree).
  - purpose: Callback / presentation request
  - retention: n/a today
  - evidence: apps/web/src/content/site.ts:32-38; apps/web/src/components/contact-form.tsx:56-73, 86-93
- **Demo input: anything typed into the shared demo panel (clients, workers, company data, notes, hours) and names typed on demo client pages; session cookie and session row**
  - whose: demo visitor (and anyone whose real data a visitor types in)
  - whereStored: Turso DB, inside the shared company demo@ekipo.local
  - purpose: Product demo
  - retention: Kept until the next reset, and visible to every other demo visitor in the meantime. The reset runs only when someone clicks the demo button on a new Polish calendar day. It deletes the company row and relies on ON DELETE CASCADE for everything else. The demo stores no IP or user-agent.
  - evidence: server/actions/auth.ts:123-171 (reset :133-137); server/auth.ts:173-179; server/actions/portal.ts:20-25, 43; app/(auth)/logowanie/page.tsx:22-35
- **Hosting request data: IP, user-agent, requested URL (including /klient/<token> and /pracownik/wejscie/<token>), time**
  - whose: website visitor, firm's client, worker
  - whereStored: Vercel platform logs (outside the app code)
  - purpose: Hosting and operations
  - retention: Set by the Vercel plan; not configured in code. The app's own logging is limited to console.error with API error status and message in server/ai.ts.
  - evidence: apps/web/vercel.json:3; server/ai.ts:84-100

### Ciasteczka

- **budowa_session**
  - purpose: Random 32-byte session token; only its SHA-256 hash is in the DB. Set when an owner registers or logs in, when the demo button is used, and when a worker enters through their link. HttpOnly, SameSite=Lax, Secure in production, Path=/, expires after 30 days, removed on logout. proxy.ts sends /panel/* to /logowanie when the cookie is missing.
  - strictlyNecessary: True
  - evidence: apps/web/src/server/auth.ts:11-12, 52-74; server/actions/auth.ts:74, 110, 169; server/actions/worker-app.ts:28, 32-35; apps/web/src/proxy.ts:7-16
- **No other cookies or browser storage (no localStorage, sessionStorage, IndexedDB, document.cookie or service worker)**
  - purpose: n/a, nothing else is stored in the browser. Only in-memory state is used (a Map with the last quote-save result, blob: URLs for photo previews), plus a web app manifest for 'add to home screen'. Anonymous visitors of the landing page get no cookie at all. Vercel can add its own cookies on protected preview deployments; that is outside the code and worth checking on the production URL.
  - strictlyNecessary: True
  - evidence: grep across src finds no localStorage/sessionStorage/indexedDB/document.cookie/serviceWorker; app/panel/zlecenia/[id]/wycena/quote-editor.tsx:70; ai-quote-panel.tsx:94-97; app/manifest.ts:5-18

### Połączenia z zewnętrznymi serwisami

- **Google Fonts (Barlow, Barlow Semi Condensed) through next/font/google**
  - when: Only at build time, on the build server. The browser loads the font files from the app's own domain.
  - sendsPersonalData: No
  - evidence: apps/web/src/app/layout.tsx:2-18; apps/web/node_modules/next/dist/docs/01-app/01-getting-started/13-fonts.md:96 ('no requests are sent to Google by the browser')
- **Analytics, tag managers, third-party scripts, map embeds, iframes, video, external images, CDNs**
  - when: Never. None of these are in the code.
  - sendsPersonalData: No
  - evidence: apps/web/package.json:14-24 (no analytics deps); grep finds no next/script, <script, <iframe, gtag, @vercel/analytics or speed-insights; icons are bundled from lucide-react; globals.css only does @import 'tailwindcss'
- **Google Maps search link (google.com/maps/search/?api=1&query=<job address>)**
  - when: Only when the owner (job page in the panel) or a worker (worker app) clicks an address; it opens a new tab
  - sendsPersonalData: Yes, the client's address goes to Google, but only through this user-initiated navigation (rel=noreferrer)
  - evidence: app/panel/zlecenia/[id]/page.tsx:118-125; app/pracownik/page.tsx:76-84
- **WhatsApp link wa.me/<phone>?text=<message + link>**
  - when: Only when the owner clicks WhatsApp on a share or reminder button (client offer link or worker access link). The sms:, mailto: and tel: buttons open local apps instead.
  - sendsPersonalData: Yes, if clicked: the client's or worker's phone number, the firm name, the job title and the secret link (token) go to WhatsApp/Meta
  - evidence: apps/web/src/components/panel/share-link.tsx:7-21, 81-101; app/panel/pracownicy/[id]/page.tsx:232-240; server/actions/reminders.ts:18-21
- **Contact form POST from the visitor's browser to site.contactForm.endpoint (e.g. Formspree)**
  - when: Never today: the endpoint is null, so the form shows a demo message
  - sendsPersonalData: Would send name, e-mail/phone and message to that provider once an endpoint is set
  - evidence: apps/web/src/content/site.ts:32-38; apps/web/src/components/contact-form.tsx:56-73
- **Server to Turso database (libSQL client using TURSO_DATABASE_URL / DATABASE_URL)**
  - when: Every page and action that reads or writes data
  - sendsPersonalData: Yes, all stored data listed above
  - evidence: apps/web/src/db/index.ts:19-23, 41-55
- **Server to Anthropic Messages API (Claude, default model claude-opus-5-5, server-side fallback beta)**
  - when: Only when an owner asks for an AI quote draft and ANTHROPIC_API_KEY is set. It is not set online, so currently never.
  - sendsPersonalData: If enabled: up to 6 photos, the description (may be a pasted client message), job title, property type, area, job notes and the price catalogue. The client's name, phone and e-mail fields are not sent directly.
  - evidence: server/actions/ai.ts:42-70; server/ai.ts:15-64; lib/ai-quote.ts:77-103; app/panel/zlecenia/[id]/wycena/ai-quote-panel.tsx:185
- **Visitor to Vercel (all HTTP traffic; edge network, functions in iad1)**
  - when: Every request
  - sendsPersonalData: Yes: IP, user-agent and URLs, including /klient/<token> and /pracownik/wejscie/<token>. The app reads x-forwarded-for / x-real-ip for login limits and client decisions.
  - evidence: apps/web/vercel.json:3; server/limits.ts:58-62; server/actions/portal.ts:26-31
- **E-mail or SMS sending by the app**
  - when: Never: the app sends no messages itself
  - sendsPersonalData: No
  - evidence: components/panel/share-link.tsx:24-27; server/actions/reminders.ts:18-21; README.md:109, 112

### Usługi zewnętrzne

- **Vercel Inc. (Hobby plan)**
  - role: Hosting, build, CDN/edge, serverless functions and request logs. Processor for the operator's own data and sub-processor for data that firms enter.
  - region: Functions pinned to iad1 (Washington, D.C., USA); edge network is global
  - evidence: apps/web/vercel.json:3; README.md:100-104; server/limits.ts:58-62
- **Turso (libSQL), set up through the Vercel Marketplace integration**
  - role: Managed database holding all app data: accounts, sessions, clients, workers, pay, client decisions with IP and user-agent, failed logins
  - region: US East per project info. The URL comes from env vars, so the region is not visible in code.
  - evidence: apps/web/src/db/index.ts:19-23, 42; README.md:91, 102
- **Anthropic (Claude API)**
  - role: AI quote drafts; would receive photos and job text. Inactive online.
  - region: USA; disabled in production (no ANTHROPIC_API_KEY)
  - evidence: apps/web/package.json:15; server/ai.ts:15-29; README.md:71-77; apps/web/.env.example:18-25
- **Contact-form backend**
  - role: None configured; a code comment suggests Formspree. It would become a processor once the endpoint is set.
  - region: n/a
  - evidence: apps/web/src/content/site.ts:32-38; README.md:119
- **GitHub (private repository)**
  - role: Source code only. The repo holds no user data: only fake sample data and a localhost test-account placeholder in .env.example; .env* and .data/ are git-ignored. Not a processor of app users' data.
  - region: USA
  - evidence: README.md:102; apps/web/.gitignore:33-35, 45; apps/web/src/server/sample-data.ts:120-127; apps/web/.env.example:27-30
- **Google Fonts**
  - role: Font files downloaded during the build only; nothing at runtime
  - region: n/a (no visitor data)
  - evidence: apps/web/src/app/layout.tsx:2-18

### Co widzi każdy odwiedzający

- **/ (landing page)**
  - whatAnyoneCanDo: Read the product description, pricing and FAQ. Use the client-side demo (nothing is saved or sent). Fill in the contact form (demo mode: nothing is sent). Go to registration or login. No cookies, no tracking.
  - legalTextShown: Footer: '[NAZWA FIRMY]', '[ADRES]', 'NIP: [NIP]', '© 2026 Ekipo', links 'Polityka prywatności' and 'Kontakt'. Contact section: '[TELEFON]', '[E-MAIL]'. Contact form: 'Wersja demonstracyjna. Formularz nie wysyła jeszcze wiadomości.' and 'Dane z formularza wykorzystamy tylko po to, żeby się z Tobą skontaktować. Szczegóły w polityce prywatności.' Pricing: '[CENA]' x3, 'Ceny [netto / brutto], opłata [za całą firmę / za użytkownika].' FAQ says photos, description, job data and catalogue go to Anthropic. Demo note: 'To demonstracja: … Nic nie jest zapisywane ani wysyłane.' No terms (regulamin) link anywhere.
  - evidence: app/page.tsx:11-32; components/site-footer.tsx:18-45; components/contact.tsx:26-55; components/contact-form.tsx:86-93, 195-201; components/pricing.tsx:41, 74-77; components/faq.tsx:13-16; components/demo-section.tsx:23-25
- **/polityka-prywatnosci**
  - whatAnyoneCanDo: Read the page (noindex)
  - legalTextShown: Only '[TREŚĆ POLITYKI PRYWATNOŚCI]' plus internal instructions that the public can read: 'Przed publikacją strony uzupełnij: kto jest administratorem danych, w jakim celu i jak długo przechowujesz dane z formularza kontaktowego, komu je powierzasz…' and 'Jeśli włączysz wyceny AI, dopisz też…'
  - evidence: app/polityka-prywatnosci/page.tsx:6-9, 27-40
- **/rejestracja**
  - whatAnyoneCanDo: Open self-registration: company name, first name, e-mail (not verified), password, plan, optional sample data (checked by default). It creates a company and owner account and logs in at once. No CAPTCHA and no rate limit.
  - legalTextShown: None. No terms or privacy checkbox, no link to the privacy policy, no information clause. Only 'Masz już konto? Zaloguj się' and the header link 'Strona główna'. Page is noindex.
  - evidence: app/(auth)/rejestracja/page.tsx:14-32; app/(auth)/auth-forms.tsx:49-122; server/actions/auth.ts:42-76; app/(auth)/layout.tsx:7-23
- **/logowanie**
  - whatAnyoneCanDo: Log in (a failed attempt stores the typed e-mail and the IP). Click 'Wejdź do konta demo' (enabled by DEMO_LOGIN=1) to enter the shared demo company with no password.
  - legalTextShown: Nothing about data. Demo box: 'Konto demo ma przykładowych klientów, zlecenia, pracowników z godzinami i podwykonawców. Dane odświeżają się raz na dobę, więc zmiany w nim nie zostają na stałe.' It does not warn that other visitors see what you type. No privacy link.
  - evidence: app/(auth)/logowanie/page.tsx:12-37; server/actions/auth.ts:83-112, 123-171; server/limits.ts:64-91
- **/panel/* reached through the demo button**
  - whatAnyoneCanDo: Full owner access to the shared 'Firma demo' (Firma plan): view and edit all demo clients, jobs, workers, payroll and company data; create client and worker links; download the payroll CSV. This includes whatever other visitors typed since the last reset.
  - legalTextShown: None: the panel layout has no footer or legal links. The AI panel shows 'Wycena AI nie jest włączona na tym serwerze.'
  - evidence: app/panel/layout.tsx:18-78; server/actions/auth.ts:123-171; app/panel/zlecenia/[id]/wycena/ai-quote-panel.tsx:73-80
- **/klient/[token]**
  - whatAnyoneCanDo: Anyone holding the link, with no login and no expiry unless the job is cancelled, can see the firm's name, address, phone, e-mail and NIP; the client's name; job title and address; offer lines, payments, schedule and history. They can accept or reject the offer, approve or reject extra work, and confirm the handover or file remarks by typing any name. Each decision stores the name, time, IP and user-agent.
  - legalTextShown: Under the forms: 'Zapisujemy imię i nazwisko, datę i godzinę akceptacji. Potwierdzenie możesz potem wydrukować albo zapisać jako PDF.' (same wording for handover). The early-start checkbox explains its consequences. A box 'Prawo odstąpienia od umowy' covers the 14-day consumer withdrawal right. Footer: firm data and 'Strona zlecenia przygotowana w programie Ekipo.' There is no privacy-policy link, no mention of IP or browser, and no notice at all on the reject, extra-work and remarks forms. Page is noindex with no-referrer.
  - evidence: app/klient/[token]/page.tsx:16-20, 98-139, 247-256, 434-450; app/klient/[token]/portal-forms.tsx:10-154; server/actions/portal.ts:20-206; server/queries.ts:422-456
- **/klient/[token]/protokol**
  - whatAnyoneCanDo: Anyone with the link can view and print the handover protocol: firm and client names, place of work, scope, defects. After confirmation it also shows the client's name, time and IP address.
  - legalTextShown: 'Protokół przygotowany w programie Ekipo. Potwierdzenie online zapisuje imię i nazwisko, datę, godzinę i adres IP.'
  - evidence: app/klient/[token]/protokol/page.tsx:15-19, 70-88, 107-127
- **/pracownik/wejscie/[token] and /pracownik**
  - whatAnyoneCanDo: Anyone with a worker's link sees the company name and the worker's first name. After clicking 'Wejdź' they are logged in as that worker with a 30-day cookie. They then see the worker's own hours, rate, earnings and advances, the next 7 days of assignments with addresses (Google Maps links), and a job picker listing all open jobs of the company with client names. They can add or delete the worker's own hours from the last 31 days.
  - legalTextShown: None; workers get no privacy information. Pages are noindex with no-referrer.
  - evidence: app/pracownik/wejscie/[token]/page.tsx:27-72; app/pracownik/page.tsx:32-166; app/pracownik/worker-forms.tsx:27-34; app/pracownik/layout.tsx:6-11; server/actions/worker-app.ts:21-109; server/queries.ts:62-70
- **/pracownik/wyjscie, 404 pages, /manifest.webmanifest, /icon.svg**
  - whatAnyoneCanDo: Static information only
  - legalTextShown: None
  - evidence: app/pracownik/wyjscie/page.tsx:5-14; app/not-found.tsx; app/klient/[token]/not-found.tsx; app/manifest.ts:5-18

### Luki

- [P1] The privacy policy has no content, and the public page shows internal to-do notes. /polityka-prywatnosci renders only the chip [TREŚĆ POLITYKI PRYWATNOŚCI], followed by the visible instructions 'Przed publikacją strony uzupełnij: kto jest administratorem danych…' and the AI note (app/polityka-prywatnosci/page.tsx:27-40). The page is linked from the landing footer and the contact form (site-footer.tsx:29-31, contact-form.tsx:195-201). It needs: who the controller is and how to contact them; purposes and legal bases for each group of data (owner accounts: contract; failed-login e-mail+IP and client-page IP/user-agent: security and evidence, i.e. legitimate interest; demo; contact form); that for data firms enter about clients, workers and subcontractors the operator is only a processor; recipients (Vercel, Turso, and Anthropic only once AI is on); the transfer to the USA and its safeguard; the retention periods the code actually applies; data-subject rights and the right to complain to PUODO; a cookie section.
- [P1] The operator is not identified anywhere. The footer shows [NAZWA FIRMY], [ADRES], 'NIP: [NIP]' and '© 2026 Ekipo', and the contact section shows [TELEFON] and [E-MAIL], because every field in content/site.ts is null (site.ts:11-15, 26-30; site-footer.tsx:18-24, 41-45; contact.tsx:26-49). A public service with open sign-up must name its provider and give an e-mail and address (UŚUDE art. 5, RODO art. 13). Without a JDG this means the private person's full name and a contact address; the NAZWA FIRMY/NIP fields assume a registered business.
- [P1] There are no terms of service (regulamin); the word does not appear anywhere in the code. Yet /rejestracja lets anyone open an account that stores data (actions/auth.ts:42-76), and UŚUDE art. 8 requires terms available before the contract. They should cover: free test/beta phase; no warranty or SLA, and liability limits; demo-account rules; acceptable use, i.e. no illegal content, plus a contact point and a way to report content, since a hosting service falls under the DSA; termination, data deletion and export; that the firm is responsible for the data it enters and for the offer and consumer texts it sends to its clients (the client page generates withdrawal-right text, klient/[token]/page.tsx:434-442, and README.md:108 already asks for a lawyer's review); the DPA as an annex.
- [P1] The registration form has no acceptance checkbox, no link to the terms or privacy policy and no information clause, and the auth header has only 'Strona główna' (auth-forms.tsx:49-122; (auth)/layout.tsx:14-23). The e-mail is never verified (README.md:109). The login e-mail is silently copied into the company e-mail (actions/auth.ts:64), which then appears publicly on every client page and in the withdrawal text (klient/[token]/page.tsx:114-119, 439). The user only learns this later in Ustawienia (ustawienia/page.tsx:30). Fix: add a required checkbox for the terms and DPA, a link to the policy, and a note that the e-mail will be shown to clients, or stop pre-filling it.
- [P1] Firms get no data processing agreement (umowa powierzenia, RODO art. 28). They store their clients' names, phones, e-mails, addresses and notes, workers' rates, hours, advances and pay, and subcontractors' details (schema.ts:68-83, 297-368, 370-387), and README.md:77 already says a DPA is needed. It should list the sub-processors (Vercel, Turso, and Anthropic if AI is on), the US location, security measures, breach notification, help with data-subject requests, and deletion or return of data at the end, which the app cannot do yet (see the deletion gap). The operator should also keep a register of processing activities, both as processor (art. 30(2)) and as controller for its own data.
- [P1] All data is in the USA: functions are pinned to iad1 (vercel.json:3), the Turso database is in US East (README.md:102, db/index.ts:19-23), and AI would go to Anthropic (US). README.md:102 itself says to move the database and functions to the EU (e.g. dub1 or fra1) before real clients. Either move before the first firm enters real data, or name the transfer basis (EU-US Data Privacy Framework certification or SCCs) for each provider in the policy and the DPA.
- [P1] The client page (/klient/[token]) tells clients less than it collects. The note under the forms says only 'Zapisujemy imię i nazwisko, datę i godzinę akceptacji' (portal-forms.tsx:43-45, 119-121), but the code also stores the IP and the browser user-agent (portal.ts:26-31, 64-71, 103, 129, 163, 199). The reject, extra-work and remarks forms have no notice at all (portal-forms.tsx:50-91, 126-154). The page has no privacy link and does not say who the controller is; the footer says only 'Strona zlecenia przygotowana w programie Ekipo.' (page.tsx:445-450). The user-agent is stored but never shown anywhere, so it should be dropped (data minimisation). The printable protocol shows the client's IP to anyone with the link (protokol/page.tsx:111-112). Add a short note that names the firm as controller, mentions the IP, and links to the firm's own privacy text (a new company field).
- [P1] Nothing can be deleted or exported, and retention is undefined. Real accounts and companies cannot be deleted: the only delete(companies) is the demo reset (actions/auth.ts:135). Clients have no delete action. Workers can only be marked inactive (team.ts:84-95). Ustawienia has no delete-account or export option (ustawienia/page.tsx:33-47). Expired sessions are never purged (server/auth.ts:52-74) and ai_requests rows are never purged (limits.ts:50). Failed logins are purged only lazily, on the next failed login (limits.ts:84), so 24 h is not guaranteed. Client links never expire unless the job is cancelled (queries.ts:426). Minimum needed: account deletion (an e-mail procedure is fine as a stop-gap), deleting clients and workers, a scheduled cleanup (e.g. Vercel Cron), and retention periods written into the policy.
- [P2] The public demo is one shared account: everything a visitor types (clients, workers, company data, names on demo client pages) is visible to every other visitor, but the login page says only that data refreshes daily (logowanie/page.tsx:25-28). Add a warning such as 'Nie wpisuj prawdziwych danych, demo widzą wszyscy'. The reset is lazy: it runs only on the first demo click of a new day (actions/auth.ts:133-137), and it relies on ON DELETE CASCADE, which jobs.ts:154-155 and README.md:54 say may not apply on Turso; check that old demo rows really disappear. The sample data uses real-format Polish phone numbers (600 000 001-006, 600 100 00x, 600 200 00x, 71 000 00 xx in sample-data.ts:69-70, 97-98, 121-126; demo company 600 000 000 in actions/auth.ts:144). The dashboard offers one-click SMS/WhatsApp to these numbers (share-link.tsx:16-21), so a visitor could message a real person. This sample data is also added to new real accounts by default (auth-forms.tsx:102-108).
- [P2] Cookies are not a problem: the app sets only the strictly necessary first-party session cookie 'budowa_session' and uses no browser storage, analytics or third-party content (server/auth.ts:57-63; no next/script, iframes or analytics packages; fonts are self-hosted through next/font, layout.tsx:2-18). No consent banner is needed. A short cookie paragraph in the privacy policy is enough: the name, that it keeps you logged in, and 30 days. Consent and a banner become necessary only if analytics, a form service or embeds are added later.
- [P2] The contact form says 'Szczegóły w polityce prywatności' (contact-form.tsx:195-201), but the policy is empty. Today the form sends nothing (site.ts:37, contact-form.tsx:56-59) and shows 'Wersja demonstracyjna. Formularz nie wysyła jeszcze wiadomości.' (contact-form.tsx:90). Together with [TELEFON]/[E-MAIL], a visitor currently has no working way to contact the operator. If Formspree or similar is connected, it becomes a processor (likely in the US) and has to be added to the policy.
- [P2] AI: the landing page says AI quotes are in every plan (pricing.tsx:23; components/ai-quotes.tsx; faq.tsx:15), but the feature is off online (actions/ai.ts:53-59; ai-quote-panel.tsx:73-80). Reword it or mark it as coming soon; README.md:121 asks for this check. Before enabling it: the policy and the DPA must name Anthropic and the US transfer, and Anthropic's commercial terms and DPA must be accepted. The UI invites pasting the client's message ('Albo wklej wiadomość od klienta', ai-quote-panel.tsx:185) and job notes are sent too (lib/ai-quote.ts:91), so clients' personal data will reach Anthropic.
- [P2] Hosting contracts, not visible in code: Vercel's terms limit the Hobby plan to personal, non-commercial use, so check this before presenting the app as a business product. Also check that Vercel's and Turso's DPAs cover the plans in use. Vercel's request logs contain client and worker link tokens in the URL paths (/klient/<token>, /pracownik/wejscie/<token>).
- [P3] Workers get no information in the worker app (pracownik/layout.tsx, pracownik/page.tsx). Informing them is the firm's duty as employer and controller, and the terms or DPA should say so. On minimisation: every worker's job picker lists all open jobs of the company with the client's name (queries.ts:62-70; worker-forms.tsx:29-33), not only the jobs they are assigned to.
- [P3] Security basics under RODO art. 32 that README itself lists as missing: password reset and e-mail verification (README.md:109), throttling of registrations (README.md:110), database backups (README.md:114). These are not legal texts, but they are what a complaint after an incident would focus on. Also prepare a simple breach procedure (art. 33: notify PUODO within 72 h).
- [P3] Visitors still see placeholders in Pakiety: [CENA] x3, [netto / brutto], [za całą firmę / za użytkownika] (pricing.tsx:41, 75-76). For a free test phase, replace them with something like 'bezpłatnie w okresie testów' instead of leaving the chips before showing the page to anyone.

## Załącznik B: wymagania z przepisów

- **Polityka prywatności operatora (Ekipo jako administrator)**
  - lawBasis: RODO art. 12 ust. 1, art. 13 ust. 1–2, art. 6 ust. 1 lit. b, c, f, art. 5 ust. 2 (rozliczalność); art. 118 KC (okres przedawnienia przy ustalaniu retencji)
  - appliesWhen: Już teraz, bo strona jest publiczna i ma otwartą rejestrację, logowanie, demo i formularz kontaktowy (dziś w trybie demo, nic nie wysyła). Dotyczy danych, które operator zbiera do własnych celów: właściciele kont (imię, e-mail, hash hasła, nazwa firmy, NIP, adres, telefon; dane JDG to też dane osobowe — tego nie sprawdzałem w źródle), osoby z formularza, nieudane logowania (e-mail + IP, kasowane po 24 h — D:/budowa softwear/apps/web/src/server/limits.ts), sesje (30 dni — D:/budowa softwear/apps/web/src/server/auth.ts) i techniczne logi hostingu. Informację trzeba podać „podczas pozyskiwania” danych, więc link i krótka klauzula muszą być przy rejestracji i logowaniu, a nie tylko w stopce. Stan obecny: D:/budowa softwear/apps/web/src/app/polityka-prywatnosci/page.tsx to placeholder, a formularz rejestracji (D:/budowa softwear/apps/web/src/app/(auth)/auth-forms.tsx) nie ma linku ani do polityki, ani do regulaminu.
  - mustContain:
    - Tożsamość i dane kontaktowe administratora: imię i nazwisko albo firma JDG, adres, e-mail. Inspektora ochrony danych nie trzeba wyznaczać (art. 37 ust. 1), można napisać, że go nie wyznaczono.
    - Cele i podstawy prawne, osobno dla każdego celu: konto i świadczenie usługi (art. 6 ust. 1 lit. b); bezpieczeństwo, czyli limity logowań z adresem IP i logi (lit. f); obsługa kontaktu (lit. f albo b); ustalenie i obrona roszczeń (lit. f); w przyszłości rozliczenia i księgowość (lit. c).
    - Opis prawnie uzasadnionego interesu przy każdym celu opartym na lit. f.
    - Odbiorcy: Vercel Inc. (hosting), Turso / ChiselStrike Inc. (baza), dostawca poczty i formularza kontaktowego, jeśli zostanie włączony (kod przewiduje zewnętrzny endpoint, np. Formspree), Anthropic tylko po włączeniu wycen AI, a także organy uprawnione z mocy prawa.
    - Przekazywanie danych do USA: że ma miejsce, na jakiej podstawie (decyzja o adekwatności EU-US Data Privacy Framework albo standardowe klauzule umowne) i jak uzyskać kopię zabezpieczeń (art. 13 ust. 1 lit. f).
    - Okresy przechowywania: konto do jego usunięcia, a potem do przedawnienia roszczeń (3 lata dla roszczeń związanych z działalnością gospodarczą, liczone do końca roku kalendarzowego — art. 118 KC); nieudane logowania 24 h; sesja do 30 dni albo do wylogowania; korespondencja do zakończenia sprawy plus okres przedawnienia; logi hostingu według ustawień Vercel (tego okresu nie sprawdzałem — niska pewność).
    - Prawa osoby: dostęp, sprostowanie, usunięcie, ograniczenie, przenoszenie (przy podstawie umownej), sprzeciw (przy lit. f), skarga do Prezesa UODO.
    - Czy podanie danych jest wymogiem umownym i co się stanie bez nich (bez e-maila i hasła nie da się założyć konta).
    - Informacja, że nie ma zautomatyzowanego podejmowania decyzji ani profilowania z art. 22 (jeśli tak jest).
    - Wyjaśnienie, że wobec danych klientów i pracowników firm Ekipo jest podmiotem przetwarzającym, a administratorem jest firma, z odesłaniem do umowy powierzenia.
    - Sekcja o plikach cookies (szczegóły w osobnym wymogu) i o koncie demo: jest wspólne, odświeżane codziennie, nie wpisuj w nim prawdziwych danych.
    - Data wersji, historia zmian, prosty język (art. 12 ust. 1).
  - riskIfMissing: Naruszenie art. 13 RODO grozi karą do 20 mln EUR albo 4% obrotu (art. 83 ust. 5 lit. b). Skargę do UODO może złożyć każda osoba, której dane dotyczą. Dziś każdy widzi publicznie placeholder „[TREŚĆ POLITYKI PRYWATNOŚCI]”, a dział prawny dużej firmy zauważy go jako pierwszy.
  - sources:
    - {"title": "RODO – skonsolidowany tekst rozporządzenia 2016/679 (UODO, PDF)", "url": "https://uodo.gov.pl/pl/file/1460"}
    - {"title": "UODO – Rozporządzenie 2016/679 (RODO) i akty towarzyszące", "url": "https://uodo.gov.pl/pl/404/539"}
    - {"title": "Kodeks cywilny – tekst jednolity, Dz.U. 2026 poz. 795", "url": "https://api.sejm.gov.pl/eli/acts/DU/2026/795/text.pdf"}
  - confidence: high
- **Informacja dla klientów firm i pracowników (obowiązek firmy, Ekipo powinno to ułatwić)**
  - lawBasis: RODO art. 13 (dane zebrane od osoby), art. 14 ust. 1–3 i 5 (dane z innego źródła), art. 6 ust. 1 lit. b i f, art. 28 ust. 10; art. 4a ustawy o prawach konsumenta (uproszczenie dla mikroprzedsiębiorców); art. 646 i 118 KC (retencja)
  - appliesWhen: Gdy firma wpisuje dane swoich klientów (imię, telefon, e-mail, adres) i pracowników (imię, telefon, stawki, godziny, zaliczki, wypłaty), a klient na /klient/[token] akceptuje albo odrzuca ofertę. Zapisywane są wtedy imię i nazwisko, data, godzina, adres IP i przeglądarka (D:/budowa softwear/apps/web/src/server/actions/portal.ts). Administratorem jest firma, więc to ona informuje. Ekipo jako podmiot przetwarzający nie ma własnego obowiązku z art. 14, dopóki nie używa tych danych do własnych celów.
  - mustContain:
    - W programie: pole na klauzulę informacyjną firmy, wyświetlaną na stronie klienta (/klient) i w aplikacji pracownika (/pracownik), z gotowym wzorem do uzupełnienia.
    - Wzór dla klientów: administrator (nazwa firmy, adres, kontakt).
    - Wzór dla klientów, cele i podstawy: przygotowanie oferty i wykonanie umowy (lit. b); udokumentowanie akceptacji (imię i nazwisko, data, godzina, IP, przeglądarka) oraz dochodzenie i obrona roszczeń (lit. f, z opisem interesu).
    - Wzór dla klientów, odbiorcy: dostawca programu (Ekipo) i jego podwykonawcy hostingowi w USA (DPF/SCC).
    - Wzór dla klientów, okres przechowywania: do przedawnienia roszczeń, np. 2 lata od oddania dzieła (art. 646 KC) albo 3 lata dla roszczeń związanych z działalnością (art. 118 KC); dłużej, jeśli wymagają tego przepisy podatkowe.
    - Wzór dla klientów: prawa osoby, skarga do Prezesa UODO, informacja, czy podanie danych jest potrzebne do zawarcia umowy.
    - Gdy dane klienta pochodzą od kogoś innego (generalny wykonawca, zarządca, członek rodziny): dodatkowo kategorie danych i ich źródło (art. 14 ust. 1 lit. d, ust. 2 lit. f). Informację podaje się najpóźniej w ciągu miesiąca albo przy pierwszym kontakcie (art. 14 ust. 3). Wyjątek „niewspółmiernego wysiłku” (art. 14 ust. 5 lit. b) rzadko tu zadziała.
    - Wzór dla pracowników: administrator (firma); cele (rozliczanie czasu pracy i wynagrodzeń, organizacja prac); podstawy (umowa, obowiązki prawne pracodawcy); odbiorcy (Ekipo i podwykonawcy); okresy; prawa.
    - Firma będąca mikroprzedsiębiorcą może wobec konsumentów spełnić art. 13 przez udostępnienie informacji na swojej stronie internetowej albo wywieszenie jej w lokalu (art. 4a u.p.k.). Nie wiadomo, czy strona oferty w Ekipo liczy się jako „swoja strona” firmy — niska pewność.
    - W regulaminie i umowie powierzenia: zakaz używania danych klientów i pracowników do własnych celów Ekipo. W przeciwnym razie Ekipo staje się ich administratorem z obowiązkami z art. 14 (art. 28 ust. 10).
  - riskIfMissing: Kary (art. 83 ust. 5) i skargi klientów grożą przede wszystkim firmom. Bez gotowego mechanizmu firmy nie wdrożą jednak programu zgodnie z prawem, a duża firma sprawdzi to przed startem.
  - sources:
    - {"title": "RODO – skonsolidowany tekst (UODO, PDF)", "url": "https://uodo.gov.pl/pl/file/1460"}
    - {"title": "Ustawa o prawach konsumenta – tekst jednolity, Dz.U. 2026 poz. 1244", "url": "https://api.sejm.gov.pl/eli/acts/DU/2026/1244/text.pdf"}
    - {"title": "Kodeks cywilny – tekst jednolity, Dz.U. 2026 poz. 795", "url": "https://api.sejm.gov.pl/eli/acts/DU/2026/795/text.pdf"}
  - confidence: high
- **Dane identyfikujące usługodawcę i punkt kontaktowy na stronie**
  - lawBasis: Ustawa o świadczeniu usług drogą elektroniczną (UŚUDE, Dz.U. 2024 poz. 1513): art. 2 pkt 6, art. 5 ust. 1–2, art. 23; Prawo przedsiębiorców art. 20 ust. 3 (gdy JDG); RODO art. 13 ust. 1 lit. a; DSA art. 11–12
  - appliesWhen: Usługodawcą jest osoba fizyczna, która „prowadząc, chociażby ubocznie, działalność zarobkową lub zawodową” świadczy usługi drogą elektroniczną (art. 2 pkt 6). Rejestracja firmy nie jest warunkiem. Bezpłatna beta produktu z pakietami Solo/Zespół/Firma i planowanymi opłatami najpewniej się w tym mieści (średnia pewność). Nawet gdyby nie, tożsamość i kontakt są obowiązkowe na gruncie RODO i DSA. Stan obecny: stopka pokazuje pola [NAZWA FIRMY], [ADRES], [NIP] (D:/budowa softwear/apps/web/src/components/site-footer.tsx, D:/budowa softwear/apps/web/src/content/site.ts), a w site.contact nie ma ani e-maila, ani telefonu.
  - mustContain:
    - Adres e-mail do kontaktu.
    - Osoba fizyczna bez firmy: imię, nazwisko, miejsce zamieszkania i adres (tak brzmi art. 5 ust. 2 pkt 2).
    - JDG: firma (zawiera imię i nazwisko), siedziba albo adres oraz NIP. Art. 20 ust. 3 Prawa przedsiębiorców wymaga w ofercie internetowej co najmniej firmy, NIP i adresu.
    - Dane muszą być podane „w sposób wyraźny, jednoznaczny i bezpośrednio dostępny”, np. w stopce każdej strony i na stronie „Kontakt / dane usługodawcy”.
    - Zezwolenia (art. 5 ust. 3) nie dotyczą tej usługi.
    - Punkt kontaktowy dla użytkowników i dla organów (DSA art. 11–12): e-mail i języki kontaktu (polski, angielski).
  - riskIfMissing: Niepodanie danych albo podanie danych niepełnych jest wykroczeniem z art. 23 UŚUDE (kara grzywny). Od 6.11.2026 grożą też kary administracyjne za brak punktów kontaktowych z DSA. Do tego brak wiarygodności w rozmowie z dużą firmą.
  - sources:
    - {"title": "UŚUDE – tekst jednolity, Dz.U. 2024 poz. 1513 (PDF)", "url": "https://api.sejm.gov.pl/eli/acts/DU/2024/1513/text/T/D20241513L.pdf"}
    - {"title": "UŚUDE – dane aktu w ELI (status, nowelizacje)", "url": "https://api.sejm.gov.pl/eli/acts/DU/2002/1204"}
    - {"title": "Prawo przedsiębiorców – tekst jednolity, Dz.U. 2025 poz. 1480", "url": "https://api.sejm.gov.pl/eli/acts/DU/2025/1480/text.pdf"}
    - {"title": "Ustawa z 4.09.2026 o zmianie UŚUDE (wdrożenie DSA), Dz.U. 2026 poz. 1296", "url": "https://api.sejm.gov.pl/eli/acts/DU/2026/1296/text.pdf"}
  - confidence: high
- **Regulamin świadczenia usług (umowa z firmami)**
  - lawBasis: UŚUDE art. 6, 7, 8 ust. 1–4; Kodeks cywilny art. 384 § 1 i § 4, art. 384¹, art. 66¹ § 2–4; DSA art. 14, 16, 17; od 6.11.2026 rozdział 3 UŚUDE (art. 12–15, wyłączenia odpowiedzialności) jest uchylony, a zamiast niego obowiązują wprost przepisy DSA
  - appliesWhen: Przed zawarciem umowy, czyli przed kliknięciem „Załóż konto”. Rejestracja jest już otwarta, a regulaminu nie ma. Wymóg dotyczy też darmowej bety, bo umowa o świadczenie usług drogą elektroniczną powstaje w chwili rejestracji.
  - mustContain:
    - Udostępnienie regulaminu bezpłatnie przed rejestracją, w formie, którą można pobrać, zapisać i odtworzyć (strona i PDF). Przy rejestracji checkbox akceptacji regulaminu i umowy powierzenia, z zapisem wersji i daty akceptacji.
    - Rodzaje i zakres usług: panel firmy, oferty i strona klienta, protokoły odbioru, aplikacja pracownika, konto demo, wyceny AI (obecnie wyłączone) (art. 8 ust. 3 pkt 1).
    - Wymagania techniczne: przeglądarka z JavaScriptem i plikami cookies, e-mail (art. 8 ust. 3 pkt 2 lit. a).
    - Zakaz dostarczania treści o charakterze bezprawnym (art. 8 ust. 3 pkt 2 lit. b).
    - Zawarcie i rozwiązanie umowy: rejestracja, beta bez opłat; użytkownik może zakończyć korzystanie w każdej chwili (art. 7 pkt 2), operator wypowiada z ważnych powodów i z terminem (art. 8 ust. 3 pkt 3).
    - Tryb reklamacji: gdzie i jak ją złożyć, w jakim terminie przyjdzie odpowiedź, np. 14 dni (art. 8 ust. 3 pkt 4).
    - Informacja o szczególnych zagrożeniach (art. 6 pkt 1): każdy, kto ma link /klient albo /pracownik, widzi jego treść; phishing; słabe hasła. Do tego funkcja i cel pliku cookie (art. 6 pkt 2).
    - Procedura zawarcia umowy (art. 66¹ § 2 KC): kroki techniczne, skutki, jak treść umowy jest utrwalana i udostępniana, jak poprawić błędy we wpisanych danych, język polski. W relacjach B2B można to wyłączyć (§ 4), ale lepiej podać.
    - DSA art. 14: kiedy Ekipo może usunąć treść, ograniczyć dostęp albo zablokować konto (treść bezprawna, naruszenie regulaminu), czy decyzje zapadają automatycznie i czy sprawdza je człowiek. Do tego jak zgłosić treść bezprawną (art. 16) i że uzasadnienie decyzji przyjdzie e-mailem (art. 17). Jasnym językiem, publicznie dostępne.
    - Zastrzeżenia bety: brak gwarancji dostępności, możliwość zmiany funkcji, kopie zapasowe, eksport danych przed zamknięciem konta.
    - Odpowiedzialność ograniczona tylko w granicach dopuszczalnych także wobec JDG na prawach konsumenta (osobny wymóg).
    - Podział ról: firma odpowiada za treść ofert i protokołów oraz za obowiązki wobec swoich klientów-konsumentów; Ekipo dostarcza narzędzie i wzory tekstów.
    - Umowa powierzenia jako załącznik.
    - Zmiany regulaminu: zawiadomienie e-mailem z wyprzedzeniem i prawo wypowiedzenia. Zmieniony wzorzec wiąże przy umowie ciągłej, jeśli użytkownik nie wypowie jej w najbliższym terminie (art. 384¹ KC).
    - Konto demo: zakaz wpisywania prawdziwych danych, codzienne czyszczenie.
    - Prawo polskie, dane usługodawcy, kontakt. Odesłania do DSA, nie do art. 12–15 UŚUDE, które przestają obowiązywać 6.11.2026.
  - riskIfMissing: Użytkownik nie jest związany postanowieniami, których mu nie udostępniono (art. 8 ust. 2 UŚUDE, art. 384 KC). Ograniczenia odpowiedzialności, zasady blokowania kont i zastrzeżenia bety nie działają. Od 6.11.2026 Prezes UKE może karać za brak informacji z art. 14 DSA; przy braku obrotu kara wynosi do równowartości 6000 euro (art. 22zzo ust. 4 UŚUDE w nowym brzmieniu).
  - sources:
    - {"title": "UŚUDE – tekst jednolity, Dz.U. 2024 poz. 1513 (PDF)", "url": "https://api.sejm.gov.pl/eli/acts/DU/2024/1513/text/T/D20241513L.pdf"}
    - {"title": "Kodeks cywilny – tekst jednolity, Dz.U. 2026 poz. 795", "url": "https://api.sejm.gov.pl/eli/acts/DU/2026/795/text.pdf"}
    - {"title": "Ustawa z 4.09.2026 o zmianie UŚUDE (wdrożenie DSA), Dz.U. 2026 poz. 1296", "url": "https://api.sejm.gov.pl/eli/acts/DU/2026/1296/text.pdf"}
    - {"title": "Lege Artis – (Niektóre) obowiązki wynikające z rozporządzenia DSA", "url": "https://czasopismo.legeartis.org/2024/04/obowiazki-wynikajace-rozporzadzenia-dsa-wdrozenie-akt-uslugach-cyfrowych-dostawca-uslug-posrednich/"}
  - confidence: high
- **Regulamin a firmy jednoosobowe (JDG), które mają częściowo prawa konsumenta**
  - lawBasis: Kodeks cywilny art. 385⁵ § 1 i § 1¹ (§ 1¹ od 27.11.2025), art. 385¹–385³, art. 22¹; ustawa o prawach konsumenta art. 7aa ust. 1–2 (dawny art. 38a jest uchylony; obejmuje rozdziały 4, 5a i 5b), art. 27, 29
  - appliesWhen: Gdy konto zakłada osoba fizyczna z JDG, a z treści umowy wynika, że nie ma ona dla niej charakteru zawodowego. Ocenia się to zwłaszcza po przedmiocie działalności wpisanym w CEIDG. Firma wykończeniowa (PKD budowlane) kupująca program do zarządzania może zostać uznana za stronę, dla której umowa nie jest zawodowa — to sporne. Ma to znaczenie od razu dla klauzul niedozwolonych, a po wprowadzeniu płatności także dla prawa odstąpienia.
  - mustContain:
    - Przejrzeć pod kątem art. 385¹–385³ KC: wyłączenia i limity odpowiedzialności, jednostronne zmiany regulaminu i cen bez ważnej przyczyny, zawieszenie albo usunięcie konta bez uprzedzenia, sąd daleko od siedziby użytkownika, kary umowne. Postanowienia niedozwolone nie wiążą takiej JDG.
    - Od 27.11.2025 JDG może najpóźniej przy zawarciu umowy oświadczyć, czy umowa ma dla niej charakter zawodowy. Nie wolno uzależniać zawarcia umowy od złożenia takiego oświadczenia (art. 385⁵ § 1¹ KC, art. 7aa ust. 2 u.p.k.), więc pole przy rejestracji może być tylko opcjonalne.
    - Przy płatnych pakietach kupowanych online: informacja o 14-dniowym prawie odstąpienia dla takich JDG (rozdział 4 u.p.k.), wzór formularza odstąpienia i zasady zapłaty, gdy użytkownik zażąda świadczenia przed upływem 14 dni. Bez tej informacji prawo odstąpienia przedłuża się o 12 miesięcy (art. 29).
    - Nie wyłączać wobec takich JDG odpowiedzialności za zgodność usługi cyfrowej z umową (rozdział 5b u.p.k.).
    - Jasne, jednoznaczne sformułowania; unikać ogólnych formuł typu „operator nie odpowiada za nic”.
  - riskIfMissing: Kluczowe zapisy mogą nie wiązać JDG. Prawo odstąpienia może przysługiwać nawet po roku. Możliwe spory o zwrot opłat.
  - sources:
    - {"title": "Kodeks cywilny – tekst jednolity, Dz.U. 2026 poz. 795 (art. 385⁵)", "url": "https://api.sejm.gov.pl/eli/acts/DU/2026/795/text.pdf"}
    - {"title": "Ustawa o prawach konsumenta – tekst jednolity, Dz.U. 2026 poz. 1244 (art. 7aa)", "url": "https://api.sejm.gov.pl/eli/acts/DU/2026/1244/text.pdf"}
    - {"title": "Ustawa o prawach konsumenta – dane aktu w ELI (nowelizacje)", "url": "https://api.sejm.gov.pl/eli/acts/DU/2014/827"}
    - {"title": "UOKiK – Prawa konsumenta: Zagadnienia ogólne (FAQ)", "url": "https://prawakonsumenta.uokik.gov.pl/pytania-i-odpowiedzi/zagadnienia-ogolne/"}
  - confidence: medium
- **Umowa powierzenia przetwarzania danych (DPA) z każdą firmą**
  - lawBasis: RODO art. 28 ust. 1–4, 9, 10; art. 29; art. 30 ust. 2; art. 33 ust. 2
  - appliesWhen: Od chwili, gdy pierwsza prawdziwa firma wpisze dane klientów albo pracowników, czyli już teraz, bo rejestracja jest otwarta. Firma jest administratorem, Ekipo podmiotem przetwarzającym, a Vercel i Turso (oraz Anthropic przy włączonym AI) dalszymi podmiotami przetwarzającymi.
  - mustContain:
    - Przedmiot, czas trwania (okres umowy plus czas na usunięcie danych), charakter i cel (świadczenie programu Ekipo).
    - Rodzaje danych. Klienci: imię i nazwisko, telefon, e-mail, adres, treść ofert i protokołów, dane akceptacji (imię i nazwisko, data, godzina, IP, przeglądarka). Pracownicy: imię i nazwisko, telefon, stawki, godziny, zaliczki, wypłaty, dostęp przez link. Podwykonawcy. Zdjęcia, jeśli się pojawią. Do tego kategorie osób.
    - Przetwarzanie wyłącznie na udokumentowane polecenie firmy, także w zakresie przekazywania danych do USA, i obowiązek ostrzeżenia, gdy polecenie narusza RODO (ust. 3 lit. a i akapit końcowy).
    - Poufność osób z dostępem do danych (lit. b).
    - Środki z art. 32 opisane w załączniku (lit. c).
    - Ogólna pisemna zgoda na dalszych przetwarzających, z listą: Vercel Inc. (hosting, USA), ChiselStrike Inc. / Turso (baza, USA), Anthropic (tylko przy włączonym AI). Zapowiadanie zmian z prawem sprzeciwu i nałożenie na dalszych przetwarzających tych samych obowiązków (lit. d, ust. 2 i 4).
    - Pomoc w realizacji praw osób: eksport, poprawianie i usuwanie danych (lit. e).
    - Pomoc przy obowiązkach z art. 32–36 (lit. f), w tym zgłaszanie naruszeń firmie bez zbędnej zwłoki. Wpisać konkretny termin, np. do 24–48 h, i zakres informacji, którego firma potrzebuje, żeby zgłosić naruszenie w 72 h.
    - Po zakończeniu umowy zwrot danych (eksport) albo ich usunięcie wraz z kopiami, z osobnym terminem dla kopii zapasowych (lit. g).
    - Udostępnianie informacji i umożliwienie audytów oraz inspekcji (lit. h). Zasady audytu można rozsądnie uregulować, ale nie można go wyłączyć — UODO uznaje ograniczanie kontroli administratora za niedopuszczalne.
    - Zakaz używania danych do własnych celów (art. 28 ust. 10).
    - Forma pisemna, w tym elektroniczna (ust. 9): akceptacja przy rejestracji z zapisem wersji i możliwością pobrania PDF. Dużej firmie można zaproponować podpisanie umowy.
    - Rejestr kategorii czynności przetwarzania prowadzony przez Ekipo jako podmiot przetwarzający (art. 30 ust. 2).
  - riskIfMissing: Obu stronom grozi kara do 10 mln EUR albo 2% obrotu (art. 83 ust. 4). Firmy przetwarzałyby dane bez podstawy do ich powierzenia, a duża firma nie może legalnie zacząć korzystać z programu. UODO karze za brak umowy powierzenia nawet małe podmioty.
  - sources:
    - {"title": "RODO – skonsolidowany tekst (UODO, PDF)", "url": "https://uodo.gov.pl/pl/file/1460"}
    - {"title": "UODO – Administrator musi zgłosić wyciek, do którego doszło w podmiocie przetwarzającym (12.08.2026)", "url": "https://uodo.gov.pl/pl/138/4538"}
    - {"title": "Grant Thornton – Sprawdzenie procesora a konieczność zawarcia umowy powierzenia (stanowisko UODO o kontrolach)", "url": "https://grantthornton.pl/publikacja/sprawdzenie-procesora-a-koniecznosc-zawarcia-umowy-powierzenia-danych-osobowych/"}
  - confidence: high
- **Dalsi przetwarzający i przekazywanie danych do USA (Vercel, Turso, Anthropic)**
  - lawBasis: RODO art. 28 ust. 2 i 4; rozdział V: art. 44, art. 45 (decyzja wykonawcza Komisji (UE) 2023/1795 – EU-US Data Privacy Framework), art. 46 ust. 2 lit. c (standardowe klauzule umowne); art. 13 ust. 1 lit. f; art. 83 ust. 5 lit. c
  - appliesWhen: Już teraz: funkcje Vercel działają w iad1 (USA), baza Turso w US East, więc dane firm, klientów i pracowników są przechowywane w USA.
  - mustContain:
    - Vercel, umowa: DPA (zaktualizowane 17.03.2026, obowiązuje od 31.03.2026) dotyczy klientów na planach Pro i Enterprise, na Hobby go nie ma. Transfer na podstawie SCC, moduły 1–3, prawo irlandzkie. Lista podprzetwarzających na security.vercel.com; powiadomienia o zmianach po zapisaniu się mailem na privacy@vercel.com; 5 dni na sprzeciw. Vercel deklaruje certyfikację EU-US DPF.
    - Vercel, plan: Hobby jest wyłącznie do niekomercyjnego użytku osobistego, a reklamowanie sprzedaży produktu lub usługi Vercel uznaje za użycie komercyjne. Przed użyciem z prawdziwymi danymi trzeba przejść na Pro.
    - Turso (ChiselStrike Inc., prawo stanu Delaware): regulamin pozwala „subskrybentom” dołączyć DPA w panelu, w sekcji Documents. Wpis z marca 2024 r. wymienia plany Scaler, Pro i Enterprise. Nie znalazłem publicznej informacji o SCC ani o DPF (niska pewność) — sprawdzić w panelu i ewentualnie zmienić plan albo dostawcę na takiego z regionem w UE.
    - Anthropic, tylko po włączeniu AI: DPA wchodzi w skład Commercial Terms (od 24.02.2025). SCC moduły 2 i 3, zgłoszenie naruszenia w ciągu 48 h, usunięcie danych do 30 dni po zakończeniu umowy, lista podprzetwarzających. Wtedy dopisać Anthropic do polityki prywatności i DPA.
    - DPF obowiązuje: Sąd UE oddalił skargę Latombe (T-553/23, 3.09.2025), odwołanie C-703/25 P jest w toku. Warto mieć SCC jako zabezpieczenie na wypadek uchylenia DPF.
    - Ograniczenie transferu: na Hobby można wybrać jeden region funkcji, np. fra1 (Frankfurt); bazę przenieść do regionu UE, jeśli Turso go oferuje (niska pewność). Vercel i Turso pozostają firmami z USA, więc mechanizm transferu i tak jest potrzebny.
    - W polityce prywatności i w załączniku do DPA: lista podmiotów, kraj, cel, mechanizm (DPF albo SCC) i informacja, gdzie uzyskać kopię zabezpieczeń.
    - GitHub: tylko kod i fikcyjne dane przykładowe, bez prawdziwych danych.
  - riskIfMissing: Brak umowy z dalszym przetwarzającym (art. 28 ust. 4) i transfer bez podstawy (art. 44) grożą karą do 20 mln EUR albo 4% obrotu (art. 83 ust. 5 lit. c). Do tego ryzyko zablokowania konta Vercel za komercyjne użycie planu Hobby.
  - sources:
    - {"title": "Vercel – Data Processing Addendum", "url": "https://vercel.com/legal/dpa"}
    - {"title": "Vercel – Is Vercel certified under DPF?", "url": "https://vercel.com/kb/guide/is-vercel-certified-under-dpf"}
    - {"title": "Vercel – Fair Use Guidelines (Commercial usage)", "url": "https://vercel.com/docs/limits/fair-use-guidelines"}
    - {"title": "Vercel – Configuring regions for Vercel Functions", "url": "https://vercel.com/docs/functions/configuring-functions/region"}
    - {"title": "Turso – Terms of Use", "url": "https://turso.tech/terms-of-use"}
    - {"title": "Turso – Privacy Policy", "url": "https://turso.tech/privacy-policy"}
    - {"title": "Turso – Secure, compliant and ready for the pros (DPA na planach płatnych, 2024)", "url": "https://turso.tech/blog/secure-compliant-and-ready-for-the-pros"}
    - {"title": "Anthropic – Data Processing Addendum", "url": "https://www.anthropic.com/legal/data-processing-addendum"}
    - {"title": "Lewis Silkin – Latombe's challenge to EU-US data transfers fails (T-553/23)", "url": "https://www.lewissilkin.com/insights/2025/09/03/transatlantic-trouble-not-this-time-latombes-challenge-to-eu-us-data-transfers-fails"}
    - {"title": "Digital Policy Alert – Latombe filed appeal (C-703/25 P)", "url": "https://digitalpolicyalert.org/event/35459-latombe-filed-appeal-against-general-court-dismissal-of-challenge-to-european-unionunited-states-data-protection-framework-adequacy-decision-in-latombe-v-commission"}
  - confidence: medium
- **Pliki cookies**
  - lawBasis: Prawo komunikacji elektronicznej (Dz.U. 2024 poz. 1221, w mocy od 10.11.2024; zastąpiło art. 173 Prawa telekomunikacyjnego) art. 399 ust. 1–3 i art. 400; RODO art. 13; UŚUDE art. 6 pkt 2; Opinia Grupy Roboczej Art. 29 nr 04/2012 (WP194)
  - appliesWhen: Zawsze, gdy strona zapisuje coś w przeglądarce. Dziś jest jeden plik: budowa_session (httpOnly, SameSite=Lax, Secure, ważny 30 dni), ustawiany dopiero po zalogowaniu właściciela, wejściu pracownika z linku albo wejściu do demo (D:/budowa softwear/apps/web/src/server/auth.ts). Nie ma analityki ani localStorage, a czcionki z next/font są serwowane z własnej domeny, więc przeglądarka nie łączy się z Google.
  - mustContain:
    - Baner zgody nie jest potrzebny: warunków z art. 399 ust. 1 (informacja i zgoda) nie stosuje się, gdy zapis jest konieczny do dostarczenia usługi, której żąda użytkownik (ust. 3 pkt 2), a logowanie jest taką usługą.
    - Uwaga na 30 dni: według WP29 trwałe ciasteczka logowania, które działają między sesjami przeglądarki, nie są objęte wyjątkiem. Zalecane pole „Zapamiętaj mnie (używa pliku cookie)” albo domyślnie ciasteczko sesyjne. Przy logowaniu pracownika z linku krótka informacja, że telefon zostanie zapamiętany na 30 dni.
    - Sekcja „Pliki cookies” w polityce prywatności: nazwa, cel (utrzymanie zalogowania i bezpieczeństwo), czas (do 30 dni albo do wylogowania), że plik jest niezbędny, że nie ma cookies analitycznych ani reklamowych, jak go usunąć lub zablokować w przeglądarce i że wtedy logowanie nie zadziała.
    - Jeśli dojdzie analityka, piksele, czat albo osadzone mapy: zgoda przed uruchomieniem (opt-in), odmowa równie łatwa jak akceptacja, informacja o celach i możliwość zmiany decyzji. Zgodę ocenia się według zasad RODO (art. 400 PKE).
    - Unijne zmiany zasad cookies (Digital Omnibus) nie obowiązują: Rada przyjęła stanowisko 21.10.2026, Parlament jeszcze nie, wejścia w życie nie oczekuje się przed 2027 r.
  - riskIfMissing: Przy obecnym jednym niezbędnym ciasteczku ryzyko jest małe, a brak opisu w polityce to luka wobec RODO i art. 6 UŚUDE. Dodanie narzędzi śledzących bez zgody naruszałoby art. 399 PKE (nadzoruje Prezes UKE) i RODO.
  - sources:
    - {"title": "Prawo komunikacji elektronicznej, Dz.U. 2024 poz. 1221 (PDF, art. 398–400)", "url": "https://api.sejm.gov.pl/eli/acts/DU/2024/1221/text.pdf"}
    - {"title": "Prawo komunikacji elektronicznej – dane aktu w ELI (nowelizacje)", "url": "https://api.sejm.gov.pl/eli/acts/DU/2024/1221"}
    - {"title": "UŚUDE – tekst jednolity, Dz.U. 2024 poz. 1513 (art. 6)", "url": "https://api.sejm.gov.pl/eli/acts/DU/2024/1513/text/T/D20241513L.pdf"}
    - {"title": "Article 29 WP – Opinion 04/2012 on Cookie Consent Exemption (WP194)", "url": "https://ec.europa.eu/justice/article-29/documentation/opinion-recommendation/files/2012/wp194_en.pdf"}
    - {"title": "Heuking – Cookie consent under the Digital Omnibus (23.10.2026)", "url": "https://www.heuking.de/en/news-events/newsletter-articles/detail/cookie-consent-under-the-digital-omnibus-planned-changes-and-technical-implementation.html"}
  - confidence: high
- **DSA: obowiązki dostawcy usługi hostingu, w Polsce z karami od 6.11.2026**
  - lawBasis: Rozporządzenie (UE) 2022/2065 (DSA) art. 11, 12, 14, 16, 17, 18 (wyłączenia dla mikro- i małych przedsiębiorstw: art. 15 i 19); UŚUDE rozdziały 4d–4f (art. 22zh, 22zzn, 22zzo) w brzmieniu ustawy z 4.09.2026 (Dz.U. 2026 poz. 1296), w mocy od 6.11.2026; koordynatorem ds. usług cyfrowych jest Prezes UKE (art. 15b)
  - appliesWhen: Ekipo przechowuje informacje dostarczone przez firmy na ich żądanie, więc najpewniej jest usługą hostingu w rozumieniu DSA. Warunek: beta musi być „usługą społeczeństwa informacyjnego”, czyli usługą zwykle świadczoną za wynagrodzeniem; planowane płatne pakiety za tym przemawiają, ale nie weryfikowałem tego w tekście DSA (średnia pewność). Mikro- i małe przedsiębiorstwa są zwolnione z rocznych sprawozdań (art. 15) i z obowiązków platform (art. 19), ale nie z art. 11, 12, 14 i 16–18. Publiczne demo, w którym każdy widzi wpisy innych, zwiększa znaczenie mechanizmu zgłaszania treści.
  - mustContain:
    - Pojedynczy punkt kontaktowy dla organów (art. 11) i dla użytkowników (art. 12): publicznie podany e-mail, języki (polski, angielski), kontakt nie wyłącznie przez narzędzia automatyczne.
    - Informacje z art. 14 w regulaminie: zasady moderacji i ograniczeń, ewentualne narzędzia automatyczne, przegląd decyzji przez człowieka.
    - Mechanizm zgłaszania nielegalnych treści drogą elektroniczną (art. 16). Wystarczy formularz albo adres e-mail z opisem, co zgłoszenie ma zawierać.
    - Uzasadnienie wysyłane użytkownikowi przy usunięciu treści albo blokadzie konta (art. 17).
    - Procedura zawiadomienia policji lub prokuratury o podejrzeniu przestępstwa zagrażającego życiu albo bezpieczeństwu (art. 18).
  - riskIfMissing: Od 6.11.2026 Prezes UKE może nałożyć karę do 6% obrotu. Gdy przez 3 lata nie było obrotu, kara wynosi do równowartości 6000 euro. Użytkownicy mogą składać skargi do Prezesa UKE (art. 22zh).
  - sources:
    - {"title": "Ustawa z 4.09.2026 o zmianie UŚUDE oraz niektórych innych ustaw, Dz.U. 2026 poz. 1296 (PDF)", "url": "https://api.sejm.gov.pl/eli/acts/DU/2026/1296/text.pdf"}
    - {"title": "Dz.U. 2026 poz. 1296 – dane aktu w ELI (wejście w życie 6.11.2026)", "url": "https://api.sejm.gov.pl/eli/acts/DU/2026/1296"}
    - {"title": "Lege Artis – (Pierwsza) ustawa wdrażająca rozporządzenie DSA już w Dzienniku Ustaw (7.10.2026)", "url": "https://czasopismo.legeartis.org/2026/10/koordynator-spraw-uslug-cyfrowych-urzad-komunikacji-elektronicznej-rozporzadzenie-dsa/"}
    - {"title": "Lege Artis – (Niektóre) obowiązki wynikające z rozporządzenia DSA", "url": "https://czasopismo.legeartis.org/2024/04/obowiazki-wynikajace-rozporzadzenia-dsa-wdrozenie-akt-uslugach-cyfrowych-dostawca-uslug-posrednich/"}
  - confidence: medium
- **Bezpieczeństwo, privacy by design, rejestr czynności i logi IP**
  - lawBasis: RODO art. 5 ust. 1 lit. c, e, f; art. 6 ust. 1 lit. f; art. 24, 25, 30 ust. 1, 2 i 5; art. 32; art. 37 ust. 1; UŚUDE art. 7 (szyfrowanie, gdy wymaga tego charakter usługi; możliwość zakończenia korzystania w każdej chwili)
  - appliesWhen: Już teraz. Serwis jest publiczny, przechowuje dane finansowe pracowników i dane klientów, a linki z tokenem dają dostęp bez logowania.
  - mustContain:
    - Udokumentowana analiza ryzyka i lista środków. Już są: hasła scrypt, haszowane tokeny sesji, ciasteczko httpOnly/Secure, limity logowań, losowe tokeny linków, ukrywanie IP w demo. Do dodania: kopie zapasowe z testem odtwarzania, 2FA na kontach Vercel, Turso i GitHub, minimalne uprawnienia, szyfrowanie w transmisji (HTTPS) i w spoczynku (sprawdzić w Turso), unieważnianie i wygasanie linków /klient i /pracownik, monitoring.
    - Logi IP: nieudane logowania z e-mailem i IP przez 24 h opisać w polityce jako uzasadniony interes (ochrona kont przed przejęciem). IP i przeglądarka zapisane przy akceptacji oferty to dowód należący do firmy; okres przechowywania ustala firma.
    - Rejestr czynności przetwarzania: wyjątek dla firm poniżej 250 osób nie działa, gdy przetwarzanie nie jest sporadyczne (art. 30 ust. 5). Trzeba prowadzić rejestr jako administrator (konta, logi, kontakt) i jako podmiot przetwarzający (art. 30 ust. 2).
    - Usuwanie konta: w kodzie nie ma samodzielnego usuwania konta (jest tylko codzienny reset demo). Trzeba przynajmniej opisać w regulaminie usunięcie na wniosek i je wykonywać, bo UŚUDE art. 7 pkt 2 wymaga możliwości zakończenia korzystania w każdej chwili.
    - Demo: ostrzeżenie „to wspólne konto, nie wpisuj prawdziwych danych”, codzienne czyszczenie (już działa); rozważyć blokadę wysyłania linków do prawdziwych osób.
    - Inspektor ochrony danych nie jest obowiązkowy: nie ma monitorowania na dużą skalę ani danych szczególnych kategorii (art. 37 ust. 1). NIS2/KSC (Dz.U. 2026 poz. 252) prawdopodobnie nie dotyczy mikroprzedsiębiorcy — niska pewność, nie sprawdzałem treści.
  - riskIfMissing: Za brak odpowiednich zabezpieczeń albo rejestru grozi kara do 10 mln EUR albo 2% obrotu (art. 83 ust. 4). Do tego odpowiedzialność odszkodowawcza wobec osób i firm (art. 82).
  - sources:
    - {"title": "RODO – skonsolidowany tekst (UODO, PDF)", "url": "https://uodo.gov.pl/pl/file/1460"}
    - {"title": "UŚUDE – tekst jednolity, Dz.U. 2024 poz. 1513 (art. 7)", "url": "https://api.sejm.gov.pl/eli/acts/DU/2024/1513/text/T/D20241513L.pdf"}
  - confidence: high
- **Procedura na wypadek naruszenia ochrony danych**
  - lawBasis: RODO art. 33 ust. 1–3 i 5, art. 34; art. 28 ust. 3 lit. f i art. 33 ust. 2 (obowiązek podmiotu przetwarzającego wobec administratora)
  - appliesWhen: Przy każdym incydencie, np. wycieku bazy, przejęciu konta, linku do strony klienta wysłanym do złej osoby albo błędzie uprawnień między firmami.
  - mustContain:
    - Dane, których administratorem jest Ekipo (konta): ocena ryzyka i zgłoszenie do Prezesa UODO bez zbędnej zwłoki, w miarę możliwości w 72 h od stwierdzenia naruszenia. Spóźnione zgłoszenie z wyjaśnieniem przyczyn. Przy wysokim ryzyku zawiadomienie osób, których dane dotyczą.
    - Dane firm: natychmiastowa informacja do firm, z danymi potrzebnymi do ich zgłoszenia: co się stało, których firm i jakich danych dotyczy, ile osób, możliwe skutki, podjęte środki. UODO w komunikacie z 12.08.2026 przypomina, że administrator potrzebuje takiego potwierdzenia od podmiotu przetwarzającego.
    - Rejestr wszystkich naruszeń z opisem i podjętymi działaniami (art. 33 ust. 5).
    - Kontakt w sprawie incydentów podany w polityce prywatności i w umowie powierzenia.
  - riskIfMissing: UODO karze za niezgłoszenie naruszeń. Firmy jako administratorzy poniosą konsekwencje, jeśli Ekipo nie powiadomi ich na czas, a to grozi roszczeniami wobec Ekipo.
  - sources:
    - {"title": "RODO – skonsolidowany tekst (UODO, PDF)", "url": "https://uodo.gov.pl/pl/file/1460"}
    - {"title": "UODO – Administrator musi zgłosić wyciek, do którego doszło w podmiocie przetwarzającym (12.08.2026)", "url": "https://uodo.gov.pl/pl/138/4538"}
  - confidence: high
- **Teksty na stronie oferty dla klientów firm: akceptacja online, odstąpienie, wcześniejszy start prac**
  - lawBasis: Ustawa o prawach konsumenta art. 12 ust. 1 pkt 2–3, 5, 7–9, 11–13; art. 21 ust. 1–2; art. 24; art. 27–30 i załącznik nr 2; art. 35, 36, 38 ust. 1 pkt 1. Kodeks cywilny art. 66¹ § 2, art. 77² (forma dokumentowa), art. 648 § 1 (umowa o roboty budowlane „powinna być stwierdzona pismem”), art. 74 § 2
  - appliesWhen: Gdy klient firmy jest konsumentem, a umowa jest zawierana przez link /klient (na odległość) albo po wizycie u klienta (poza lokalem przedsiębiorstwa). Obowiązki ciążą na firmie, ale teksty dostarcza program, więc błąd we wzorze powieli się u wszystkich firm. Stan obecny (D:/budowa softwear/apps/web/src/app/klient/[token]/page.tsx i portal-forms.tsx): jest informacja o 14 dniach i niezaznaczony domyślnie checkbox żądania wcześniejszego rozpoczęcia prac, z pouczeniem o zapłacie i o utracie prawa po pełnym wykonaniu. To jest zgodne z art. 21 ust. 2 i art. 38 ust. 1 pkt 1.
  - mustContain:
    - Wzór formularza odstąpienia (załącznik nr 2 u.p.k.) albo link do niego, plus sposób i termin odstąpienia (art. 12 ust. 1 pkt 9). Tego dziś brakuje.
    - Dane firmy: nazwa, organ rejestrowy i numer (CEIDG albo KRS, NIP), adres, e-mail i telefon (art. 12 ust. 1 pkt 2–3). W programie te pola powinny być obowiązkowe przed wysłaniem oferty.
    - Łączna cena z podatkami, sposób i termin zapłaty, termin wykonania, procedura reklamacji, informacja o ustawowej odpowiedzialności za zgodność świadczenia z umową (art. 12 ust. 1 pkt 5, 7, 8, 13).
    - Informacja, że przy odstąpieniu po żądaniu wcześniejszego startu klient płaci za wykonane prace (pkt 11, art. 35), i że po pełnym wykonaniu traci prawo odstąpienia (pkt 12, art. 38).
    - Potwierdzenie zawarcia umowy na trwałym nośniku (np. PDF e-mailem), z tymi informacjami i treścią żądania wcześniejszego startu, najpóźniej przed rozpoczęciem prac (art. 21 ust. 1).
    - Jeśli umowę zawarto podczas nieumówionej wizyty u klienta, termin odstąpienia wynosi 30 dni (art. 27 ust. 2).
    - Przed przyciskiem akceptacji krótko: co oznacza kliknięcie, jak poprawić błąd, że treść oferty zostanie zapisana i przesłana, język (art. 66¹ § 2 KC).
    - Klauzula informacyjna firmy (RODO), opisana w osobnym wymogu.
    - Link do platformy ODR nie jest już potrzebny, platformę zamknięto 20.07.2025.
  - riskIfMissing: Jeśli klient nie dostał pełnej informacji, prawo odstąpienia przedłuża się o 12 miesięcy (art. 29). Po odstąpieniu klient nie płaci za prace wykonane przed odstąpieniem (art. 36 pkt 1), a ciężar dowodu spoczywa na firmie (art. 24). Ekipo ryzykuje roszczenia firm z powodu wadliwego wzoru, co trzeba ograniczyć w regulaminie.
  - sources:
    - {"title": "Ustawa o prawach konsumenta – tekst jednolity, Dz.U. 2026 poz. 1244 (PDF)", "url": "https://api.sejm.gov.pl/eli/acts/DU/2026/1244/text.pdf"}
    - {"title": "Kodeks cywilny – tekst jednolity, Dz.U. 2026 poz. 795", "url": "https://api.sejm.gov.pl/eli/acts/DU/2026/795/text.pdf"}
    - {"title": "CMS – The ODR platform is closing: what businesses need to know", "url": "https://cms.law/en/bel/legal-updates/the-odr-platform-is-closing-what-businesses-need-to-know"}
  - confidence: high
- **Marketing e-mail i informacje handlowe**
  - lawBasis: Prawo komunikacji elektronicznej art. 398 ust. 1–4; UŚUDE art. 9 (art. 10 UŚUDE uchylono z dniem 10.11.2024); RODO art. 6 ust. 1, art. 21
  - appliesWhen: Gdy wysyłasz newsletter, ofertę płatnych pakietów albo promocję do zarejestrowanych firm lub osób z formularza kontaktowego, także na adresy firmowe.
  - mustContain:
    - Osobna, dobrowolna zgoda na informacje handlowe przez e-mail, SMS albo telefon, niepołączona z akceptacją regulaminu. Zapis daty i treści zgody. Łatwe wycofanie zgody z każdej wiadomości.
    - Oznaczenie wiadomości jako informacji handlowej i wskazanie nadawcy (art. 9 UŚUDE).
    - Wiadomości serwisowe (reset hasła, zmiana regulaminu, incydent) nie wymagają zgody marketingowej.
  - riskIfMissing: Czyn nieuczciwej konkurencji (art. 398 ust. 4 PKE) oraz skargi do UKE i UODO.
  - sources:
    - {"title": "Prawo komunikacji elektronicznej, Dz.U. 2024 poz. 1221 (art. 398)", "url": "https://api.sejm.gov.pl/eli/acts/DU/2024/1221/text.pdf"}
    - {"title": "UŚUDE – tekst jednolity, Dz.U. 2024 poz. 1513 (art. 9–10)", "url": "https://api.sejm.gov.pl/eli/acts/DU/2024/1513/text/T/D20241513L.pdf"}
  - confidence: high
- **Kogo wskazać jako administratora i usługodawcę: osoba prywatna, działalność nierejestrowana czy JDG**
  - lawBasis: Prawo przedsiębiorców art. 5 ust. 1–4 (od 1.01.2026 limit kwartalny 225% minimalnego wynagrodzenia, wprowadzony ustawą z 25.07.2025, Dz.U. 2025 poz. 1168) i art. 20 ust. 3; rozporządzenie RM z 11.09.2025 (minimalne wynagrodzenie w 2026 r. 4806 zł); UŚUDE art. 5 ust. 2; RODO art. 13 ust. 1 lit. a
  - appliesWhen: Teraz, bo w polityce, regulaminie, stopce i umowie powierzenia trzeba wpisać konkretną osobę albo firmę.
  - mustContain:
    - Działalność nierejestrowana jest dostępna tylko dla osoby, która w ostatnich 60 miesiącach nie prowadziła działalności gospodarczej i której przychód należny nie przekracza w żadnym kwartale 225% minimalnego wynagrodzenia (w 2026 r. 10 813,50 zł). Po przekroczeniu limitu działalność staje się gospodarczą od dnia przekroczenia, a wniosek do CEIDG trzeba złożyć w 7 dni (art. 5 ust. 3–4). Dziś usługa jest bezpłatna, więc przychodu nie ma.
    - Bez rejestracji administratorem i usługodawcą jest osoba fizyczna: imię, nazwisko, miejsce zamieszkania i adres, e-mail.
    - Jeśli już prowadzisz JDG (np. wykończenia), działalność nierejestrowana odpada przez warunek 60 miesięcy. Wtedy Ekipo prowadzisz w ramach JDG i podajesz firmę, adres oraz NIP.
    - JDG pozwala podać adres działalności zamiast domowego (jeśli jest inny) i ułatwia zawarcie umowy powierzenia z dużą firmą.
    - Podatki (PIT, VAT) ustal z księgowym, gdy pojawią się przychody.
  - riskIfMissing: Błędne albo niepełne dane identyfikacyjne to wykroczenie z art. 23 UŚUDE i naruszenie art. 13 RODO. Nie byłoby też jasne, kto jest stroną umowy i umowy powierzenia.
  - sources:
    - {"title": "Prawo przedsiębiorców – tekst jednolity, Dz.U. 2025 poz. 1480 (art. 5, art. 20)", "url": "https://api.sejm.gov.pl/eli/acts/DU/2025/1480/text.pdf"}
    - {"title": "Rozporządzenie RM z 11.09.2025 w sprawie minimalnego wynagrodzenia w 2026 r., Dz.U. 2025 poz. 1242", "url": "https://api.sejm.gov.pl/eli/acts/DU/2025/1242/text.pdf"}
    - {"title": "UŚUDE – tekst jednolity, Dz.U. 2024 poz. 1513 (art. 5)", "url": "https://api.sejm.gov.pl/eli/acts/DU/2024/1513/text/T/D20241513L.pdf"}
  - confidence: high
- **Dostępność cyfrowa (Europejski akt o dostępności): obecnie nie dotyczy**
  - lawBasis: Ustawa z 26.04.2024 o zapewnianiu spełniania wymagań dostępności niektórych produktów i usług przez podmioty gospodarcze (Dz.U. 2024 poz. 731), art. 3 ust. 2 i art. 4 pkt 1
  - appliesWhen: Ustawa obejmuje usługi świadczone konsumentom (m.in. handel elektroniczny) i nie dotyczy usług mikroprzedsiębiorców. Ekipo działa B2B i prowadzi je mikroprzedsiębiorca, więc dziś jest poza zakresem. Temat wróci przy usługach dla konsumentów albo wzroście firmy.
  - mustContain:
    - Teraz nic obowiązkowego. Dobre praktyki WCAG (kontrast, obsługa z klawiatury, etykiety pól) ułatwią późniejsze dostosowanie.
  - riskIfMissing: Obecnie brak ryzyka prawnego.
  - sources:
    - {"title": "Ustawa o zapewnianiu spełniania wymagań dostępności niektórych produktów i usług, Dz.U. 2024 poz. 731", "url": "https://api.sejm.gov.pl/eli/acts/DU/2024/731/text.pdf"}
  - confidence: high

### Ciasteczka

Dziś program zapisuje jeden plik cookie: budowa_session (httpOnly, SameSite=Lax, Secure w produkcji, ważny 30 dni). Powstaje dopiero po zalogowaniu właściciela, wejściu pracownika z osobistego linku albo wejściu do demo (D:/budowa softwear/apps/web/src/server/auth.ts). Nie ma analityki, pikseli ani localStorage, a czcionki z next/font są serwowane z własnej domeny, więc przeglądarka nie łączy się z Google. Art. 399 ust. 3 pkt 2 Prawa komunikacji elektronicznej (w mocy od 10.11.2024, zastąpił art. 173 Prawa telekomunikacyjnego) wyłącza warunki informacji i zgody dla zapisu koniecznego do świadczenia usługi, której żąda użytkownik, więc baner zgody nie jest potrzebny. Ciasteczko i tak trzeba opisać w polityce prywatności (nazwa, cel, czas, jak usunąć), bo token jest przypisany do konta (RODO art. 13) i bo wymaga tego art. 6 pkt 2 UŚUDE. Jedna poprawka do rozważenia: według opinii WP29 nr 04/2012 trwałe ciasteczko logowania, które działa między sesjami przeglądarki, nie mieści się w wyjątku. Najprościej dodać przy logowaniu pole „Zapamiętaj mnie (używa pliku cookie)” albo domyślnie ustawiać ciasteczko sesyjne. Jeśli kiedyś dojdzie analityka albo reklama, potrzebny będzie baner przed uruchomieniem skryptów, z odmową równie łatwą jak zgoda. Unijny Digital Omnibus nie obowiązuje i nie wejdzie w życie przed 2027 r.

### Podmioty przetwarzające i przekazywanie danych

Firmy są administratorami danych swoich klientów i pracowników, a operator Ekipo jest podmiotem przetwarzającym. Z każdą firmą potrzebna jest umowa powierzenia (art. 28 RODO), np. jako załącznik do regulaminu akceptowany przy rejestracji, z listą dalszych przetwarzających: Vercel Inc. (hosting, funkcje w iad1 w USA), ChiselStrike Inc. / Turso (baza w US East) i Anthropic, ale tylko po włączeniu AI. Główny problem: DPA Vercel (wersja z 17.03.2026) obejmuje tylko plany Pro i Enterprise. Plan Hobby jest według Vercel wyłącznie do niekomercyjnego użytku osobistego, a reklamowanie sprzedaży usługi Vercel traktuje jako użycie komercyjne. Przed wpuszczeniem prawdziwych danych trzeba więc przejść na Vercel Pro. Vercel deklaruje certyfikację EU-US Data Privacy Framework i stosuje SCC (moduły 1–3). Turso udostępnia DPA w panelu (sekcja Documents) „subskrybentom”, a wpis z 2024 r. wymienia plany Scaler, Pro i Enterprise. Publicznej informacji o DPF ani SCC nie znalazłem (niska pewność), trzeba to sprawdzić w panelu albo zmienić plan lub dostawcę. Anthropic ma DPA w Commercial Terms z SCC (moduły 2 i 3) i zgłasza naruszenia w ciągu 48 h. DPF obowiązuje: Sąd UE oddalił skargę 3.09.2025, odwołanie C-703/25 P jest w toku, więc SCC warto mieć jako zabezpieczenie. Transfer można ograniczyć: na Hobby da się wybrać jeden region funkcji (np. fra1), a bazę przenieść do UE, jeśli Turso na to pozwala. Ponieważ Vercel i Turso to firmy z USA, transfer i jego podstawę trzeba i tak opisać w polityce prywatności i w DPA.

### Osoba prywatna czy firma

Bez rejestracji działalności administratorem danych (konta, odwiedzający) i usługodawcą jest osoba fizyczna. Trzeba podać imię, nazwisko, miejsce zamieszkania i adres oraz e-mail (art. 5 ust. 2 UŚUDE, art. 13 RODO). Działalność nierejestrowana jest możliwa tylko wtedy, gdy w ostatnich 60 miesiącach nie prowadziłeś działalności gospodarczej, a przychód należny w żadnym kwartale nie przekracza 225% minimalnego wynagrodzenia. Limit liczy się kwartalnie od 1.01.2026; w 2026 r. to 10 813,50 zł przy płacy minimalnej 4806 zł. Po przekroczeniu masz 7 dni na wpis do CEIDG. Dziś usługa jest darmowa, więc limit nie jest problemem. Jeśli już prowadzisz JDG (np. w wykończeniach), Ekipo trzeba prowadzić w jej ramach i podać firmę, adres i NIP (art. 20 ust. 3 Prawa przedsiębiorców). RODO obowiązuje tak samo w obu wariantach, a UŚUDE obejmuje także osobę fizyczną bez wpisu, jeśli działa zarobkowo choćby ubocznie. Podatki (PIT, VAT) ustal z księgowym.

### Pytania otwarte

- Do operatora: czy prowadzisz już JDG, np. w wykończeniach? Jeśli tak, działalność nierejestrowana odpada (warunek 60 miesięcy) i Ekipo trzeba prowadzić w tej JDG.
- Do prawnika: czy osoba fizyczna bez firmy musi publikować adres zamieszkania (art. 5 ust. 2 pkt 2 UŚUDE), czy wystarczy adres do korespondencji?
- Do prawnika: czy darmowa beta to już „działalność zarobkowa” w rozumieniu art. 2 pkt 6 UŚUDE i „usługa społeczeństwa informacyjnego” w rozumieniu DSA? Od tego zależy formalny obowiązek regulaminu, danych z art. 5 i obowiązków DSA; regulamin i tak warto mieć.
- Do prawnika: czy umowa firmy z klientem akceptowana przez stronę /klient to umowa na odległość, czy zawarta poza lokalem (np. po pomiarze u klienta)? To zmienia termin odstąpienia (14 albo 30 dni) i tryb żądania wcześniejszego startu (art. 15 albo art. 21 u.p.k.).
- Do prawnika: czy to umowa o dzieło, czy o roboty budowlane (art. 648 § 1 KC, forma pisemna dla celów dowodowych)? Czy akceptacja przez wpisanie imienia, zaznaczenie pola i zapis IP wystarczy jako dowód?
- Do prawnika: czy umowa z Ekipo ma dla firmy wykończeniowej na JDG charakter zawodowy (art. 385⁵ KC, art. 7aa u.p.k.)? Które zapisy (limit odpowiedzialności, zmiany cen, zawieszenie konta) są wobec takiej JDG bezpieczne? Czy przy płatnych pakietach dawać JDG 14 dni na odstąpienie?
- Do operatora: czy przechodzisz na Vercel Pro i płatny plan Turso z DPA, czy na dostawców z regionem w UE? Czy konto Turso założone przez Vercel Marketplace ma dostęp do sekcji Documents (DPA)? W jakim regionie AWS jest baza i czy da się ją przenieść do UE?
- Do prawnika: kto jest administratorem technicznych logów bezpieczeństwa dotyczących klientów i pracowników firm (IP przy akceptacji, logowania z linków), operator czy firma? Jak długo przechowywać IP i dane przeglądarki z akceptacji?
- Do operatora: czy w publicznym demo ograniczyć wolne pola tekstowe i wysyłanie linków klienta do prawdziwych osób, żeby nikt nie wpisał tam danych osobowych ani treści bezprawnych widocznych dla innych?
- Do operatora (z prawnikiem): jakie terminy wpisać do umowy powierzenia? Chodzi o zgłoszenie naruszenia firmie (np. 24 albo 48 h), usunięcie danych po zamknięciu konta (X dni) i retencję kopii zapasowych w Turso. Do tego tryb ogłaszania zmian podwykonawców.
- Do prawnika: jeśli włączysz wyceny AI, czy zdjęcia z budów mogą zawierać dane osób trzecich i czy potrzebna jest ocena skutków (DPIA)? Jakie obowiązki przejrzystości wynikają z AI Act (art. 50)? Tego nie sprawdzałem — niska pewność.
- Do operatora: czy planujesz newsletter albo e-maile sprzedażowe do firm? Wtedy potrzebna jest osobna zgoda (art. 398 PKE).
- Do operatora: czy z użytkownikami kontaktujesz się z prywatnej skrzynki e-mail? Jeśli tak, dostawca poczty też przetwarza ich dane; warto założyć skrzynkę firmową z umową powierzenia.
- Do operatora: czy po pokazie demo duża firma od razu wpisze prawdziwe dane? Jeśli tak, przed startem potrzebne są: podpisana umowa powierzenia, plany z DPA u dostawców, opublikowane polityka prywatności i regulamin. Trzeba też być gotowym na ich ankietę bezpieczeństwa albo audyt.
