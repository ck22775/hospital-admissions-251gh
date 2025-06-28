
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
        setProfileStatus('pending_approval');
        return { account_status: 'pending_approval' };
      }

      console.log('User profile:', profile);
      const status = profile?.account_status || 'pending_approval';
      setProfileStatus(status);
      return { account_status: status };
    } catch (error) {
      console.error('Error fetching user profile:', error);
      setProfileStatus('pending_approval');
      return { account_status: 'pending_approval' };
    }
  };

  const fetchUserRoles = async (userId: string) => {
    try {
      console.log('Fetching roles for user:', userId);
      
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

  useEffect(() => {
    let mounted = true;

    const initAuth = async () => {
      try {
        console.log('Initializing auth...');
        
        // Get current session first
        const { data: { session: currentSession }, error } = await supabase.auth.getSession();
        
        if (error) {
          console.error('Error getting session:', error);
        }

        if (mounted) {
          console.log('Current session:', currentSession?.user?.email || 'none');
          setSession(currentSession);
          setUser(currentSession?.user ?? null);

          if (currentSession?.user) {
            const profile = await fetchUserProfile(currentSession.user.id);
            if (profile?.account_status === 'approved') {
              await fetchUserRoles(currentSession.user.id);
            }
          }
        }

        // Set up listener for future auth changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange(
          async (event, session) => {
            console.log('Auth state changed:', event, session?.user?.email || 'none');
            
            if (!mounted) return;

            setSession(session);
            setUser(session?.user ?? null);

            if (session?.user) {
              const profile = await fetchUserProfile(session.user.id);
              if (profile?.account_status === 'approved') {
                await fetchUserRoles(session.user.id);
              } else {
                setUserRoles([]);
              }
            } else {
              setUserRoles([]);
              setProfileStatus(null);
            }
          }
        );

        return () => {
          subscription.unsubscribe();
        };
      } catch (error) {
        console.error('Error in auth initialization:', error);
      } finally {
        if (mounted) {
          console.log('Auth initialization complete, setting loading to false');
          setLoading(false);
        }
      }
    };

    const cleanup = initAuth();

    return () => {
      mounted = false;
      cleanup.then(cleanupFn => cleanupFn?.());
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
