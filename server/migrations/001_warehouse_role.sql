BEGIN;
ALTER TABLE rol DROP CONSTRAINT IF EXISTS rol_nombre_check;
ALTER TABLE rol ADD CONSTRAINT rol_nombre_check CHECK (nombre IN ('cliente','admin','almacenista'));
INSERT INTO rol(nombre) VALUES ('almacenista') ON CONFLICT (nombre) DO NOTHING;
COMMIT;
