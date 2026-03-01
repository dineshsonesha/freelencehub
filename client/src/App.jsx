import React from 'react'
import { Route, Routes } from 'react-router-dom'
import SignupForm from './auth/SignupForm.jsx'
import AuthLayout from './auth/AuthLayout.jsx'
import ClientLayout from './layouts/clientlayout.jsx'

function App() {

  return (
    <Routes>
      <Route path='/' element={<AuthLayout />} />
      <Route path="/client" element={<ClientLayout />} />
      <Route path="/signup" element={<SignupForm />} />
    </Routes>
  )
}

export default App
