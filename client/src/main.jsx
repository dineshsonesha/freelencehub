import { createRoot } from 'react-dom/client'
import './index.css'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { GoogleOAuthProvider } from "@react-oauth/google";

createRoot(document.getElementById('root')).render(

<GoogleOAuthProvider clientId="509117773221-sj98h7l94be05aeh58r3642qaaivbhar.apps.googleusercontent.com">
  <BrowserRouter>
    <App />
  </BrowserRouter>
</GoogleOAuthProvider>

)
