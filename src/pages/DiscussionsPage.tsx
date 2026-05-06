import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { fetchDiscussions } from "@/lib/discussions";
import { useAuth } from "@/hooks/useAuth";
import { Search, MessageSquare, Plus, ChevronUp } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export default function DiscussionsPage() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const { user } = useAuth();
  const navigate = useNavigate();

  const { data, isLoading } = useQuery({
    queryKey: ["discussions", search, page],
    queryFn: () => fetchDiscussions({ search: search || undefined, page }),
  });

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container py-8">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-heading text-3xl font-bold">Q&A Discussions</h1>
            <p className="text-muted-foreground">Ask questions, share experiences, help others</p>
          </div>
          <Button onClick={() => user ? navigate("/discussions/new") : navigate("/auth")} className="gap-2">
            <Plus className="h-4 w-4" /> Ask a Question
          </Button>
        </div>

        <div className="relative mb-6">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search discussions..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="pl-10"
          />
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="animate-pulse"><CardContent className="p-6"><div className="h-6 w-3/4 rounded bg-muted" /><div className="mt-2 h-4 w-1/2 rounded bg-muted" /></CardContent></Card>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {data?.discussions.map((d) => (
              <Link key={d.id} to={`/discussions/${d.id}`}>
                <Card className="transition-colors hover:bg-muted/50">
                  <CardContent className="flex items-start gap-4 p-5">
                    <div className="flex flex-col items-center gap-1 text-muted-foreground">
                      <ChevronUp className="h-4 w-4" />
                      <span className="text-sm font-medium">{d.upvotes}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-foreground line-clamp-1">{d.title}</h3>
                      <p className="mt-1 text-sm text-muted-foreground line-clamp-2">{d.body}</p>
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        {d.tags.map((t) => <Badge key={t} variant="secondary" className="text-xs">{t}</Badge>)}
                        {d.colleges && <Badge variant="outline" className="text-xs">{d.colleges.name}</Badge>}
                        <span className="ml-auto text-xs text-muted-foreground">
                          {d.profiles?.display_name ?? "Anonymous"} · {formatDistanceToNow(new Date(d.created_at), { addSuffix: true })}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
            {data?.discussions.length === 0 && (
              <div className="py-20 text-center text-muted-foreground">
                <MessageSquare className="mx-auto mb-4 h-12 w-12 opacity-50" />
                <p className="text-lg font-medium">No discussions yet</p>
                <p>Be the first to ask a question!</p>
              </div>
            )}
          </div>
        )}

        {data && data.total > 10 && (
          <div className="mt-6 flex justify-center gap-2">
            <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</Button>
            <Button variant="outline" size="sm" disabled={page * 10 >= data.total} onClick={() => setPage(page + 1)}>Next</Button>
          </div>
        )}
      </div>
    </div>
  );
}
