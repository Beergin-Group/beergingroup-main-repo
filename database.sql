-- ====================================================================
-- MediRemind — Complete PostgreSQL Database Schema & Seed Data
-- Project: MediRemind — Smart Medication Adherence System
-- Team: Beergin (Jerold Sodusta, Francis John Empil, Jibson Cabilin, Nove Calasang)
-- Course: IC 5 — Advanced Database Systems / Application Development
-- Target Schema: mediremind
-- ====================================================================

-- 0. CREATE & TARGET SCHEMA
CREATE SCHEMA IF NOT EXISTS mediremind;
SET search_path TO mediremind;

-- 1. DROP EXISTING VIEWS, TRIGGERS, PROCEDURES, FUNCTIONS & TABLES (IF RE-CREATING)
DROP VIEW IF EXISTS mediremind.vw_audit_activity_trail CASCADE;
DROP VIEW IF EXISTS mediremind.vw_caregiver_dependent_status CASCADE;
DROP VIEW IF EXISTS mediremind.vw_patient_adherence_overview CASCADE;
DROP VIEW IF EXISTS mediremind.vw_low_stock_prescriptions CASCADE;
DROP VIEW IF EXISTS mediremind.vw_daily_due_doses CASCADE;

DROP TRIGGER IF EXISTS trg_update_timestamp_users ON mediremind.users;
DROP TRIGGER IF EXISTS trg_update_timestamp_dependents ON mediremind.dependents;
DROP TRIGGER IF EXISTS trg_update_timestamp_medicines ON mediremind.medicines;
DROP TRIGGER IF EXISTS trg_update_timestamp_schedules ON mediremind.schedules;
DROP TRIGGER IF EXISTS trg_update_timestamp_dose_logs ON mediremind.dose_logs;
DROP TRIGGER IF EXISTS trg_prevent_duplicate_medicine ON mediremind.medicines;
DROP TRIGGER IF EXISTS trg_prevent_duplicate_dependent ON mediremind.dependents;
DROP TRIGGER IF EXISTS trg_prevent_duplicate_schedule ON mediremind.schedules;
DROP TRIGGER IF EXISTS trg_guard_dose_log_status ON mediremind.dose_logs;
DROP TRIGGER IF EXISTS trg_audit_medicines ON mediremind.medicines;
DROP TRIGGER IF EXISTS trg_audit_schedules ON mediremind.schedules;
DROP TRIGGER IF EXISTS trg_audit_dose_logs ON mediremind.dose_logs;
DROP TRIGGER IF EXISTS trg_audit_refill_transactions ON mediremind.refill_transactions;
DROP TRIGGER IF EXISTS trg_prevent_hard_delete_medicines ON mediremind.medicines;
DROP TRIGGER IF EXISTS trg_prevent_hard_delete_users ON mediremind.users;

DROP FUNCTION IF EXISTS mediremind.trg_fn_update_timestamp();
DROP FUNCTION IF EXISTS mediremind.trg_fn_prevent_duplicate_medicine();
DROP FUNCTION IF EXISTS mediremind.trg_fn_prevent_duplicate_dependent();
DROP FUNCTION IF EXISTS mediremind.trg_fn_prevent_duplicate_schedule();
DROP FUNCTION IF EXISTS mediremind.trg_fn_guard_dose_log_status();
DROP FUNCTION IF EXISTS mediremind.trg_fn_audit_log_changes();
DROP FUNCTION IF EXISTS mediremind.trg_fn_prevent_hard_delete();
DROP FUNCTION IF EXISTS mediremind.fn_calculate_adherence_rate(INTEGER, DATE, DATE);
DROP FUNCTION IF EXISTS mediremind.fn_get_skipped_doses(INTEGER, INTEGER);
DROP FUNCTION IF EXISTS mediremind.fn_is_dose_time_valid(TIMESTAMP WITH TIME ZONE, INTEGER);
DROP FUNCTION IF EXISTS mediremind.fn_check_low_stock_status(INTEGER);
DROP FUNCTION IF EXISTS mediremind.fn_calculate_dependent_adherence_summary(INTEGER);

DROP PROCEDURE IF EXISTS mediremind.sp_mark_dose_taken(INTEGER, INTEGER, TEXT);
DROP PROCEDURE IF EXISTS mediremind.sp_mark_dose_taken(INTEGER, TEXT);
DROP PROCEDURE IF EXISTS mediremind.sp_auto_skip_overdue_doses(INTERVAL);
DROP PROCEDURE IF EXISTS mediremind.sp_process_prescription_refill(INTEGER, INTEGER, INTEGER, NUMERIC, VARCHAR, TEXT);
DROP PROCEDURE IF EXISTS mediremind.sp_assign_bulk_schedule_doses(INTEGER, INTEGER);
DROP PROCEDURE IF EXISTS mediremind.sp_archive_inactive_schedules(INTEGER, DATE);
DROP PROCEDURE IF EXISTS mediremind.sp_soft_delete_medicine(INTEGER, INTEGER);
DROP PROCEDURE IF EXISTS mediremind.sp_soft_delete_user(INTEGER);

DROP TABLE IF EXISTS mediremind.audit_logs CASCADE;
DROP TABLE IF EXISTS mediremind.refill_transactions CASCADE;
DROP TABLE IF EXISTS mediremind.dose_logs CASCADE;
DROP TABLE IF EXISTS mediremind.schedules CASCADE;
DROP TABLE IF EXISTS mediremind.medicines CASCADE;
DROP TABLE IF EXISTS mediremind.dependents CASCADE;
DROP TABLE IF EXISTS mediremind.users CASCADE;

-- 2. CREATE TABLES (7)
CREATE TABLE mediremind.users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) DEFAULT 'patient' CHECK (role IN ('patient', 'caregiver', 'admin')),
    phone VARCHAR(25),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);

CREATE TABLE mediremind.dependents (
    id SERIAL PRIMARY KEY,
    caregiver_id INTEGER NOT NULL REFERENCES mediremind.users(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    relationship VARCHAR(50) DEFAULT 'Family Member',
    custom_relationship VARCHAR(100),
    email VARCHAR(150),
    age INTEGER CHECK (age >= 0 AND age <= 130),
    address TEXT,
    date_of_birth DATE,
    emergency_contact VARCHAR(50),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);

CREATE TABLE mediremind.medicines (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES mediremind.users(id) ON DELETE CASCADE,
    dependent_id INTEGER REFERENCES mediremind.dependents(id) ON DELETE CASCADE,
    name VARCHAR(150) NOT NULL,
    dosage VARCHAR(50) NOT NULL,
    form VARCHAR(30) DEFAULT 'tablet' CHECK (form IN ('tablet', 'capsule', 'syrup', 'injection', 'drops', 'inhaler', 'topical', 'powder', 'patch', 'other')),
    instructions TEXT,
    stock_count INTEGER DEFAULT 30 CHECK (stock_count >= 0),
    low_stock_threshold INTEGER DEFAULT 5 CHECK (low_stock_threshold >= 0),
    color VARCHAR(20) DEFAULT '#0d9488',
    shape VARCHAR(20) DEFAULT 'round',
    icon VARCHAR(30) DEFAULT 'pill',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);

CREATE TABLE mediremind.schedules (
    id SERIAL PRIMARY KEY,
    medicine_id INTEGER NOT NULL REFERENCES mediremind.medicines(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES mediremind.users(id) ON DELETE CASCADE,
    dependent_id INTEGER REFERENCES mediremind.dependents(id) ON DELETE CASCADE,
    frequency_type VARCHAR(30) NOT NULL DEFAULT 'daily' CHECK (frequency_type IN ('daily', 'weekly', 'every_x_hours', 'specific_days', 'as_needed')),
    frequency_value VARCHAR(100) DEFAULT '1',
    dose_times TEXT NOT NULL DEFAULT '[]',
    meal_timing VARCHAR(30) DEFAULT 'no_food_relation' CHECK (meal_timing IN ('before_meal', 'with_meal', 'after_meal', 'no_food_relation', 'empty_stomach')),
    start_date DATE NOT NULL DEFAULT CURRENT_DATE,
    end_date DATE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);

CREATE TABLE mediremind.dose_logs (
    id SERIAL PRIMARY KEY,
    schedule_id INTEGER REFERENCES mediremind.schedules(id) ON DELETE CASCADE,
    medicine_id INTEGER NOT NULL REFERENCES mediremind.medicines(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES mediremind.users(id) ON DELETE CASCADE,
    dependent_id INTEGER REFERENCES mediremind.dependents(id) ON DELETE CASCADE,
    scheduled_time TIMESTAMP WITH TIME ZONE NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('taken', 'skipped', 'snoozed', 'pending', 'upcoming')),
    recorded_at TIMESTAMP WITH TIME ZONE,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);

CREATE TABLE mediremind.refill_transactions (
    id SERIAL PRIMARY KEY,
    medicine_id INTEGER NOT NULL REFERENCES mediremind.medicines(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES mediremind.users(id) ON DELETE CASCADE,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    unit_cost NUMERIC(10, 2) DEFAULT 0.00 CHECK (unit_cost >= 0),
    total_cost NUMERIC(10, 2) GENERATED ALWAYS AS (quantity * unit_cost) STORED,
    pharmacy_name VARCHAR(150),
    refill_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    transaction_status VARCHAR(20) DEFAULT 'completed' CHECK (transaction_status IN ('pending', 'completed', 'cancelled')),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE mediremind.audit_logs (
    id SERIAL PRIMARY KEY,
    table_name VARCHAR(50) NOT NULL,
    record_id INTEGER NOT NULL,
    action VARCHAR(10) NOT NULL CHECK (action IN ('INSERT', 'UPDATE', 'DELETE')),
    changed_by INTEGER REFERENCES mediremind.users(id) ON DELETE SET NULL,
    old_values JSONB,
    new_values JSONB,
    ip_address VARCHAR(45) DEFAULT '127.0.0.1',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indices for rapid querying
CREATE INDEX idx_medicines_user_id ON mediremind.medicines(user_id);
CREATE INDEX idx_medicines_dependent_id ON mediremind.medicines(dependent_id);
CREATE INDEX idx_schedules_medicine_id ON mediremind.schedules(medicine_id);
CREATE INDEX idx_schedules_user_id ON mediremind.schedules(user_id);
CREATE INDEX idx_dose_logs_scheduled_time ON mediremind.dose_logs(scheduled_time);
CREATE INDEX idx_dose_logs_status ON mediremind.dose_logs(status);
CREATE INDEX idx_dependents_caregiver_id ON mediremind.dependents(caregiver_id);
CREATE INDEX idx_refill_transactions_medicine_id ON mediremind.refill_transactions(medicine_id);
CREATE INDEX idx_audit_logs_table_record ON mediremind.audit_logs(table_name, record_id);
CREATE INDEX idx_audit_logs_created_at ON mediremind.audit_logs(created_at DESC);

-- ====================================================================
-- 3. USER-DEFINED FUNCTIONS (5)
-- ====================================================================

CREATE OR REPLACE FUNCTION mediremind.fn_calculate_adherence_rate(
    p_user_id INTEGER,
    p_start_date DATE DEFAULT NULL,
    p_end_date DATE DEFAULT NULL
)
RETURNS NUMERIC AS $$
DECLARE
    v_taken_count INTEGER := 0;
    v_total_count INTEGER := 0;
    v_rate NUMERIC(5, 2) := 0.00;
BEGIN
    SELECT
        COUNT(*) FILTER (WHERE status = 'taken'),
        COUNT(*)
    INTO v_taken_count, v_total_count
    FROM mediremind.dose_logs
    WHERE user_id = p_user_id
      AND (p_start_date IS NULL OR scheduled_time >= p_start_date::TIMESTAMPTZ)
      AND (p_end_date IS NULL OR scheduled_time <= (p_end_date + INTERVAL '1 day' - INTERVAL '1 millisecond')::TIMESTAMPTZ);

    IF v_total_count > 0 THEN
        v_rate := ROUND((v_taken_count::NUMERIC / v_total_count::NUMERIC) * 100, 2);
    ELSE
        v_rate := 100.00;
    END IF;

    RETURN v_rate;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION mediremind.fn_get_skipped_doses(
    p_user_id INTEGER,
    p_dependent_id INTEGER DEFAULT NULL
)
RETURNS TABLE (
    log_id INTEGER,
    medicine_name VARCHAR(150),
    dosage VARCHAR(50),
    form VARCHAR(30),
    scheduled_time TIMESTAMP WITH TIME ZONE,
    recorded_at TIMESTAMP WITH TIME ZONE,
    notes TEXT
) AS $$
BEGIN
    RETURN QUERY
    SELECT
        dl.id,
        m.name,
        m.dosage,
        m.form,
        dl.scheduled_time,
        dl.recorded_at,
        dl.notes
    FROM mediremind.dose_logs dl
    JOIN mediremind.medicines m ON dl.medicine_id = m.id
    WHERE dl.user_id = p_user_id
      AND dl.status = 'skipped'
      AND (
          (p_dependent_id IS NULL AND dl.dependent_id IS NULL)
          OR (dl.dependent_id = p_dependent_id)
      )
    ORDER BY dl.scheduled_time DESC;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION mediremind.fn_is_dose_time_valid(
    p_scheduled_time TIMESTAMP WITH TIME ZONE,
    p_early_window_minutes INTEGER DEFAULT 30
)
RETURNS BOOLEAN AS $$
BEGIN
    IF CURRENT_TIMESTAMP < (p_scheduled_time - (p_early_window_minutes || ' minutes')::INTERVAL) THEN
        RETURN FALSE;
    END IF;
    RETURN TRUE;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION mediremind.fn_check_low_stock_status(
    p_user_id INTEGER
)
RETURNS TABLE (
    medicine_id INTEGER,
    medicine_name VARCHAR(150),
    dosage VARCHAR(50),
    current_stock INTEGER,
    low_stock_threshold INTEGER,
    daily_intake_estimate INTEGER,
    estimated_days_left NUMERIC
) AS $$
BEGIN
    RETURN QUERY
    SELECT
        m.id AS medicine_id,
        m.name AS medicine_name,
        m.dosage,
        m.stock_count AS current_stock,
        m.low_stock_threshold,
        COALESCE((
            SELECT COUNT(*)::INTEGER
            FROM mediremind.schedules s
            WHERE s.medicine_id = m.id AND s.is_active = TRUE AND s.deleted_at IS NULL
        ), 1) AS daily_intake_estimate,
        CASE
            WHEN m.stock_count <= 0 THEN 0.00
            ELSE ROUND(m.stock_count::NUMERIC / GREATEST(1, (
                SELECT COUNT(*)::NUMERIC
                FROM mediremind.schedules s
                WHERE s.medicine_id = m.id AND s.is_active = TRUE AND s.deleted_at IS NULL
            )), 1)
        END AS estimated_days_left
    FROM mediremind.medicines m
    WHERE m.user_id = p_user_id
      AND m.deleted_at IS NULL
      AND m.stock_count <= m.low_stock_threshold
    ORDER BY m.stock_count ASC;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION mediremind.fn_calculate_dependent_adherence_summary(
    p_caregiver_id INTEGER
)
RETURNS TABLE (
    dependent_id INTEGER,
    dependent_name VARCHAR(100),
    relationship VARCHAR(50),
    total_scheduled BIGINT,
    total_taken BIGINT,
    total_skipped BIGINT,
    adherence_rate NUMERIC
) AS $$
BEGIN
    RETURN QUERY
    SELECT
        d.id AS dependent_id,
        d.name AS dependent_name,
        d.relationship,
        COUNT(dl.id) AS total_scheduled,
        COUNT(dl.id) FILTER (WHERE dl.status = 'taken') AS total_taken,
        COUNT(dl.id) FILTER (WHERE dl.status = 'skipped') AS total_skipped,
        CASE
            WHEN COUNT(dl.id) = 0 THEN 100.00
            ELSE ROUND((COUNT(dl.id) FILTER (WHERE dl.status = 'taken')::NUMERIC / COUNT(dl.id)::NUMERIC) * 100, 2)
        END AS adherence_rate
    FROM mediremind.dependents d
    LEFT JOIN mediremind.dose_logs dl ON d.id = dl.dependent_id
    WHERE d.caregiver_id = p_caregiver_id
      AND d.deleted_at IS NULL
    GROUP BY d.id, d.name, d.relationship
    ORDER BY d.name ASC;
END;
$$ LANGUAGE plpgsql;

-- ====================================================================
-- 4. STORED PROCEDURES (7)
-- ====================================================================

CREATE OR REPLACE PROCEDURE mediremind.sp_mark_dose_taken(
    p_dose_log_id INTEGER,
    p_user_id INTEGER,
    p_notes TEXT DEFAULT NULL
)
LANGUAGE plpgsql AS $$
DECLARE
    v_med_id INTEGER;
    v_curr_status VARCHAR(20);
    v_stock INTEGER;
BEGIN
    SELECT medicine_id, status INTO v_med_id, v_curr_status
    FROM mediremind.dose_logs
    WHERE id = p_dose_log_id AND user_id = p_user_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Dose log record % not found or unauthorized for user %', p_dose_log_id, p_user_id;
    END IF;

    IF v_curr_status = 'skipped' THEN
        RAISE EXCEPTION 'State violation: Cannot directly mark a skipped dose as taken without an administrative reset.';
    END IF;

    SELECT stock_count INTO v_stock
    FROM mediremind.medicines
    WHERE id = v_med_id FOR UPDATE;

    IF v_stock < 1 THEN
        RAISE WARNING 'Stock count for medicine % is currently zero. Stock logged as depleted.', v_med_id;
    END IF;

    UPDATE mediremind.dose_logs
    SET status = 'taken',
        recorded_at = CURRENT_TIMESTAMP,
        notes = COALESCE(p_notes, notes),
        updated_at = CURRENT_TIMESTAMP
    WHERE id = p_dose_log_id;

    UPDATE mediremind.medicines
    SET stock_count = GREATEST(0, stock_count - 1),
        updated_at = CURRENT_TIMESTAMP
    WHERE id = v_med_id;
END;
$$;

CREATE OR REPLACE PROCEDURE mediremind.sp_auto_skip_overdue_doses(
    p_threshold_interval INTERVAL DEFAULT INTERVAL '4 hours'
)
LANGUAGE plpgsql AS $$
BEGIN
    UPDATE mediremind.dose_logs
    SET status = 'skipped',
        notes = CASE
            WHEN notes IS NULL OR notes = '' THEN 'System auto-skip: Overdue beyond grace window (' || p_threshold_interval::TEXT || ').'
            ELSE notes || ' [Auto-skipped: Overdue]'
        END,
        updated_at = CURRENT_TIMESTAMP
    WHERE status = 'pending'
      AND scheduled_time < (CURRENT_TIMESTAMP - p_threshold_interval);
END;
$$;

CREATE OR REPLACE PROCEDURE mediremind.sp_process_prescription_refill(
    p_medicine_id INTEGER,
    p_user_id INTEGER,
    p_refill_quantity INTEGER,
    p_unit_cost NUMERIC DEFAULT 0.00,
    p_pharmacy_name VARCHAR DEFAULT 'Local Pharmacy',
    p_notes TEXT DEFAULT NULL
)
LANGUAGE plpgsql AS $$
DECLARE
    v_exists BOOLEAN;
BEGIN
    SELECT EXISTS (
        SELECT 1 FROM mediremind.medicines
        WHERE id = p_medicine_id AND user_id = p_user_id AND deleted_at IS NULL
    ) INTO v_exists;

    IF NOT v_exists THEN
        RAISE EXCEPTION 'Medicine record % does not exist or access is unauthorized.', p_medicine_id;
    END IF;

    IF p_refill_quantity <= 0 THEN
        RAISE EXCEPTION 'Refill quantity must be greater than zero. Received: %', p_refill_quantity;
    END IF;

    INSERT INTO mediremind.refill_transactions (
        medicine_id, user_id, quantity, unit_cost, pharmacy_name, notes, transaction_status
    ) VALUES (
        p_medicine_id, p_user_id, p_refill_quantity, p_unit_cost, p_pharmacy_name, p_notes, 'completed'
    );

    UPDATE mediremind.medicines
    SET stock_count = stock_count + p_refill_quantity,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = p_medicine_id;
END;
$$;

CREATE OR REPLACE PROCEDURE mediremind.sp_assign_bulk_schedule_doses(
    p_schedule_id INTEGER,
    p_days_ahead INTEGER DEFAULT 7
)
LANGUAGE plpgsql AS $$
DECLARE
    v_sched RECORD;
    v_day_offset INTEGER;
    v_target_date DATE;
    v_time_text TEXT;
    v_time_val TIME;
    v_timestamp TIMESTAMPTZ;
    v_dose_times_arr JSONB;
BEGIN
    SELECT * INTO v_sched
    FROM mediremind.schedules
    WHERE id = p_schedule_id AND is_active = TRUE AND deleted_at IS NULL;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Schedule % not found or is currently inactive.', p_schedule_id;
    END IF;

    v_dose_times_arr := v_sched.dose_times::JSONB;

    FOR v_day_offset IN 0..p_days_ahead LOOP
        v_target_date := CURRENT_DATE + v_day_offset;

        IF v_sched.end_date IS NOT NULL AND v_target_date > v_sched.end_date THEN
            EXIT;
        END IF;

        IF jsonb_typeof(v_dose_times_arr) = 'array' THEN
            FOR v_time_text IN SELECT jsonb_array_elements_text(v_dose_times_arr) LOOP
                v_time_val := v_time_text::TIME;
                v_timestamp := (v_target_date || ' ' || v_time_val)::TIMESTAMPTZ;

                INSERT INTO mediremind.dose_logs (
                    schedule_id, medicine_id, user_id, dependent_id, scheduled_time, status
                )
                SELECT v_sched.id, v_sched.medicine_id, v_sched.user_id, v_sched.dependent_id, v_timestamp, 'pending'
                WHERE NOT EXISTS (
                    SELECT 1 FROM mediremind.dose_logs
                    WHERE schedule_id = v_sched.id AND scheduled_time = v_timestamp
                );
            END LOOP;
        END IF;
    END LOOP;
END;
$$;

CREATE OR REPLACE PROCEDURE mediremind.sp_archive_inactive_schedules(
    p_user_id INTEGER,
    p_cutoff_date DATE DEFAULT CURRENT_DATE
)
LANGUAGE plpgsql AS $$
BEGIN
    UPDATE mediremind.schedules
    SET is_active = FALSE,
        deleted_at = CURRENT_TIMESTAMP,
        updated_at = CURRENT_TIMESTAMP
    WHERE user_id = p_user_id
      AND is_active = TRUE
      AND end_date IS NOT NULL
      AND end_date < p_cutoff_date;

    UPDATE mediremind.dose_logs dl
    SET status = 'skipped',
        notes = 'Cancelled due to prescription regimen completion / schedule archival.',
        updated_at = CURRENT_TIMESTAMP
    FROM mediremind.schedules s
    WHERE dl.schedule_id = s.id
      AND s.user_id = p_user_id
      AND s.is_active = FALSE
      AND dl.status = 'pending'
      AND dl.scheduled_time > CURRENT_TIMESTAMP;
END;
$$;

CREATE OR REPLACE PROCEDURE mediremind.sp_soft_delete_medicine(
    p_medicine_id INTEGER,
    p_user_id INTEGER
)
LANGUAGE plpgsql AS $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM mediremind.medicines
        WHERE id = p_medicine_id AND user_id = p_user_id AND deleted_at IS NULL
    ) THEN
        RAISE EXCEPTION 'Medicine record % not found, unauthorized, or already soft-deleted.', p_medicine_id;
    END IF;

    UPDATE mediremind.medicines
    SET deleted_at = CURRENT_TIMESTAMP,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = p_medicine_id;

    UPDATE mediremind.schedules
    SET is_active = FALSE,
        deleted_at = CURRENT_TIMESTAMP,
        updated_at = CURRENT_TIMESTAMP
    WHERE medicine_id = p_medicine_id AND is_active = TRUE;

    UPDATE mediremind.dose_logs
    SET status = 'skipped',
        notes = 'Cancelled: Prescription medicine soft-deleted/archived.',
        updated_at = CURRENT_TIMESTAMP
    WHERE medicine_id = p_medicine_id
      AND status = 'pending'
      AND scheduled_time > CURRENT_TIMESTAMP;
END;
$$;

CREATE OR REPLACE PROCEDURE mediremind.sp_soft_delete_user(
    p_user_id INTEGER
)
LANGUAGE plpgsql AS $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM mediremind.users
        WHERE id = p_user_id AND deleted_at IS NULL
    ) THEN
        RAISE EXCEPTION 'User account % not found or already deactivated.', p_user_id;
    END IF;

    UPDATE mediremind.users
    SET deleted_at = CURRENT_TIMESTAMP,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = p_user_id;

    UPDATE mediremind.schedules
    SET is_active = FALSE,
        deleted_at = CURRENT_TIMESTAMP,
        updated_at = CURRENT_TIMESTAMP
    WHERE user_id = p_user_id AND is_active = TRUE;

    UPDATE mediremind.medicines
    SET deleted_at = CURRENT_TIMESTAMP,
        updated_at = CURRENT_TIMESTAMP
    WHERE user_id = p_user_id AND deleted_at IS NULL;
END;
$$;

-- ====================================================================
-- 5. TRIGGERS & TRIGGER FUNCTIONS
-- ====================================================================

CREATE OR REPLACE FUNCTION mediremind.trg_fn_update_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_update_timestamp_users
BEFORE UPDATE ON mediremind.users
FOR EACH ROW EXECUTE FUNCTION mediremind.trg_fn_update_timestamp();

CREATE TRIGGER trg_update_timestamp_dependents
BEFORE UPDATE ON mediremind.dependents
FOR EACH ROW EXECUTE FUNCTION mediremind.trg_fn_update_timestamp();

CREATE TRIGGER trg_update_timestamp_medicines
BEFORE UPDATE ON mediremind.medicines
FOR EACH ROW EXECUTE FUNCTION mediremind.trg_fn_update_timestamp();

CREATE TRIGGER trg_update_timestamp_schedules
BEFORE UPDATE ON mediremind.schedules
FOR EACH ROW EXECUTE FUNCTION mediremind.trg_fn_update_timestamp();

CREATE TRIGGER trg_update_timestamp_dose_logs
BEFORE UPDATE ON mediremind.dose_logs
FOR EACH ROW EXECUTE FUNCTION mediremind.trg_fn_update_timestamp();

CREATE OR REPLACE FUNCTION mediremind.trg_fn_prevent_duplicate_medicine()
RETURNS TRIGGER AS $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM mediremind.medicines
        WHERE user_id = NEW.user_id
          AND (dependent_id IS NOT DISTINCT FROM NEW.dependent_id)
          AND LOWER(TRIM(name)) = LOWER(TRIM(NEW.name))
          AND LOWER(TRIM(dosage)) = LOWER(TRIM(NEW.dosage))
          AND form = NEW.form
          AND color = NEW.color
          AND deleted_at IS NULL
          AND id != COALESCE(NEW.id, 0)
    ) THEN
        RAISE EXCEPTION 'A medicine record with identical name, dosage, form, and color already exists.'
            USING ERRCODE = 'unique_violation';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_prevent_duplicate_medicine
BEFORE INSERT OR UPDATE ON mediremind.medicines
FOR EACH ROW EXECUTE FUNCTION mediremind.trg_fn_prevent_duplicate_medicine();

CREATE OR REPLACE FUNCTION mediremind.trg_fn_prevent_duplicate_dependent()
RETURNS TRIGGER AS $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM mediremind.dependents
        WHERE caregiver_id = NEW.caregiver_id
          AND LOWER(TRIM(name)) = LOWER(TRIM(NEW.name))
          AND deleted_at IS NULL
          AND id != COALESCE(NEW.id, 0)
    ) THEN
        RAISE EXCEPTION 'A dependent with this name is already registered under your caregiver account.'
            USING ERRCODE = 'unique_violation';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_prevent_duplicate_dependent
BEFORE INSERT OR UPDATE ON mediremind.dependents
FOR EACH ROW EXECUTE FUNCTION mediremind.trg_fn_prevent_duplicate_dependent();

CREATE OR REPLACE FUNCTION mediremind.trg_fn_prevent_duplicate_schedule()
RETURNS TRIGGER AS $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM mediremind.schedules
        WHERE medicine_id = NEW.medicine_id
          AND user_id = NEW.user_id
          AND (dependent_id IS NOT DISTINCT FROM NEW.dependent_id)
          AND frequency_type = NEW.frequency_type
          AND start_date = NEW.start_date
          AND dose_times = NEW.dose_times
          AND is_active = TRUE
          AND deleted_at IS NULL
          AND id != COALESCE(NEW.id, 0)
    ) THEN
        RAISE EXCEPTION 'An identical medication routine schedule already exists for this medicine.'
            USING ERRCODE = 'unique_violation';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_prevent_duplicate_schedule
BEFORE INSERT OR UPDATE ON mediremind.schedules
FOR EACH ROW EXECUTE FUNCTION mediremind.trg_fn_prevent_duplicate_schedule();

CREATE OR REPLACE FUNCTION mediremind.trg_fn_guard_dose_log_status()
RETURNS TRIGGER AS $$
BEGIN
    IF OLD.status = 'skipped' AND NEW.status = 'taken' THEN
        IF NEW.notes IS NULL OR POSITION('[RESET]' IN NEW.notes) = 0 THEN
            RAISE EXCEPTION 'Status guard lock: Doses logged as skipped cannot be modified to taken without explicit reset.'
                USING ERRCODE = 'check_violation';
        END IF;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_guard_dose_log_status
BEFORE UPDATE ON mediremind.dose_logs
FOR EACH ROW EXECUTE FUNCTION mediremind.trg_fn_guard_dose_log_status();

CREATE OR REPLACE FUNCTION mediremind.trg_fn_audit_log_changes()
RETURNS TRIGGER AS $$
DECLARE
    v_rec_id INTEGER;
    v_user_id INTEGER := NULL;
BEGIN
    IF TG_OP = 'DELETE' THEN
        v_rec_id := OLD.id;
        IF TG_TABLE_NAME IN ('medicines', 'schedules', 'dose_logs', 'refill_transactions') THEN
            v_user_id := OLD.user_id;
        END IF;
        INSERT INTO mediremind.audit_logs (
            table_name, record_id, action, changed_by, old_values, new_values
        ) VALUES (
            TG_TABLE_NAME, v_rec_id, 'DELETE', v_user_id, to_jsonb(OLD), NULL
        );
        RETURN OLD;
    ELSIF TG_OP = 'UPDATE' THEN
        v_rec_id := NEW.id;
        IF TG_TABLE_NAME IN ('medicines', 'schedules', 'dose_logs', 'refill_transactions') THEN
            v_user_id := NEW.user_id;
        END IF;
        INSERT INTO mediremind.audit_logs (
            table_name, record_id, action, changed_by, old_values, new_values
        ) VALUES (
            TG_TABLE_NAME, v_rec_id, 'UPDATE', v_user_id, to_jsonb(OLD), to_jsonb(NEW)
        );
        RETURN NEW;
    ELSIF TG_OP = 'INSERT' THEN
        v_rec_id := NEW.id;
        IF TG_TABLE_NAME IN ('medicines', 'schedules', 'dose_logs', 'refill_transactions') THEN
            v_user_id := NEW.user_id;
        END IF;
        INSERT INTO mediremind.audit_logs (
            table_name, record_id, action, changed_by, old_values, new_values
        ) VALUES (
            TG_TABLE_NAME, v_rec_id, 'INSERT', v_user_id, NULL, to_jsonb(NEW)
        );
        RETURN NEW;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_audit_medicines
AFTER INSERT OR UPDATE OR DELETE ON mediremind.medicines
FOR EACH ROW EXECUTE FUNCTION mediremind.trg_fn_audit_log_changes();

CREATE TRIGGER trg_audit_schedules
AFTER INSERT OR UPDATE OR DELETE ON mediremind.schedules
FOR EACH ROW EXECUTE FUNCTION mediremind.trg_fn_audit_log_changes();

CREATE TRIGGER trg_audit_dose_logs
AFTER INSERT OR UPDATE OR DELETE ON mediremind.dose_logs
FOR EACH ROW EXECUTE FUNCTION mediremind.trg_fn_audit_log_changes();

CREATE TRIGGER trg_audit_refill_transactions
AFTER INSERT OR UPDATE OR DELETE ON mediremind.refill_transactions
FOR EACH ROW EXECUTE FUNCTION mediremind.trg_fn_audit_log_changes();

CREATE OR REPLACE FUNCTION mediremind.trg_fn_prevent_hard_delete()
RETURNS TRIGGER AS $$
BEGIN
    RAISE EXCEPTION
        'Hard DELETE operation is strictly prohibited on clinical table "%" for medical compliance and audit integrity. Please perform a soft-delete by setting deleted_at = CURRENT_TIMESTAMP or executing sp_soft_delete_medicine().',
        TG_TABLE_NAME
        USING ERRCODE = 'restrict_violation';
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_prevent_hard_delete_medicines
BEFORE DELETE ON mediremind.medicines
FOR EACH ROW EXECUTE FUNCTION mediremind.trg_fn_prevent_hard_delete();

CREATE TRIGGER trg_prevent_hard_delete_users
BEFORE DELETE ON mediremind.users
FOR EACH ROW EXECUTE FUNCTION mediremind.trg_fn_prevent_hard_delete();

-- ====================================================================
-- 6. DATABASE VIEWS (5)
-- ====================================================================

CREATE OR REPLACE VIEW mediremind.vw_daily_due_doses AS
SELECT
    dl.id AS dose_log_id,
    dl.user_id,
    u.name AS patient_name,
    dl.dependent_id,
    dep.name AS dependent_name,
    m.id AS medicine_id,
    m.name AS medicine_name,
    m.dosage,
    m.form,
    m.color,
    m.icon,
    m.instructions,
    s.id AS schedule_id,
    s.meal_timing,
    dl.scheduled_time,
    dl.status,
    dl.recorded_at,
    dl.notes
FROM mediremind.dose_logs dl
JOIN mediremind.medicines m ON dl.medicine_id = m.id
JOIN mediremind.users u ON dl.user_id = u.id
LEFT JOIN mediremind.dependents dep ON dl.dependent_id = dep.id
LEFT JOIN mediremind.schedules s ON dl.schedule_id = s.id
WHERE m.deleted_at IS NULL
  AND u.deleted_at IS NULL
  AND dl.scheduled_time >= CURRENT_DATE::TIMESTAMPTZ
  AND dl.scheduled_time < (CURRENT_DATE + INTERVAL '1 day')::TIMESTAMPTZ;

CREATE OR REPLACE VIEW mediremind.vw_low_stock_prescriptions AS
SELECT
    m.id AS medicine_id,
    m.user_id,
    u.name AS patient_name,
    u.phone AS patient_contact,
    m.dependent_id,
    dep.name AS dependent_name,
    m.name AS medicine_name,
    m.dosage,
    m.stock_count,
    m.low_stock_threshold,
    (m.low_stock_threshold - m.stock_count) AS units_deficit,
    CASE
        WHEN m.stock_count = 0 THEN 'OUT_OF_STOCK'
        WHEN m.stock_count <= (m.low_stock_threshold / 2) THEN 'CRITICAL'
        ELSE 'WARNING'
    END AS alert_severity,
    m.updated_at AS last_updated
FROM mediremind.medicines m
JOIN mediremind.users u ON m.user_id = u.id
LEFT JOIN mediremind.dependents dep ON m.dependent_id = dep.id
WHERE m.stock_count <= m.low_stock_threshold
  AND m.deleted_at IS NULL;

CREATE OR REPLACE VIEW mediremind.vw_patient_adherence_overview AS
SELECT
    u.id AS user_id,
    u.name AS patient_name,
    u.email,
    COUNT(dl.id) AS total_doses_scheduled,
    COUNT(dl.id) FILTER (WHERE dl.status = 'taken') AS doses_taken,
    COUNT(dl.id) FILTER (WHERE dl.status = 'skipped') AS doses_skipped,
    COUNT(dl.id) FILTER (WHERE dl.status = 'pending') AS doses_pending,
    CASE
        WHEN COUNT(dl.id) = 0 THEN 100.00
        ELSE ROUND((COUNT(dl.id) FILTER (WHERE dl.status = 'taken')::NUMERIC / COUNT(dl.id)::NUMERIC) * 100, 2)
    END AS adherence_percentage,
    CASE
        WHEN COUNT(dl.id) = 0 THEN 'NO_DATA'
        WHEN (COUNT(dl.id) FILTER (WHERE dl.status = 'taken')::NUMERIC / COUNT(dl.id)::NUMERIC) >= 0.85 THEN 'EXCELLENT'
        WHEN (COUNT(dl.id) FILTER (WHERE dl.status = 'taken')::NUMERIC / COUNT(dl.id)::NUMERIC) >= 0.70 THEN 'MODERATE'
        ELSE 'POOR'
    END AS compliance_tier
FROM mediremind.users u
LEFT JOIN mediremind.dose_logs dl ON u.id = dl.user_id
WHERE u.role = 'patient' AND u.deleted_at IS NULL
GROUP BY u.id, u.name, u.email;

CREATE OR REPLACE VIEW mediremind.vw_caregiver_dependent_status AS
SELECT
    c.id AS caregiver_id,
    c.name AS caregiver_name,
    c.phone AS caregiver_phone,
    d.id AS dependent_id,
    d.name AS dependent_name,
    d.relationship,
    d.emergency_contact,
    COUNT(DISTINCT m.id) AS total_active_medicines,
    COUNT(dl.id) FILTER (WHERE dl.status = 'pending' AND dl.scheduled_time < CURRENT_TIMESTAMP) AS overdue_doses_count,
    CASE
        WHEN COUNT(dl.id) = 0 THEN 100.00
        ELSE ROUND((COUNT(dl.id) FILTER (WHERE dl.status = 'taken')::NUMERIC / COUNT(dl.id)::NUMERIC) * 100, 2)
    END AS dependent_adherence_rate
FROM mediremind.users c
JOIN mediremind.dependents d ON c.id = d.caregiver_id
LEFT JOIN mediremind.medicines m ON d.id = m.dependent_id AND m.deleted_at IS NULL
LEFT JOIN mediremind.dose_logs dl ON d.id = dl.dependent_id
WHERE c.role = 'caregiver' AND d.deleted_at IS NULL
GROUP BY c.id, c.name, c.phone, d.id, d.name, d.relationship, d.emergency_contact;

CREATE OR REPLACE VIEW mediremind.vw_audit_activity_trail AS
SELECT
    al.id AS audit_id,
    al.created_at AS activity_timestamp,
    al.action,
    al.table_name,
    al.record_id,
    al.changed_by AS user_id,
    COALESCE(u.name, 'SYSTEM/SERVICE') AS performed_by_name,
    COALESCE(u.role, 'SYSTEM') AS performer_role,
    al.ip_address,
    al.old_values,
    al.new_values
FROM mediremind.audit_logs al
LEFT JOIN mediremind.users u ON al.changed_by = u.id
ORDER BY al.created_at DESC;

-- ====================================================================
-- 7. SEED DATA (USERS, DEPENDENTS, MEDICINES, SCHEDULES)
-- ====================================================================

INSERT INTO mediremind.users (id, name, email, password_hash, role, phone) VALUES
(1, 'Maria Elena Santos', 'patient@mediremind.com', '$2b$10$wK1bYnqyWd7b4vHsp1yFf.bX4k92m3P9F/JqY2oE8LgW6Vn4G4G3G', 'patient', '+63 917 123 4567'),
(2, 'Francis Empil (Caregiver)', 'caregiver@mediremind.com', '$2b$10$wK1bYnqyWd7b4vHsp1yFf.bX4k92m3P9F/JqY2oE8LgW6Vn4G4G3G', 'caregiver', '+63 920 987 6543');

INSERT INTO mediremind.dependents (id, caregiver_id, name, relationship, custom_relationship, email, age, address, date_of_birth, emergency_contact, notes) VALUES
(1, 2, 'Grandmother Rosa (78y/o)', 'Grandmother', NULL, 'rosa.santos@gmail.com', 78, 'Barangay Lahug, Cebu City', '1948-04-12', '+63 917 555 1234', 'Chronic hypertension and type 2 diabetes management.'),
(2, 2, 'Timmy Santos (9y/o)', 'Child', 'Son', 'timmy.caregiver@gmail.com', 9, 'Barangay Lahug, Cebu City', '2017-08-20', '+63 917 555 5678', 'Childhood asthma and seasonal allergies.');

INSERT INTO mediremind.medicines (id, user_id, dependent_id, name, dosage, form, instructions, stock_count, low_stock_threshold, color, shape, icon) VALUES
(1, 1, NULL, 'Metformin', '500 mg', 'tablet', 'Take with food to reduce stomach upset', 36, 10, '#0284c7', 'oval', 'pill'),
(2, 1, NULL, 'Lisinopril', '10 mg', 'tablet', 'Take every morning with a full glass of water', 22, 7, '#10b981', 'round', 'pill'),
(3, 1, NULL, 'Atorvastatin', '20 mg', 'tablet', 'Take once daily in the evening / bedtime', 14, 5, '#8b5cf6', 'oval', 'pill'),
(4, 1, NULL, 'Vitamin D3', '1000 IU', 'capsule', 'Take once daily with breakfast for bone health', 48, 10, '#f59e0b', 'capsule', 'capsule');

INSERT INTO mediremind.medicines (id, user_id, dependent_id, name, dosage, form, instructions, stock_count, low_stock_threshold, color, shape, icon) VALUES
(5, 2, 1, 'Amlodipine', '5 mg', 'tablet', 'Take in the morning for blood pressure control', 20, 7, '#06b6d4', 'round', 'pill');

INSERT INTO mediremind.schedules (id, medicine_id, user_id, dependent_id, frequency_type, frequency_value, dose_times, meal_timing, start_date, end_date, is_active) VALUES
(1, 1, 1, NULL, 'daily', '1', '["08:00", "19:00"]', 'with_meal', '2026-09-01', NULL, TRUE),
(2, 2, 1, NULL, 'daily', '1', '["08:00"]', 'before_meal', '2026-09-01', NULL, TRUE),
(3, 3, 1, NULL, 'daily', '1', '["21:00"]', 'after_meal', '2026-09-01', NULL, TRUE),
(4, 4, 1, NULL, 'daily', '1', '["08:00"]', 'with_meal', '2026-09-01', NULL, TRUE),
(5, 5, 2, 1, 'daily', '1', '["09:00"]', 'with_meal', '2026-09-01', NULL, TRUE);

SELECT setval('mediremind.users_id_seq', (SELECT MAX(id) FROM mediremind.users));
SELECT setval('mediremind.dependents_id_seq', (SELECT MAX(id) FROM mediremind.dependents));
SELECT setval('mediremind.medicines_id_seq', (SELECT MAX(id) FROM mediremind.medicines));
SELECT setval('mediremind.schedules_id_seq', (SELECT MAX(id) FROM mediremind.schedules));
