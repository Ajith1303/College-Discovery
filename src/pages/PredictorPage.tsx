import { useState } from "react";
import { BrainCircuit, Search, Star, MapPin, IndianRupee } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Navbar } from "@/components/Navbar";
import { usePredictColleges } from "@/hooks/useColleges";
import { Link } from "react-router-dom";

const EXAMS = [
  { value: "JEE Advanced", label: "JEE Advanced" },
  { value: "JEE Main", label: "JEE Main" },
  { value: "GATE", label: "GATE" },
  { value: "BITSAT", label: "BITSAT" },
  { value: "VITEEE", label: "VITEEE" },
  { value: "SRMJEEE", label: "SRMJEEE" },
  { value: "MET", label: "MET (Manipal)" },
  { value: "WBJEE", label: "WBJEE" },
  { value: "MHT CET", label: "MHT CET" },
  { value: "TNEA", label: "TNEA" },
  { value: "UGEE", label: "UGEE" },
];

export default function PredictorPage() {
  const [exam, setExam] = useState("");
  const [rankInput, setRankInput] = useState("");
  const [submittedExam, setSubmittedExam] = useState("");
  const [submittedRank, setSubmittedRank] = useState(0);

  const { data: predictions, isLoading } = usePredictColleges(submittedExam, submittedRank);

  const handlePredict = () => {
    const rank = parseInt(rankInput);
    if (exam && rank > 0) {
      setSubmittedExam(exam);
      setSubmittedRank(rank);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <section className="container py-10">
        <div className="mb-8">
          <h1 className="font-heading text-3xl font-bold text-foreground flex items-center gap-3">
            <BrainCircuit className="h-8 w-8 text-primary" />
            College Predictor
          </h1>
          <p className="mt-2 text-muted-foreground">
            Enter your exam and rank to discover colleges you can get into
          </p>
        </div>

        {/* Input form */}
        <div className="max-w-xl rounded-xl border border-border bg-card p-6 shadow-sm">
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-card-foreground mb-1.5 block">Select Exam</label>
              <Select value={exam} onValueChange={setExam}>
                <SelectTrigger className="bg-background">
                  <SelectValue placeholder="Choose your exam" />
                </SelectTrigger>
                <SelectContent>
                  {EXAMS.map((e) => (
                    <SelectItem key={e.value} value={e.value}>{e.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium text-card-foreground mb-1.5 block">Your Rank</label>
              <Input
                type="number"
                placeholder="Enter your rank"
                value={rankInput}
                onChange={(e) => setRankInput(e.target.value)}
                className="bg-background"
              />
            </div>
            <Button onClick={handlePredict} disabled={!exam || !rankInput} className="w-full gap-2">
              <Search className="h-4 w-4" />
              Predict Colleges
            </Button>
          </div>
        </div>

        {/* Results */}
        {submittedExam && submittedRank > 0 && (
          <div className="mt-8">
            <h2 className="font-heading text-xl font-semibold text-foreground mb-4">
              Colleges for {submittedExam} Rank {submittedRank}
            </h2>

            {isLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="h-24 animate-pulse rounded-xl bg-muted" />
                ))}
              </div>
            ) : predictions && predictions.length > 0 ? (
              <div className="space-y-3">
                {predictions.map((college) => (
                  <Link
                    key={college.id}
                    to={`/college/${college.id}`}
                    className="flex items-center justify-between rounded-xl border border-border bg-card p-5 transition-all hover:shadow-md hover:border-primary/30"
                  >
                    <div className="flex-1">
                      <h3 className="font-heading font-semibold text-card-foreground">{college.name}</h3>
                      <div className="mt-1 flex items-center gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5" /> {college.city}, {college.state}
                        </span>
                        <span className="flex items-center gap-1">
                          <IndianRupee className="h-3.5 w-3.5" />
                          ₹{(college.fees_min / 100000).toFixed(1)}L - ₹{(college.fees_max / 100000).toFixed(1)}L
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <Badge variant={college.type === "Government" ? "default" : "outline"}>
                        {college.type}
                      </Badge>
                      <div className="flex items-center gap-1 text-accent">
                        <Star className="h-4 w-4 fill-accent" />
                        <span className="font-heading font-bold">{Number(college.rating).toFixed(1)}</span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-border py-16 text-center">
                <BrainCircuit className="mx-auto h-12 w-12 text-muted-foreground/30" />
                <h3 className="mt-4 font-heading text-lg font-semibold text-foreground">No colleges found</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  No colleges match your rank for {submittedExam}. Try a different exam or rank.
                </p>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
