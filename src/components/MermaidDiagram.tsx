import { useEffect, useId, useState } from 'react'
import { useTheme } from '../theme'
import Icon from './Icon'

let renderSeq = 0

export default function MermaidDiagram({ source }: { source: string }) {
  const { resolved } = useTheme()
  const reactId = useId()
  const [svg, setSvg] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        // mermaid 体积较大，只在页面真的出现图表时按需加载，不拖慢首屏
        const mermaid = (await import('mermaid')).default
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'strict',
          theme: resolved === 'dark' ? 'dark' : 'default',
          // SVG 内联样式不解析 CSS 变量，这里用与 --sans 一致的字体栈
          fontFamily: '"Geist Variable", "PingFang SC", "Hiragino Sans GB", "Noto Sans SC", system-ui, sans-serif',
        })
        renderSeq += 1
        const id = `mermaid-${reactId.replace(/[^a-zA-Z0-9]/g, '')}-${renderSeq}`
        const result = await mermaid.render(id, source)
        if (!cancelled) {
          setSvg(result.svg)
          setError('')
        }
      } catch (cause) {
        if (!cancelled) {
          setSvg('')
          setError(cause instanceof Error ? cause.message : '图表渲染失败')
        }
      }
    })()
    return () => { cancelled = true }
  }, [source, resolved, reactId])

  if (error) {
    return (
      <div className="mermaid-diagram">
        <p className="mermaid-error" role="alert">
          <Icon name="warning-circle" size={14} />
          Mermaid 渲染失败：{error}
        </p>
        <pre><code>{source}</code></pre>
      </div>
    )
  }
  if (!svg) return <div className="mermaid-diagram mermaid-loading">正在渲染图表…</div>
  // securityLevel: 'strict' 下 mermaid 会转义标签内容并禁用点击事件，输出可直接使用
  return <div className="mermaid-diagram" dangerouslySetInnerHTML={{ __html: svg }} />
}
