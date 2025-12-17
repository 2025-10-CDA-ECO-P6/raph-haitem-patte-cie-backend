BEGIN;

-- =========================================================
-- (DEV/TEST) Nettoyage : relancer le script sans erreur
-- =========================================================
DROP TABLE IF EXISTS vaccines;
DROP TABLE IF EXISTS visits;
DROP TABLE IF EXISTS veterinarians;
DROP TABLE IF EXISTS animals;
DROP TABLE IF EXISTS owners;

-- =========================================================
-- SCHEMA (MPD PostgreSQL)
-- =========================================================

CREATE TABLE owners (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  first_name VARCHAR(50) NOT NULL,
  last_name  VARCHAR(50) NOT NULL,
  phone      VARCHAR(20),
  email      VARCHAR(254) NOT NULL UNIQUE,
  address    VARCHAR(200)
);

CREATE TABLE animals (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name        VARCHAR(50) NOT NULL,
  species     VARCHAR(30) NOT NULL,
  breed       VARCHAR(50),
  birth_date  DATE,
  sex         CHAR(1) CHECK (sex IN ('M','F')),
  color       VARCHAR(30),
  chip_number VARCHAR(30) UNIQUE,
  weight      NUMERIC(6,2) CHECK (weight >= 0),
  owner_id    BIGINT NOT NULL REFERENCES owners(id) ON DELETE RESTRICT
);

CREATE TABLE veterinarians (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  first_name VARCHAR(50) NOT NULL,
  last_name  VARCHAR(50) NOT NULL,
  speciality VARCHAR(80)
);

CREATE TABLE visits (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  visit_date   DATE NOT NULL,
  reason       VARCHAR(200) NOT NULL,
  diagnosis    TEXT,
  observations TEXT,
  visit_weight NUMERIC(6,2) CHECK (visit_weight >= 0),
  animal_id BIGINT NOT NULL REFERENCES animals(id) ON DELETE CASCADE,
  vet_id    BIGINT NOT NULL REFERENCES veterinarians(id) ON DELETE RESTRICT
);

CREATE TABLE vaccines (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name           VARCHAR(120) NOT NULL,
  injection_date DATE NOT NULL,
  reminder_date  DATE CHECK (reminder_date IS NULL OR reminder_date >= injection_date),
  batch_number   VARCHAR(50),
  visit_id BIGINT NOT NULL REFERENCES visits(id) ON DELETE CASCADE
);

-- =========================================================
-- INDEXES
-- =========================================================
CREATE INDEX idx_animals_owner_id   ON animals(owner_id);
CREATE INDEX idx_visits_animal_id   ON visits(animal_id);
CREATE INDEX idx_visits_vet_id      ON visits(vet_id);
CREATE INDEX idx_vaccines_visit_id  ON vaccines(visit_id);
CREATE INDEX idx_visits_date        ON visits(visit_date);
CREATE INDEX idx_vaccines_inj_date  ON vaccines(injection_date);

COMMIT;

