import { useEffect, useState } from 'react'
import { Upload, X, FileSpreadsheet } from 'lucide-react'
import api from '../../services/api'
import './ExcelUpload.css'

export default function ExcelUpload({ onClose, onSuccess }) {
  const [groups, setGroups] = useState([])
  const [groupId, setGroupId] = useState('')
  const [groupName, setGroupName] = useState('')
  const [specialty, setSpecialty] = useState('')
  const [file, setFile] = useState(null)
const [analysis, setAnalysis] = useState(null)
const [selectedOption, setSelectedOption] = useState('')
const [analyzing, setAnalyzing] = useState(false)

async function analyzeFile() {
  if (!file) {
    setError('Excel файлын таңдаңыз')
    return
  }

  setAnalyzing(true)
  setError('')
  setAnalysis(null)
  setSelectedOption('')

  try {
    const form = new FormData()
    form.append('file', file)

    const { data } = await api.post('/excel/inspect', form, {
      timeout: 180000
    })

    setAnalysis(data)
  } catch (err) {
    setError(err.response?.data?.message ||
      'Файлды талдау мүмкін болмады')
  } finally {
    setAnalyzing(false)
  }
}
  const [busy, setBusy] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/groups')
      .then(({ data }) => setGroups(data.groups || []))
      .catch(() => setError('Топтарды жүктеу мүмкін болмады'))
      .finally(() => setLoading(false))
  }, [])

  async function handleUpload(e) {
    e.preventDefault()
    setError('')

    if (!file) {
      setError('Excel файлын таңдаңыз')
      return
    }

    if (!/\.xlsx?$/i.test(file.name)) {
      setError('Тек .xls немесе .xlsx файлын жүктеуге болады')
      return
    }

    if (file.size > 100 * 1024 * 1024) {
      setError('Файл көлемі 100 МБ-тан аспауы керек')
      return
    }

    if (!groupId || (groupId === 'new' && !groupName.trim())) {
      setError('Топты таңдаңыз немесе жаңа топ атауын енгізіңіз')
      return
    }

    setBusy(true)

    try {
      const option = analysis?.options?.[Number(selectedOption)]

if (!option || selectedOption === '') {
  setError('Мамандық пен курсты таңдаңыз')
  return
}

if (!window.confirm('Осы мамандық пен курстың барлық студенттерін өңдеуге рұқсатыңыз бар ма? Excel файлында нақты академиялық топ көрсетілмеген.')) {
  return
}

let selectedGroup = groupId

      if (groupId === 'new') {
        const { data } = await api.post('/groups', {
          name: groupName.trim(),
          specialty: specialty.trim()
        })

        selectedGroup = String(data.group.id)
        setGroups(prev => [...prev, data.group])
        setGroupId(selectedGroup)
      }

      const form = new FormData()
      form.append('file', file)
      form.append('group_id', selectedGroup)
form.append('specialty', option.specialty)
form.append('course', String(option.course))

      const { data } = await api.post('/excel/upload', form, {
        timeout: 120000
      })

      alert(
  'Импорт нәтижесі:\n' +
  'Студенттер: ' + data.imported_rows + '\n' +
  'Қайшылықты студенттер: ' + (data.conflicting_students || 0) + '\n' +
  'Өткізілген жолдар: ' + (data.skipped_rows || 0) + '\n' +
  'Сақталған бағалар: ' + (data.imported_grades || 0) + '\n' +
  'Өткізілген пәндер: ' + (data.skipped_subjects || 0)
)
onSuccess(data)
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Excel жүктеу кезінде қате шықты'
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="excel-overlay">
      <form className="excel-modal" onSubmit={handleUpload}
        role="dialog" aria-modal="true" aria-labelledby="excel-title">

        <div className="excel-modal-header">
          <h2 id="excel-title">Excel файл жүктеу</h2>
          <button type="button" aria-label="Жабу"
            onClick={onClose} disabled={busy}>
            <X size={22} />
          </button>
        </div>

        <p>Академиялық топты таңдап, студенттердің деректерін жүктеңіз.</p>

        <label>Академиялық топ</label>

        <select value={groupId} disabled={loading || busy}
          onChange={e => setGroupId(e.target.value)}>
          <option value="">Топты таңдаңыз</option>
          {groups.map(group => (
            <option key={group.id} value={group.id}>
              {group.name}
            </option>
          ))}
          <option value="new">+ Жаңа топ құру</option>
        </select>

        {groupId === 'new' && (
          <>
            <label>Топ атауы</label>
            <input value={groupName}
              onChange={e => setGroupName(e.target.value)}
              placeholder="Мысалы: IT-23"
              maxLength={100} required disabled={busy} />

            <label>Мамандық</label>
            <input value={specialty}
              onChange={e => setSpecialty(e.target.value)}
              placeholder="Мамандық атауы"
              maxLength={255} disabled={busy} />
          </>
        )}

        <label className="excel-file-area">
          <FileSpreadsheet size={38} />
          <strong>{file ? file.name : 'Excel файлын таңдаңыз'}</strong>
          <span>.xls немесе .xlsx, ең көбі 100 МБ</span>

          <input type="file" accept=".xls,.xlsx" disabled={busy}
            onChange={e => {
  setFile(e.target.files?.[0] || null)
  setAnalysis(null)
  setSelectedOption('')
  setError('')
}} />
        </label>

        <button
  type="button"
  className="excel-submit"
  style={{ width: '100%', margin: '12px 0' }}
  disabled={!file || analyzing || busy}
  onClick={analyzeFile}
>
  {analyzing ? 'Файл талдануда...' : 'Файлды талдау'}
</button>

{analysis && (
  <div className="excel-hint">
    <strong>Талдау нәтижесі</strong>
    <p>Деректер саны: {analysis.totalRows}</p>
    <p>Табылған санаттар: {analysis.options.length}</p>
    <p>Өткізілген жолдар: {analysis.skippedRows}</p>

    <label>Мамандық және курс</label>
    <select
      value={selectedOption}
      onChange={e => setSelectedOption(e.target.value)}
    >
      <option value="">Мамандық пен курсты таңдаңыз</option>
      {analysis.options.map((item, index) => (
        <option key={index} value={index}>
          {item.specialty} — {item.course}-курс
          ({item.studentCount} студент)
        </option>
      ))}
    </select>

    {selectedOption !== '' && (
      <p>
        Студенттер саны:
        {' '}{analysis.options[Number(selectedOption)].studentCount}
      </p>
    )}
  </div>
)}

<div className="excel-hint">
          Университет жүйесінен алынған Excel есебін жүктеңіз.
          Жүйе қажетті бағандарды автоматты түрде анықтайды.
        </div>

        {error && <div className="excel-error" role="alert">{error}</div>}

        <div className="excel-modal-footer">
          <button type="button" className="excel-cancel"
            disabled={busy} onClick={onClose}>
            Болдырмау
          </button>

          <button type="submit" className="excel-submit"
            disabled={busy || loading || analyzing || !analysis || selectedOption === ''}>
            <Upload size={18} />
            {busy ? 'Жүктелуде...' : 'Жүктеу'}
          </button>
        </div>
      </form>
    </div>
  )
}




