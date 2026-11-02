/**
 * Polityka prywatności na okres testów. Wstawki {{NAZWA}}, {{EMAIL}} i {{DATA}} wypełnia strona
 * z danych w content/site.ts, a akapit z {{ADRES}} pokazuje się tylko wtedy, gdy adres jest podany.
 * Tekst opisuje kod z listopada 2026: przy każdej zmianie w tym, jakie dane zbiera program, trzeba go uaktualnić
 * razem z datą wersji. Przed otwarciem rejestracji sprawdza go prawnik (lista-prawna.md).
 */

export interface PolicySection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export const privacyPolicy: { version: string; intro: string; sections: PolicySection[] } = {
  "version": "2026-11-02",
  "intro": "Wersja z {{DATA}}. Ekipo jest w okresie testów: program jest bezpłatny, nowe konta firm zakłada tylko {{NAZWA}}, a każdy może obejrzeć wspólne konto demo. Ta polityka opisuje, jakie dane zbierają strona i program, po co, jak długo są przechowywane i jakie masz prawa.",
  "sections": [
    {
      "heading": "Kto odpowiada za Twoje dane",
      "paragraphs": [
        "Administratorem Twoich danych, czyli osobą, która decyduje, po co i jak są używane, jest {{NAZWA}}. {{NAZWA}} prowadzi stronę i program Ekipo jako osoba prywatna, bez zarejestrowanej działalności gospodarczej.",
        "Wyjątkiem są dane klientów, pracowników i podwykonawców firm, które korzystają z Ekipo: te, które wpisuje firma, i te, które klienci i pracownicy sami zapisują przez link od firmy. Opisuje je część „Dane, za które odpowiada firma”. Nie dotyczy to konta demo.",
        "W sprawach danych osobowych napisz na {{EMAIL}}. Możesz pisać po polsku albo po angielsku. Nie wyznaczono inspektora ochrony danych.",
        "Adres do korespondencji: {{ADRES}}."
      ]
    },
    {
      "heading": "Dane, za które odpowiada firma",
      "paragraphs": [
        "Firma, która korzysta z Ekipo, wpisuje dane swoich klientów, pracowników i podwykonawców, a część danych dopisują sami klienci (na stronie zlecenia) i pracownicy (w aplikacji pracownika). Administratorem tych danych jest ta firma, a nie {{NAZWA}}. To firma decyduje, co wpisuje, i to ona musi poinformować te osoby. W sprawie tych danych zwróć się do firmy, która ich używa, np. tej, która wysłała Ci link.",
        "Program przechowuje te dane tylko po to, żeby firma mogła z niego korzystać. {{NAZWA}} nie używa ich do własnych celów. Najważniejsze miejsca w programie:"
      ],
      "bullets": [
        "Strona zlecenia (link od firmy): tu przyjmujesz albo odrzucasz ofertę i prace dodatkowe, potwierdzasz odbiór prac albo zgłaszasz do niego uwagi. Przy każdej decyzji program zapisuje wpisane imię i nazwisko, datę, godzinę i adres IP (numer, pod którym urządzenie łączy się z internetem), a imię i nazwisko trafiają też do historii zlecenia. Przy ofercie i odbiorze zapisuje też dane przeglądarki (jej nazwę i wersję oraz system urządzenia), przy akceptacji oferty ewentualną prośbę o rozpoczęcie prac przed upływem 14 dni, a przy uwagach do odbioru ich treść. Dla firmy to dowód Twojej decyzji. Wszystko, co pokazuje strona zlecenia, w tym decyzje z imieniem i nazwiskiem, datą i godziną, historię zlecenia i uwagi do odbioru, widzi każdy, kto ma link, a protokół odbioru do druku pokazuje też adres IP. Link działa, dopóki firma nie anuluje albo nie usunie zlecenia.",
        "Aplikacja pracownika: imię i nazwisko, telefon, fach, stawkę, ekipę, terminy i adresy prac, godziny, zaliczki i wypłaty wpisuje firma. Pracownik może też dopisać swoje godziny i uwagi do nich oraz usunąć swoje wpisy z ostatnich 31 dni. Wchodzi przez osobisty link, który firma może w każdej chwili wyłączyć albo wymienić. Program wyloguje go wtedy ze wszystkich telefonów."
      ]
    },
    {
      "heading": "Odwiedziny strony",
      "paragraphs": [
        "Strona i program działają na serwerach firmy Vercel. Przy każdym wejściu na stronę i do programu serwery Vercel zapisują w logach (dzienniku serwera) adres IP, dane przeglądarki, adres odwiedzanej strony i czas.",
        "Cel: działanie i bezpieczeństwo strony i programu, np. wykrywanie błędów i ataków. Podstawa: prawnie uzasadniony interes administratora, czyli sprawna i bezpieczna strona (art. 6 ust. 1 lit. f RODO).",
        "Ekipo działa na darmowym planie Vercel (Hobby). Na tym planie {{NAZWA}} widzi w panelu Vercel logi z ostatniej godziny, a w zakładce Firewall zestawienie ruchu z ostatnich 24 godzin, także według adresów IP, przeglądarek i odwiedzanych adresów. Sam Vercel może przechowywać te dane dłużej, ale jego polityka prywatności nie podaje, jak długo."
      ]
    },
    {
      "heading": "Konto i logowanie",
      "paragraphs": [
        "Konto firmy zawiera imię osoby, która z niego korzysta, e-mail do logowania, hasło i dane firmy: nazwę, NIP, adres, telefon i e-mail. Hasła program nie zapisuje, tylko jego skrót (scrypt), z którego hasła nie da się wprost odczytać. Dane firmy widzi na stronie zlecenia i w protokole odbioru każdy, kto ma link od firmy, a nazwę i telefon firmy także jej pracownicy w swojej aplikacji. Przy zakładaniu konta program zapisuje e-mail do logowania także jako e-mail firmy, więc on też jest tam widoczny. Możesz go zmienić w Ustawieniach, w części „Dane firmy”.",
        "Cel: prowadzenie konta, logowanie i działanie programu. Podstawa: umowa o korzystanie z programu (art. 6 ust. 1 lit. b RODO). Gdy stroną umowy jest firma, którą reprezentujesz albo w której pracujesz (np. spółka z o.o.), a nie Ty, podstawą jest prawnie uzasadniony interes administratora, czyli wykonanie umowy z tą firmą (art. 6 ust. 1 lit. f RODO). Wspólnicy spółki cywilnej sami są stroną umowy.",
        "Dane konta są przechowywane, dopóki konto istnieje. O usunięcie konta poproś e-mailem na {{EMAIL}}. Usunięte dane mogą jeszcze przez krótki czas zostać w kopiach zapasowych bazy.",
        "Ochrona przed zgadywaniem haseł: po nieudanej próbie logowania program zapisuje czas oraz skróty (HMAC) wpisanego adresu e-mail i adresu IP, a samych adresów nie zapisuje. Skróty powstają z tajnym kluczem, którego nie ma w bazie i którego nie dostaje jej dostawca, więc bez tego klucza ze skrótu nie da się odczytać adresu.",
        "Program blokuje logowanie po 5 nieudanych próbach na jeden adres e-mail albo 20 z jednego adresu IP w ciągu 15 minut. Blokada trwa najdłużej 15 minut. Wpisy starsze niż 15 minut program usuwa przy najbliższej próbie logowania, także innej osoby, więc gdy nikt się nie loguje, zostają dłużej. Udane logowanie od razu usuwa wpisy dla tego adresu e-mail.",
        "Podstawa: prawnie uzasadniony interes administratora, czyli ochrona kont przed włamaniem (art. 6 ust. 1 lit. f RODO)."
      ]
    },
    {
      "heading": "Konto demo",
      "paragraphs": [
        "Konto demo jest jedno i wspólne dla wszystkich odwiedzających. Wchodzisz do niego bez hasła, przyciskiem „Wejdź do konta demo”.",
        "Nie wpisuj w nim prawdziwych danych osób: imion i nazwisk, telefonów, e-maili ani adresów. To, co wpiszesz, widzą wszyscy odwiedzający, aż program założy konto demo od nowa. Na stronach zleceń z konta demo pole „Imię i nazwisko” jest z góry wypełnione zmyślonym imieniem i nazwiskiem. Zostaw je.",
        "Przy decyzjach na tych stronach program nie zapisuje w bazie adresu IP ani danych przeglądarki. Serwery Vercel zapisują je jednak w logach, jak przy każdym wejściu (część „Odwiedziny strony”).",
        "Przy pierwszym wejściu do demo każdego dnia (czasu polskiego) program usuwa konto demo ze wszystkimi danymi i zakłada je od nowa. Jeśli danego dnia nikt nie wejdzie, dane zostają dłużej.",
        "Cel: pokazanie programu osobom, które chcą go obejrzeć. Podstawa: prawnie uzasadniony interes administratora w takim pokazie (art. 6 ust. 1 lit. f RODO). Jeśli zobaczysz w demo czyjeś prawdziwe dane albo treści niezgodne z prawem, napisz na {{EMAIL}}."
      ]
    },
    {
      "heading": "Kontakt e-mail",
      "paragraphs": [
        "Formularz kontaktowy na stronie głównej niczego nie wysyła na serwer strony ani nie zapisuje: wiadomość wysyłasz e-mailem ze swojej skrzynki na {{EMAIL}}. Na ten adres możesz zadać pytanie, zgłosić treść niezgodną z prawem albo złożyć wniosek w sprawie swoich danych.",
        "Adres {{EMAIL}} jest też punktem kontaktowym Ekipo z aktu o usługach cyfrowych (DSA): dla użytkowników (art. 12) oraz dla organów państw UE, Komisji Europejskiej i Europejskiej Rady ds. Usług Cyfrowych (art. 11). Można pisać po polsku i po angielsku, a odpowiada człowiek.",
        "Gdy piszesz, {{NAZWA}} dostaje Twój adres e-mail i treść wiadomości, a także imię, nazwisko i numer telefonu, jeśli je podasz. Wiadomości zostają w skrzynce do załatwienia sprawy. Jeśli mogą się przydać jako dowód w sporze, zostają dłużej, ale najwyżej do przedawnienia roszczeń, czyli do końca ustawowego terminu na ich dochodzenie.",
        "Cel i podstawa:"
      ],
      "bullets": [
        "odpowiedź na wiadomość i możliwość wykazania, jak sprawa została załatwiona – prawnie uzasadniony interes administratora (art. 6 ust. 1 lit. f RODO),",
        "obsługa zgłoszeń treści niezgodnych z prawem – obowiązek prawny z aktu o usługach cyfrowych (DSA; art. 6 ust. 1 lit. c RODO),",
        "obsługa wniosków w sprawie danych – obowiązek prawny z RODO (art. 6 ust. 1 lit. c)."
      ]
    },
    {
      "heading": "Plik cookie",
      "paragraphs": [
        "Strona i program zapisują w przeglądarce tylko jeden plik cookie (ciasteczko): budowa_session. Nie ma ciasteczek analitycznych ani reklamowych, skryptów z innych serwisów ani pomiaru odwiedzin w przeglądarce. Czcionki są wczytywane z tego samego serwera co strona. Zestawienia ruchu, które Vercel tworzy z logów serwera, opisuje część „Odwiedziny strony”.",
        "Ciasteczko powstaje dopiero po zalogowaniu, po wejściu do demo albo po wejściu pracownika z linku. Samo oglądanie strony go nie tworzy. Zawiera losowy kod, po którym program rozpoznaje zalogowaną przeglądarkę. W bazie jest tylko skrót tego kodu, informacja, do którego konta należy, oraz czas utworzenia i wygaśnięcia sesji (okresu zalogowania).",
        "Domyślnie ciasteczko jest sesyjne: przeglądarka zwykle usuwa je po zamknięciu, a logowanie i tak wygasa najpóźniej po 12 godzinach. Na takie ciasteczko zgoda nie jest potrzebna, bo bez niego nie da się zalogować. W demo ciasteczko jest zawsze sesyjne.",
        "Na 30 dni ciasteczko zostaje tylko za Twoją zgodą (art. 399 Prawa komunikacji elektronicznej). Zgodę wyrażasz, zaznaczając pole „Zapamiętaj mnie na 30 dni” przy logowaniu albo „Zapamiętaj ten telefon na 30 dni” przy wejściu pracownika.",
        "Jak je usunąć: kliknij „Wyloguj”, a program usunie ciasteczko i wpis o sesji w bazie. Ciasteczka możesz też usunąć albo zablokować w ustawieniach przeglądarki, ale bez ciasteczka nie zalogujesz się. Każdy z tych sposobów oznacza też wycofanie zgody na zapamiętanie logowania przez 30 dni.",
        "Wygasłe wpisy o sesjach program usuwa przy najbliższym logowaniu kogokolwiek, wejściu do demo albo wejściu pracownika. Wpisy sesji pracownika program usuwa też wtedy, gdy firma wyłączy mu dostęp albo utworzy nowy link. W koncie demo wpisy znikają, gdy program zakłada konto demo od nowa (część „Konto demo”)."
      ]
    },
    {
      "heading": "Komu przekazywane są dane",
      "paragraphs": [
        "Dane trafiają do tych odbiorców:"
      ],
      "bullets": [
        "Vercel Inc. (USA) – hosting strony i serwery programu,",
        "ChiselStrike Inc., marka Turso (USA) – baza danych,",
        "Google Ireland Limited (Gmail) – skrzynka, na którą przychodzą wiadomości wysłane na {{EMAIL}},",
        "sąd, policja, prokuratura albo inny organ – gdy zażąda danych na podstawie przepisów, a policja lub prokuratura także bez żądania, gdy treść wskazuje na przestępstwo zagrażające czyjemuś życiu lub bezpieczeństwu (akt o usługach cyfrowych, art. 18)."
      ]
    },
    {
      "heading": "Dane w USA",
      "paragraphs": [
        "Vercel i Turso to firmy z USA. Program działa na serwerach Vercel w USA (region Waszyngton), a baza Turso też jest w USA. Do bazy trafia wszystko, co zapisuje program, np. dane kont, sesje i wpisy w demo. Dane trafiają więc poza Europejski Obszar Gospodarczy.",
        "Vercel podaje, że ma certyfikat DPF (EU-U.S. Data Privacy Framework, po polsku „ramy ochrony danych UE–USA”). Komisja Europejska uznała w decyzji wykonawczej (UE) 2023/1795, że firmy z tym certyfikatem odpowiednio chronią dane z UE. Listę takich firm znajdziesz na dataprivacyframework.gov.",
        "{{NAZWA}} nie może dziś wskazać takiego certyfikatu ani innego zabezpieczenia dla Turso: polityka prywatności i regulamin Turso nie wspominają o DPF. {{NAZWA}} korzysta z darmowego planu Turso i nie ma z Turso umowy ze standardowymi klauzulami umownymi, czyli z gotowymi zapisami zatwierdzonymi przez Komisję Europejską.",
        "Wiadomości wysłane na {{EMAIL}} trafiają do Gmaila. Google podaje, że może je przetwarzać na serwerach poza Twoim krajem, że Google LLC ma certyfikat DPF, a tam, gdzie to potrzebne, stosuje standardowe klauzule umowne."
      ]
    },
    {
      "heading": "Twoje prawa",
      "paragraphs": [
        "Masz prawo dostępu do swoich danych i otrzymania ich kopii. Możesz też żądać ich poprawienia, usunięcia lub ograniczenia przetwarzania. Ograniczenie oznacza, że dane są tylko przechowywane i poza wyjątkami z RODO nie są używane.",
        "Dane, które pochodzą od Ciebie i są przetwarzane na podstawie umowy, możesz przenieść: dostaniesz je w pliku, który odczyta inny program, a jeśli to technicznie możliwe, mogą trafić wprost do innego administratora.",
        "Jedyna zgoda, o którą prosi Ekipo, to zgoda na zapamiętanie logowania przez 30 dni (część „Plik cookie”). Możesz ją wycofać w każdej chwili, np. klikając „Wyloguj”. Wycofanie nie działa wstecz.",
        "Prawo sprzeciwu: gdy podstawą jest prawnie uzasadniony interes, możesz w każdej chwili sprzeciwić się przetwarzaniu z powodu swojej szczególnej sytuacji. Dotyczy to logów, ochrony logowania, demo, odpowiedzi na wiadomości i kont, których stroną umowy jest firma, a nie Ty.",
        "Wniosek wyślij na {{EMAIL}}. Jeśli dotyczy danych, za które odpowiada firma, wyślij go do tej firmy. Odpowiedź dostaniesz bez zbędnej zwłoki, najpóźniej w ciągu miesiąca. Gdy sprawa jest trudna albo wniosków jest dużo, termin może się wydłużyć o dwa miesiące. Wtedy w ciągu pierwszego miesiąca dowiesz się o tym i o powodzie.",
        "Możesz też złożyć skargę do Prezesa Urzędu Ochrony Danych Osobowych: ul. Stanisława Moniuszki 1A, 00-014 Warszawa, uodo.gov.pl."
      ]
    },
    {
      "heading": "Czy musisz podać dane",
      "paragraphs": [
        "Przepisy nie nakładają na Ciebie obowiązku podania danych. Bez niektórych program jednak nie zadziała:"
      ],
      "bullets": [
        "bez adresu IP strona się nie wyświetli; Twoje urządzenie przekazuje go przy każdym połączeniu,",
        "bez e-maila i hasła nie zalogujesz się do konta firmy (pracownik wchodzi przez link od firmy, bez e-maila i hasła),",
        "bez imienia i nazwiska nie potwierdzisz decyzji na stronie zlecenia,",
        "do konta demo nie musisz podawać żadnych danych."
      ]
    },
    {
      "heading": "Inne informacje",
      "paragraphs": [
        "Program nie profiluje Cię, czyli nie ocenia automatycznie Twoich cech ani zachowania, i nie podejmuje wobec Ciebie decyzji wyłącznie automatycznie (art. 22 RODO). Taką decyzją nie jest chwilowa blokada logowania po zbyt wielu nieudanych próbach: włącza się sama i mija najpóźniej po 15 minutach.",
        "Wyceny AI są w wersji testowej wyłączone: zdjęcia i opisy prac nie trafiają do dostawcy AI, a przed włączeniem tej funkcji polityka zostanie uzupełniona.",
        "Przyciski i linki WhatsApp, SMS, e-mail, telefon i Mapy Google otwierają inną aplikację albo stronę dopiero po kliknięciu. Trafiają do niej wtedy dane z przycisku: numer telefonu, adres e-mail, gotowa wiadomość z linkiem albo adres prac. Te dane i to, co tam wpiszesz, przetwarza ta aplikacja albo serwis (np. WhatsApp – Meta, Mapy – Google) według swoich zasad.",
        "Jeśli podejrzewasz wyciek danych albo przejęcie konta, od razu napisz na {{EMAIL}}.",
        "Gdy polityka się zmieni, zmieni się też data wersji na górze strony."
      ]
    }
  ]
};
