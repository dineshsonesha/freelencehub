import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import LoginForm from "./LoginForm";
import SignupForm from "./SignupForm";

const AuthTabs = () => {
  return (
    <Tabs defaultValue="login" className="w-full">
      <TabsList className="grid w-full grid-cols-2 mb-8 h-12 bg-slate-100 p-1 rounded-lg">
        <TabsTrigger 
          value="login" 
          className="rounded-md text-sm font-medium transition-all data-[state=active]:bg-white data-[state=active]:text-indigo-600 data-[state=active]:shadow-sm data-[state=inactive]:text-slate-500 hover:text-indigo-500"
        >
          Log In
        </TabsTrigger>
        <TabsTrigger 
          value="signup"
          className="rounded-md text-sm font-medium transition-all data-[state=active]:bg-white data-[state=active]:text-indigo-600 data-[state=active]:shadow-sm data-[state=inactive]:text-slate-500 hover:text-indigo-500"
        >
          Create Account
        </TabsTrigger>
      </TabsList>
      
      <div className="animate-in fade-in-50 slide-in-from-bottom-4 duration-500">
        <TabsContent value="login" className="focus-visible:outline-none">
            <LoginForm />
        </TabsContent>
        
        <TabsContent value="signup" className="focus-visible:outline-none">
            <SignupForm />
        </TabsContent>
      </div>
    </Tabs>
  );
};

export default AuthTabs;