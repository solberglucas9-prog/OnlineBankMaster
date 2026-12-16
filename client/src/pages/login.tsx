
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

import { useEffect, useState } from "react";

export default function Login() {
  const [, setLocation] = useLocation();
  const { loginAsync, isLoginPending, loginError, isAuthenticated, user, verify2fa, biometricLogin, isVerifyPending } = useAuth();
  const [needs2faUserId, setNeeds2faUserId] = useState<number | null>(null);
  const [totpCode, setTotpCode] = useState("");
  const [localError, setLocalError] = useState("");
  const [biometricAvailable, setBiometricAvailable] = useState(false);

  useEffect(() => {
    if (window.PublicKeyCredential && typeof window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable === "function") {
      window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()
        .then(setBiometricAvailable)
        .catch(() => setBiometricAvailable(false));
    }
  }, []);

  const form = useForm<LoginData>({
    resolver: zodResolver(loginSchema) as any,
    defaultValues: {
      username: "",
      password: "",
    },
  });

  useEffect(() => {
    if (isAuthenticated) {
      const u: any = (user as any)?.user ?? user;
      const isAdmin = u?.role === "admin" || u?.role === "super_admin";
      setLocation(isAdmin ? "/admin" : "/dashboard");
    }
  }, [isAuthenticated, user, setLocation]);

  const onSubmit = async (data: LoginData) => {
    setLocalError("");
    try {
      const result: any = await loginAsync(data);
      if (result?.requires2fa) {
        setNeeds2faUserId(result.userId);
      }
    } catch {
      // loginError from the mutation is displayed below
    }
  };

  const handle2faSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError("");
    try {
      await verify2fa({ userId: needs2faUserId!, code: totpCode.trim() });
    } catch (err: any) {
      let msg = err?.message || "Invalid code. Please try again.";
      try {
        const jsonStart = msg.indexOf("{");
        if (jsonStart >= 0) msg = JSON.parse(msg.slice(jsonStart)).message || msg;
      } catch { /* keep raw */ }
      setLocalError(msg);
    }
  };

  const handleBiometricLogin = async () => {
    setLocalError("");
    try {
      const { startAuthentication } = await import("@simplewebauthn/browser");
      const optRes = await fetch("/api/auth/webauthn/authentication-options", { credentials: "include" });
      if (!optRes.ok) throw new Error("Biometric sign-in is unavailable right now.");
      const optionsJSON = await optRes.json();
      const response = await startAuthentication({ optionsJSON });
      await biometricLogin(response);
    } catch {
      setLocalError("Biometric sign-in didn't complete. Use your password and authenticator code instead.");
    }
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
                  <linearGradient id="loginBgGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#1e40af" />
                    <stop offset="50%" stopColor="#3730a3" />
                    <stop offset="100%" stopColor="#581c87" />
                  </linearGradient>
                  <linearGradient id="loginAccentGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#f59e0b" />
                    <stop offset="100%" stopColor="#d97706" />
                  </linearGradient>
                  <linearGradient id="loginSymbolGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#ffffff" />
                    <stop offset="100%" stopColor="#f1f5f9" />
                  </linearGradient>
                </defs>
                
                {/* Main Circle Background */}
                <circle
                  cx="40"
                  cy="40"
                  r="38"
                  fill="url(#loginBgGradient)"
                  stroke="#1e293b"
                  strokeWidth="1"
                />
                
                {/* Inner Circle */}
                <circle
                  cx="40"
                  cy="40"
                  r="30"
                  fill="none"
                  stroke="url(#loginSymbolGradient)"
                  strokeWidth="1.2"
                  opacity="0.3"
                />
                
                {/* Central Diamond Symbol */}
                <g transform="translate(40,40)">
                  {/* Main Diamond */}
                  <path
                    d="M-14,-10 L0,-20 L14,-10 L10,0 L14,10 L0,20 L-14,10 L-10,0 Z"
                    fill="url(#loginSymbolGradient)"
                  />
                  
                  {/* Inner Lines */}
                  <path
                    d="M-7,-5 L0,-10 L7,-5 L5,0 L7,5 L0,10 L-7,5 L-5,0 Z"
                    fill="none"
                    stroke="url(#loginBgGradient)"
                    strokeWidth="1.5"
                  />
                  
                  {/* Center Accent */}
                  <circle
                    cx="0"
                    cy="0"
                    r="3.5"
                    fill="url(#loginAccentGradient)"
                  />
                </g>
                
                {/* Outer Decorative Elements */}
                <circle cx="20" cy="15" r="1.5" fill="url(#loginAccentGradient)" opacity="0.8" />
                <circle cx="60" cy="65" r="1.5" fill="url(#loginAccentGradient)" opacity="0.8" />
                <circle cx="15" cy="60" r="1.2" fill="url(#loginSymbolGradient)" opacity="0.6" />
                <circle cx="65" cy="20" r="1.2" fill="url(#loginSymbolGradient)" opacity="0.6" />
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
            Sign in to your account
          </h2>
          <p className="mt-2 text-center text-sm text-slate-600 font-medium">
            Secure access to your executive banking
          </p>
        </div>

        {needs2faUserId ? (
          <form onSubmit={handle2faSubmit} className="mt-8 space-y-6">
            {(loginError || localError) && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                {loginError || localError}
              </div>
            )}
            <div className="space-y-4">
              <div>
                <label htmlFor="totp-code" className="block text-sm font-medium text-gray-700">
                  Two-Factor Authentication
                </label>
                <p className="text-sm text-gray-500 mt-1">
                  Enter the 6-digit code from your authenticator app to finish signing in.
                </p>
                <Input
                  id="totp-code"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  placeholder="000000"
                  value={totpCode}
                  onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, ""))}
                  className="mt-2 text-center text-lg tracking-[0.3em]"
                />
              </div>
            </div>
            <div>
              <Button
                type="submit"
                disabled={isVerifyPending || totpCode.length < 6}
                className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-bank-primary hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-bank-primary transition duration-150 ease-in-out"
              >
                {isVerifyPending ? "Verifying..." : "Verify & Sign In"}
              </Button>
            </div>
            <div className="text-center">
              <button
                type="button"
                className="text-sm font-medium text-bank-primary hover:text-blue-500"
                onClick={() => { setNeeds2faUserId(null); setTotpCode(""); setLocalError(""); }}
              >
                Back to sign in
              </button>
            </div>
          </form>
        ) : (
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="mt-8 space-y-6">
            {(loginError || localError) && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                {loginError || localError}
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

            {biometricAvailable && (
              <div>
                <Button
                  type="button"
                  variant="outline"
                  disabled={isVerifyPending}
                  onClick={handleBiometricLogin}
                  className="w-full flex justify-center py-3 px-4 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                >
                  {isVerifyPending ? "Waiting for biometrics..." : "Sign in with biometrics"}
                </Button>
              </div>
            )}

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
        )}
      </div>
    </div>
  );
}
