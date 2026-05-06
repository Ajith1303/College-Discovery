import { useState } from "react";
import { useParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Navbar } from "@/components/Navbar";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { fetchDiscussion, fetchAnswers, createAnswer } from "@/lib/discussions";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { formatDistanceToNow } from "date-fns";
import { ChevronUp, CheckCircle2, MessageSquare, User } from "lucide-react";
import { Link } from "react-router-dom";

export default function DiscussionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [answerBody, setAnswerBody] = useState("");

  const { data: discussion, isLoading } = useQuery({
    queryKey: ["discussion", id],
    queryFn: () => fetchDiscussion(id!),
    enabled: !!id,
  });

  const { data: answers } = useQuery({
    queryKey: ["answers", id],
    queryFn: () => fetchAnswers(id!),
    enabled: !!id,
  });

  const answerMutation = useMutation({
    mutationFn: () => createAnswer({ discussion_id: id!, body: answerBody, user_id: user!.id }),
    onSuccess: () => {
      setAnswerBody("");
      queryClient.invalidateQueries({ queryKey: ["answers", id] });
      toast({ title: "Answer posted!" });
    },
    onError: (err: any) => toast({ title: "Error", description: err.message, variant: "destructive" }),
  });

  if (isLoading) return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container py-8"><div className="animate-pulse space-y-4"><div className="h-8 w-2/3 rounded bg-muted" /><div className="h-40 rounded bg-muted" /></div></div>
    </div>
  );

  if (!discussion) return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container py-20 text-center text-muted-foreground">Discussion not found.</div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container max-w-3xl py-8">
        {/* Question */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <h1 className="font-heading text-2xl font-bold">{discussion.title}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              <User className="h-3.5 w-3.5" />
              <span>{discussion.profiles?.display_name ?? "Anonymous"}</span>
              <span>·</span>
              <span>{formatDistanceToNow(new Date(discussion.created_at), { addSuffix: true })}</span>
              {discussion.colleges && <Badge variant="outline">{discussion.colleges.name}</Badge>}
            </div>
            <div className="mt-4 whitespace-pre-wrap text-foreground">{discussion.body}</div>
            <div className="mt-4 flex flex-wrap gap-2">
              {discussion.tags.map((t) => <Badge key={t} variant="secondary">{t}</Badge>)}
            </div>
          </CardContent>
        </Card>

        {/* Answers */}
        <h2 className="mb-4 font-heading text-lg font-semibold flex items-center gap-2">
          <MessageSquare className="h-5 w-5" />
          {answers?.length ?? 0} Answer{(answers?.length ?? 0) !== 1 ? "s" : ""}
        </h2>

        <div className="space-y-3 mb-8">
          {answers?.map((a) => (
            <Card key={a.id} className={a.is_accepted ? "border-green-500/50" : ""}>
              <CardContent className="flex gap-4 p-5">
                <div className="flex flex-col items-center gap-1 text-muted-foreground">
                  <ChevronUp className="h-4 w-4" />
                  <span className="text-sm font-medium">{a.upvotes}</span>
                  {a.is_accepted && <CheckCircle2 className="h-4 w-4 text-green-500" />}
                </div>
                <div className="flex-1">
                  <p className="whitespace-pre-wrap text-foreground">{a.body}</p>
                  <p className="mt-3 text-xs text-muted-foreground">
                    {a.profiles?.display_name ?? "Anonymous"} · {formatDistanceToNow(new Date(a.created_at), { addSuffix: true })}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Post answer */}
        {user ? (
          <Card>
            <CardContent className="p-6">
              <h3 className="mb-3 font-semibold">Your Answer</h3>
              <Textarea
                placeholder="Write your answer here..."
                value={answerBody}
                onChange={(e) => setAnswerBody(e.target.value)}
                rows={5}
              />
              <Button
                className="mt-3"
                onClick={() => answerMutation.mutate()}
                disabled={!answerBody.trim() || answerMutation.isPending}
              >
                {answerMutation.isPending ? "Posting…" : "Post Answer"}
              </Button>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="p-6 text-center">
              <p className="text-muted-foreground">
                <Link to="/auth" className="text-primary hover:underline font-medium">Sign in</Link> to post an answer.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
