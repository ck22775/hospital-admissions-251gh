
import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  userRoles: string[];
  loading: boolean;
  profileStatus: string | null;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [userRoles, setUserRoles] = useState<string[]>([]);
  const [profileStatus, setProfileStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchUserProfile = async (userId: string) => {
    try {
      console.log('Fetching profile for user:', userId);
      
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('account_status, requested_role')
        .eq('id', userId)
        .single();

      if (profileError) {
        console.error('Error fetching profile:', profileError);
        setProfileStatus('error');
        return null;
      }

      console.log('User profile:', profile);
      setProfileStatus(profile?.account_status || 'pending_approval');
      return profile;
    } catch (error) {
      console.error('Error fetching user profile:', error);
      setProfileStatus('error');
      return null;
    }
  };

  const fetchUserRoles = async (userId: string) => {
    try {
      console.log('Fetching roles for user:', userId);
      
      // Try to fetch user roles using the RPC function
      const { data: roles, error } = await supabase.rpc('get_user_roles', {
        _user_id: userId
      });
      
      if (error) {
        console.error('Error fetching user roles:', error);
        setUserRoles([]);
        return;
      }
      
      const rolesList = roles?.map((r: any) => r.role) || [];
      console.log('User roles:', rolesList);
      setUserRoles(rolesList);
    } catch (error) {
      console.error('Error fetching user roles:', error);
      setUserRoles([]);
    }
  };

  const handleUserSession = async (session: Session | null) => {
    console.log('Handling user session:', session?.user?.email);
    setSession(session);
    setUser(session?.user ?? null);
    
    if (session?.user) {
      try {
        // First fetch profile to check account status
        const profile = await fetchUserProfile(session.user.id);
        
        // Only fetch roles if account is approved
        if (profile?.account_status === 'approved') {
          await fetchUserRoles(session.user.id);
        } else {
          // Clear roles if account is not approved
          setUserRoles([]);
        }
      } catch (error) {
        console.error('Error in handleUserSession:', error);
        setProfileStatus('error');
        setUserRoles([]);
      } finally {
        // Always set loading to false after processing
        setLoading(false);
      }
    } else {
      setUserRoles([]);
      setProfileStatus(null);
      setLoading(false);
    }
  };

  useEffect(() => {
    let mounted = true;

    // Set up auth state listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('Auth state changed:', event, session?.user?.email);
        if (mounted) {
          await handleUserSession(session);
        }
      }
    );

    // Check for existing session
    const initializeAuth = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession();
        if (error) {
          console.error('Error getting initial session:', error);
          if (mounted) {
            setLoading(false);
          }
          return;
        }
        
        console.log('Initial session check:', session?.user?.email);
        if (mounted) {
          await handleUserSession(session);
        }
      } catch (error) {
        console.error('Error initializing auth:', error);
        if (mounted) {
          setLoading(false);
        }
      }
    };

    initializeAuth();

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const signOut = async () => {
    try {
      setLoading(true);
      await supabase.auth.signOut();
      setUser(null);
      setSession(null);
      setUserRoles([]);
      setProfileStatus(null);
    } catch (error) {
      console.error('Error signing out:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider value={{ user, session, userRoles, loading, profileStatus, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useSupabaseAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useSupabaseAuth must be used within an AuthProvider');
  }
  return context;
}
