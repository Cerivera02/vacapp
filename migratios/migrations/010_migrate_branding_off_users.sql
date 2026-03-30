-- Copia branding_photo_path desde users hacia information_users (si existía la columna).
-- El DROP de la columna en users va en 011_drop_users_branding_photo_path.sql
CREATE TABLE IF NOT EXISTS information_users (
  user_id UUID PRIMARY KEY REFERENCES users (id) ON DELETE CASCADE,
  branding_photo_path TEXT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'users'
      AND column_name = 'branding_photo_path'
  ) THEN
    INSERT INTO information_users (user_id, branding_photo_path)
    SELECT id, branding_photo_path
    FROM users
    WHERE branding_photo_path IS NOT NULL
    ON CONFLICT (user_id) DO UPDATE SET
      branding_photo_path = EXCLUDED.branding_photo_path,
      updated_at = now();
  END IF;
END $$;
