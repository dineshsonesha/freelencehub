import React from 'react';
import { Briefcase, Globe, ShieldCheck, Star } from 'lucide-react';
import AuthTabs from './AuthTabs';

export default function AuthLayout() {
  return (
    <div className="min-h-screen w-full lg:grid lg:grid-cols-2 overflow-hidden" style={{ backgroundColor: '#f8fafc' }}>
      
      {/* LEFT SIDE: Branding Panel */}
      <div className="relative hidden h-full flex-col justify-between bg-slate-900 p-12 text-white lg:flex dark:border-r overflow-hidden">
        {/* Modern Background Gradient & Grid */}
        <div className="absolute inset-0 bg-slate-900">
           <div className="absolute inset-0 bg-[linear-gradient(to_right,#818cf81a_1px,transparent_1px),linear-gradient(to_bottom,#818cf81a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]"></div>
           <div className="absolute top-0 right-0 -mr-20 -mt-20 h-[500px] w-[500px] rounded-full bg-indigo-500/10 blur-[100px]"></div>
           <div className="absolute bottom-0 left-0 -ml-20 -mb-20 h-[500px] w-[500px] rounded-full bg-blue-500/10 blur-[100px]"></div>
        </div>

        {/* Logo Area */}
        <div className="relative z-10 flex items-center space-x-2">
           <div className="bg-indigo-600 p-2 rounded-lg">
             <Briefcase className="h-6 w-6 text-white" />
           </div>
           <span className="text-2xl font-bold tracking-tight">Freelancer Hub</span>
        </div>

        {/* Main Branding Content */}
        <div className="relative z-10 max-w-lg space-y-8 animate-fade-in">
          <h1 className="text-5xl font-extrabold tracking-tight leading-tight">
            Hire the best. <br />
            <span className="text-indigo-400">Work with the best.</span>
          </h1>
          <p className="text-lg text-slate-300 leading-relaxed">
            The professional platform where top-tier freelancers and visionary companies connect to build the extraordinary.
          </p>
          
          <div className="space-y-4 pt-4">
            <div className="flex items-center space-x-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-800 border border-slate-700">
                <Globe className="h-5 w-5 text-indigo-400" />
              </div>
              <div>
                <p className="font-medium text-white">Global Talent Pool</p>
                <p className="text-sm text-slate-400">Access experts from 150+ countries</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-800 border border-slate-700">
                <ShieldCheck className="h-5 w-5 text-indigo-400" />
              </div>
              <div>
                <p className="font-medium text-white">Secure Payments</p>
                <p className="text-sm text-slate-400">Escrow protection for every milestone</p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer / Social Proof */}
        <div className="relative z-10 flex items-center justify-between border-t border-slate-800 pt-8">
            <div className="flex -space-x-2">
                {[1,2,3,4].map((i) => (
                    <div key={i} className="h-8 w-8 rounded-full border-2 border-slate-900 bg-slate-700" />
                ))}
            </div>
            <div className="flex items-center space-x-1">
                <div className="flex">
                    {[1,2,3,4,5].map((i) => (
                        <Star key={i} className="h-4 w-4 fill-yellow-500 text-yellow-500" />
                    ))}
                </div>
                <span className="text-sm font-medium text-slate-300 ml-2">Trusted by 10k+ pros</span>
            </div>
        </div>
      </div>

      {/* RIGHT SIDE: Form Area */}
      <div className="flex h-screen flex-col overflow-y-auto" style={{ backgroundColor: '#ffffff' }}>
        <div className="flex flex-1 flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
          <div className="mx-auto flex w-full flex-col space-y-8 sm:w-[420px]">
            
            <div className="flex flex-col space-y-2 text-center">
              <h2 className="text-3xl font-bold tracking-tight text-slate-900">
                Welcome to WorkSphere
              </h2>
              <p className="text-sm text-slate-500">
                Enter your credentials to manage your projects
              </p>
            </div>

            <AuthTabs />

            <div className="text-center text-xs text-slate-500">
                Protected by reCAPTCHA and subject to the 
                <a href="#" className="underline hover:text-indigo-600 mx-1">Privacy Policy</a>
                and
                <a href="#" className="underline hover:text-indigo-600 mx-1">Terms of Service</a>.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}