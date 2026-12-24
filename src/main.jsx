import React from 'react'
import ReactDOM from 'react-dom/client'
import { MotionConfig } from 'framer-motion'
import '@fontsource-variable/hanken-grotesk'
import LadingPage from "./pages/LandingPage/LadingPage";

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <MotionConfig reducedMotion="user">
      <LadingPage />
    </MotionConfig>
  </React.StrictMode>,
)
