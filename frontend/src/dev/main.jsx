import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '../index.css'
import App from './App.jsx'
if (!window.location.hash) window.location.hash = '#/customer/home?demo=1'
createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>)
