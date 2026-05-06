import { useState, useMemo } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { CollegeCard } from "@/components/CollegeCard";
import { Navbar } from "@/components/Navbar";
import { useColleges } from "@/hooks/useColleges";
import { useNavigate } from "react-router-dom";

const LOCATIONS = ["Maharashtra", "Delhi", "Tamil Nadu", "Karnataka", "West Bengal", "Rajasthan", "Uttar Pradesh", "Telangana", "Punjab", "Uttarakhand"];
const COURSES = ["Computer Science", "Mechanical Engineering", "Electrical Engineering", "Civil Engineering", "Electronics", "Chemical Engineering"];
const FEE_RANGES = [
  { label: "Under ₹1L", value: 100000 },
  { label: "Under ₹5L", value: 500000 },
  { label: "Under ₹10L", value: 1000000 },
  { label: "Under ₹20L", value: 2000000 },
];

export default function CollegesPage() {
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");
  const [course, setCourse] = useState("");
  const [feesMax, setFeesMax] = useState<number | undefined>();
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const navigate = useNavigate();

  const { data, isLoading } = useColleges({
    search: search || undefined,
    location: location || undefined,
    course: course || undefined,
    feesMax,
    page,
    pageSize: 12,
  });

  const totalPages = data ? Math.ceil(data.total / 12) : 0;

  const toggleCompare = (id: string) => {
    setCompareIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 3 ? [...prev, id] : prev
    );
  };

  const clearFilters = () => {
    setLocation("");
    setCourse("");
    setFeesMax(undefined);
    setPage(1);
  };

  const hasFilters = !!location || !!course || !!feesMax;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary/5 via-background to-accent/5 py-16">
        <div className="container">
          <h1 className="font-heading text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
            Find Your Perfect College
          </h1>
          <p className="mt-3 max-w-xl text-lg text-muted-foreground">
            Explore top colleges across India. Compare, predict, and make informed decisions about your future.
          </p>

          <div className="mt-8 flex max-w-2xl gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search colleges..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                className="pl-10 h-12 text-base bg-card border-border"
              />
            </div>
            <Button
              variant="outline"
              size="lg"
              className="h-12 gap-2"
              onClick={() => setShowFilters(!showFilters)}
            >
              <SlidersHorizontal className="h-4 w-4" />
              <span className="hidden sm:inline">Filters</span>
            </Button>
          </div>

          {showFilters && (
            <div className="mt-4 flex flex-wrap gap-3 max-w-2xl">
              <Select value={location} onValueChange={(v) => { setLocation(v === "all" ? "" : v); setPage(1); }}>
                <SelectTrigger className="w-[180px] bg-card">
                  <SelectValue placeholder="Location" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Locations</SelectItem>
                  {LOCATIONS.map((loc) => (
                    <SelectItem key={loc} value={loc}>{loc}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={course} onValueChange={(v) => { setCourse(v === "all" ? "" : v); setPage(1); }}>
                <SelectTrigger className="w-[200px] bg-card">
                  <SelectValue placeholder="Course" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Courses</SelectItem>
                  {COURSES.map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={feesMax?.toString() ?? ""}
                onValueChange={(v) => { setFeesMax(v === "all" ? undefined : Number(v)); setPage(1); }}
              >
                <SelectTrigger className="w-[160px] bg-card">
                  <SelectValue placeholder="Fee Range" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Any Fees</SelectItem>
                  {FEE_RANGES.map((f) => (
                    <SelectItem key={f.value} value={f.value.toString()}>{f.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {hasFilters && (
                <Button variant="ghost" size="sm" onClick={clearFilters} className="gap-1 text-muted-foreground">
                  <X className="h-3.5 w-3.5" /> Clear
                </Button>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Compare bar */}
      {compareIds.length > 0 && (
        <div className="sticky top-16 z-40 border-b border-primary/20 bg-primary/5 backdrop-blur-sm">
          <div className="container flex items-center justify-between py-3">
            <span className="text-sm font-medium text-foreground">
              {compareIds.length} college{compareIds.length > 1 ? "s" : ""} selected for comparison
            </span>
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" onClick={() => setCompareIds([])}>Clear</Button>
              <Button
                size="sm"
                disabled={compareIds.length < 2}
                onClick={() => navigate(`/compare?ids=${compareIds.join(",")}`)}
              >
                Compare Now
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Results */}
      <section className="container py-8">
        {isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-48 animate-pulse rounded-xl bg-muted" />
            ))}
          </div>
        ) : data && data.colleges.length > 0 ? (
          <>
            <p className="mb-4 text-sm text-muted-foreground">
              Showing {(page - 1) * 12 + 1}–{Math.min(page * 12, data.total)} of {data.total} colleges
            </p>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {data.colleges.map((college) => (
                <CollegeCard
                  key={college.id}
                  college={college}
                  onCompare={toggleCompare}
                  isCompareSelected={compareIds.includes(college.id)}
                />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="mt-8 flex items-center justify-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page === 1}
                  onClick={() => setPage(page - 1)}
                >
                  Previous
                </Button>
                <span className="text-sm text-muted-foreground">
                  Page {page} of {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page === totalPages}
                  onClick={() => setPage(page + 1)}
                >
                  Next
                </Button>
              </div>
            )}
          </>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <Search className="h-12 w-12 text-muted-foreground/50" />
            <h3 className="mt-4 font-heading text-lg font-semibold text-foreground">No colleges found</h3>
            <p className="mt-1 text-sm text-muted-foreground">Try adjusting your search or filters</p>
          </div>
        )}
      </section>
    </div>
  );
}
