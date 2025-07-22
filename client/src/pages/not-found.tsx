import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-600/5 via-purple-600/5 to-pink-600/5"></div>
      <div className="absolute top-0 left-0 w-96 h-96 bg-blue-400/10 rounded-full -translate-x-1/2 -translate-y-1/2 blur-3xl"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-purple-400/10 rounded-full translate-x-1/2 translate-y-1/2 blur-3xl"></div>
      
      <Card className="relative w-full max-w-lg mx-4 shadow-2xl shadow-blue-500/10 border-0 bg-white/80 backdrop-blur-xl">
        <CardContent className="pt-8 pb-8">
          <div className="text-center space-y-6">
            {/* Professional Error Icon */}
            <div className="mx-auto w-20 h-20 bg-gradient-to-br from-red-500 to-red-600 rounded-2xl flex items-center justify-center shadow-lg shadow-red-500/25">
              <AlertCircle className="h-10 w-10 text-white" />
            </div>
            
            {/* Professional Typography */}
            <div className="space-y-3">
              <h1 className="text-4xl font-black bg-gradient-to-r from-slate-900 via-red-800 to-slate-800 bg-clip-text text-transparent">
                404
              </h1>
              <h2 className="text-xl font-bold text-slate-800">
                Page Not Found
              </h2>
              <p className="text-slate-600 leading-relaxed">
                The page you're looking for might have been moved, deleted, or doesn't exist.
              </p>
            </div>

            {/* Professional Action Button */}
            <div className="pt-4">
              <button 
                onClick={() => window.location.href = '/'}
                className="px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold rounded-xl shadow-lg shadow-blue-500/25 hover:shadow-xl hover:shadow-blue-500/30 transition-all duration-300 transform hover:scale-105"
              >
                Return to Home
              </button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
