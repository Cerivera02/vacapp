-- Perfil e identificación separados de credenciales (sesión) en users
CREATE TABLE IF NOT EXISTS information_users (
  user_id UUID PRIMARY KEY REFERENCES users (id) ON DELETE CASCADE,
  branding_photo_path TEXT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE information_users IS 'Datos de perfil e identificación; users conserva solo inicio de sesión y rol.';
COMMENT ON COLUMN information_users.branding_photo_path IS 'Ruta bajo public/ (uploads/users/{user_id}/archivo); marca de herrar';
COMMENT ON COLUMN information_users.updated_at IS 'Última modificación de esta ficha';
