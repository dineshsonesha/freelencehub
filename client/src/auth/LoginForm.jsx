import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Loader2, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { Separator } from "@/components/ui/separator";
import { GoogleLogin } from "@react-oauth/google";
import axios from "axios";

const LoginForm = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => setIsLoading(false), 2000);
  };

const handleGoogleSuccess = async (credentialResponse) => {
  try {
    const res = await axios.post("http://localhost:5000/api/auth/google", {
      token: credentialResponse.credential,
    });

    localStorage.setItem("token", res.data.token);
    alert("Login successful");
  } catch (error) {
    console.error(error);
  }
};


  return (
    <div className="grid gap-6">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
            <Label htmlFor="email" className="text-slate-600">Work Email</Label>
            <Input
              id="email"
              placeholder="name@company.com"
              type="email"
              autoCapitalize="none"
              autoComplete="email"
              autoCorrect="off"
              disabled={isLoading}
              className="h-11 border-slate-200 bg-white focus-visible:ring-indigo-500"
            />
        </div>
        
        <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="password" classname="text-slate-600">Password</Label>
              <a href="#" className="text-xs font-medium text-indigo-600 hover:text-indigo-500 hover:underline">
                Forgot password?
              </a>
            </div>
            <div className="relative">
              <Input
                id="password"
                placeholder="••••••••"
                type={showPassword ? "text" : "password"}
                autoCapitalize="none"
                autoCorrect="off"
                disabled={isLoading}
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
      <GoogleLogin
  onSuccess={handleGoogleSuccess}
  onError={() => console.log("Google Login Failed")}
  theme="outline"
  size="large"
  width="100%"
/>
      {/* <Button variant="outline" type="button" disabled={isLoading}
 className="w-full h-11 border-slate-200 hover:bg-slate-50 hover:text-slate-900 text-slate-600 font-medium">
        <svg className="mr-2 h-4 w-4" aria-hidden="true" focusable="false" data-prefix="fab" data-icon="google" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 488 512">
          <path fill="currentColor" d="M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 123 24.5 166.3 64.9l-67.5 64.9C258.5 52.6 94.3 116.6 94.3 256c0 86.5 69.1 156.6 153.7 156.6 98.2 0 135-70.4 140.8-106.9H248v-85.3h236.1c2.3 12.7 3.9 24.9 3.9 41.4z"></path>
        </svg>
        Sign in with Google
      </Button> */}
    </div>
  );
};

export default LoginForm;