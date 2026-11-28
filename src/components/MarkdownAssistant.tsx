import { useEffect, useId, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import type { AiConfig } from '../types'

export default function MarkdownAssistant({ title, content, textareaRef, onApply, onRestore }: {
  title: string
  content: string
  textareaRef: { current: HTMLTextAreaElement | null }
  onApply: (markdown: string, range?: { start: number; end: number }) => void
  onRestore: (content: string) => void
}) {
  const id = useId()
  const [saved, setSaved] = useState<AiConfig | null>(null)
  const [overrideOpen, setOverrideOpen] = useState(false)
  const [apiKey, setApiKey] = useState('')
  const [model, setModel] = useState('')
  const [baseURL, setBaseURL] = useState('')
  const [prompt, setPrompt] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [undoContent, setUndoContent] = useState<string | null>(null)

  useEffect(() => {
    api.aiConfig().then(({ config }) => setSaved(config)).catch(() => {})
  }, [])

  const hasSystemConfig = Boolean(saved?.hasApiKey && saved?.model)
  const showManualFields = !hasSystemConfig || overrideOpen

  const generate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (busy) return
    const area = textareaRef.current
    const live = area?.value ?? content
    const start = area?.selectionStart ?? 0
    const end = area?.selectionEnd ?? 0
    const selected = live.slice(start, end)
    const rewrite = Boolean(selected.trim())
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const result = await api.generateMarkdown({
        apiKey: apiKey.trim() || undefined,
        model: model.trim() || undefined,
        baseURL: baseURL.trim() || undefined,
        mode: rewrite ? 'rewrite' : 'auto',
        prompt: prompt.trim(),
        title,
        context: rewrite ? selected : live.slice(-12000),
      })
      if ((area?.value ?? content) !== live) {
        setError('生成期间正文已修改，请重新生成')
        return
      }
      onApply(result.markdown, rewrite ? { start, end } : undefined)
      setUndoContent(live)
      setNotice('已按需求写入正文，检查后记得保存笔记。')
      setPrompt('')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : '生成失败，请稍后重试')
    } finally {
      setBusy(false)
    }
  }

  const undo = () => {
    if (undoContent === null) return
    onRestore(undoContent)
    setUndoContent(null)
    setNotice('已撤销本次 AI 写入。')
  }

  return (
    <details className="ai-assistant">
      <summary>AI 辅助写作{hasSystemConfig ? `（${saved?.model}）` : ''}</summary>
      <form onSubmit={generate} aria-label="AI 辅助写作">
        <div className="ai-config-bar">
          {hasSystemConfig ? (
            <>
              <span className="ai-hint">
                当前使用系统模型 <strong>{saved?.model}</strong>（Key: {saved?.apiKeyHint}）。
              </span>
              <div style={{ display: 'flex', gap: 10 }}>
                <button type="button" className="link-btn" onClick={() => setOverrideOpen((open) => !open)}>
                  {overrideOpen ? '收起临时覆盖' : '临时切换模型'}
                </button>
                <Link className="link-btn" to="/admin/settings#ai-model">系统模型设置</Link>
              </div>
            </>
          ) : (
            <span className="ai-hint">
              尚未配置系统默认模型，可前往 <Link className="inline-link" to="/admin/settings#ai-model">系统模型设置</Link> 持久化保存，或在下方临时填写。
            </span>
          )}
        </div>

        <div className="ai-fields">
          {showManualFields && (
            <>
              <div className="ai-field">
                <label htmlFor={`${id}-key`}>API Key{hasSystemConfig ? '（留空沿用系统配置）' : ''}</label>
                <input id={`${id}-key`} name="apiKey" type="password" className="input" value={apiKey} onChange={(e) => setApiKey(e.target.value)}
                  maxLength={2048} required={!hasSystemConfig} spellCheck={false} />
              </div>
              <div className="ai-field">
                <label htmlFor={`${id}-model`}>模型名称{hasSystemConfig ? '（可选）' : ''}</label>
                <input id={`${id}-model`} name="model" className="input" value={model} onChange={(e) => setModel(e.target.value)}
                  placeholder={saved?.model || '输入可用的模型 ID'} maxLength={100} required={!hasSystemConfig} spellCheck={false} />
              </div>
              <div className="ai-field">
                <label htmlFor={`${id}-url`}>Base URL（可选）</label>
                <input id={`${id}-url`} name="baseURL" type="url" className="input" value={baseURL} onChange={(e) => setBaseURL(e.target.value)}
                  placeholder={saved?.baseURL || '默认使用 OpenAI 官方地址'} maxLength={300} pattern="https://.+" spellCheck={false} />
              </div>
            </>
          )}
          <div className="ai-field ai-prompt">
            <label htmlFor={`${id}-prompt`}>你的需求</label>
            <textarea id={`${id}-prompt`} name="prompt" className="textarea" value={prompt} onChange={(e) => setPrompt(e.target.value)}
              placeholder="例如：把这段改得更简洁 / 补充一个 Go context 的代码示例 / 写一段今天学习协程的心得" maxLength={2000} required rows={3} />
            <span className="hint">选中正文后按需求修改选中部分；未选中则按需求写入新内容或续写。生成后会直接写入正文，可一键撤销。</span>
          </div>
        </div>
        <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? '正在写入正文…' : '按需求写入正文'}</button>
      </form>
      {error && <p className="ai-message ai-error" role="alert">{error}</p>}
      {notice && (
        <p className="ai-message" role="status">
          {notice}
          {undoContent !== null && (
            <button type="button" className="link-btn" style={{ marginLeft: 10 }} onClick={undo}>撤销本次写入</button>
          )}
        </p>
      )}
    </details>
  )
}
