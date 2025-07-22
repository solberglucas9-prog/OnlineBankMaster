import { useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertUserSchema } from "@shared/schema";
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
import { University } from "lucide-react";
import { z } from "zod";

const registerSchema = insertUserSchema.extend({
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

type RegisterData = z.infer<typeof registerSchema>;

export default function Register() {
  const [, setLocation] = useLocation();
  const { register, isRegisterPending, registerError, isAuthenticated } = useAuth();

  const form = useForm<RegisterData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      username: "",
      email: "",
      password: "",
      confirmPassword: "",
      firstName: "",
      lastName: "",
      phone: "",
      address: "",
    },
  });

  useEffect(() => {
    if (isAuthenticated) {
      setLocation("/dashboard");
    }
  }, [isAuthenticated, setLocation]);

  const onSubmit = (data: RegisterData) => {
    const { confirmPassword, ...registerData } = data;
    register(registerData);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          {/* Ultra-Professional Corporate Logo */}
          <div className="mx-auto mb-8 text-center">
            <div className="relative inline-block">
              <svg
                width="80"
                height="80"
                viewBox="0 0 80 80"
                className="transition-all duration-300 drop-shadow-2xl hover:drop-shadow-3xl"
              >
                <defs>
                  <linearGradient id="registerBgGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#1e40af" />
                    <stop offset="50%" stopColor="#3730a3" />
                    <stop offset="100%" stopColor="#581c87" />
                  </linearGradient>
                  <linearGradient id="registerAccentGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#f59e0b" />
                    <stop offset="100%" stopColor="#d97706" />
                  </linearGradient>
                  <linearGradient id="registerSymbolGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#ffffff" />
                    <stop offset="100%" stopColor="#f1f5f9" />
                  </linearGradient>
                </defs>
                
                {/* Main Circle Background */}
                <circle
                  cx="40"
                  cy="40"
                  r="38"
                  fill="url(#registerBgGradient)"
                  stroke="#1e293b"
                  strokeWidth="1"
                />
                
                {/* Inner Circle */}
                <circle
                  cx="40"
                  cy="40"
                  r="30"
                  fill="none"
                  stroke="url(#registerSymbolGradient)"
                  strokeWidth="1.2"
                  opacity="0.3"
                />
                
                {/* Central Diamond Symbol */}
                <g transform="translate(40,40)">
                  {/* Main Diamond */}
                  <path
                    d="M-14,-10 L0,-20 L14,-10 L10,0 L14,10 L0,20 L-14,10 L-10,0 Z"
                    fill="url(#registerSymbolGradient)"
                  />
                  
                  {/* Inner Lines */}
                  <path
                    d="M-7,-5 L0,-10 L7,-5 L5,0 L7,5 L0,10 L-7,5 L-5,0 Z"
                    fill="none"
                    stroke="url(#registerBgGradient)"
                    strokeWidth="1.5"
                  />
                  
                  {/* Center Accent */}
                  <circle
                    cx="0"
                    cy="0"
                    r="3.5"
                    fill="url(#registerAccentGradient)"
                  />
                </g>
                
                {/* Outer Decorative Elements */}
                <circle cx="20" cy="15" r="1.5" fill="url(#registerAccentGradient)" opacity="0.8" />
                <circle cx="60" cy="65" r="1.5" fill="url(#registerAccentGradient)" opacity="0.8" />
                <circle cx="15" cy="60" r="1.2" fill="url(#registerSymbolGradient)" opacity="0.6" />
                <circle cx="65" cy="20" r="1.2" fill="url(#registerSymbolGradient)" opacity="0.6" />
              </svg>
            </div>
            
            {/* Premium Corporate Typography */}
            <div className="mt-6 mb-4">
              <div className="flex items-center justify-center space-x-2">
                <span className="text-3xl font-black bg-gradient-to-r from-slate-900 via-blue-900 to-indigo-900 bg-clip-text text-transparent tracking-tight">
                  CAPITAL
                </span>
                <span className="text-3xl font-black bg-gradient-to-r from-indigo-900 via-purple-900 to-slate-900 bg-clip-text text-transparent tracking-tight">
                  BANKERS
                </span>
              </div>
              <div className="flex items-center justify-center space-x-2 mt-2">
                <div className="w-6 h-0.5 bg-gradient-to-r from-amber-500 to-orange-500 rounded-full"></div>
                <span className="text-xs font-bold text-slate-600 tracking-[0.2em]">
                  PRIVATE WEALTH MANAGEMENT
                </span>
                <div className="w-6 h-0.5 bg-gradient-to-r from-orange-500 to-amber-500 rounded-full"></div>
              </div>
            </div>
          </div>
          
          <h2 className="mt-6 text-center text-3xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent">
            Create your account
          </h2>
          <p className="mt-2 text-center text-sm text-slate-600 font-medium">
            Join Capital Bankers executive banking today
          </p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="mt-8 space-y-6">
            {registerError && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                {registerError}
              </div>
            )}

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="firstName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="block text-sm font-medium text-gray-700">
                        First Name
                      </FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          placeholder="First name"
                          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-bank-primary focus:border-bank-primary"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="lastName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="block text-sm font-medium text-gray-700">
                        Last Name
                      </FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          placeholder="Last name"
                          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-bank-primary focus:border-bank-primary"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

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
                        placeholder="Choose a username"
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-bank-primary focus:border-bank-primary"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="block text-sm font-medium text-gray-700">
                      Email
                    </FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        type="email"
                        placeholder="Enter your email"
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-bank-primary focus:border-bank-primary"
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
                        placeholder="Create a password"
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-bank-primary focus:border-bank-primary"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="confirmPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="block text-sm font-medium text-gray-700">
                      Confirm Password
                    </FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        type="password"
                        placeholder="Confirm your password"
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-bank-primary focus:border-bank-primary"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div>
              <Button
                type="submit"
                disabled={isRegisterPending}
                className="w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-bank-primary hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-bank-primary transition duration-150 ease-in-out"
              >
                {isRegisterPending ? "Creating account..." : "Create account"}
              </Button>
            </div>

            <div className="text-center">
              <p className="text-sm text-gray-600">
                Already have an account?{" "}
                <Link href="/login" className="font-medium text-bank-primary hover:text-blue-500">
                  Sign in here
                </Link>
              </p>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}
