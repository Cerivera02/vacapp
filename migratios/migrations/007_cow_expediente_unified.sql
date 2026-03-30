-- Expediente unificado: cuidador + cambios de arete, nombre, nacimiento; quién registró el cambio
CREATE TYPE cow_expediente_event_kind AS ENUM ('care_assignment', 'profile_update');

CREATE TABLE cow_expediente_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cow_id UUID NOT NULL REFERENCES cows (id) ON DELETE CASCADE,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  actor_user_id UUID NULL REFERENCES users (id) ON DELETE SET NULL,
  kind cow_expediente_event_kind NOT NULL,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb
);

CREATE INDEX idx_cow_expediente_events_cow ON cow_expediente_events (cow_id, recorded_at);

COMMENT ON COLUMN cow_expediente_events.actor_user_id IS 'Usuario que registró el cambio (admin de rancho)';
COMMENT ON COLUMN cow_expediente_events.payload IS 'care_assignment: {assigned_to_user_id}; profile_update: {ear_tag,name,birth_date} con {from,to}';

INSERT INTO cow_expediente_events (cow_id, recorded_at, actor_user_id, kind, payload)
SELECT
  cow_id,
  recorded_at,
  NULL,
  'care_assignment'::cow_expediente_event_kind,
  jsonb_build_object('assigned_to_user_id', assigned_to_user_id)
FROM cow_assignment_events;

DROP TABLE cow_assignment_events;
