import React from 'react';
import { GoogleOAuthProvider } from '@react-oauth/google';
import AuthLayout from '../../components/auth/AuthLayout';

export default function AuthPage() {
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  return (
    <GoogleOAuthProvider clientId={clientId}>
      <AuthLayout />
    </GoogleOAuthProvider>
  );
}
