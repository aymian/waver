import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { getStories, viewStory, createStory, type Story } from "@/lib/chat";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Plus, X, Eye, Heart, Send } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";

const Stories = () => {
  const { currentUser } = useAuth();
  const [stories, setStories] = useState<Story[]>([]);
  const [selectedStory, setSelectedStory] = useState<Story | null>(null);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [newStoryContent, setNewStoryContent] = useState("");
  const [backgroundColor, setBackgroundColor] = useState("#000000");
  const [loading, setLoading] = useState(true);

  const backgroundColors = [
    "#000000", "#1a1a1a", "#333333", "#4a4a4a",
    "#ef4444", "#f97316", "#eab308", "#22c55e",
    "#3b82f6", "#8b5cf6", "#ec4899", "#06b6d4"
  ];

  useEffect(() => {
    if (!currentUser) return;

    const loadStories = async () => {
      try {
        const storiesData = await getStories(currentUser.id);
        setStories(storiesData);
      } catch (error) {
        console.error('Error loading stories:', error);
        toast.error('Failed to load stories');
      } finally {
        setLoading(false);
      }
    };

    loadStories();
  }, [currentUser]);

  const handleCreateStory = async () => {
    if (!currentUser || !newStoryContent.trim()) return;

    try {
      const story = await createStory(
        currentUser.id,
        newStoryContent.trim(),
        undefined,
        undefined,
        backgroundColor
      );

      if (story) {
        setStories(prev => [story, ...prev]);
        setNewStoryContent("");
        setShowCreateDialog(false);
        toast.success("Story created!");
      }
    } catch (error) {
      console.error('Error creating story:', error);
      toast.error('Failed to create story');
    }
  };

  const handleViewStory = async (story: Story) => {
    if (!currentUser) return;

    setSelectedStory(story);
    
    if (!story.has_viewed) {
      await viewStory(story.id, currentUser.id);
      setStories(prev => 
        prev.map(s => s.id === story.id ? { ...s, has_viewed: true, view_count: (s.view_count || 0) + 1 } : s)
      );
    }
  };

  const groupedStories = stories.reduce((acc, story) => {
    const userId = story.user_id;
    if (!acc[userId]) {
      acc[userId] = [];
    }
    acc[userId].push(story);
    return acc;
  }, {} as Record<string, Story[]>);

  if (loading) {
    return (
      <div className="flex items-center gap-4 p-4">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="animate-pulse">
            <div className="w-16 h-16 bg-muted rounded-full"></div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <>
      <div className="flex items-center gap-4 p-4 overflow-x-auto">
        {/* Add Story Button */}
        <motion.div
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowCreateDialog(true)}
          className="flex-shrink-0 cursor-pointer"
        >
          <div className="relative">
            <Avatar className="w-16 h-16 border-2 border-dashed border-primary">
              <AvatarImage src={currentUser?.user_metadata?.avatar_url} />
              <AvatarFallback className="bg-primary/10">
                {currentUser?.user_metadata?.full_name?.charAt(0) || 'U'}
              </AvatarFallback>
            </Avatar>
            <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-primary rounded-full flex items-center justify-center">
              <Plus className="w-4 h-4 text-primary-foreground" />
            </div>
          </div>
          <p className="text-xs text-center mt-2 text-muted-foreground">Add Story</p>
        </motion.div>

        {/* Stories */}
        {Object.entries(groupedStories).map(([userId, userStories]) => {
          const latestStory = userStories[0];
          const hasUnviewed = userStories.some(story => !story.has_viewed);
          
          return (
            <motion.div
              key={userId}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleViewStory(latestStory)}
              className="flex-shrink-0 cursor-pointer"
            >
              <div className="relative">
                <Avatar className={`w-16 h-16 border-2 ${hasUnviewed ? 'border-primary' : 'border-muted'}`}>
                  <AvatarImage src={latestStory.user?.avatar_url} />
                  <AvatarFallback>
                    {latestStory.user?.display_name?.charAt(0) || latestStory.user?.full_name?.charAt(0) || 'U'}
                  </AvatarFallback>
                </Avatar>
                {userStories.length > 1 && (
                  <div className="absolute -top-1 -right-1 w-5 h-5 bg-primary rounded-full flex items-center justify-center">
                    <span className="text-xs text-primary-foreground font-bold">
                      {userStories.length}
                    </span>
                  </div>
                )}
              </div>
              <p className="text-xs text-center mt-2 truncate w-16">
                {latestStory.user?.display_name || latestStory.user?.full_name || 'User'}
              </p>
            </motion.div>
          );
        })}
      </div>

      {/* Create Story Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Create Story</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            {/* Background Color Picker */}
            <div>
              <label className="text-sm font-medium mb-2 block">Background Color</label>
              <div className="flex flex-wrap gap-2">
                {backgroundColors.map((color) => (
                  <button
                    key={color}
                    onClick={() => setBackgroundColor(color)}
                    className={`w-8 h-8 rounded-full border-2 ${
                      backgroundColor === color ? 'border-primary' : 'border-muted'
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>

            {/* Story Preview */}
            <div 
              className="w-full h-40 rounded-lg flex items-center justify-center p-4"
              style={{ backgroundColor }}
            >
              <p className="text-white text-center break-words">
                {newStoryContent || "Your story text will appear here..."}
              </p>
            </div>

            {/* Story Content */}
            <Textarea
              placeholder="What's on your mind?"
              value={newStoryContent}
              onChange={(e) => setNewStoryContent(e.target.value)}
              className="resize-none"
              rows={3}
            />

            {/* Actions */}
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => setShowCreateDialog(false)}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                onClick={handleCreateStory}
                disabled={!newStoryContent.trim()}
                className="flex-1"
              >
                <Send className="w-4 h-4 mr-2" />
                Share Story
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Story Viewer */}
      <Dialog open={!!selectedStory} onOpenChange={() => setSelectedStory(null)}>
        <DialogContent className="sm:max-w-md p-0 overflow-hidden">
          {selectedStory && (
            <div 
              className="relative w-full h-96 flex items-center justify-center p-6"
              style={{ backgroundColor: selectedStory.background_color }}
            >
              {/* Close Button */}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelectedStory(null)}
                className="absolute top-2 right-2 text-white hover:bg-white/20"
              >
                <X className="w-4 h-4" />
              </Button>

              {/* Story Content */}
              <div className="text-center">
                {selectedStory.media_url ? (
                  <img 
                    src={selectedStory.media_url} 
                    alt="Story" 
                    className="max-w-full max-h-80 object-contain rounded-lg"
                  />
                ) : (
                  <p className="text-white text-lg break-words">
                    {selectedStory.content}
                  </p>
                )}
              </div>

              {/* Story Info */}
              <div className="absolute bottom-4 left-4 right-4">
                <div className="flex items-center justify-between text-white">
                  <div className="flex items-center gap-2">
                    <Avatar className="w-8 h-8">
                      <AvatarImage src={selectedStory.user?.avatar_url} />
                      <AvatarFallback className="text-xs">
                        {selectedStory.user?.display_name?.charAt(0) || 'U'}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-sm font-medium">
                      {selectedStory.user?.display_name || selectedStory.user?.full_name}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-2 text-sm">
                    <Eye className="w-4 h-4" />
                    <span>{selectedStory.view_count || 0}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default Stories;
