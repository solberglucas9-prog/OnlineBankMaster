import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Home, 
  CreditCard, 
  Send, 
  Receipt, 
  User,
  Bitcoin
} from "lucide-react";

export function MobileBottomNav() {
  const [location, setLocation] = useLocation();

  const navItems = [
    {
      icon: Home,
      label: "Home",
      path: "/dashboard",
      badge: null
    },
    {
      icon: CreditCard,
      label: "Accounts",
      path: "/accounts",
      badge: null
    },
    {
      icon: Send,
      label: "Transfer",
      path: "/transfers",
      badge: null
    },
    {
      icon: Receipt,
      label: "Bills",
      path: "/bills",
      badge: "2"
    },
    {
      icon: CreditCard,
      label: "Cards",
      path: "/cards",
      badge: null
    }
  ];

  const isActive = (path: string) => location === path;

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-2 py-2 md:hidden z-50">
      <div className="flex justify-around items-center">
        {navItems.map((item) => {
          const IconComponent = item.icon;
          const active = isActive(item.path);
          
          return (
            <Button
              key={item.path}
              variant="ghost"
              size="sm"
              className={`flex flex-col items-center justify-center space-y-1 h-16 w-16 relative ${
                active 
                  ? "text-blue-600 bg-blue-50" 
                  : "text-gray-500 hover:text-blue-600 hover:bg-gray-50"
              }`}
              onClick={() => setLocation(item.path)}
            >
              <div className="relative">
                <IconComponent className={`h-5 w-5 ${active ? "text-blue-600" : ""}`} />
                {item.badge && (
                  <Badge 
                    variant="destructive" 
                    className="absolute -top-2 -right-2 h-4 w-4 p-0 text-xs flex items-center justify-center"
                  >
                    {item.badge}
                  </Badge>
                )}
              </div>
              <span className={`text-xs font-medium ${active ? "text-blue-600" : ""}`}>
                {item.label}
              </span>
            </Button>
          );
        })}
      </div>
    </div>
  );
}