import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'

// 动态导入 App 组件以实现代码分割
const loadApp = async () => {
  const { default: App } = await import('./App.jsx')
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <App />
    </StrictMode>
  )
}

// 确保 DOM 加载完成后再渲染应用
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', loadApp)
} else {
  loadApp()
}
