import { supabase } from './supabase';

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  avatar_url?: string;
  bio?: string;
  country_name?: string;
  onboarding_completed: boolean;
  created_at: string;
}

export const searchUsers = async (query: string): Promise<UserProfile[]> => {
  if (!query || query.trim().length < 2) {
    return [];
  }

  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, email, full_name, avatar_url, bio, country_name, onboarding_completed, created_at')
      .or(`full_name.ilike.%${query}%,email.ilike.%${query}%,bio.ilike.%${query}%`)
      .eq('onboarding_completed', true)
      .limit(10)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error searching users:', error);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error('Error in searchUsers:', error);
    return [];
  }
};

export const getPopularUsers = async (): Promise<UserProfile[]> => {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, email, full_name, avatar_url, bio, country_name, onboarding_completed, created_at')
      .eq('onboarding_completed', true)
      .not('avatar_url', 'is', null)
      .limit(5)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching popular users:', error);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error('Error in getPopularUsers:', error);
    return [];
  }
};
