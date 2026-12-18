import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import Card from '../../components/ui/Card'
import Badge from '../../components/ui/Badge'
import EmptyState from '../../components/ui/EmptyState'
import LoadingState from '../../components/ui/LoadingState'
import useApiData from '../../services/useApiData'
import api from '../../services/api'
import './AdvisorModules.css'

const labels = { high: 'Жоғары', medium: 'Орташа', low: 'Төмен', unknown: 'Анықталмаған' }
const levels = Object.keys(labels)
const priorities = { high: 0, medium: 1, low: 2, unknown: 3 }
const statusLabels = { planned: 'Жоспарланған', in_progress: 'Орындалуда', completed: 'Аяқталды' }
const number = (v, digits = 2) => v == null || v === '' || !Number.isFinite(Number(v)) ? '—' : Number(v).toFixed(digits)
const average = (rows, key) => {
  const values = rows.map(r => r[key]).filter(v => v != null && v !== '' && Number.isFinite(Number(v))).map(Number)
  return values.length ? values.reduce((sum, v) => sum + v, 0) / values.length : null
}
const percentage = v => v == null ? '—' : number(v, 1) + '%'
const risk = s => levels.includes(s.riskLevel) ? s.riskLevel : 'unknown'
const ordered = rows => [...rows].sort((a, b) => priorities[risk(a)] - priorities[risk(b)] || (b.riskScore ?? -1) - (a.riskScore ?? -1) || (a.gpa ?? 5) - (b.gpa ?? 5))
const count = (rows, level) => rows.filter(s => risk(s) === level).length
const factors = s => Array.isArray(s.riskFactors) && s.riskFactors.length ? s.riskFactors.map(String).join(' · ') : 'Себептер көрсетілмеген'
const errorText = e => e.response?.data?.message || 'Сұранысты орындау мүмкін болмады'
const dateText = v => v ? new Date(v).toLocaleDateString('kk-KZ') : '—'

function Page({ title, subtitle, children }) {
  return <section className="am-page"><div className="am-head"><div><h1>{title}</h1><p>{subtitle}</p></div></div>{children}</section>
}
function Empty({ description = 'Excel есебін жүктегеннен кейін деректер осы жерде көрсетіледі.' }) {
  return <Card><EmptyState title="Әзірге деректер жоқ" description={description} /></Card>
}
function ErrorNotice({ message }) { return <div className="am-notice am-error" role="alert">{message}</div> }
function Notice({ children }) { return <div className="am-notice" role="status">{children}</div> }
function Metric({ title, value, caption }) {
  return <Card className="am-metric"><span>{title}</span><strong>{value}</strong>{caption && <small>{caption}</small>}</Card>
}
function useStudents() {
  const { data, loading, error } = useApiData('/students')
  return { students: data?.students || [], loading, error }
}
function Filters({ students, group, setGroup, query, setQuery, selectedRisk, setRisk }) {
  const groups = [...new Set(students.map(s => s.group).filter(Boolean))]
  return <div className="am-filters">
    <label>Студентті іздеу<input placeholder="Аты-жөні немесе мамандығы" value={query} onChange={e => setQuery(e.target.value)} /></label>
    <label>Топ<select value={group} onChange={e => setGroup(e.target.value)}><option value="">Барлық топтар</option>{groups.map(g => <option key={g}>{g}</option>)}</select></label>
    {setRisk && <label>Тәуекел<select value={selectedRisk} onChange={e => setRisk(e.target.value)}><option value="">Барлық деңгейлер</option>{levels.map(l => <option key={l} value={l}>{labels[l]}</option>)}</select></label>}
  </div>
}
function useFilters(students) {
  const [group, setGroup] = useState('')
  const [query, setQuery] = useState('')
  const [selectedRisk, setRisk] = useState('')
  const filtered = useMemo(() => students.filter(s => (!group || s.group === group) && (!selectedRisk || risk(s) === selectedRisk)
    && [s.fullName, s.specialty, s.group].some(v => String(v ?? '').toLowerCase().includes(query.trim().toLowerCase()))), [students, group, query, selectedRisk])
  return { group, setGroup, query, setQuery, selectedRisk, setRisk, filtered }
}
function StudentTable({ rows, showReason = true }) {
  return <div className="am-table-wrap"><table className="am-table">
    <thead><tr><th>Студент</th><th>Топ</th><th>GPA</th><th>Қатысу</th><th>Тәуекел</th>{showReason && <th>Себептері</th>}<th>Профиль</th></tr></thead>
    <tbody>{rows.map(s => <tr key={s.id}><td><strong>{s.fullName}</strong><small>{s.specialty || '—'}</small></td><td>{s.group || '—'}</td><td>{number(s.gpa)}</td><td>{percentage(s.attendance)}</td><td><Badge level={risk(s)}>{labels[risk(s)]}</Badge></td>{showReason && <td>{factors(s)}</td>}<td><Link to={'/advisor/students/' + s.id}>Ашу</Link></td></tr>)}</tbody>
  </table>{!rows.length && <p className="am-muted am-centered">Сүзгі бойынша студенттер табылмады.</p>}</div>
}
function RiskChart({ rows }) {
  return <div className="am-bars">{levels.map(l => {
    const n = count(rows, l)
    const p = rows.length ? n / rows.length * 100 : 0
    return <div className="am-bar-row" key={l}><span><i className={'am-dot ' + l} />{labels[l]}</span><div className="am-track"><div className={'am-fill ' + l} style={{ width: p + '%' }} /></div><b>{n} ({number(p, 0)}%)</b></div>
  })}</div>
}
function GroupTable({ rows }) {
  const groups = [...new Set(rows.map(s => s.group || 'Топ көрсетілмеген'))]
  return <div className="am-table-wrap"><table className="am-table"><thead><tr><th>Топ</th><th>Студент</th><th>Орташа GPA</th><th>Орташа қатысу</th><th>Жоғары тәуекел</th></tr></thead><tbody>
    {groups.map(g => { const list = rows.filter(s => (s.group || 'Топ көрсетілмеген') === g); return <tr key={g}><td>{g}</td><td>{list.length}</td><td>{number(average(list, 'gpa'))}</td><td>{percentage(average(list, 'attendance'))}</td><td>{count(list, 'high')}</td></tr> })}
  </tbody></table></div>
}
function Ready({ loading, error, students, children }) {
  if (loading) return <LoadingState message="Деректер жүктелуде..." />
  if (error) return <ErrorNotice message={error} />
  if (!students.length) return <Empty />
  return children
}

export function Risks() {
  const data = useStudents()
  const filters = useFilters(data.students)
  const rows = filters.filtered
  return <Page title="Тәуекел мониторингі" subtitle="Студенттердің академиялық тәуекел деңгейін бақылаңыз.">
    <Ready {...data}><div className="am-grid metrics">{levels.map(l => <Metric key={l} title={labels[l] + ' тәуекел'} value={count(rows, l)} caption="Студент" />)}</div>
      <Card title="Тәуекелді студенттер"><Filters students={data.students} {...filters} /><StudentTable rows={ordered(rows)} /></Card>
    </Ready>
  </Page>
}

export function Analytics() {
  const data = useStudents()
  const { data: dashboard, loading: dashLoading, error: dashError } = useApiData('/dashboard')
  const f = useFilters(data.students)
  const rows = f.filtered
  return <Page title="Академиялық аналитика" subtitle="Үлгерім, қатысу және тәуекел көрсеткіштерін салыстырыңыз.">
    <Ready {...data}><Card><Filters students={data.students} {...f} /></Card>
      <div className="am-grid metrics"><Metric title="Студенттер" value={rows.length} /><Metric title="Орташа GPA" value={number(average(rows, 'gpa'))} caption="4.00 балдан" /><Metric title="Орташа қатысу" value={percentage(average(rows, 'attendance'))} caption="Дерегі бар студенттер" /><Metric title="Жоғары тәуекел" value={count(rows, 'high')} /></div>
      <div className="am-grid charts"><Card title="Тәуекел деңгейлері"><RiskChart rows={rows} /></Card><Card title="Бағалар статистикасы" subtitle="Барлық жүктелген топтар бойынша">
        {dashLoading ? <LoadingState message="Жүктелуде..." /> : dashError ? <ErrorNotice message={dashError} /> : dashboard?.gradeStatistics?.length ? <div className="am-bars">{dashboard.gradeStatistics.map((g, i) => <div className="am-bar-row" key={i}><span>{g.name}</span><div className="am-track"><div className="am-fill blue" style={{ width: Math.max(0, Math.min(100, Number(g.average))) + '%' }} /></div><b>{number(g.average, 1)}</b></div>)}</div> : <p className="am-muted">Бағалар бойынша дерек жоқ.</p>}
      </Card></div><Card title="Топтар бойынша салыстыру"><GroupTable rows={rows} /></Card>
    </Ready>
  </Page>
}

function StudentSelect({ students, value, onChange }) {
  return <label>Студент<select value={value} onChange={e => onChange(e.target.value)} required><option value="">Студентті таңдаңыз</option>{students.map(s => <option key={s.id} value={s.id}>{s.fullName} · {s.group || '—'}</option>)}</select></label>
}
export function Predictions() {
  const data = useStudents()
  const [id, setId] = useState('')
  const [credits, setCredits] = useState('')
  const [nextCredits, setNextCredits] = useState('')
  const [expected, setExpected] = useState('')
  const selected = data.students.find(s => String(s.id) === id)
  const valid = selected?.gpa != null && [credits, nextCredits, expected].every(v => v !== '' && Number.isFinite(Number(v)))
    && Number.isInteger(+credits) && +credits > 0 && Number.isInteger(+nextCredits) && +nextCredits > 0 && +expected >= 0 && +expected <= 4
  const forecast = valid ? (Number(selected.gpa) * +credits + +nextCredits * +expected) / (+credits + +nextCredits) : null
  return <Page title="AI болжамдары" subtitle="Тәуекел бойынша басымдық пен GPA сценарийін бағалаңыз.">
    <Notice>Бұл ережеге негізделген бағалау және болжамдық сценарий. Үйретілген машиналық оқыту моделі емес, болашақ нәтижеге кепілдік бермейді.</Notice>
    <Ready {...data}><div className="am-grid charts"><Card title="Басымдық тізімі" subtitle="Қазіргі тәуекел деңгейі мен балы бойынша">
      <div className="am-list">{ordered(data.students).filter(s => ['high','medium'].includes(risk(s))).slice(0, 10).map(s => <div className="am-list-row" key={s.id}><div><Link to={'/advisor/students/' + s.id}>{s.fullName}</Link><small>{s.recommendation || factors(s)}</small></div><Badge level={risk(s)}>{labels[risk(s)]}</Badge></div>)}
        {!data.students.some(s => ['high','medium'].includes(risk(s))) && <p className="am-muted">Жоғары немесе орташа тәуекел тіркелмеген.</p>}</div>
    </Card><Card title="GPA сценарийі" subtitle="Кредиттердің салмақталған орташа мәні">
      <div className="am-form"><StudentSelect students={data.students} value={id} onChange={setId} /><label>Ағымдағы GPA<input readOnly value={selected ? number(selected.gpa) : '—'} /></label><label>Өткен кредит саны<input type="number" min="1" value={credits} onChange={e => setCredits(e.target.value)} /></label><label>Келесі кезең кредит саны<input type="number" min="1" value={nextCredits} onChange={e => setNextCredits(e.target.value)} /></label><label>Келесі кезеңнің болжамды GPA мәні (0–4)<input type="number" min="0" max="4" step="0.01" value={expected} onChange={e => setExpected(e.target.value)} /></label><div className="am-result"><span>Сценарий нәтижесі</span><strong>{number(forecast)} / 4.00</strong><small>Кредиттер мен болжамды GPA-ны өзіңіз енгізесіз.</small></div></div>
    </Card></div></Ready>
  </Page>
}

// Escape CSV cells, including values that spreadsheet applications may treat as formulas.
function csvCell(value) {
  let s = value == null ? '' : String(value)
  if (/^[\s\uFEFF]*[=+@-]/.test(s) || /^[\t\r\n]/.test(s)) s = "'" + s
  return '"' + s.replace(/"/g, '""') + '"'
}
function exportRows(rows) {
  const values = [['Студент','Топ','Мамандық','GPA','Қатысу (%)','Тәуекел','Себептер'], ...rows.map(s => [s.fullName,s.group,s.specialty,s.gpa,s.attendance,labels[risk(s)],factors(s)])]
  const csv = '\uFEFF' + values.map(row => row.map(csvCell).join(';')).join('\r\n')
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = 'EduRisk_akademiyalyk_esep.csv'
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
export function Reports() {
  const data = useStudents()
  const f = useFilters(data.students)
  const rows = f.filtered
  return <Page title="Академиялық есептер" subtitle="Өз студенттеріңіз бойынша есеп дайындап, Excel-де ашылатын CSV файлын жүктеңіз.">
    <Ready {...data}><Card title="Есеп параметрлері"><Filters students={data.students} {...f} /><div className="am-actions"><button type="button" className="am-btn" disabled={!rows.length} onClick={() => exportRows(ordered(rows))}>CSV жүктеу ({rows.length})</button></div><p className="am-muted">Есепте жеке деректер болуы мүмкін. Файлды тек рұқсат етілген мақсатта пайдаланыңыз.</p></Card>
      <div className="am-grid metrics"><Metric title="Студенттер" value={rows.length} /><Metric title="Орташа GPA" value={number(average(rows,'gpa'))} /><Metric title="Жоғары тәуекел" value={count(rows,'high')} /><Metric title="Орташа қатысу" value={percentage(average(rows,'attendance'))} /></div>
      <Card title="Есепті алдын ала қарау"><StudentTable rows={ordered(rows)} /></Card>
    </Ready>
  </Page>
}
function useRecords(path, key) {
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [version, setVersion] = useState(0)
  const refresh = useCallback(() => setVersion(v => v + 1), [])
  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')
    api.get(path).then(r => { if (active) setRecords(r.data?.[key] || []) })
      .catch(e => { if (active) setError(errorText(e)) }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [path, key, version])
  return { records, loading, error, refresh }
}
const initialForm = { studentId: '', title: '', body: '', dueDate: '' }
function RecordPage({ support }) {
  const data = useStudents()
  const path = '/advisor/modules/' + (support ? 'support' : 'messages')
  const list = useRecords(path, support ? 'measures' : 'messages')
  const [form, setForm] = useState(initialForm)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const field = key => ({ value: form[key], onChange: e => setForm(f => ({ ...f, [key]: e.target.value })) })
  async function submit(e) {
    e.preventDefault()
    if (busy) return
    setBusy(true); setError(''); setSuccess('')
    try {
      const payload = { studentId: Number(form.studentId), title: form.title, ...(support ? { description: form.body, dueDate: form.dueDate || null } : { body: form.body }) }
      const r = await api.post(path, payload)
      setSuccess(support ? 'Қолдау шарасы сақталды.' : r.data.hasRecipient ? 'Хабарлама сақталды. Байланыстырылған студент үшін API-де қолжетімді.' : 'Аккаунты байланыстырылмаған: хабарлама жеке жазба ретінде сақталды.')
      setForm(initialForm); list.refresh()
    } catch (e) { setError(errorText(e)) } finally { setBusy(false) }
  }
  async function changeStatus(id, status) {
    if (busy) return
    setBusy(true); setError(''); setSuccess('')
    try { await api.patch(path + '/' + id, { status }); setSuccess('Мәртебе өзгертілді.'); list.refresh() }
    catch (e) { setError(errorText(e)) } finally { setBusy(false) }
  }
  return <Page title={support ? 'Қолдау шаралары' : 'Студенттермен байланыс'} subtitle={support ? 'Жеке қолдау жоспарын құрыңыз және орындалуын бақылаңыз.' : 'Студенттерге арналған хабарламаларды дайындап, тарихын сақтаңыз.'}>
    {!support && <Notice>Хабарламалар PostgreSQL-де сақталады. Байланыстырылған студент үшін оқу API-і бар, бірақ студент кабинетіне хабарлама интерфейсі әлі қосылмаған. Email немесе SMS жіберілмейді.</Notice>}
    {error && <ErrorNotice message={error} />}{success && <Notice>{success}</Notice>}
    <div className="am-grid records"><Card title={support ? 'Жаңа қолдау шарасы' : 'Жаңа хабарлама'}>
      <Ready {...data}><form className="am-form" onSubmit={submit}><StudentSelect students={data.students} value={form.studentId} onChange={value => setForm(f => ({ ...f, studentId: value }))} /><label>Тақырып<input required maxLength={150} {...field('title')} /></label><label>{support ? 'Әрекет сипаттамасы' : 'Хабарлама мәтіні'}<textarea required rows={5} maxLength={2000} {...field('body')} /></label>{support && <label>Орындау мерзімі<input type="date" {...field('dueDate')} /></label>}<button className="am-btn" disabled={busy || !form.studentId || !form.title.trim() || !form.body.trim()} type="submit">{busy ? 'Сақталуда...' : 'Сақтау'}</button></form></Ready>
      </Card><Card title={support ? 'Қолдау тарихы' : 'Хабарламалар тарихы'}>
      {list.loading ? <LoadingState message="Жүктелуде..." /> : list.error ? <ErrorNotice message={list.error} /> : !list.records.length ? <EmptyState title="Әзірге жазба жоқ" description="Жаңа жазба сақталғаннан кейін осы жерде көрінеді." /> : <div className="am-list">{list.records.map(r => <div key={r.id} className="am-record"><div className="am-record-head"><strong>{r.title}</strong><small>{dateText(r.createdAt)}</small></div><Link to={'/advisor/students/' + r.studentId}>{r.fullName}</Link><p>{support ? r.description : r.body}</p>{support ? <label>Мәртебе<select disabled={busy} value={r.status} onChange={e => changeStatus(r.id,e.target.value)}>{Object.entries(statusLabels).map(([k,v]) => <option key={k} value={k}>{v}</option>)}</select><small>Мерзімі: {r.dueDate || 'Белгіленбеген'}</small></label> : <small>{r.hasRecipient ? 'Студентке арналған жүйелік жазба' : 'Эдвайзердің жеке жазбасы'}</small>}</div>)}</div>}
      </Card></div>
  </Page>
}
export function Messages() { return <RecordPage support={false} /> }
export function Support() { return <RecordPage support /> }

function answer(question, students, id) {
  const q = question.toLowerCase().trim()
  const list = id ? students.filter(s => String(s.id) === id) : students
  if (!list.length) return 'Әзірге деректер жоқ. Excel есебін жүктеңіз.'
  if (/жоғары|тәуекел|риск/.test(q)) {
    const high = ordered(list).filter(s => risk(s) === 'high')
    return high.length ? 'Жоғары тәуекел: ' + high.length + ' студент.\n\n' + high.slice(0,10).map(s => s.fullName + ': ' + factors(s) + '. ' + (s.recommendation || 'Жеке үлгерімді қарастыру қажет.')).join('\n\n') : 'Таңдалған деректерде жоғары тәуекел жоқ. Анықталмаған тәуекел: ' + count(list,'unknown') + '.'
  }
  if (/gpa|гпа|үлгерім|баға/.test(q)) return 'Орташа GPA: ' + number(average(list,'gpa')) + ' / 4.00.\nДерегі бар студенттер: ' + list.filter(s => s.gpa != null).length + '.\nТөмен GPA бар студенттермен жеке оқу жоспарын талқылаңыз.'
  if (/қатысу|сабақ/.test(q)) return 'Орташа қатысу: ' + percentage(average(list,'attendance')) + '.\nДерегі бар студенттер: ' + list.filter(s => s.attendance != null).length + '.\nЖеке профильден қатыспаған сабақтарды тексеріңіз.'
  if (/ұсыныс|көмек|жоспар/.test(q)) return 'Ұсынылатын әрекеттер:\n1. Жоғары тәуекелдегі студенттердің себептерін жеке профильде қараңыз.\n2. Жеке кездесу мен оқу жоспарын белгілеңіз.\n3. Журналдағы деректерді жаңартып, тәуекелді бақылаңыз.'
  return 'GPA, сабаққа қатысу, тәуекел немесе қолдау жоспары бойынша сұрақ қойыңыз.'
}
export function Assistant() {
  const data = useStudents()
  const [id, setId] = useState('')
  const [question, setQuestion] = useState('')
  const [chat, setChat] = useState([])
  const ask = text => {
    if (!text.trim()) return
    setChat(old => [...old, { q: text.trim(), a: answer(text, data.students, id) }])
    setQuestion('')
  }
  return <Page title="AI көмекші" subtitle="Академиялық көрсеткіштер бойынша жылдам кеңес алыңыз.">
    <Notice>Көмекші нақты жүктелген деректер мен алдын ала жазылған талдау ережелерін қолданады. Сыртқы AI сервисі қосылмаған.</Notice>
    <Ready {...data}><Card title="Академиялық көмекші"><div className="am-form"><label>Талдау ауқымы<select value={id} onChange={e => setId(e.target.value)}><option value="">Барлық студенттер</option>{data.students.map(s => <option key={s.id} value={s.id}>{s.fullName}</option>)}</select></label></div>
    <div className="am-suggestions">{['Жоғары тәуекел кімде?', 'Орташа GPA қандай?', 'Сабаққа қатысу қалай?', 'Қолдау жоспарын ұсын'].map(q => <button type="button" key={q} onClick={() => ask(q)}>{q}</button>)}</div>
    <div className="am-chat" aria-live="polite">{!chat.length && <p className="am-muted">Сұрақ таңдаңыз немесе өз сұрағыңызды жазыңыз.</p>}{chat.map((c,i) => <div key={i} className="am-chat-pair"><div className="am-question">{c.q}</div><div className="am-answer">{c.a}</div></div>)}</div>
    <form className="am-chat-form" onSubmit={e => { e.preventDefault(); ask(question) }}><input aria-label="Сұрақ" value={question} onChange={e => setQuestion(e.target.value)} maxLength={1000} placeholder="Сұрағыңызды жазыңыз..." /><button className="am-btn" disabled={!question.trim()}>Жіберу</button></form></Card></Ready>
  </Page>
}
