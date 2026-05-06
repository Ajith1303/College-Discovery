import { Link } from "react-router-dom";
import { MapPin, Star, GraduationCap, IndianRupee } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { College } from "@/lib/colleges";

interface CollegeCardProps {
  college: College;
  onCompare?: (id: string) => void;
  isCompareSelected?: boolean;
}

export function CollegeCard({ college, onCompare, isCompareSelected }: CollegeCardProps) {
  const formatFees = (min: number, max: number) => {
    const fmt = (n: number) => {
      if (n >= 100000) return `${(n / 100000).toFixed(1)}L`;
      if (n >= 1000) return `${(n / 1000).toFixed(0)}K`;
      return n.toString();
    };
    return `₹${fmt(min)} - ₹${fmt(max)}`;
  };

  return (
    <div className="group rounded-xl border border-border bg-card p-5 transition-all hover:shadow-lg hover:border-primary/30">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <Link to={`/college/${college.id}`}>
            <h3 className="font-heading text-lg font-semibold text-card-foreground group-hover:text-primary transition-colors truncate">
              {college.name}
            </h3>
          </Link>
          <div className="mt-1 flex items-center gap-1 text-muted-foreground text-sm">
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{college.city}, {college.state}</span>
          </div>
        </div>
        <div className="flex items-center gap-1 rounded-lg bg-accent/10 px-2.5 py-1 shrink-0">
          <Star className="h-4 w-4 text-accent fill-accent" />
          <span className="font-heading font-bold text-accent">{Number(college.rating).toFixed(1)}</span>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {college.courses.slice(0, 3).map((course) => (
          <Badge key={course} variant="secondary" className="text-xs font-normal">
            {course}
          </Badge>
        ))}
        {college.courses.length > 3 && (
          <Badge variant="secondary" className="text-xs font-normal">
            +{college.courses.length - 3}
          </Badge>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between">
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-1">
            <IndianRupee className="h-3.5 w-3.5" />
            {formatFees(college.fees_min, college.fees_max)}
          </span>
          {college.type && (
            <Badge variant={college.type === "Government" ? "default" : "outline"} className="text-xs">
              {college.type}
            </Badge>
          )}
        </div>
        {onCompare && (
          <button
            onClick={(e) => { e.preventDefault(); onCompare(college.id); }}
            className={`text-xs px-3 py-1.5 rounded-lg border transition-colors ${
              isCompareSelected
                ? "bg-primary text-primary-foreground border-primary"
                : "border-border text-muted-foreground hover:border-primary hover:text-primary"
            }`}
          >
            {isCompareSelected ? "✓ Added" : "+ Compare"}
          </button>
        )}
      </div>
    </div>
  );
}
