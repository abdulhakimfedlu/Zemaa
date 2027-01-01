import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

/* frontstudent and frontparent open this app in a hidden frame and ask it for data. See src/family/link.ts. */
const asked = new URLSearchParams(window.parent === window ? '' : window.location.search)

if (asked.has('student-link')) {
  void Promise.all([import('./family/link.ts'), import('./student/server.ts')]).then(([{ startLink }, { answer }]) => startLink(answer))
} else if (asked.has('parent-link')) {
  void Promise.all([import('./family/link.ts'), import('./parent/server.ts')]).then(([{ startLink }, { answer }]) => startLink(answer))
} else {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}
