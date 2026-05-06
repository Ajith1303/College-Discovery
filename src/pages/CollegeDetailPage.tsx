import { useParams } from "react-router-dom";
import { MapPin, Star, IndianRupee, Users, ExternalLink, Calendar, Award, Building } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Navbar } from "@/components/Navbar";
import { useCollege } from "@/hooks/useColleges";

const MOCK_REVIEWS = [
  { name: "Rahul S.", rating: 4.5, text: "Amazing campus and faculty. The placement cell is very active and supportive.", year: "2024" },
  { name: "Priya M.", rating: 4.0, text: "Good infrastructure and research opportunities. Hostel life is great.", year: "2023" },
  { name: "Amit K.", rating: 4.8, text: "Best decision of my life to join this college. The peer group is incredible.", year: "2024" },
];

export default function CollegeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: college, isLoading } = useCollege(id ?? "");

  const formatCurrency = (n: number | null) => {
    if (!n) return "N/A";
    if (n >= 100000) return `₹${(n / 100000).toFixed(1)} LPA`;
    if (n >= 1000) return `₹${(n / 1000).toFixed(0)}K`;
    return `₹${n}`;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container py-12">
          <div className="h-64 animate-pulse rounded-xl bg-muted" />
        </div>
      </div>
    );
  }

  if (!college) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container flex items-center justify-center py-20">
          <p className="text-muted-foreground">College not found</p>
        </div>
      </div>
    );
  }

  const cutoffs = college.exam_cutoffs as Record<string, Record<string, number>> | null;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero section */}
      <section className="bg-gradient-to-br from-primary/8 via-background to-accent/5 py-12">
        <div className="container">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <Badge variant={college.type === "Government" ? "default" : "outline"}>
                  {college.type}
                </Badge>
                {college.accreditation && (
                  <Badge variant="secondary" className="gap-1">
                    <Award className="h-3 w-3" /> {college.accreditation}
                  </Badge>
                )}
              </div>
              <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                {college.name}
              </h1>
              <div className="mt-3 flex flex-wrap items-center gap-4 text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <MapPin className="h-4 w-4" /> {college.city}, {college.state}
                </span>
                {college.established && (
                  <span className="flex items-center gap-1.5">
                    <Calendar className="h-4 w-4" /> Est. {college.established}
                  </span>
                )}
                {college.website && (
                  <a href={college.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-primary hover:underline">
                    <ExternalLink className="h-4 w-4" /> Website
                  </a>
                )}
              </div>
              <p className="mt-4 max-w-2xl text-muted-foreground leading-relaxed">
                {college.description}
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-xl bg-card border border-border p-4 shadow-sm">
              <Star className="h-8 w-8 text-accent fill-accent" />
              <div>
                <div className="font-heading text-3xl font-bold text-foreground">{Number(college.rating).toFixed(1)}</div>
                <div className="text-xs text-muted-foreground">Overall Rating</div>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <StatCard icon={IndianRupee} label="Annual Fees" value={`₹${(college.fees_min / 100000).toFixed(1)}L - ₹${(college.fees_max / 100000).toFixed(1)}L`} />
            <StatCard icon={Users} label="Total Students" value={college.total_students?.toLocaleString() ?? "N/A"} />
            <StatCard icon={Building} label="Campus Size" value={college.campus_size ?? "N/A"} />
            <StatCard icon={Award} label="Placement Rate" value={college.placement_percentage ? `${college.placement_percentage}%` : "N/A"} />
          </div>
        </div>
      </section>

      {/* Tabs */}
      <section className="container py-8">
        <Tabs defaultValue="courses" className="w-full">
          <TabsList className="mb-6 w-full justify-start bg-muted/50">
            <TabsTrigger value="courses">Courses</TabsTrigger>
            <TabsTrigger value="placements">Placements</TabsTrigger>
            <TabsTrigger value="cutoffs">Cutoffs</TabsTrigger>
            <TabsTrigger value="reviews">Reviews</TabsTrigger>
          </TabsList>

          <TabsContent value="courses">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {college.courses.map((course) => (
                <div key={course} className="flex items-center gap-3 rounded-lg border border-border bg-card p-4">
                  <div className="h-2 w-2 rounded-full bg-primary" />
                  <span className="font-medium text-card-foreground">{course}</span>
                </div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="placements">
            <div className="grid gap-6 sm:grid-cols-3">
              <PlacementCard title="Average Package" value={formatCurrency(college.avg_package)} />
              <PlacementCard title="Highest Package" value={formatCurrency(college.highest_package)} />
              <PlacementCard title="Placement Rate" value={college.placement_percentage ? `${college.placement_percentage}%` : "N/A"} />
            </div>
          </TabsContent>

          <TabsContent value="cutoffs">
            {cutoffs && Object.keys(cutoffs).length > 0 ? (
              <div className="space-y-4">
                {Object.entries(cutoffs).map(([exam, categories]) => (
                  <div key={exam} className="rounded-lg border border-border bg-card p-5">
                    <h3 className="font-heading text-lg font-semibold text-card-foreground mb-3">{exam}</h3>
                    <div className="grid gap-2 sm:grid-cols-3">
                      {Object.entries(categories as Record<string, number>).map(([cat, val]) => (
                        <div key={cat} className="flex justify-between rounded-md bg-muted/50 px-3 py-2">
                          <span className="text-sm text-muted-foreground capitalize">{cat}</span>
                          <span className="font-medium text-foreground">
                            {typeof val === "number" ? (cat === "cutoff" ? val : `Rank ${val}`) : String(val)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground">No cutoff data available</p>
            )}
          </TabsContent>

          <TabsContent value="reviews">
            <div className="space-y-4">
              {MOCK_REVIEWS.map((review, i) => (
                <div key={i} className="rounded-lg border border-border bg-card p-5">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-card-foreground">{review.name}</span>
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 text-accent fill-accent" />
                      <span className="text-sm font-medium text-foreground">{review.rating}</span>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">{review.text}</p>
                  <p className="mt-2 text-xs text-muted-foreground">Class of {review.year}</p>
                </div>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </section>
    </div>
  );
}

function StatCard({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <Icon className="h-5 w-5 text-primary mb-2" />
      <div className="font-heading text-lg font-bold text-card-foreground">{value}</div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </div>
  );
}

function PlacementCard({ title, value }: { title: string; value: string }) {
  return (
    <div className="rounded-xl border border-border bg-card p-6 text-center">
      <div className="text-sm text-muted-foreground mb-1">{title}</div>
      <div className="font-heading text-2xl font-bold text-primary">{value}</div>
    </div>
  );
}
