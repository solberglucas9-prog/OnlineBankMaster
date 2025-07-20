import { ReactNode } from "react";
import { Navigation } from "@/components/layout/navigation";
import { MobileBottomNav } from "@/components/mobile/mobile-bottom-nav";

interface ResponsiveLayoutProps {
  children: ReactNode;
  title?: string;
  description?: string;
  showMobileNav?: boolean;
}

export function ResponsiveLayout({ 
  children, 
  title, 
  description, 
  showMobileNav = true 
}: ResponsiveLayoutProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      <Navigation />
      
      {/* Main Content */}
      <main className="container-responsive section-spacing">
        {/* Page Header */}
        {(title || description) && (
          <div className="mb-6 md:mb-8">
            {title && (
              <h1 className="heading-responsive text-gray-900 mb-2">
                {title}
              </h1>
            )}
            {description && (
              <p className="text-gray-600 text-sm md:text-base">
                {description}
              </p>
            )}
          </div>
        )}
        
        {/* Content */}
        <div className="content-spacing pb-20 md:pb-8">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      {showMobileNav && <MobileBottomNav />}
    </div>
  );
}