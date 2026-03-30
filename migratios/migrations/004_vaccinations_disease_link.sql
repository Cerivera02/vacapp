-- Vacunas: vínculo opcional al cuadro de enfermedad (tratamiento) o solo preventivas
ALTER TABLE vaccinations
  ADD COLUMN disease_record_id UUID REFERENCES disease_records (id) ON DELETE SET NULL;

CREATE INDEX idx_vaccinations_disease_record ON vaccinations (disease_record_id);

-- Preventiva: sin enfermedad asociada. Tratamiento: puede llevar cuadro (validación en app).
ALTER TABLE vaccinations
  ADD CONSTRAINT vaccinations_preventive_unlinked
  CHECK (
    category <> 'preventive'
    OR disease_record_id IS NULL
  );
