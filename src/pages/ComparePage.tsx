import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, X, GitCompareArrows, Star, MapPin, IndianRupee, Users } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/Navbar";
import { useColleges, useCollegesByIds } from "@/hooks/useColleges";
import type { College } from "@/lib/colleges";

export default function ComparePage() {
  const [searchParams] = useSearchParams();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const ids = searchParams.get("ids");
    if (ids) setSelectedIds(ids.split(",").filter(Boolean));
  }, [searchParams]);

  const { data: compareColleges, isLoading: compareLoading } = useCollegesByIds(selectedIds);
  const { data: searchResults } = useColleges({ search: search || undefined, pageSize: 5 });

  const addCollege = (id: string) => {
    if (selectedIds.length < 3 && !selectedIds.includes(id)) {
      setSelectedIds([...selectedIds, id]);
    }
    setSearch("");
  };

  const removeCollege = (id: string) => {
    setSelectedIds(selectedIds.filter((x) => x !== id));
  };

  const formatFees = (n: number) => {
    if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`;
    return `₹${(n / 1000).toFixed(0)}K`;
  };

  const formatPackage = (n: number | null) => {
    if (!n) return "N/A";
    if (n >= 100000) return `₹${(n / 100000).toFixed(1)} LPA`;
    return `₹${n.toLocaleString()}`;
  };

  const colleges = compareColleges ?? [];

  const rows: { label: string; icon: React.ElementType; getValue: (c: College) => string }[] = [
    { label: "Location", icon: MapPin, getValue: (c) => `${c.city}, ${c.state}` },
    { label: "Rating", icon: Star, getValue: (c) => `${Number(c.rating).toFixed(1)} / 5.0` },
    { label: "Type", icon: Users, getValue: (c) => c.type },
    { label: "Min Fees", icon: IndianRupee, getValue: (c) => formatFees(c.fees_min) },
    { label: "Max Fees", icon: IndianRupee, getValue: (c) => formatFees(c.fees_max) },
    { label: "Placement %", icon: Users, getValue: (c) => c.placement_percentage ? `${c.placement_percentage}%` : "N/A" },
    { label: "Avg Package", icon: IndianRupee, getValue: (c) => formatPackage(c.avg_package) },
    { label: "Highest Package", icon: IndianRupee, getValue: (c) => formatPackage(c.highest_package) },
    { label: "Established", icon: Users, getValue: (c) => c.established?.toString() ?? "N/A" },
    { label: "Accreditation", icon: Users, getValue: (c) => c.accreditation ?? "N/A" },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <section className="container py-10">
        <div className="mb-8">
          <h1 className="font-heading text-3xl font-bold text-foreground flex items-center gap-3">
            <GitCompareArrows className="h-8 w-8 text-primary" />
            Compare Colleges
          </h1>
          <p className="mt-2 text-muted-foreground">Select 2–3 colleges to compare side by side</p>
        </div>

        {/* Search to add */}
        {selectedIds.length < 3 && (
          <div className="relative max-w-md mb-8">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search colleges to add..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 bg-card"
            />
            {search && searchResults?.colleges && searchResults.colleges.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1 rounded-lg border border-border bg-card shadow-lg z-10">
                {searchResults.colleges
                  .filter((c) => !selectedIds.includes(c.id))
                  .map((c) => (
                    <button
                      key={c.id}
                      onClick={() => addCollege(c.id)}
                      className="w-full px-4 py-3 text-left hover:bg-muted transition-colors first:rounded-t-lg last:rounded-b-lg"
                    >
                      <div className="font-medium text-sm text-card-foreground">{c.name}</div>
                      <div className="text-xs text-muted-foreground">{c.city}, {c.state}</div>
                    </button>
                  ))}
              </div>
            )}
          </div>
        )}

        {/* Comparison table */}
        {colleges.length > 0 ? (
          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full">
              <thead>
                <tr className="bg-muted/50">
                  <th className="p-4 text-left text-sm font-medium text-muted-foreground w-40">Feature</th>
                  {colleges.map((c) => (
                    <th key={c.id} className="p-4 text-left min-w-[200px]">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-heading font-semibold text-card-foreground text-sm">{c.name}</div>
                          <div className="text-xs text-muted-foreground mt-0.5">{c.city}</div>
                        </div>
                        <button onClick={() => removeCollege(c.id)} className="text-muted-foreground hover:text-destructive">
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, i) => (
                  <tr key={row.label} className={i % 2 === 0 ? "bg-card" : "bg-muted/30"}>
                    <td className="p-4 text-sm font-medium text-muted-foreground">
                      <span className="flex items-center gap-2">
                        <row.icon className="h-4 w-4" />
                        {row.label}
                      </span>
                    </td>
                    {colleges.map((c) => {
                      const val = row.getValue(c);
                      // Highlight best values for specific rows
                      let isBest = false;
                      if (row.label === "Rating" && colleges.length > 1) {
                        const ratings = colleges.map((x) => Number(x.rating));
                        isBest = Number(c.rating) === Math.max(...ratings);
                      }
                      if (row.label === "Placement %" && colleges.length > 1) {
                        const placements = colleges.map((x) => x.placement_percentage ?? 0);
                        isBest = (c.placement_percentage ?? 0) === Math.max(...placements);
                      }
                      return (
                        <td key={c.id} className={`p-4 text-sm ${isBest ? "font-semibold text-primary" : "text-card-foreground"}`}>
                          {val}
                        </td>
                      );
                    })}
                  </tr>
                ))}
                {/* Courses row */}
                <tr className="bg-card">
                  <td className="p-4 text-sm font-medium text-muted-foreground">Courses</td>
                  {colleges.map((c) => (
                    <td key={c.id} className="p-4">
                      <div className="flex flex-wrap gap-1">
                        {c.courses.slice(0, 4).map((course) => (
                          <span key={course} className="inline-block rounded bg-secondary px-2 py-0.5 text-xs text-secondary-foreground">
                            {course}
                          </span>
                        ))}
                        {c.courses.length > 4 && (
                          <span className="text-xs text-muted-foreground">+{c.courses.length - 4}</span>
                        )}
                      </div>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center rounded-xl border border-dashed border-border">
            <GitCompareArrows className="h-16 w-16 text-muted-foreground/30" />
            <h3 className="mt-4 font-heading text-lg font-semibold text-foreground">No colleges selected</h3>
            <p className="mt-1 text-sm text-muted-foreground">Search and add colleges to start comparing</p>
          </div>
        )}
      </section>
    </div>
  );
}
