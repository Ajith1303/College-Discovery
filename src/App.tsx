import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import CollegesPage from "./pages/CollegesPage";
import CollegeDetailPage from "./pages/CollegeDetailPage";
import ComparePage from "./pages/ComparePage";
import PredictorPage from "./pages/PredictorPage";
import AuthPage from "./pages/AuthPage";
import DiscussionsPage from "./pages/DiscussionsPage";
import DiscussionDetailPage from "./pages/DiscussionDetailPage";
import NewDiscussionPage from "./pages/NewDiscussionPage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<CollegesPage />} />
          <Route path="/college/:id" element={<CollegeDetailPage />} />
          <Route path="/compare" element={<ComparePage />} />
          <Route path="/predictor" element={<PredictorPage />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/discussions" element={<DiscussionsPage />} />
          <Route path="/discussions/new" element={<NewDiscussionPage />} />
          <Route path="/discussions/:id" element={<DiscussionDetailPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
