import { ReactNode } from "react";
import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowUpRight } from "lucide-react";

interface FeatureCardProps {
  title: string;
  description: string;
  icon: ReactNode;
  href?: string;
  onClick?: () => void;
  badge?: string;
  className?: string;
}

export function FeatureCard({
  title,
  description,
  icon,
  href,
  onClick,
  badge,
  className = ""
}: FeatureCardProps) {
  const CardWrapper = ({ children }: { children: ReactNode }) => {
    if (href) {
      return (
        <Link href={href}>
          <a className="block">{children}</a>
        </Link>
      );
    }
    return <div onClick={onClick}>{children}</div>;
  };

  return (
    <CardWrapper>
      <Card className={`card-responsive hover:shadow-xl hover:-translate-y-1 cursor-pointer group ${className}`}>
        <CardContent className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center group-hover:bg-blue-100 transition-colors">
              {icon}
            </div>
            {badge && (
              <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full">
                {badge}
              </span>
            )}
            {href && (
              <ArrowUpRight className="h-4 w-4 text-gray-400 group-hover:text-blue-600 transition-colors" />
            )}
          </div>
          
          <h3 className="font-semibold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
            {title}
          </h3>
          
          <p className="text-gray-600 text-sm">
            {description}
          </p>
        </CardContent>
      </Card>
    </CardWrapper>
  );
}