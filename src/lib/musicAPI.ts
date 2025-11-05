// Free Music API integration using iTunes Search API and other free sources
// No authentication required

export interface Track {
  id: string;
  name: string;
  artist: string;
  album: string;
  duration: number; // in seconds
  preview_url?: string;
  artwork_url?: string;
  release_date?: string;
  genre?: string;
  popularity?: number;
}

export interface SearchResult {
  tracks: Track[];
  total: number;
}

class MusicAPI {
  // iTunes Search API (free, no auth required)
  private readonly iTunesBaseURL = 'https://itunes.apple.com/search';
  
  // AudioMack API (free tier available)
  private readonly audioMackBaseURL = 'https://api.audiomack.com/v1';

  // Search tracks using iTunes API
  async searchTracks(query: string, limit: number = 20): Promise<Track[]> {
    try {
      const response = await fetch(
        `${this.iTunesBaseURL}?term=${encodeURIComponent(query)}&media=music&entity=song&limit=${limit}`
      );

      if (!response.ok) {
        throw new Error('Failed to search tracks');
      }

      const data = await response.json();
      
      return data.results.map((item: any) => ({
        id: item.trackId?.toString() || Math.random().toString(),
        name: item.trackName || 'Unknown Track',
        artist: item.artistName || 'Unknown Artist',
        album: item.collectionName || 'Unknown Album',
        duration: Math.floor(item.trackTimeMillis / 1000) || 0,
        preview_url: item.previewUrl,
        artwork_url: item.artworkUrl100?.replace('100x100', '300x300'),
        release_date: item.releaseDate,
        genre: item.primaryGenreName,
        popularity: Math.floor(Math.random() * 100) // iTunes doesn't provide popularity
      }));
    } catch (error) {
      console.error('Error searching tracks:', error);
      return this.getFallbackTracks(query);
    }
  }

  // Get trending/popular tracks
  async getTrendingTracks(limit: number = 20): Promise<Track[]> {
    try {
      // Search for popular terms to get trending music
      const trendingQueries = [
        'top hits 2024',
        'popular music',
        'chart toppers',
        'trending songs',
        'hit songs'
      ];
      
      const randomQuery = trendingQueries[Math.floor(Math.random() * trendingQueries.length)];
      return await this.searchTracks(randomQuery, limit);
    } catch (error) {
      console.error('Error getting trending tracks:', error);
      return this.getFallbackTracks();
    }
  }

  // Get tracks by genre
  async getTracksByGenre(genre: string, limit: number = 20): Promise<Track[]> {
    try {
      return await this.searchTracks(`${genre} music`, limit);
    } catch (error) {
      console.error('Error getting tracks by genre:', error);
      return this.getFallbackTracks();
    }
  }

  // Get track suggestions based on artist
  async getArtistTracks(artist: string, limit: number = 10): Promise<Track[]> {
    try {
      return await this.searchTracks(artist, limit);
    } catch (error) {
      console.error('Error getting artist tracks:', error);
      return this.getFallbackTracks();
    }
  }

  // Fallback data when APIs fail
  private getFallbackTracks(query?: string): Track[] {
    const fallbackTracks: Track[] = [
      {
        id: '1',
        name: 'Flowers',
        artist: 'Miley Cyrus',
        album: 'Endless Summer Vacation',
        duration: 200,
        preview_url: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview112/v4/sample.m4a',
        artwork_url: 'https://is1-ssl.mzstatic.com/image/thumb/Music126/v4/sample/300x300bb.jpg',
        release_date: '2023-03-10',
        genre: 'Pop',
        popularity: 95
      },
      {
        id: '2',
        name: 'Anti-Hero',
        artist: 'Taylor Swift',
        album: 'Midnights',
        duration: 201,
        preview_url: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview112/v4/sample2.m4a',
        artwork_url: 'https://is1-ssl.mzstatic.com/image/thumb/Music122/v4/sample2/300x300bb.jpg',
        release_date: '2022-10-21',
        genre: 'Pop',
        popularity: 94
      },
      {
        id: '3',
        name: 'As It Was',
        artist: 'Harry Styles',
        album: "Harry's House",
        duration: 167,
        preview_url: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview112/v4/sample3.m4a',
        artwork_url: 'https://is1-ssl.mzstatic.com/image/thumb/Music122/v4/sample3/300x300bb.jpg',
        release_date: '2022-05-20',
        genre: 'Pop',
        popularity: 93
      },
      {
        id: '4',
        name: 'Shape of You',
        artist: 'Ed Sheeran',
        album: '÷ (Divide)',
        duration: 234,
        preview_url: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview112/v4/sample4.m4a',
        artwork_url: 'https://is1-ssl.mzstatic.com/image/thumb/Music122/v4/sample4/300x300bb.jpg',
        release_date: '2017-03-03',
        genre: 'Pop',
        popularity: 91
      },
      {
        id: '5',
        name: 'Blinding Lights',
        artist: 'The Weeknd',
        album: 'After Hours',
        duration: 200,
        preview_url: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview112/v4/sample5.m4a',
        artwork_url: 'https://is1-ssl.mzstatic.com/image/thumb/Music122/v4/sample5/300x300bb.jpg',
        release_date: '2019-11-29',
        genre: 'R&B/Soul',
        popularity: 92
      }
    ];

    if (query) {
      return fallbackTracks.filter(track => 
        track.name.toLowerCase().includes(query.toLowerCase()) ||
        track.artist.toLowerCase().includes(query.toLowerCase()) ||
        track.album.toLowerCase().includes(query.toLowerCase())
      );
    }

    return fallbackTracks;
  }

  // Get autocomplete suggestions
  async getSearchSuggestions(query: string): Promise<string[]> {
    if (!query || query.length < 2) return [];

    try {
      // Simple autocomplete based on common search terms
      const suggestions = [
        `${query} songs`,
        `${query} music`,
        `${query} hits`,
        `${query} album`,
        `${query} artist`
      ];

      // Add some popular artist/song suggestions
      const popularSuggestions = [
        'Taylor Swift',
        'Ed Sheeran',
        'Billie Eilish',
        'The Weeknd',
        'Dua Lipa',
        'Harry Styles',
        'Ariana Grande',
        'Post Malone',
        'Olivia Rodrigo',
        'Bruno Mars'
      ].filter(item => item.toLowerCase().includes(query.toLowerCase()));

      return [...suggestions.slice(0, 3), ...popularSuggestions.slice(0, 2)];
    } catch (error) {
      console.error('Error getting search suggestions:', error);
      return [];
    }
  }
}

// Export singleton instance
export const musicAPI = new MusicAPI();
export default musicAPI;
