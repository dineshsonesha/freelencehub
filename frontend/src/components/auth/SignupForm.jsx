import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Eye, EyeOff, Briefcase, User, CheckCircle2 } from 'lucide-react';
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

// --- password strength helpers (UI commented out below) ---
// const getPasswordStrength = (pw) => {
//   if (!pw) return { score: 0, label: '', color: '' };
//   let score = 0;
//   if (pw.length >= 8)           score++;
//   if (/[a-z]/.test(pw))         score++;
//   if (/[A-Z]/.test(pw))         score++;
//   if (/[0-9]/.test(pw))         score++;
//   if (/[^a-zA-Z0-9]/.test(pw))  score++;
//   const map = [
//     { label: '',           color: '' },
//     { label: 'Very Weak',  color: 'bg-red-500' },
//     { label: 'Weak',       color: 'bg-orange-500' },
//     { label: 'Fair',       color: 'bg-yellow-500' },
//     { label: 'Strong',     color: 'bg-lime-500' },
//     { label: 'Very Strong',color: 'bg-green-500' },
//   ];
//   return { score, ...map[score] };
// };
//
// const validatePasswordClient = (pw) => {
//   if (!pw || pw.length < 8)        return 'At least 8 characters required';
//   if (!/[a-z]/.test(pw))           return 'Add a lowercase letter';
//   if (!/[A-Z]/.test(pw))           return 'Add an uppercase letter';
//   if (!/[0-9]/.test(pw))           return 'Add a number';
//   if (!/[^a-zA-Z0-9]/.test(pw))    return 'Add a special character (!@#$%...)';
//   return null;
// };

const SignupForm = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [userType, setUserType] = useState('client'); // 'client' or 'freelancer'
  const [isLoading, setIsLoading] = useState(false);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  // const pwStrength = getPasswordStrength(password);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const res = await authApi.register({
        name: (firstName + ' ' + lastName).trim(),
        email,
        password,
        role: userType === 'freelancer' ? 'DEVELOPER' : 'CLIENT',
      });

      if (!res.success || !res.data) throw new Error(res.error || 'Authentication failed');
      const { user, token } = res.data;
      login(user, token);
      
      swal.successToast('Account created successfully!', '', { themeMode: getPreferredThemeMode() });

      if (user.role !== 'ADMIN' && res.data.isProfileComplete === false) {
        navigate('/complete-profile', { replace: true });
      } else {
        navigate(resolveDashboardPath(user.role), { replace: true });
      }
    } catch (error) {
      swal.error('Signup failed', error.message || 'Could not create account');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignup = async (credentialResponse) => {
    try {
      const res = await authApi.googleLogin({
        idToken: credentialResponse.credential,
        role: userType === 'freelancer' ? 'DEVELOPER' : 'CLIENT',
      });

      if (!res.success || !res.data) throw new Error(res.error || 'Google authentication failed');

      const { user, token } = res.data;
      login(user, token);

      swal.successToast('Signed up successfully with Google', '', { themeMode: getPreferredThemeMode() });

      if (user.role !== 'ADMIN' && res.data.isProfileComplete === false) {
        navigate('/complete-profile', { replace: true });
      } else {
        navigate(resolveDashboardPath(user.role), { replace: true });
      }
    } catch (error) {
      console.error(error);
      swal.error('Google signup failed', error.message || 'Could not sign up with Google');
    }
  };

  return (
    <div className="grid gap-6">
      <form onSubmit={handleSubmit} className="space-y-4" autoComplete="off">
        <input type="text" name="prevent_autofill_username" autoComplete="off" className="hidden" tabIndex={-1} />
        <input type="password" name="prevent_autofill_password" autoComplete="new-password" className="hidden" tabIndex={-1} />
        
        {/* Account Type Selector - Pro Cards */}
        <div className="space-y-3">
            <Label className="text-slate-600 text-xs uppercase tracking-wider font-semibold">I want to...</Label>
            <div className="grid grid-cols-2 gap-4">
              {/* Freelancer Card */}
              <div 
                className={`group cursor-pointer relative flex flex-col items-start gap-3 rounded-xl border p-4 transition-all duration-200 
                  ${userType === 'freelancer' 
                    ? 'border-indigo-600 bg-indigo-50/50 shadow-sm ring-1 ring-indigo-600' 
                    : 'border-slate-200 bg-white hover:border-indigo-300 hover:bg-slate-50'}`}
                onClick={() => setUserType('freelancer')}
              >
                <div className={`p-2 rounded-lg ${userType === 'freelancer' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-500 group-hover:bg-white'}`}>
                    <User size={18} />
                </div>
                <div className="space-y-1">
                    <span className={`text-sm font-semibold ${userType === 'freelancer' ? 'text-indigo-900' : 'text-slate-700'}`}>Work</span>
                    <p className="text-[10px] text-slate-500 leading-tight">Find projects & earn money.</p>
                </div>
                {userType === 'freelancer' && (
                    <CheckCircle2 className="absolute top-3 right-3 h-4 w-4 text-indigo-600" />
                )}
              </div>
              
              {/* Client Card */}
              <div 
                className={`group cursor-pointer relative flex flex-col items-start gap-3 rounded-xl border p-4 transition-all duration-200
                  ${userType === 'client' 
                    ? 'border-indigo-600 bg-indigo-50/50 shadow-sm ring-1 ring-indigo-600' 
                    : 'border-slate-200 bg-white hover:border-indigo-300 hover:bg-slate-50'}`}
                onClick={() => setUserType('client')}
              >
                <div className={`p-2 rounded-lg ${userType === 'client' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-500 group-hover:bg-white'}`}>
                    <Briefcase size={18} />
                </div>
                <div className="space-y-1">
                    <span className={`text-sm font-semibold ${userType === 'client' ? 'text-indigo-900' : 'text-slate-700'}`}>Hire</span>
                    <p className="text-[10px] text-slate-500 leading-tight">Post jobs & hire talent.</p>
                </div>
                {userType === 'client' && (
                    <CheckCircle2 className="absolute top-3 right-3 h-4 w-4 text-indigo-600" />
                )}
              </div>
            </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
                <Label htmlFor="firstname">First name</Label>
                <Input 
                  id="firstname" 
                  placeholder="Jane" 
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  required
                  className="h-11 border-slate-200 focus-visible:ring-indigo-500" 
                />
            </div>
            <div className="space-y-2">
                <Label htmlFor="lastname">Last name</Label>
                <Input 
                  id="lastname" 
                  placeholder="Doe" 
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  required
                  className="h-11 border-slate-200 focus-visible:ring-indigo-500" 
                />
            </div>
        </div>

        <div className="space-y-2">
            <Label htmlFor="signup-email">Work Email</Label>
            <Input 
              id="signup-email" 
              name="signup_email"
              type="email" 
              placeholder="name@company.com" 
              autoComplete="off"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-11 border-slate-200 focus-visible:ring-indigo-500" 
              required 
            />
        </div>

        <div className="space-y-2">
            <Label htmlFor="signup-password">Password</Label>
            <div className="relative">
              <Input 
                id="signup-password" 
                name="signup_password"
                type={showPassword ? "text" : "password"} 
                placeholder="Create a strong password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-11 border-slate-200 pr-10 focus-visible:ring-indigo-500"
                required
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="absolute right-0 top-0 h-full px-3 py-2 text-slate-400 hover:text-indigo-600 hover:bg-transparent"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </Button>
            </div>
            {/* Strength bar — uncomment to enable
            {password.length > 0 && (
              <div className="space-y-1">
                <div className="flex gap-1">
                  {[1,2,3,4,5].map(i => (
                    <div
                      key={i}
                      className={`h-1 flex-1 rounded-full transition-all duration-300 ${
                        i <= pwStrength.score ? pwStrength.color : 'bg-slate-200'
                      }`}
                    />
                  ))}
                </div>
                <p className={`text-[11px] font-medium ${
                  pwStrength.score <= 2 ? 'text-red-500' :
                  pwStrength.score === 3 ? 'text-yellow-600' : 'text-green-600'
                }`}>
                  {pwStrength.label}
                  {pwStrength.score < 5 && (
                    <span className="text-slate-400 font-normal ml-1">
                      — {validatePasswordClient(password)}
                    </span>
                  )}
                </p>
              </div>
            )}
            */}
            <p className="text-[11px] text-slate-500">
                Must be at least 8 characters long containing 1 number and 1 symbol.
            </p>
        </div>
        
        <Button disabled={isLoading} className="w-full h-11 bg-indigo-600 hover:bg-indigo-700 text-white font-medium shadow-md transition-all mt-2">
            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Create Account"}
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
      
      <GoogleLogin
        onSuccess={handleGoogleSignup}
        onError={() => {
          console.log("Google Signup Failed");
          swal.error('Google signup failed', 'Could not sign up with Google');
        }}
        theme="outline"
        size="large"
        width={400}
      />
    </div>
  );
};

export default SignupForm;