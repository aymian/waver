import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Volume2, VolumeX, Maximize, Settings, SkipBack, SkipForward, Pause, Play } from "lucide-react";
import { toast } from "sonner";

const Watch = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [movie, setMovie] = useState(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [loading, setLoading] = useState(true);

  const TMDB_API_KEY = "8265bd1679663a7ea12ac168da84d2e8";
  const TMDB_BASE_URL = "https://api.themoviedb.org/3";

  useEffect(() => {
    if (id) {
      fetchMovieDetails();
    }
  }, [id]);

  const fetchMovieDetails = async () => {
    try {
      const response = await fetch(`${TMDB_BASE_URL}/movie/${id}?api_key=${TMDB_API_KEY}`);
      const data = await response.json();
      setMovie(data);
    } catch (error) {
      console.error('Error fetching movie details:', error);
      toast.error('Failed to load movie');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center text-white">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-lg">Loading movie...</p>
        </div>
      </div>
    );
  }

  if (!movie) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center text-white">
          <h1 className="text-2xl font-bold mb-4">Movie not found</h1>
          <Button onClick={() => navigate('/')} variant="outline">Go Home</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black">
      {/* Full Screen Video Player */}
      <div className="relative w-full h-screen">
        <iframe
          src={`https://vidsrc-embed.ru/embed/movie/${id}?autoplay=1`}
          className="w-full h-full"
          allowFullScreen
          title={movie.title}
          allow="autoplay; encrypted-media"
        />
        
        {/* Minimal Overlay - Only Back Button */}
        <div className="absolute inset-0 group pointer-events-none">
          {/* Top Back Button */}
          <div className="absolute top-4 left-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-50 pointer-events-auto">
            <Button
              variant="ghost"
              onClick={() => navigate(`/movie-details/${id}`)}
              className="text-white hover:bg-black/50 px-3 py-2 rounded-md transition-colors backdrop-blur-sm border border-white/20"
            >
              <ArrowLeft className="w-5 h-5 mr-2" />
              Back to Details
            </Button>
          </div>
          
          {/* Movie Title Overlay */}
          <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-50 pointer-events-none">
            <div className="text-white text-right bg-black/50 px-4 py-2 rounded-md backdrop-blur-sm border border-white/20">
              <h1 className="text-lg font-semibold">{movie.title}</h1>
              <p className="text-xs opacity-75">
                {new Date(movie.release_date).getFullYear()} • {Math.floor(movie.runtime / 60)}h {movie.runtime % 60}m
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Watch;
