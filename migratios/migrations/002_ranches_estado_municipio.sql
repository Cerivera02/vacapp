-- Ubicación: permite el mismo nombre en otro estado/municipio.
-- Unicidad: no dos ranchos con el mismo nombre en el mismo estado y municipio.

ALTER TABLE ranches ADD COLUMN estado VARCHAR(128);
ALTER TABLE ranches ADD COLUMN municipio VARCHAR(128);

UPDATE ranches SET estado = 'Sin especificar' WHERE estado IS NULL;
UPDATE ranches SET municipio = 'Sin especificar' WHERE municipio IS NULL;

-- Si ya existían varios ranchos con el mismo nombre, al usar el mismo estado y municipio
-- habría filas duplicadas para el UNIQUE: distinguir repeticiones (mantiene la más antigua).
WITH numbered AS (
  SELECT id,
         ROW_NUMBER() OVER (
           PARTITION BY name, estado, municipio
           ORDER BY created_at, id
         ) AS rn
  FROM ranches
)
UPDATE ranches r
SET municipio = LEFT(r.municipio || ' #' || n.rn::text, 128)
FROM numbered n
WHERE r.id = n.id AND n.rn > 1;

ALTER TABLE ranches ALTER COLUMN estado SET NOT NULL;
ALTER TABLE ranches ALTER COLUMN municipio SET NOT NULL;

ALTER TABLE ranches
  ADD CONSTRAINT ranches_name_estado_municipio_key UNIQUE (name, estado, municipio);
