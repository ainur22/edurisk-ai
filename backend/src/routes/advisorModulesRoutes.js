const express = require('express');
const pool = require('../../db');
const { authenticate, authorize } = require('../middleware/authMiddleware');
const router = express.Router();
const advisor = [authenticate, authorize('advisor')];
const student = [authenticate, authorize('student')];
const safe = fn => async (req, res, next) => {
  try { await fn(req, res); } catch (e) { next(e); }
};
const validId = value => {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 && n <= 2147483647;
};
const clean = (value, max) => typeof value === 'string' &&
  value.trim() && value.trim().length <= max ? value.trim() : null;
const dateValid = value => {
  if (value == null || value === '') return true;
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(value + 'T00:00:00Z');
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value && value.slice(0,4) !== '0000';
};
const fail = (res, status, message) => res.status(status).json({ success: false, message });

router.get('/messages', ...advisor, safe(async (req, res) => {
  const result = await pool.query(`
    SELECT m.id, m.student_id AS "studentId", s.full_name AS "fullName",
      m.title, m.body, m.created_at AS "createdAt",
      (m.recipient_user_id IS NOT NULL AND m.recipient_user_id = s.user_id
        AND EXISTS (SELECT 1 FROM users u WHERE u.id=s.user_id AND u.role='student')) IS TRUE AS "hasRecipient"
    FROM advisor_messages m
    JOIN students s ON s.id=m.student_id AND s.advisor_id=m.advisor_id
    WHERE m.advisor_id=$1 ORDER BY m.created_at DESC, m.id DESC
  `, [req.user.id]);
  res.json({ success: true, messages: result.rows });
}));

router.post('/messages', ...advisor, safe(async (req, res) => {
  const { studentId } = req.body || {};
  const title = clean(req.body?.title, 150);
  const body = clean(req.body?.body, 2000);
  if (!validId(studentId) || !title || !body)
    return fail(res, 400, 'Студентті таңдаңыз және хабарламаны дұрыс толтырыңыз');
  const result = await pool.query(`
    INSERT INTO advisor_messages (advisor_id, student_id, title, body, recipient_user_id)
    SELECT s.advisor_id, s.id, $3, $4, u.id
    FROM students s LEFT JOIN users u ON u.id=s.user_id AND u.role='student'
    WHERE s.advisor_id=$1 AND s.id=$2
    RETURNING id, (recipient_user_id IS NOT NULL) AS "hasRecipient"
  `, [req.user.id, Number(studentId), title, body]);
  if (!result.rowCount) return fail(res, 404, 'Студент табылмады');
  res.status(201).json({ success: true, message: 'Хабарлама сақталды', ...result.rows[0] });
}));

// Only authenticated students with an existing account link can read these messages.
// A message created before a link exists remains an advisor-only note.
router.get('/inbox', ...student, safe(async (req, res) => {
  const result = await pool.query(`
    SELECT m.id, m.title, m.body, m.created_at AS "createdAt", u.full_name AS "advisorName"
    FROM advisor_messages m
    JOIN students s ON s.id=m.student_id AND s.advisor_id=m.advisor_id
    JOIN users u ON u.id=m.advisor_id
    WHERE s.user_id=$1 AND m.recipient_user_id=$1
    ORDER BY m.created_at DESC, m.id DESC
  `, [req.user.id]);
  res.json({ success: true, messages: result.rows });
}));

router.get('/support', ...advisor, safe(async (req, res) => {
  const result = await pool.query(`
    SELECT p.id, p.student_id AS "studentId", s.full_name AS "fullName",
      p.title, p.description, p.due_date::text AS "dueDate", p.status,
      p.created_at AS "createdAt", p.updated_at AS "updatedAt"
    FROM advisor_support_measures p
    JOIN students s ON s.id=p.student_id AND s.advisor_id=p.advisor_id
    WHERE p.advisor_id=$1 ORDER BY p.created_at DESC, p.id DESC
  `, [req.user.id]);
  res.json({ success: true, measures: result.rows });
}));

router.post('/support', ...advisor, safe(async (req, res) => {
  const { studentId, dueDate } = req.body || {};
  const title = clean(req.body?.title, 150);
  const description = clean(req.body?.description, 2000);
  if (!validId(studentId) || !title || !description || !dateValid(dueDate))
    return fail(res, 400, 'Студентті, атауды, сипаттаманы және күнді дұрыс енгізіңіз');
  const result = await pool.query(`
    INSERT INTO advisor_support_measures (advisor_id, student_id, title, description, due_date)
    SELECT s.advisor_id, s.id, $3, $4, $5::date
    FROM students s WHERE s.advisor_id=$1 AND s.id=$2
    RETURNING id
  `, [req.user.id, Number(studentId), title, description, dueDate || null]);
  if (!result.rowCount) return fail(res, 404, 'Студент табылмады');
  res.status(201).json({ success: true, message: 'Қолдау жоспары сақталды', id: result.rows[0].id });
}));

router.patch('/support/:id', ...advisor, safe(async (req, res) => {
  const status = req.body?.status;
  if (!validId(req.params.id) || !['planned','in_progress','completed'].includes(status))
    return fail(res, 400, 'Мәртебе дұрыс емес');
  const result = await pool.query(`
    UPDATE advisor_support_measures SET status=$3, updated_at=NOW()
    WHERE id=$2 AND advisor_id=$1 RETURNING id, status
  `, [req.user.id, Number(req.params.id), status]);
  if (!result.rowCount) return fail(res, 404, 'Қолдау жоспары табылмады');
  res.json({ success: true, message: 'Мәртебе өзгертілді', ...result.rows[0] });
}));

module.exports = router;
