-- Bajas (venta, muerte, pérdida, otro) y vínculo cría ↔ parición
CREATE TYPE cow_inactive_reason AS ENUM ('sale', 'death', 'loss', 'other');

ALTER TABLE calvings
  ADD COLUMN IF NOT EXISTS calf_cow_id UUID REFERENCES cows (id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_calvings_calf ON calvings (calf_cow_id);

ALTER TABLE cows
  ADD COLUMN IF NOT EXISTS visible BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS inactive_reason cow_inactive_reason NULL,
  ADD COLUMN IF NOT EXISTS inactive_notes TEXT NULL,
  ADD COLUMN IF NOT EXISTS inactive_at TIMESTAMPTZ NULL,
  ADD COLUMN IF NOT EXISTS birth_calving_id UUID NULL REFERENCES calvings (id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_cows_ranch_visible ON cows (ranch_id) WHERE visible = true;

COMMENT ON COLUMN cows.visible IS 'false = dada de baja; no aparece en listados activos';
COMMENT ON COLUMN cows.birth_calving_id IS 'Parición en la que nació esta vaca (cría registrada)';
COMMENT ON COLUMN calvings.calf_cow_id IS 'Registro de vaca de la cría, si se dio de alta en el sistema';

ALTER TABLE cows ADD CONSTRAINT cows_inactive_reason_when_hidden CHECK (
  (visible = true AND inactive_reason IS NULL AND inactive_at IS NULL)
  OR (visible = false AND inactive_reason IS NOT NULL)
);
