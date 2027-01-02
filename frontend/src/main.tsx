
import { StrictMode } from 'react'

import { createRoot } from 'react-dom/client'

import './index.css'

import App from './App.tsx'

import ErrorBoundary from './components/ErrorBoundary'

import Footer from './components/Footer'


createRoot(
  document.getElementById('root')!,
).render(

  <StrictMode>

    <ErrorBoundary>

      <App />

      <Footer />

    </ErrorBoundary>

  </StrictMode>,

)
