import tls from "node:tls";

/**
 * Tylko w trybie deweloperskim: Node ufa też certyfikatom zainstalowanym w systemie, tak jak przeglądarka.
 * Antywirusy skanujące HTTPS (np. Norton) podpisują połączenia własnym certyfikatem, którego Node domyślnie
 * nie zna, i wtedy wycena AI kończy się błędem „unable to verify the first certificate”.
 * Działa jak zmienna NODE_USE_SYSTEM_CA=1. Funkcje są od Node 22.19 i 24.5; w starszych nic się nie zmienia.
 */
const tlsWithStore = tls as typeof tls & {
  getCACertificates?: (type: "default" | "system") => string[];
  setDefaultCACertificates?: (certificates: string[]) => void;
};

if (tlsWithStore.getCACertificates && tlsWithStore.setDefaultCACertificates) {
  const system = tlsWithStore.getCACertificates("system");
  if (system.length) tlsWithStore.setDefaultCACertificates([...tlsWithStore.getCACertificates("default"), ...system]);
}
