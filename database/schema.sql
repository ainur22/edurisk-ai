-- EduRisk AI
-- PostgreSQL Database Schema

BEGIN;

-- 1. Пайдаланушылар
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role VARCHAR(20) NOT NULL
        CHECK (role IN ('advisor', 'student')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Академиялық топтар
CREATE TABLE IF NOT EXISTS groups (
    id SERIAL PRIMARY KEY,
    advisor_id INTEGER NOT NULL REFERENCES users(id),
    name VARCHAR(100) NOT NULL,
    specialty VARCHAR(255),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (advisor_id, name),
    UNIQUE (id, advisor_id)
);

-- 3. Excel файлдарын жүктеу тарихы
CREATE TABLE IF NOT EXISTS uploads (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id),
    file_name VARCHAR(255) NOT NULL,
    status VARCHAR(20) DEFAULT 'pending'
        CHECK (status IN (
            'pending', 'processing', 'completed', 'failed'
        )),
    uploaded_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (id, user_id)
);

-- 4. Студенттер
CREATE TABLE IF NOT EXISTS students (
    id SERIAL PRIMARY KEY,
    advisor_id INTEGER NOT NULL REFERENCES users(id),
    user_id INTEGER UNIQUE REFERENCES users(id),
    upload_id INTEGER,
    group_id INTEGER NOT NULL,
    student_code VARCHAR(100) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    specialty VARCHAR(255),
    course INTEGER CHECK (course > 0),
    gpa NUMERIC(3,2) CHECK (gpa BETWEEN 0 AND 4),
    created_at TIMESTAMPTZ DEFAULT NOW(),

    UNIQUE (advisor_id, student_code),
    UNIQUE (id, advisor_id),

    FOREIGN KEY (group_id, advisor_id)
        REFERENCES groups(id, advisor_id),

    FOREIGN KEY (upload_id, advisor_id)
        REFERENCES uploads(id, user_id)
);

-- 5. Оқу пәндері
CREATE TABLE IF NOT EXISTS subjects (
    id SERIAL PRIMARY KEY,
    advisor_id INTEGER NOT NULL REFERENCES users(id),
    name VARCHAR(255) NOT NULL,
    credits INTEGER CHECK (credits > 0),
    semester INTEGER NOT NULL CHECK (semester > 0),

    UNIQUE (advisor_id, name, semester),
    UNIQUE (id, advisor_id)
);

-- 6. Студенттердің бағалары
CREATE TABLE IF NOT EXISTS grades (
    id SERIAL PRIMARY KEY,
    advisor_id INTEGER NOT NULL REFERENCES users(id),
    student_id INTEGER NOT NULL,
    subject_id INTEGER NOT NULL,
    upload_id INTEGER,
    grade NUMERIC(5,2) NOT NULL
        CHECK (grade BETWEEN 0 AND 100),
    assessment_type VARCHAR(100) NOT NULL,
    grade_date DATE DEFAULT CURRENT_DATE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),

    FOREIGN KEY (student_id, advisor_id)
        REFERENCES students(id, advisor_id),

    FOREIGN KEY (subject_id, advisor_id)
        REFERENCES subjects(id, advisor_id),

    FOREIGN KEY (upload_id, advisor_id)
        REFERENCES uploads(id, user_id)
);

-- 7. Сабаққа қатысу
CREATE TABLE IF NOT EXISTS attendance (
    id SERIAL PRIMARY KEY,
    advisor_id INTEGER NOT NULL REFERENCES users(id),
    student_id INTEGER NOT NULL,
    subject_id INTEGER NOT NULL,
    upload_id INTEGER,
    lesson_date DATE NOT NULL,
    lesson_number INTEGER NOT NULL DEFAULT 1
        CHECK (lesson_number > 0),
    status VARCHAR(20) NOT NULL
        CHECK (status IN (
            'present', 'absent', 'late', 'excused'
        )),
    created_at TIMESTAMPTZ DEFAULT NOW(),

    UNIQUE (
        student_id,
        subject_id,
        lesson_date,
        lesson_number
    ),

    FOREIGN KEY (student_id, advisor_id)
        REFERENCES students(id, advisor_id),

    FOREIGN KEY (subject_id, advisor_id)
        REFERENCES subjects(id, advisor_id),

    FOREIGN KEY (upload_id, advisor_id)
        REFERENCES uploads(id, user_id)
);

-- 8. Академиялық тәуекелдер
CREATE TABLE IF NOT EXISTS risks (
    id SERIAL PRIMARY KEY,
    advisor_id INTEGER NOT NULL REFERENCES users(id),
    student_id INTEGER NOT NULL,
    risk_level VARCHAR(20) NOT NULL DEFAULT 'unknown'
        CHECK (risk_level IN (
            'high', 'medium', 'low', 'unknown'
        )),
    risk_score NUMERIC(5,2)
        CHECK (risk_score BETWEEN 0 AND 100),
    risk_factors JSONB NOT NULL DEFAULT '[]'::JSONB,
    recommendation TEXT,
    calculated_at TIMESTAMPTZ DEFAULT NOW(),

    FOREIGN KEY (student_id, advisor_id)
        REFERENCES students(id, advisor_id)
);

-- Индекстер
CREATE INDEX IF NOT EXISTS idx_students_advisor
    ON students(advisor_id);

CREATE INDEX IF NOT EXISTS idx_students_group
    ON students(group_id);

CREATE INDEX IF NOT EXISTS idx_grades_student
    ON grades(student_id);

CREATE INDEX IF NOT EXISTS idx_attendance_student
    ON attendance(student_id);

CREATE INDEX IF NOT EXISTS idx_risks_student
    ON risks(student_id, calculated_at DESC, id DESC);

CREATE INDEX IF NOT EXISTS idx_uploads_user
    ON uploads(user_id);

COMMIT;