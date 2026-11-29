// mermaid 主题：基于内置 base 主题定制，配色跟随站点浅色（暖纸）与深色（深蓝）两套令牌。
// 所有颜色都显式给出（不依赖 mermaid 自动推导），避免默认主题的灰蓝玩具感。
import type { MermaidConfig } from 'mermaid'

const fontFamily = '"Geist Variable", "PingFang SC", "Hiragino Sans GB", "Noto Sans SC", system-ui, sans-serif'

const lightVariables = {
  darkMode: false,
  background: '#fdfbf6',
  mainBkg: '#faf7ef',
  primaryColor: '#faf7ef',
  primaryTextColor: '#2b2e3c',
  primaryBorderColor: '#c4924e',
  secondaryColor: '#f1ede2',
  secondaryTextColor: '#444859',
  secondaryBorderColor: '#d9d3c3',
  tertiaryColor: '#e9e4d6',
  tertiaryTextColor: '#444859',
  tertiaryBorderColor: '#d9d3c3',
  textColor: '#444859',
  titleColor: '#444859',
  lineColor: '#9a917f',
  nodeBorder: '#c4924e',
  nodeTextColor: '#2b2e3c',
  clusterBkg: '#f3efe5',
  clusterBorder: '#d9d3c3',
  edgeLabelBackground: '#fdfbf6',
  fontSize: '14px',
}

const darkVariables = {
  darkMode: true,
  background: '#171b29',
  mainBkg: '#232a3e',
  primaryColor: '#232a3e',
  primaryTextColor: '#d8dce8',
  primaryBorderColor: '#5a6288',
  secondaryColor: '#1c2233',
  secondaryTextColor: '#c4c9d8',
  secondaryBorderColor: '#333a54',
  tertiaryColor: '#2a3148',
  tertiaryTextColor: '#c4c9d8',
  tertiaryBorderColor: '#3d4664',
  textColor: '#c4c9d8',
  titleColor: '#c4c9d8',
  lineColor: '#71789a',
  nodeBorder: '#5a6288',
  nodeTextColor: '#d8dce8',
  clusterBkg: '#1a1f2e',
  clusterBorder: '#333a54',
  edgeLabelBackground: '#222940',
  fontSize: '14px',
}

// 圆角节点、圆头平滑连线、圆角分组框：比默认的直角灰框更接近站点排版风格
const themeCSS = `
.node rect, .node circle, .node ellipse { rx: 8px; ry: 8px; }
path.flowchart-link { stroke-width: 1.6px; stroke-linecap: round; }
.edgeLabel rect { rx: 4px; ry: 4px; }
.cluster rect { rx: 10px; ry: 10px; }
.messageText, .noteText { font-size: 13.5px; }
`

export function mermaidConfig(dark: boolean): MermaidConfig {
  return {
    startOnLoad: false,
    securityLevel: 'strict',
    theme: 'base',
    fontFamily,
    // SVG 内联样式不解析 CSS 变量，字体栈写死；字号由 themeVariables 控制
    themeVariables: dark ? darkVariables : lightVariables,
    themeCSS,
    flowchart: { curve: 'basis', nodeSpacing: 40, rankSpacing: 48, padding: 12 },
    sequence: { actorMargin: 60, boxMargin: 10, messageMargin: 36, mirrorActors: false },
  }
}
