import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, type LoginData } from "@shared/schema";
import { useAuth } from "@/hooks/use-auth";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { University } from "lucide-react";
import { useEffect } from "react";

export default function Login() {
  const [, setLocation] = useLocation();
  const { login, isLoginPending, loginError, isAuthenticated } = useAuth();

  const form = useForm<LoginData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: "",
      password: "",
    },
  });

  useEffect(() => {
    if (isAuthenticated) {
      setLocation("/dashboard");
    }
  }, [isAuthenticated, setLocation]);

  const onSubmit = (data: LoginData) => {
    login(data);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          {/* Advanced Professional Logo */}
          <div className="mx-auto mb-6">
            <div className="relative w-20 h-20 mx-auto">
              {/* Outer Ring with Gradient */}
              <div className="relative w-20 h-20 bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 rounded-2xl shadow-2xl shadow-blue-500/25">
                {/* Inner Geometric Pattern */}
                <div className="absolute inset-2 bg-gradient-to-br from-white to-blue-50 rounded-xl flex items-center justify-center">
                  {/* Central Banking Symbol */}
                  <div className="relative">
                    {/* Main Building Structure */}
                    <div className="w-8 h-8 relative">
                      {/* Base Foundation */}
                      <div className="absolute bottom-0 w-full h-1.5 bg-gradient-to-r from-blue-700 to-indigo-700 rounded-sm"></div>
                      {/* Main Pillars */}
                      <div className="absolute bottom-1.5 left-0 w-1.5 h-5 bg-gradient-to-t from-blue-600 to-blue-500 rounded-t-sm"></div>
                      <div className="absolute bottom-1.5 left-2.5 w-1.5 h-6 bg-gradient-to-t from-indigo-600 to-indigo-500 rounded-t-sm"></div>
                      <div className="absolute bottom-1.5 left-5 w-1.5 h-5 bg-gradient-to-t from-purple-600 to-purple-500 rounded-t-sm"></div>
                      <div className="absolute bottom-1.5 right-0 w-1.5 h-4 bg-gradient-to-t from-blue-500 to-blue-400 rounded-t-sm"></div>
                      {/* Top Crown */}
                      <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-4 h-1.5 bg-gradient-to-r from-amber-500 to-yellow-500 rounded-full shadow-sm"></div>
                    </div>
                  </div>
                </div>
                {/* Subtle Glow */}
                <div className="absolute -inset-2 bg-gradient-to-br from-blue-600/10 via-indigo-600/10 to-purple-600/10 rounded-2xl blur-lg"></div>
              </div>
            </div>
            
            {/* Enhanced Brand Typography */}
            <div className="text-center mt-4 mb-2">
              <div className="flex items-center justify-center space-x-1">
                <span className="text-2xl font-black bg-gradient-to-r from-slate-800 via-blue-800 to-indigo-800 bg-clip-text text-transparent tracking-tight">
                  Capital
                </span>
                <span className="text-2xl font-black bg-gradient-to-r from-indigo-800 via-purple-800 to-slate-800 bg-clip-text text-transparent tracking-tight">
                  Bankers
                </span>
              </div>
              <div className="flex items-center justify-center space-x-1 mt-1">
                <div className="w-3 h-px bg-gradient-to-r from-blue-500 to-indigo-500"></div>
                <span className="text-xs font-bold text-slate-600 tracking-[0.15em]">
                  EXECUTIVE BANKING
                </span>
                <div className="w-3 h-px bg-gradient-to-r from-indigo-500 to-purple-500"></div>
              </div>
            </div>
          </div>
          
          <h2 className="mt-6 text-center text-3xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent">
            Sign in to your account
          </h2>
          <p className="mt-2 text-center text-sm text-slate-600 font-medium">
            Secure access to your executive banking
          </p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="mt-8 space-y-6">
            {loginError && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                {loginError}
              </div>
            )}

            <div className="space-y-4">
              <FormField
                control={form.control}
                name="username"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="block text-sm font-medium text-gray-700">
                      Username
                    </FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        type="text"
                        placeholder="Enter your username"
                        className="mt-1 appearance-none relative block w-full px-3 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-bank-primary focus:border-bank-primary focus:z-10 sm:text-sm"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="block text-sm font-medium text-gray-700">
                      Password
                    </FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        type="password"
                        placeholder="Enter your password"
                        className="mt-1 appearance-none relative block w-full px-3 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-bank-primary focus:border-bank-primary focus:z-10 sm:text-sm"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <Checkbox id="remember-me" />
                <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-900">
                  Remember me
                </label>
              </div>
              <div className="text-sm">
                <a href="#" className="font-medium text-bank-primary hover:text-blue-500">
                  Forgot your password?
                </a>
              </div>
            </div>

            <div>
              <Button
                type="submit"
                disabled={isLoginPending}
                className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-bank-primary hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-bank-primary transition duration-150 ease-in-out"
              >
                {isLoginPending ? "Signing in..." : "Sign in securely"}
              </Button>
            </div>

            <div className="text-center">
              <p className="text-sm text-gray-600">
                Don't have an account?{" "}
                <Link href="/register" className="font-medium text-bank-primary hover:text-blue-500">
                  Register here
                </Link>
              </p>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}
