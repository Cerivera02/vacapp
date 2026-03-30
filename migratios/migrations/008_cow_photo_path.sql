-- Foto de referencia de la vaca: ruta relativa desde /public (p. ej. uploads/cows/{ranch_id}/{cow_id}/archivo.jpg)
ALTER TABLE cows
  ADD COLUMN IF NOT EXISTS photo_path TEXT NULL;

COMMENT ON COLUMN cows.photo_path IS 'Ruta bajo public/ (p. ej. uploads/cows/uuid-rancho/uuid-vaca/foto.jpg); gestionada solo por administrador de rancho';
