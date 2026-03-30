-- Historial de a quién estaba asignado el cuidado de cada vaca (expediente de asignación)
CREATE TABLE cow_assignment_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cow_id UUID NOT NULL REFERENCES cows (id) ON DELETE CASCADE,
  assigned_to_user_id UUID NULL REFERENCES users (id) ON DELETE SET NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_cow_assignment_events_cow ON cow_assignment_events (cow_id, recorded_at);

COMMENT ON TABLE cow_assignment_events IS 'Línea de tiempo: cuidador asignado en cada cambio (alta o traspaso)';

-- Una fila por vaca existente: estado al momento del alta
INSERT INTO cow_assignment_events (cow_id, assigned_to_user_id, recorded_at)
SELECT id, assigned_to_user_id, created_at
FROM cows;
