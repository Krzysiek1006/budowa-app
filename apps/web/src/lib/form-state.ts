/** Stan formularza zwracany przez akcje serwera (useActionState). */
export interface FormState {
  ok?: boolean;
  message?: string;
  /** Ostrzeżenie, gdy zapis się udał, ale coś wymaga uwagi (np. konflikt terminów). */
  warning?: string;
  errors?: Record<string, string>;
  /** Wpisane wartości, żeby formularz ich nie zgubił po błędzie. */
  values?: Record<string, string>;
  /** Nowa wartość po udanym dodaniu: formularz czyści się przez ponowne zamontowanie. */
  resetKey?: string;
}

export const initialFormState: FormState = {};
