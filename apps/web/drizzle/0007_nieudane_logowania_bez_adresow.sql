-- Custom SQL migration file, put your code below! --
-- Stare wpisy miały jawny adres e-mail i IP. Od tej wersji tabela trzyma tylko ich skróty, a wpisy z ostatnich 15 minut i tak nie są potrzebne.
DELETE FROM `login_attempts`;
