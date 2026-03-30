-- Vacapp: esquema inicial (PostgreSQL)
-- Roles globales de usuario
CREATE TYPE user_role AS ENUM ('super_admin', 'ranch_admin', 'rancher');

-- Rol dentro de un rancho (miembros operativos)
CREATE TYPE ranch_member_role AS ENUM ('ranch_admin', 'rancher');

-- Categoría de vacuna
CREATE TYPE vaccine_category AS ENUM ('preventive', 'disease_treatment');

-- Control de migraciones aplicadas (usado por el runner en migratios/)
CREATE TABLE schema_migrations (
  id SERIAL PRIMARY KEY,
  name VARCHAR(512) NOT NULL UNIQUE,
  applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(255) NOT NULL,
  role user_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE ranches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Super admin no aparece aquí; solo administradores de ganaderos y ganaderos ligados a un rancho
CREATE TABLE ranch_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ranch_id UUID NOT NULL REFERENCES ranches (id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  member_role ranch_member_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (ranch_id, user_id)
);

CREATE INDEX idx_ranch_members_user ON ranch_members (user_id);
CREATE INDEX idx_ranch_members_ranch ON ranch_members (ranch_id);

CREATE TABLE cows (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ranch_id UUID NOT NULL REFERENCES ranches (id) ON DELETE CASCADE,
  ear_tag VARCHAR(64) NOT NULL,
  name VARCHAR(255) NOT NULL,
  birth_date DATE NOT NULL,
  assigned_to_user_id UUID REFERENCES users (id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (ranch_id, ear_tag)
);

CREATE INDEX idx_cows_ranch ON cows (ranch_id);
CREATE INDEX idx_cows_assigned ON cows (assigned_to_user_id);

-- Historial de pariciones
CREATE TABLE calvings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cow_id UUID NOT NULL REFERENCES cows (id) ON DELETE CASCADE,
  calving_date DATE NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_calvings_cow ON calvings (cow_id);

-- Historial de vacunas
CREATE TABLE vaccinations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cow_id UUID NOT NULL REFERENCES cows (id) ON DELETE CASCADE,
  applied_date DATE NOT NULL,
  category vaccine_category NOT NULL,
  vaccine_name VARCHAR(255) NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_vaccinations_cow ON vaccinations (cow_id);

-- Historial de enfermedades
CREATE TABLE disease_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cow_id UUID NOT NULL REFERENCES cows (id) ON DELETE CASCADE,
  onset_date DATE NOT NULL,
  disease_name VARCHAR(255) NOT NULL,
  notes TEXT,
  resolved_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_disease_records_cow ON disease_records (cow_id);

-- Bitácora / auditoría
CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users (id) ON DELETE SET NULL,
  action VARCHAR(128) NOT NULL,
  entity_type VARCHAR(64) NOT NULL,
  entity_id UUID,
  metadata JSONB,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_audit_logs_created ON audit_logs (created_at DESC);
CREATE INDEX idx_audit_logs_user ON audit_logs (user_id);
CREATE INDEX idx_audit_logs_entity ON audit_logs (entity_type, entity_id);
