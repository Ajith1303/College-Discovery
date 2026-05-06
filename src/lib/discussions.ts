import { supabase } from "@/integrations/supabase/client";

export interface Discussion {
  id: string;
  user_id: string;
  college_id: string | null;
  title: string;
  body: string;
  tags: string[];
  upvotes: number;
  created_at: string;
  updated_at: string;
  profiles?: { display_name: string | null; avatar_url: string | null };
  colleges?: { name: string } | null;
  answer_count?: number;
}

export interface Answer {
  id: string;
  discussion_id: string;
  user_id: string;
  body: string;
  upvotes: number;
  is_accepted: boolean;
  created_at: string;
  updated_at: string;
  profiles?: { display_name: string | null; avatar_url: string | null };
}

export async function fetchDiscussions(params: { search?: string; tag?: string; page?: number; pageSize?: number }) {
  const { search, tag, page = 1, pageSize = 10 } = params;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = supabase
    .from("discussions")
    .select("*, profiles!discussions_user_id_fkey(display_name, avatar_url), colleges(name)", { count: "exact" });

  if (search) {
    query = query.or(`title.ilike.%${search}%,body.ilike.%${search}%`);
  }
  if (tag) {
    query = query.contains("tags", [tag]);
  }

  query = query.order("created_at", { ascending: false }).range(from, to);

  const { data, error, count } = await query;
  if (error) throw error;
  return { discussions: (data ?? []) as unknown as Discussion[], total: count ?? 0 };
}

export async function fetchDiscussion(id: string) {
  const { data, error } = await supabase
    .from("discussions")
    .select("*, profiles!discussions_user_id_fkey(display_name, avatar_url), colleges(name)")
    .eq("id", id)
    .single();
  if (error) throw error;
  return data as unknown as Discussion;
}

export async function fetchAnswers(discussionId: string) {
  const { data, error } = await supabase
    .from("answers")
    .select("*, profiles!answers_user_id_fkey(display_name, avatar_url)")
    .eq("discussion_id", discussionId)
    .order("is_accepted", { ascending: false })
    .order("upvotes", { ascending: false })
    .order("created_at", { ascending: true });
  if (error) throw error;
  return (data ?? []) as unknown as Answer[];
}

export async function createDiscussion(params: { title: string; body: string; tags: string[]; college_id?: string; user_id: string }) {
  const { data, error } = await supabase
    .from("discussions")
    .insert({
      title: params.title,
      body: params.body,
      tags: params.tags,
      college_id: params.college_id || null,
      user_id: params.user_id,
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function createAnswer(params: { discussion_id: string; body: string; user_id: string }) {
  const { data, error } = await supabase
    .from("answers")
    .insert({
      discussion_id: params.discussion_id,
      body: params.body,
      user_id: params.user_id,
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}
