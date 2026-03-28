import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Loader2, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { Separator } from "@/components/ui/separator";
import { GoogleLogin } from "@react-oauth/google";
import { authApi } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useNavigate } from "react-router-dom";
import swal from '@/utils/swal';

const getPreferredThemeMode = () => localStorage.getItem('theme') || 'dark';

const resolveDashboardPath = (role) => {
  const normalizedRole = (role || '').toString().toUpperCase();
  if (normalizedRole === 'CLIENT') return '/dashboard/client';
  if (normalizedRole === 'DEVELOPER' || normalizedRole === 'FREELANCER') return '/dashboard/freelancer';
  if (normalizedRole === 'ADMIN') return '/dashboard/admin';
  return '/auth';
};

const LoginForm = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const res = await authApi.login({ email, password });
      if (!res.success || !res.data) throw new Error(res.error || 'Authentication failed');
      const { user, token } = res.data;
      login(user, token);
      
      swal.successToast('Welcome back!', '', { themeMode: getPreferredThemeMode() });

      if (user.role !== 'ADMIN' && res.data.isProfileComplete === false) {
        navigate('/complete-profile', { replace: true });
      } else {
        navigate(resolveDashboardPath(user.role), { replace: true });
      }
    } catch (error) {
      swal.error('Login failed', error.message || 'Could not sign in');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      if (!credentialResponse?.credential) {
        throw new Error('Google authentication payload or credential missing');
      }

      const res = await authApi.googleLogin({
        idToken: credentialResponse.credential,
        role: 'CLIENT', // Default role for login, backend will use existing role if user exists
      });

      if (!res.success || !res.data) throw new Error(res.error || 'Google authentication failed');

      const { user, token } = res.data;
      login(user, token);

      swal.successToast('Signed in with Google', '', { themeMode: getPreferredThemeMode() });

      if (user.role !== 'ADMIN' && res.data.isProfileComplete === false) {
        navigate('/complete-profile', { replace: true });
      } else {
        navigate(resolveDashboardPath(user.role), { replace: true });
      }
    } catch (error) {
      console.error(error);
      swal.error('Google sign-in failed', error.message || 'Could not sign in with Google');
    }
  };

  return (
    <div className="grid gap-6">
      <form onSubmit={handleSubmit} className="space-y-4" autoComplete="off">
        <input type="text" name="prevent_autofill_username" autoComplete="off" className="hidden" tabIndex={-1} />
        <input type="password" name="prevent_autofill_password" autoComplete="new-password" className="hidden" tabIndex={-1} />
        <div className="space-y-2">
            <Label htmlFor="email" className="text-slate-600">Work Email</Label>
            <Input
              id="email"
              name="login_email"
              placeholder="name@company.com"
              type="email"
              autoCapitalize="none"
              autoComplete="off"
              autoCorrect="off"
              disabled={isLoading}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="h-11 border-slate-200 bg-white focus-visible:ring-indigo-500"
            />
        </div>
        
        <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="password" className="text-slate-600">Password</Label>
              <a href="#" className="text-xs font-medium text-indigo-600 hover:text-indigo-500 hover:underline">
                Forgot password?
              </a>
            </div>
            <div className="relative">
              <Input
                id="password"
                name="login_password"
                placeholder="••••••••"
                type={showPassword ? "text" : "password"}
                autoCapitalize="none"
                autoCorrect="off"
                autoComplete="new-password"
                disabled={isLoading}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="h-11 border-slate-200 bg-white pr-10 focus-visible:ring-indigo-500"
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="absolute right-0 top-0 h-full px-3 py-2 text-slate-400 hover:text-indigo-600 hover:bg-transparent"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </Button>
            </div>
        </div>

        <div className="flex items-center space-x-2">
            <Checkbox id="remember" className="data-[state=checked]:bg-indigo-600 data-[state=checked]:border-indigo-600" />
            <label
                htmlFor="remember"
                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-slate-500"
            >
                Remember me for 30 days
            </label>
        </div>

        <Button disabled={isLoading} className="w-full h-11 bg-indigo-600 hover:bg-indigo-700 text-white font-medium shadow-md transition-all">
            {isLoading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <span className="flex items-center">
                Sign In <ArrowRight className="ml-2 h-4 w-4" />
              </span>
            )}
        </Button>
      </form>
      
      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <Separator className="w-full border-slate-200" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-white px-2 text-slate-500 font-medium">
            Or continue with
          </span>
        </div>
      </div>
      <div className="w-full flex justify-center">
        <GoogleLogin
          onSuccess={handleGoogleSuccess}
          onError={() => {
            swal.error('Google sign-in failed', 'Could not sign in with Google');
          }}
          theme="outline"
          size="large"
          width={400}
          use_fedcm_for_prompt={false}
        />
      </div>
    </div>
  );
};

export default LoginForm;