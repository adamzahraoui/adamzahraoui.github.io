import { ArrowUp, ArrowUpRight, RotateCcw, Sparkles, Square } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { Label } from '../components/Identity'
import { answerLocally, detectChatLanguage } from '../data/knowledge'
import type { ChatAction } from '../data/knowledge'
import { profile, projects } from '../data/portfolio'
import { useLocale } from '../locales/useLocale'
import { apiFetch, staticOnly, useApiCapabilities } from '../lib/runtime'
import { eventData } from '../lib/sse'
import { useReduced } from '../lib/motion'
import { CoreArtwork } from '../components/CoreArtwork'

type Message = {
  id: number
  role: 'user' | 'assistant'
  content: string
  actions?: ChatAction[]
  source?: 'ai' | 'local'
}
export default function Assistant() {
  const { lang, t } = useLocale()
  const [messages, setMessages] = useState<Message[]>([])
  const [draft, setDraft] = useState('')
  const [pending, setPending] = useState(false)
  const [focused, setFocused] = useState(false)
  const phase = pending
    ? messages.at(-1)?.content
      ? 'responding'
      : 'processing'
    : focused
      ? 'listening'
      : 'idle'
  const capabilities = useApiCapabilities()
  const [connection, setConnection] = useState<'ai' | 'local'>()
  const mode =
    connection ??
    (capabilities === 'pending' ? 'checking' : capabilities === 'offline' ? 'local' : capabilities.assistant)
  const [issue, setIssue] = useState('')
  const bot = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const abort = useRef<AbortController>(null)
  const id = useRef(0)
  const reduced = useReduced()
  useEffect(() => () => abort.current?.abort(), [])
  useEffect(() => {
    if (bot.current) bot.current.scrollTop = bot.current.scrollHeight
  }, [messages])
  const suggestions = [
    t('Who is Adam?'),
    t('What was your role in TalentFit?'),
    t('Show me your best projects.'),
    t('Are you available for an internship?'),
  ]
  function update(
    answerId: number,
    data: { delta?: string; text?: string; actions?: ChatAction[]; source?: 'ai' | 'local' },
  ) {
    setMessages((items) =>
      items.map((message) =>
        message.id !== answerId
          ? message
          : {
              ...message,
              content: data.text ?? message.content + (data.delta ?? ''),
              actions: data.actions ?? message.actions,
              source: data.source ?? message.source,
            },
      ),
    )
  }
  async function send(question: string) {
    const content = question.trim()
    if (!content || abort.current) return
    const controller = new AbortController()
    abort.current = controller
    const item: Message = { id: ++id.current, role: 'user', content }
    const answerId = ++id.current
    setDraft('')
    setIssue('')
    setPending(true)
    setMessages((old) => [...old, item, { id: answerId, role: 'assistant' as const, content: '' }].slice(-24))
    const chatLang = detectChatLanguage(content, lang)
    const prior = messages.filter((message) => message.role === 'user').map((message) => message.content)
    const localAnswer = () =>
      update(answerId, { ...answerLocally(content, chatLang, prior), source: 'local' })
    let streamed = false
    try {
      if (staticOnly) {
        localAnswer()
        return
      }
      const response = await apiFetch(
        '/chat',
        {
          method: 'POST',
          signal: controller.signal,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            locale: chatLang,
            messages: [...messages.slice(-10).filter((message) => message.content), item].map(
              ({ role, content: message }) => ({ role, content: message }),
            ),
          }),
        },
        22_000,
      )
      if (controller.signal.aborted) return
      if (!response.ok) {
        if (response.status === 429) setIssue(t('Request limit reached. Showing a local answer.'))
        throw new Error()
      }
      if (response.headers.get('content-type')?.includes('text/event-stream') && response.body) {
        let complete = false
        for await (const payload of eventData(response.body)) {
          if (controller.signal.aborted) return
          const frame = JSON.parse(payload)
          if (typeof frame?.delta === 'string' && frame.delta) {
            streamed = true
            setConnection('ai')
            update(answerId, { delta: frame.delta, source: 'ai' })
          }
          if (frame?.done === true) {
            if (!streamed) throw new Error('Empty chat stream')
            complete = true
            if (frame.interrupted) setIssue(t('The stream ended early. You can try again.'))
            if (Array.isArray(frame.actions))
              update(answerId, {
                actions: frame.actions.filter((action: unknown) => typeof action === 'string'),
              })
            break
          }
        }
        if (!complete) throw new Error('Interrupted stream')
      } else {
        const data = await response.json()
        if (controller.signal.aborted) return
        if (data.mode !== 'local' || typeof data.text !== 'string' || !Array.isArray(data.actions))
          throw new Error('Invalid chat response')
        setConnection('local')
        update(answerId, {
          text: data.text,
          actions: data.actions.filter((action: unknown) => typeof action === 'string'),
          source: 'local',
        })
      }
    } catch {
      if (!controller.signal.aborted) {
        if (streamed) setIssue(t('The stream ended early. You can try again.'))
        else {
          setConnection('local')
          localAnswer()
        }
      }
    } finally {
      if (abort.current === controller) {
        abort.current = null
        setPending(false)
      }
    }
  }
  function stop() {
    abort.current?.abort()
    abort.current = null
    setPending(false)
    setIssue(t('Response stopped.'))
    input.current?.focus()
  }
  function clear() {
    abort.current?.abort()
    abort.current = null
    setPending(false)
    setMessages([])
    setDraft('')
    setIssue('')
    input.current?.focus()
  }
  function submit(event: FormEvent) {
    event.preventDefault()
    void send(draft)
  }
  function actions(entries: ChatAction[]) {
    return (
      <div className="chat-links">
        {entries.map((action) => {
          if (action === 'resume')
            return (
              <a key={action} href={profile.cv[lang]} download>
                {t('Download CV')}
                <ArrowUpRight size={14} />
              </a>
            )
          if (action === 'contact')
            return (
              <Link key={action} to="/#contact">
                Contact
                <ArrowUpRight size={14} />
              </Link>
            )
          if (action === 'journey')
            return (
              <Link key={action} to="/#journey">
                {t('Journey')}
                <ArrowUpRight size={14} />
              </Link>
            )
          if (action === 'skills' || action === 'skills-devops' || action === 'skills-frontend')
            return (
              <Link key={action} to="/#skills" state={{ skill: action.slice('skills-'.length) }}>
                {t('Skills')}
                <ArrowUpRight size={14} />
              </Link>
            )
          if (action === 'projects')
            return (
              <Link key={action} to="/#work">
                {t('Work')}
                <ArrowUpRight size={14} />
              </Link>
            )
          const project = projects.find((item) => item.id === action)
          return project ? (
            <Link key={action} to={'/projects/' + project.id}>
              {project.name}
              <ArrowUpRight size={14} />
            </Link>
          ) : null
        })}
      </div>
    )
  }
  return (
    <section className="section frame assistant" id="assistant">
      <div className="assistant-copy" data-reveal>
        <Label>{t('PORTFOLIO ASSISTANT')}</Label>
        <h2 className="section-title">
          {t('Ask')} <em>AKIRA.</em>
        </h2>
        <p>{t('Ask about my work, what I built at 1337, or how we can get in touch.')}</p>
        <CoreArtwork phase={phase} />
      </div>
      <div className="chat" data-reveal>
        <div className="chat-head">
          <div className="chat-title">
            <Sparkles size={18} />
            <div>
              <b>AKIRA</b>
              <span className="mono">
                <i className="status-dot" />
                {mode === 'checking'
                  ? t('Connecting')
                  : mode === 'ai'
                    ? t('AI available')
                    : t('Local knowledge base')}
              </span>
            </div>
          </div>
          <button
            className="icon-button"
            onClick={clear}
            aria-label={t('Clear conversation')}
            title={t('Clear conversation')}
          >
            <RotateCcw size={18} />
          </button>
        </div>
        <div
          className="chat-log"
          ref={bot}
          role="log"
          aria-label={t('Conversation')}
          aria-live={pending ? 'off' : 'polite'}
          aria-busy={pending}
        >
          <div className="chat-bubble bot" dir="auto">
            {t('Hi! I’m AKIRA, Adam’s portfolio guide. What would you like to know?')}
          </div>
          {messages.map((message) =>
            message.content ? (
              <motion.div
                layout={false}
                initial={reduced ? false : { opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                key={message.id}
                className={'chat-bubble ' + (message.role === 'user' ? 'human' : 'bot')}
              >
                {message.source && (
                  <span className="chat-source mono">
                    {message.source === 'ai' ? t('AI response') : t('Local answer')}
                  </span>
                )}
                <p dir="auto">{message.content}</p>
                {message.actions && actions(message.actions)}
              </motion.div>
            ) : null,
          )}
          {pending && !messages.at(-1)?.content && (
            <span className="chat-wait mono">{t('Looking up an answer…')}</span>
          )}
        </div>
        {messages.length === 0 && (
          <div className="suggestions">
            {suggestions.map((question) => (
              <button key={question} onClick={() => void send(question)}>
                {question}
                <ArrowUpRight size={13} />
              </button>
            ))}
          </div>
        )}
        <form className="chat-form" onSubmit={submit}>
          <label className="sr-only" htmlFor="chat-question">
            {t('Your question')}
          </label>
          <input
            ref={input}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            id="chat-question"
            maxLength={600}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder={t('Ask a question…')}
            autoComplete="off"
          />
          {pending ? (
            <button type="button" className="button secondary" onClick={stop} aria-label={t('Stop response')}>
              <Square size={15} />
            </button>
          ) : (
            <button className="button primary" disabled={!draft.trim()} aria-label={t('Send question')}>
              <ArrowUp size={19} />
            </button>
          )}
        </form>
        <small className="chat-note" role="status">
          {issue ||
            (mode === 'local'
              ? t('Answers from the published portfolio. English · Français · Darija')
              : 'English · Français · Darija')}
        </small>
      </div>
    </section>
  )
}
