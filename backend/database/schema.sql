BEGIN;

-- 1. Пайдаланушылар
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    full_name VARCHAR(150) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role VARCHAR(20) NOT NULL
        CHECK (role IN ('advisor', 'student')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Академиялық топтар
CREATE TABLE IF NOT EXISTS groups (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    specialty VARCHAR(150),
    course INTEGER CHECK (course BETWEEN 1 AND 6),
    advisor_id INTEGER REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Студенттер
CREATE TABLE IF NOT EXISTS students (
    id SERIAL PRIMARY KEY,
    user_id INTEGER UNIQUE REFERENCES users(id),
    student_number VARCHAR(50) UNIQUE NOT NULL,
    full_name VARCHAR(150) NOT NULL,
    email VARCHAR(150),
    group_id INTEGER REFERENCES groups(id),
    gpa NUMERIC(3,2) DEFAULT 0
        CHECK (gpa BETWEEN 0 AND 4),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. Пәндер
CREATE TABLE IF NOT EXISTS subjects (
    id SERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    credits INTEGER CHECK (credits > 0),
    semester INTEGER CHECK (semester > 0)
);

-- 5. Бағалар журналы
CREATE TABLE IF NOT EXISTS grades (
    id SERIAL PRIMARY KEY,
    student_id INTEGER NOT NULL
        REFERENCES students(id) ON DELETE CASCADE,
    subject_id INTEGER NOT NULL
        REFERENCES subjects(id),
    grade NUMERIC(5,2) NOT NULL
        CHECK (grade BETWEEN 0 AND 100),
    grade_type VARCHAR(50),
    grade_date DATE DEFAULT CURRENT_DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 6. Сабаққа қатысу
CREATE TABLE IF NOT EXISTS attendance (
    id SERIAL PRIMARY KEY,
    student_id INTEGER NOT NULL
        REFERENCES students(id) ON DELETE CASCADE,
    subject_id INTEGER NOT NULL
        REFERENCES subjects(id),
    lesson_date DATE NOT NULL,
    status VARCHAR(20) NOT NULL
        CHECK (status IN (
            'present', 'absent', 'late', 'excused'
        )),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 7. Академиялық тәуекел
CREATE TABLE IF NOT EXISTS risk_assessments (
    id SERIAL PRIMARY KEY,
    student_id INTEGER NOT NULL
        REFERENCES students(id) ON DELETE CASCADE,
    risk_score NUMERIC(5,2)
        CHECK (risk_score BETWEEN 0 AND 100),
    risk_level VARCHAR(20) DEFAULT 'unknown'
        CHECK (risk_level IN (
            'high', 'medium', 'low', 'unknown'
        )),
    reasons JSONB DEFAULT '[]'::jsonb,
    recommendations TEXT,
    calculated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 8. Excel файлдарының тарихы
CREATE TABLE IF NOT EXISTS excel_imports (
    id SERIAL PRIMARY KEY,
    advisor_id INTEGER NOT NULL REFERENCES users(id),
    group_id INTEGER NOT NULL REFERENCES groups(id),
    file_name VARCHAR(255) NOT NULL,
    total_rows INTEGER DEFAULT 0,
    imported_rows INTEGER DEFAULT 0,
    status VARCHAR(20) DEFAULT 'pending'
        CHECK (status IN (
            'pending', 'completed', 'failed'
        )),
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 9. Хабарламалар
CREATE TABLE IF NOT EXISTS notifications (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL
        REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(150) NOT NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

COMMIT;