import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

export type College = Tables<"colleges">;

export async function fetchColleges(params: {
  search?: string;
  location?: string;
  course?: string;
  feesMax?: number;
  page?: number;
  pageSize?: number;
}) {
  const { search, location, course, feesMax, page = 1, pageSize = 12 } = params;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = supabase
    .from("colleges")
    .select("*", { count: "exact" });

  if (search) {
    query = query.ilike("name", `%${search}%`);
  }
  if (location) {
    query = query.or(`state.ilike.%${location}%,city.ilike.%${location}%`);
  }
  if (course) {
    query = query.contains("courses", [course]);
  }
  if (feesMax) {
    query = query.lte("fees_min", feesMax);
  }

  query = query.order("rating", { ascending: false }).range(from, to);

  const { data, error, count } = await query;
  if (error) throw error;
  return { colleges: data ?? [], total: count ?? 0 };
}

export async function fetchCollege(id: string) {
  const { data, error } = await supabase
    .from("colleges")
    .select("*")
    .eq("id", id)
    .single();
  if (error) throw error;
  return data;
}

export async function fetchCollegesByIds(ids: string[]) {
  const { data, error } = await supabase
    .from("colleges")
    .select("*")
    .in("id", ids);
  if (error) throw error;
  return data ?? [];
}

export async function predictColleges(exam: string, rank: number): Promise<College[]> {
  const { data, error } = await supabase
    .from("colleges")
    .select("*")
    .order("rating", { ascending: false });

  if (error) throw error;
  if (!data) return [];

  return data.filter((college) => {
    const cutoffs = college.exam_cutoffs as Record<string, Record<string, number>> | null;
    if (!cutoffs) return false;
    const examCutoff = cutoffs[exam];
    if (!examCutoff) return false;
    return Object.values(examCutoff).some(
      (cutoff) => typeof cutoff === "number" && rank <= cutoff
    );
  });
}
