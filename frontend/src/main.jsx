import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { AuthProvider } from './contexts/AuthContext.jsx'
import { DeviceProvider } from './contexts/DeviceContext.jsx'
import { SocketProvider } from './contexts/SocketContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <SocketProvider>
        <DeviceProvider>
          <App />
        </DeviceProvider>
      </SocketProvider>
    </AuthProvider>
  </StrictMode>,
)
