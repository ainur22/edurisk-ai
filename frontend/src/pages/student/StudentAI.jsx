import useStudentData from '../../services/useStudentData'
import { getAcademicAnswer } from '../../services/academicAssistant'
import { useState } from 'react'
import {
  Bot,
  Plus,
  MessageSquare,
  Send,
  TrendingUp,
  ShieldAlert,
  BookOpen,
  CalendarCheck,
  UserCircle
} from 'lucide-react'

import './StudentAI.css'

const suggestions = [
  {
    icon: TrendingUp,
    title: 'GPA көрсеткішімді қалай жақсартамын?'
  },
  {
    icon: ShieldAlert,
    title: 'Академиялық тәуекел деген не?'
  },
  {
    icon: BookOpen,
    title: 'Оқу үлгерімімді қалай жақсартамын?'
  },
  {
    icon: CalendarCheck,
    title: 'Оқу уақытын қалай жоспарлаймын?'
  }
]

function StudentAI() {
  const { student, subjects, loading, error } = useStudentData()
  const [message, setMessage] = useState('')
  const [messages, setMessages] = useState([])
  const [notice, setNotice] = useState('')

  function handleSend(event) {
    event.preventDefault()

    const question = message.trim()

    if (!question || loading || error) return

    const answer = getAcademicAnswer(question, student, subjects)

    setMessages(previous => [
      ...previous,
      {
        id: crypto.randomUUID(),
        role: 'user',
        text: question
      },
      {
        id: crypto.randomUUID(),
        role: 'assistant',
        text: answer
      }
    ])

    setMessage('')
    setNotice('')
  }

  function handleNewChat() {
    setMessages([])
    setMessage('')
    setNotice('')
  }

  return (
    <section className="sai-page">

      <div className="sai-heading">
        <h1>AI көмекші</h1>
        <p>Академиялық сұрақтарыңызға жауап алыңыз.</p>
      </div>

      <div className="sai-layout">

        <aside className="sai-history">

          <button
            className="sai-new-chat"
            onClick={handleNewChat}
          >
            <Plus size={19} />
            Жаңа чат
          </button>

          <h3>Чат тарихы</h3>

          {messages.length === 0 ? (
            <div className="sai-history-empty">
              <MessageSquare size={25} />
              <p>Чат тарихы әзірге бос</p>
            </div>
          ) : (
            <div className="sai-history-item">
              <MessageSquare size={18} />
              <span>{messages[0].text}</span>
            </div>
          )}

        </aside>

        <div className="sai-chat">

          <div className="sai-chat-header">

            <div className="sai-bot-icon">
              <Bot size={25} />
            </div>

            <div>
              <h3>EduRisk AI</h3>
              <p>Академиялық көмекші</p>
            </div>

            <span className={`sai-status ${!loading && !error ? "sai-online" : ""}`}>
              {loading ? 'Жүктелуде...' : error ? 'Қолжетімсіз' : 'Белсенді'}
            </span>

          </div>

          <div className="sai-chat-body">{error && <p role="alert">{error}</p>}

            {messages.length === 0 ? (

              <div className="sai-welcome">

                <div className="sai-welcome-icon">
                  <Bot size={40} />
                </div>

                <h2>Сәлем! Қалай көмектесе аламын?</h2>

                <p>
                  Үлгерім, GPA, академиялық тәуекел
                  және оқу жоспары туралы сұрақ қойыңыз.
                </p>

                <div className="sai-suggestions">

                  {suggestions.map(({ icon: Icon, title }) => (
                    <button
                      key={title}
                      type="button"
                      onClick={() => setMessage(title)}
                    >
                      <Icon size={22} />
                      <span>{title}</span>
                    </button>
                  ))}

                </div>

              </div>

            ) : (

              <div className="sai-messages">

                {messages.map(item => (
                  <div className={item.role === "assistant" ? "sai-assistant-message" : "sai-user-message"} key={item.id}>
                    {item.role === "assistant" && <Bot size={30} />}<div>{item.text}</div>
                    {item.role === "user" && <UserCircle size={30} />}
                  </div>
                ))}

                {notice && (
                  <div className="sai-notice" role="status">
                    {notice}
                  </div>
                )}

              </div>

            )}

          </div>

          <div className="sai-chat-footer">

            <form
              className="sai-input-form"
              onSubmit={handleSend}
            >

              <input
                type="text"
                placeholder="Сұрағыңызды жазыңыз..."
                aria-label="AI көмекшіге сұрақ"
                value={message}
                onChange={event => setMessage(event.target.value)}
                maxLength={2000}
              />

              <button
                type="submit"
                disabled={!message.trim() || loading || !!error}
                aria-label="Сұрақты жіберу"
              >
                <Send size={21} />
              </button>

            </form>

            <p>
              Көмекші академиялық деректеріңізге негізделген
              ережелік ұсыныстар береді.
            </p>

          </div>

        </div>

      </div>

    </section>
  )
}

export default StudentAI
