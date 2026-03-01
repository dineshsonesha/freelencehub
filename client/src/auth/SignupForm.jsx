import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Eye, EyeOff, Briefcase, User, CheckCircle2 } from 'lucide-react';
import { Separator } from "@/components/ui/separator";
import { GoogleLogin } from "@react-oauth/google";
import axios from "axios";

const SignupForm = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [userType, setUserType] = useState('client'); // 'client' or 'freelancer'
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => setIsLoading(false), 2000);
  };

  const handleGoogleSignup = async (credentialResponse) => {
  try {
    const res = await axios.post("http://localhost:5000/api/auth/google", {
      token: credentialResponse.credential,
      role: userType, // client or freelancer
    });

    localStorage.setItem("token", res.data.token);
    alert("Signed up successfully with Google");
  } catch (error) {
    console.error(error);
    alert("Google signup failed");
  }
};

  return (
    <div className="grid gap-6">
      <form onSubmit={handleSubmit} className="space-y-4">
        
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
                <Input id="firstname" placeholder="Jane" className="h-11 border-slate-200 focus-visible:ring-indigo-500" />
            </div>
            <div className="space-y-2">
                <Label htmlFor="lastname">Last name</Label>
                <Input id="lastname" placeholder="Doe" className="h-11 border-slate-200 focus-visible:ring-indigo-500" />
            </div>
        </div>

        <div className="space-y-2">
            <Label htmlFor="signup-email">Work Email</Label>
            <Input id="signup-email" type="email" placeholder="name@company.com" className="h-11 border-slate-200 focus-visible:ring-indigo-500" required />
        </div>

        <div className="space-y-2">
            <Label htmlFor="signup-password">Password</Label>
            <div className="relative">
              <Input 
                id="signup-password" 
                type={showPassword ? "text" : "password"} 
                placeholder="Create a strong password"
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
  onError={() => console.log("Google Signup Failed")}
  theme="outline"
  size="large"
  width="100%"
/>

      {/* <Button variant="outline" type="button" disabled={isLoading} className="w-full h-11 border-slate-200 hover:bg-slate-50 hover:text-slate-900 text-slate-600 font-medium">
        <svg className="mr-2 h-4 w-4" aria-hidden="true" focusable="false" data-prefix="fab" data-icon="google" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 488 512">
          <path fill="currentColor" d="M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 123 24.5 166.3 64.9l-67.5 64.9C258.5 52.6 94.3 116.6 94.3 256c0 86.5 69.1 156.6 153.7 156.6 98.2 0 135-70.4 140.8-106.9H248v-85.3h236.1c2.3 12.7 3.9 24.9 3.9 41.4z"></path>
        </svg>
        Google
      </Button> */}
    </div>
  );
};

export default SignupForm;