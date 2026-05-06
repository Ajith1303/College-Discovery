import { useQuery } from "@tanstack/react-query";
import { fetchColleges, fetchCollege, fetchCollegesByIds, predictColleges } from "@/lib/colleges";

export function useColleges(params: {
  search?: string;
  location?: string;
  course?: string;
  feesMax?: number;
  page?: number;
  pageSize?: number;
}) {
  return useQuery({
    queryKey: ["colleges", params],
    queryFn: () => fetchColleges(params),
  });
}

export function useCollege(id: string) {
  return useQuery({
    queryKey: ["college", id],
    queryFn: () => fetchCollege(id),
    enabled: !!id,
  });
}

export function useCollegesByIds(ids: string[]) {
  return useQuery({
    queryKey: ["colleges-compare", ids],
    queryFn: () => fetchCollegesByIds(ids),
    enabled: ids.length > 0,
  });
}

export function usePredictColleges(exam: string, rank: number) {
  return useQuery({
    queryKey: ["predict", exam, rank],
    queryFn: () => predictColleges(exam, rank),
    enabled: !!exam && rank > 0,
  });
}
