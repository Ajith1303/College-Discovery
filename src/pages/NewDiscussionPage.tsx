import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Navbar } from "@/components/Navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { createDiscussion } from "@/lib/discussions";
import { fetchColleges } from "@/lib/colleges";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

const TAG_OPTIONS = ["Admissions", "Placements", "Campus Life", "Exams", "Fees", "Hostel", "Scholarships"];

export default function NewDiscussionPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [collegeId, setCollegeId] = useState("");

  const { data: collegeData } = useQuery({
    queryKey: ["colleges-all"],
    queryFn: () => fetchColleges({ pageSize: 100 }),
  });

  const mutation = useMutation({
    mutationFn: () =>
      createDiscussion({
        title,
        body,
        tags,
        college_id: collegeId || undefined,
        user_id: user!.id,
      }),
    onSuccess: (data) => {
      toast({ title: "Question posted!" });
      navigate(`/discussions/${data.id}`);
    },
    onError: (err: any) => toast({ title: "Error", description: err.message, variant: "destructive" }),
  });

  if (!user) {
    navigate("/auth");
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container max-w-2xl py-8">
        <Card>
          <CardHeader>
            <CardTitle className="font-heading text-2xl">Ask a Question</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input id="title" placeholder="What's your question?" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={200} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="body">Details</Label>
              <Textarea id="body" placeholder="Provide more details about your question..." value={body} onChange={(e) => setBody(e.target.value)} rows={6} required />
            </div>
            <div className="space-y-2">
              <Label>Related College (optional)</Label>
              <Select value={collegeId} onValueChange={setCollegeId}>
                <SelectTrigger><SelectValue placeholder="Select a college" /></SelectTrigger>
                <SelectContent>
                  {collegeData?.colleges.map((c) => (
                    <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Tags</Label>
              <div className="flex flex-wrap gap-2">
                {TAG_OPTIONS.map((tag) => (
                  <Button
                    key={tag}
                    type="button"
                    variant={tags.includes(tag) ? "default" : "outline"}
                    size="sm"
                    onClick={() => setTags((prev) => prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag])}
                  >
                    {tag}
                  </Button>
                ))}
              </div>
            </div>
            <Button
              className="w-full"
              onClick={() => mutation.mutate()}
              disabled={!title.trim() || !body.trim() || mutation.isPending}
            >
              {mutation.isPending ? "Posting…" : "Post Question"}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
