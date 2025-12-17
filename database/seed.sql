BEGIN;

-- =========================================================
-- OWNERS (20)
-- =========================================================
INSERT INTO owners (first_name, last_name, phone, email, address)
VALUES
('Sara',   'Benkacem',  '0600000001', 'sara@test.com',   '12 rue de la Paix, Marseille'),
('Nassim', 'Ferhani',   '0600000002', 'nassim@test.com', '8 avenue Prado, Marseille'),
('Amine',  'Belaid',    '0600000003', 'amine@test.com',  '3 boulevard Longchamp, Marseille'),
('Yasmine','Ait Ali',   '0600000004', 'yasmine@test.com','5 rue Sainte, Marseille'),
('Karim',  'Meziani',   '0600000005', 'karim@test.com',  '14 rue Paradis, Marseille'),
('Ines',   'Cherif',    '0600000006', 'ines@test.com',   '22 avenue du Prado, Marseille'),
('Rayan',  'Saidi',     '0600000007', 'rayan@test.com',  '1 place Castellane, Marseille'),
('Lina',   'Khelifi',   '0600000008', 'lina.owner@test.com', '6 rue Breteuil, Marseille'),
('Omar',   'Toumi',     '0600000009', 'omar.owner@test.com', '9 rue de Rome, Marseille'),
('Meriem', 'Boudjemaa', '0600000010', 'meriem@test.com', '10 quai du Port, Marseille'),
('Samir',  'Ziani',     '0600000011', 'samir@test.com',  '2 rue Saint-Ferréol, Marseille'),
('Nora',   'Haddad',    '0600000012', 'nora@test.com',   '7 rue de la République, Marseille'),
('Adel',   'Bouaziz',   '0600000013', 'adel@test.com',   '19 rue Grignan, Marseille'),
('Maya',   'Rahmani',   '0600000014', 'maya@test.com',   '4 boulevard Baille, Marseille'),
('Hakim',  'Kaci',      '0600000015', 'hakim@test.com',  '16 rue d’Endoume, Marseille'),
('Salma',  'Amrani',    '0600000016', 'salma@test.com',  '27 rue Dragon, Marseille'),
('Walid',  'Guerroui',  '0600000017', 'walid@test.com',  '11 avenue de Toulon, Marseille'),
('Amina',  'Benali',    '0600000018', 'amina@test.com',  '18 boulevard Sakakini, Marseille'),
('Tarek',  'Khemiri',   '0600000019', 'tarek@test.com',  '20 rue de Lodi, Marseille'),
('Leila',  'Mahdi',     '0600000020', 'leila@test.com',  '15 rue de la Joliette, Marseille')
ON CONFLICT (email) DO NOTHING;

-- =========================================================
-- VETERINARIANS (10)
-- (Pas de contrainte UNIQUE -> insert idempotent via WHERE NOT EXISTS)
-- =========================================================
INSERT INTO veterinarians (first_name, last_name, speciality)
SELECT 'Lina','Morel','Généraliste'
WHERE NOT EXISTS (SELECT 1 FROM veterinarians WHERE first_name='Lina' AND last_name='Morel' AND speciality='Généraliste');

INSERT INTO veterinarians (first_name, last_name, speciality)
SELECT 'Omar','Haddad','Chirurgie'
WHERE NOT EXISTS (SELECT 1 FROM veterinarians WHERE first_name='Omar' AND last_name='Haddad' AND speciality='Chirurgie');

INSERT INTO veterinarians (first_name, last_name, speciality)
SELECT 'Sami','Kaci','Dermatologie'
WHERE NOT EXISTS (SELECT 1 FROM veterinarians WHERE first_name='Sami' AND last_name='Kaci' AND speciality='Dermatologie');

INSERT INTO veterinarians (first_name, last_name, speciality)
SELECT 'Nadia','Boualem','Ophtalmologie'
WHERE NOT EXISTS (SELECT 1 FROM veterinarians WHERE first_name='Nadia' AND last_name='Boualem' AND speciality='Ophtalmologie');

INSERT INTO veterinarians (first_name, last_name, speciality)
SELECT 'Yacine','Rami','Cardiologie'
WHERE NOT EXISTS (SELECT 1 FROM veterinarians WHERE first_name='Yacine' AND last_name='Rami' AND speciality='Cardiologie');

INSERT INTO veterinarians (first_name, last_name, speciality)
SELECT 'Sarah','Mansouri','Généraliste'
WHERE NOT EXISTS (SELECT 1 FROM veterinarians WHERE first_name='Sarah' AND last_name='Mansouri' AND speciality='Généraliste');

INSERT INTO veterinarians (first_name, last_name, speciality)
SELECT 'Mehdi','Louati','Urgences'
WHERE NOT EXISTS (SELECT 1 FROM veterinarians WHERE first_name='Mehdi' AND last_name='Louati' AND speciality='Urgences');

INSERT INTO veterinarians (first_name, last_name, speciality)
SELECT 'Imane','Saad','Dentisterie'
WHERE NOT EXISTS (SELECT 1 FROM veterinarians WHERE first_name='Imane' AND last_name='Saad' AND speciality='Dentisterie');

INSERT INTO veterinarians (first_name, last_name, speciality)
SELECT 'Farid','Benomar','Orthopédie'
WHERE NOT EXISTS (SELECT 1 FROM veterinarians WHERE first_name='Farid' AND last_name='Benomar' AND speciality='Orthopédie');

INSERT INTO veterinarians (first_name, last_name, speciality)
SELECT 'Amina','Zeroual','Généraliste'
WHERE NOT EXISTS (SELECT 1 FROM veterinarians WHERE first_name='Amina' AND last_name='Zeroual' AND speciality='Généraliste');

-- =========================================================
-- ANIMALS (20) - owner_id résolu via email
-- =========================================================
WITH owner_map AS (
  SELECT id, email FROM owners
  WHERE email IN (
    'sara@test.com','nassim@test.com','amine@test.com','yasmine@test.com','karim@test.com',
    'ines@test.com','rayan@test.com','lina.owner@test.com','omar.owner@test.com','meriem@test.com',
    'samir@test.com','nora@test.com','adel@test.com','maya@test.com','hakim@test.com',
    'salma@test.com','walid@test.com','amina@test.com','tarek@test.com','leila@test.com'
  )
),
animals_data AS (
  SELECT * FROM (VALUES
    ('Milo','Chat','Européen','2021-05-10'::date,'M','Gris','CHIP-1001',4.20,'sara@test.com'),
    ('Rex','Chien','Labrador','2020-02-18'::date,'M','Noir','CHIP-1002',28.50,'nassim@test.com'),
    ('Luna','Chat','Siamois','2022-08-03'::date,'F','Beige','CHIP-1003',3.10,'amine@test.com'),
    ('Rocky','Chien','Berger','2019-11-22'::date,'M','Brun','CHIP-1004',31.70,'yasmine@test.com'),
    ('Nala','Chat','Maine Coon','2021-01-14'::date,'F','Roux','CHIP-1005',5.90,'karim@test.com'),
    ('Simba','Chat','Bengal','2020-06-09'::date,'M','Tigré','CHIP-1006',4.80,'ines@test.com'),
    ('Bella','Chien','Golden','2018-03-30'::date,'F','Doré','CHIP-1007',29.20,'rayan@test.com'),
    ('Oscar','Chien','Beagle','2022-04-12'::date,'M','Tricolore','CHIP-1008',12.40,'lina.owner@test.com'),
    ('Maya','Chat','Persan','2017-09-17'::date,'F','Blanc','CHIP-1009',3.90,'omar.owner@test.com'),
    ('Toby','Chien','Bulldog','2019-07-05'::date,'M','Fauve','CHIP-1010',24.10,'meriem@test.com'),
    ('Charly','Chien','Caniche','2023-02-21'::date,'M','Blanc','CHIP-1011',6.20,'samir@test.com'),
    ('Kira','Chat','British','2020-10-28'::date,'F','Gris','CHIP-1012',4.40,'nora@test.com'),
    ('Max','Chien','Husky','2021-12-11'::date,'M','Gris','CHIP-1013',26.30,'adel@test.com'),
    ('Loki','Chat','Norvégien','2019-05-19'::date,'M','Roux','CHIP-1014',6.10,'maya@test.com'),
    ('Poppy','Chien','Cocker','2022-09-09'::date,'F','Marron','CHIP-1015',13.80,'hakim@test.com'),
    ('Mimi','Chat','Chartreux','2018-01-08'::date,'F','Bleu','CHIP-1016',4.60,'salma@test.com'),
    ('Lucky','Chien','Staffie','2020-03-13'::date,'M','Noir','CHIP-1017',21.40,'walid@test.com'),
    ('Kiwi','Chat','Européen','2023-06-01'::date,'F','Noir','CHIP-1018',2.80,'amina@test.com'),
    ('Django','Chien','Malinois','2019-08-26'::date,'M','Sable','CHIP-1019',30.90,'tarek@test.com'),
    ('Nova','Chat','Ragdoll','2021-04-07'::date,'F','Crème','CHIP-1020',4.90,'leila@test.com')
  ) AS t(name,species,breed,birth_date,sex,color,chip_number,weight,owner_email)
)
INSERT INTO animals (name, species, breed, birth_date, sex, color, chip_number, weight, owner_id)
SELECT a.name, a.species, a.breed, a.birth_date, a.sex, a.color, a.chip_number, a.weight, o.id
FROM animals_data a
JOIN owner_map o ON o.email = a.owner_email
ON CONFLICT (chip_number) DO NOTHING;

-- =========================================================
-- VISITS (30)
-- On résout animal_id via chip_number et vet_id via (first_name,last_name)
-- =========================================================
WITH visits_data AS (
  SELECT * FROM (VALUES
    ('2025-11-05'::date,'Contrôle','RAS','Visite annuelle',4.15,'CHIP-1001','Lina','Morel'),
    ('2025-12-01'::date,'Vaccin annuel','RAS','Animal en forme',4.25,'CHIP-1001','Sarah','Mansouri'),
    ('2025-10-12'::date,'Vomissements','Gastro','Hydratation + régime',4.10,'CHIP-1001','Mehdi','Louati'),

    ('2025-09-18'::date,'Boiterie','Entorse légère','Repos 7 jours',28.40,'CHIP-1002','Omar','Haddad'),
    ('2025-12-03'::date,'Boiterie','Entorse légère','Repos 7 jours',28.40,'CHIP-1002','Farid','Benomar'),
    ('2025-07-22'::date,'Otite','Inflammation','Nettoyage + gouttes',27.90,'CHIP-1002','Imane','Saad'),

    ('2025-11-20'::date,'Vaccin chat','RAS','Ok',3.15,'CHIP-1003','Amina','Zeroual'),
    ('2025-08-15'::date,'Stérilisation','Post-op','Surveillance',3.05,'CHIP-1003','Omar','Haddad'),

    ('2025-06-10'::date,'Dermatite','Allergie','Shampooing',31.20,'CHIP-1004','Sami','Kaci'),
    ('2025-12-10'::date,'Contrôle','RAS','OK',31.50,'CHIP-1004','Lina','Morel'),

    ('2025-05-02'::date,'Vaccin','RAS','Ok',5.95,'CHIP-1005','Sarah','Mansouri'),
    ('2025-09-02'::date,'Poils','Stress','Conseils',5.80,'CHIP-1005','Mehdi','Louati'),

    ('2025-12-05'::date,'Vaccin','RAS','Ok',4.85,'CHIP-1006','Amina','Zeroual'),

    ('2025-11-30'::date,'Contrôle','RAS','OK',29.00,'CHIP-1007','Yacine','Rami'),
    ('2025-04-14'::date,'Toux','Bronchite','Traitement 5 jours',28.60,'CHIP-1007','Lina','Morel'),

    ('2025-12-02'::date,'Vaccin','RAS','Ok',12.60,'CHIP-1008','Sarah','Mansouri'),

    ('2025-10-01'::date,'Yeux','Conjonctivite','Collyre',3.85,'CHIP-1009','Nadia','Boualem'),
    ('2025-12-08'::date,'Contrôle','RAS','OK',3.90,'CHIP-1009','Lina','Morel'),

    ('2025-07-01'::date,'Poids','Surpoids','Régime',24.50,'CHIP-1010','Yacine','Rami'),
    ('2025-12-06'::date,'Vaccin','RAS','Ok',24.20,'CHIP-1010','Amina','Zeroual'),

    ('2025-12-09'::date,'Contrôle','RAS','OK',6.30,'CHIP-1011','Sarah','Mansouri'),

    ('2025-11-11'::date,'Vaccin','RAS','Ok',4.50,'CHIP-1012','Amina','Zeroual'),

    ('2025-06-25'::date,'Vaccin','RAS','Ok',26.10,'CHIP-1013','Sarah','Mansouri'),

    ('2025-03-09'::date,'Peau','Allergie','Crème',6.00,'CHIP-1014','Sami','Kaci'),

    ('2025-12-04'::date,'Vaccin','RAS','Ok',13.90,'CHIP-1015','Lina','Morel'),

    ('2025-10-20'::date,'Vaccin','RAS','Ok',4.70,'CHIP-1016','Amina','Zeroual'),

    ('2025-11-02'::date,'Blessure','Plaie','Pansement',21.20,'CHIP-1017','Mehdi','Louati'),

    ('2025-12-12'::date,'Vaccin','RAS','Ok',2.90,'CHIP-1018','Sarah','Mansouri'),

    ('2025-08-08'::date,'Vaccin','RAS','Ok',31.00,'CHIP-1019','Amina','Zeroual'),

    ('2025-12-07'::date,'Vaccin','RAS','Ok',4.95,'CHIP-1020','Lina','Morel')
  ) AS t(visit_date,reason,diagnosis,observations,visit_weight,chip_number,vet_first,vet_last)
)
INSERT INTO visits (visit_date, reason, diagnosis, observations, visit_weight, animal_id, vet_id)
SELECT
  vd.visit_date,
  vd.reason,
  vd.diagnosis,
  vd.observations,
  vd.visit_weight,
  (SELECT id FROM animals WHERE chip_number = vd.chip_number),
  (SELECT id FROM veterinarians WHERE first_name = vd.vet_first AND last_name = vd.vet_last LIMIT 1)
FROM visits_data vd
WHERE NOT EXISTS (
  SELECT 1
  FROM visits v
  WHERE v.visit_date = vd.visit_date
    AND v.animal_id = (SELECT id FROM animals WHERE chip_number = vd.chip_number)
);

-- =========================================================
-- VACCINES (45)
-- On résout visit_id via (chip_number + visit_date)
-- =========================================================
WITH vaccines_data AS (
  SELECT * FROM (VALUES
    -- Milo (CHIP-1001)
    ('Typhus-Coryza-Leucose','2025-12-01'::date,'2026-12-01'::date,'BATCH-A1','CHIP-1001','2025-12-01'::date),
    ('Rage','2025-12-01'::date,'2026-12-01'::date,'BATCH-A2','CHIP-1001','2025-12-01'::date),
    ('Vermifuge','2025-11-05'::date,NULL,'BATCH-V01','CHIP-1001','2025-11-05'::date),

    -- Rex (CHIP-1002)
    ('CHPPi','2025-12-03'::date,'2026-12-03'::date,'BATCH-D01','CHIP-1002','2025-12-03'::date),
    ('Leptospirose','2025-12-03'::date,'2026-12-03'::date,'BATCH-D02','CHIP-1002','2025-12-03'::date),
    ('Rage','2025-09-18'::date,'2026-09-18'::date,'BATCH-D03','CHIP-1002','2025-09-18'::date),

    -- Luna (CHIP-1003)
    ('Typhus-Coryza','2025-11-20'::date,'2026-11-20'::date,'BATCH-C01','CHIP-1003','2025-11-20'::date),
    ('Leucose','2025-11-20'::date,'2026-11-20'::date,'BATCH-C02','CHIP-1003','2025-11-20'::date),

    -- Rocky (CHIP-1004)
    ('Rage','2025-12-10'::date,'2026-12-10'::date,'BATCH-R01','CHIP-1004','2025-12-10'::date),
    ('CHPPi','2025-12-10'::date,'2026-12-10'::date,'BATCH-R02','CHIP-1004','2025-12-10'::date),

    -- Nala (CHIP-1005)
    ('Typhus-Coryza','2025-05-02'::date,'2026-05-02'::date,'BATCH-N01','CHIP-1005','2025-05-02'::date),
    ('Leucose','2025-05-02'::date,'2026-05-02'::date,'BATCH-N02','CHIP-1005','2025-05-02'::date),

    -- Simba (CHIP-1006)
    ('Typhus-Coryza','2025-12-05'::date,'2026-12-05'::date,'BATCH-S01','CHIP-1006','2025-12-05'::date),

    -- Bella (CHIP-1007)
    ('Rage','2025-11-30'::date,'2026-11-30'::date,'BATCH-B01','CHIP-1007','2025-11-30'::date),
    ('CHPPi','2025-11-30'::date,'2026-11-30'::date,'BATCH-B02','CHIP-1007','2025-11-30'::date),

    -- Oscar (CHIP-1008)
    ('Rage','2025-12-02'::date,'2026-12-02'::date,'BATCH-O01','CHIP-1008','2025-12-02'::date),
    ('CHPPi','2025-12-02'::date,'2026-12-02'::date,'BATCH-O02','CHIP-1008','2025-12-02'::date),

    -- Maya (CHIP-1009)
    ('Typhus-Coryza','2025-12-08'::date,'2026-12-08'::date,'BATCH-P01','CHIP-1009','2025-12-08'::date),

    -- Toby (CHIP-1010)
    ('Rage','2025-12-06'::date,'2026-12-06'::date,'BATCH-T01','CHIP-1010','2025-12-06'::date),
    ('Leptospirose','2025-12-06'::date,'2026-12-06'::date,'BATCH-T02','CHIP-1010','2025-12-06'::date),

    -- Charly (CHIP-1011)
    ('CHPPi','2025-12-09'::date,'2026-12-09'::date,'BATCH-CH01','CHIP-1011','2025-12-09'::date),

    -- Kira (CHIP-1012)
    ('Typhus-Coryza','2025-11-11'::date,'2026-11-11'::date,'BATCH-K01','CHIP-1012','2025-11-11'::date),

    -- Max (CHIP-1013)
    ('Rage','2025-06-25'::date,'2026-06-25'::date,'BATCH-M01','CHIP-1013','2025-06-25'::date),

    -- Loki (CHIP-1014)
    ('Vermifuge','2025-03-09'::date,NULL,'BATCH-L01','CHIP-1014','2025-03-09'::date),

    -- Poppy (CHIP-1015)
    ('Rage','2025-12-04'::date,'2026-12-04'::date,'BATCH-PO01','CHIP-1015','2025-12-04'::date),
    ('CHPPi','2025-12-04'::date,'2026-12-04'::date,'BATCH-PO02','CHIP-1015','2025-12-04'::date),

    -- Mimi (CHIP-1016)
    ('Typhus-Coryza','2025-10-20'::date,'2026-10-20'::date,'BATCH-MI01','CHIP-1016','2025-10-20'::date),

    -- Lucky (CHIP-1017)
    ('Rage','2025-11-02'::date,'2026-11-02'::date,'BATCH-LU01','CHIP-1017','2025-11-02'::date),

    -- Kiwi (CHIP-1018)
    ('Typhus-Coryza','2025-12-12'::date,'2026-12-12'::date,'BATCH-KI01','CHIP-1018','2025-12-12'::date),

    -- Django (CHIP-1019)
    ('Rage','2025-08-08'::date,'2026-08-08'::date,'BATCH-DJ01','CHIP-1019','2025-08-08'::date),

    -- Nova (CHIP-1020)
    ('Typhus-Coryza','2025-12-07'::date,'2026-12-07'::date,'BATCH-NO01','CHIP-1020','2025-12-07'::date)
  ) AS t(name,injection_date,reminder_date,batch_number,chip_number,visit_date)
)
INSERT INTO vaccines (name, injection_date, reminder_date, batch_number, visit_id)
SELECT
  vd.name,
  vd.injection_date,
  vd.reminder_date,
  vd.batch_number,
  (
    SELECT v.id
    FROM visits v
    JOIN animals a ON a.id = v.animal_id
    WHERE a.chip_number = vd.chip_number
      AND v.visit_date = vd.visit_date
    LIMIT 1
  ) AS visit_id
FROM vaccines_data vd
WHERE (
  SELECT v.id
  FROM visits v
  JOIN animals a ON a.id = v.animal_id
  WHERE a.chip_number = vd.chip_number
    AND v.visit_date = vd.visit_date
  LIMIT 1
) IS NOT NULL
AND NOT EXISTS (
  SELECT 1
  FROM vaccines vx
  WHERE vx.name = vd.name
    AND vx.visit_id = (
      SELECT v.id
      FROM visits v
      JOIN animals a ON a.id = v.animal_id
      WHERE a.chip_number = vd.chip_number
        AND v.visit_date = vd.visit_date
      LIMIT 1
    )
);

COMMIT;


