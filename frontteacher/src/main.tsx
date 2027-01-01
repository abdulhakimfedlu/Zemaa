import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

/* frontstudent opens this app in a hidden frame and asks it for data. See src/student/link.ts. */
const isStudentLink = window.parent !== window && new URLSearchParams(window.location.search).has('student-link')

if (isStudentLink) {
  void import('./student/link.ts')
} else {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}
