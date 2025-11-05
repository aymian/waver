import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import Index from "./pages/Index";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import VerifyEmail from "./pages/VerifyEmail";
import Onboarding from "./pages/Onboarding";
import Profile from "./pages/Profile";
import NotificationsNew from "./pages/NotificationsNew";
import MovieDetails from "./pages/MovieDetails";
import SeriesDetails from "./pages/SeriesDetails";
import MovieDetailsNew from "./pages/MovieDetailsNew";
import SeriesDetailsNew from "./pages/SeriesDetailsNew";
import Music from "./pages/Music";
import MusicTest from "./pages/MusicTest";
import Billing from "./pages/Billing";
import Payment from "./pages/Payment";
import PaymentVerification from "./pages/PaymentVerification";
import Manager from "./pages/Manager";
import Watch from "./pages/Watch";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <AuthProvider>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/verify-email" element={<VerifyEmail />} />
              <Route path="/onboarding" element={<Onboarding />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/profile/:userId" element={<Profile />} />
              <Route path="/notifications" element={<NotificationsNew />} />
              <Route path="/movie/:id" element={<MovieDetails />} />
              <Route path="/movie-details/:id" element={<MovieDetails />} />
              <Route path="/series/:id" element={<SeriesDetailsNew />} />
              <Route path="/serie-details/:id" element={<SeriesDetailsNew />} />
              <Route path="/music" element={<Music />} />
              <Route path="/billing" element={<Billing />} />
              <Route path="/payment" element={<Payment />} />
              <Route path="/payment-verification" element={<PaymentVerification />} />
              <Route path="/manager" element={<Manager />} />
              <Route path="/watch/:id" element={<Watch />} />
              
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </AuthProvider>
        </BrowserRouter>
      </TooltipProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
