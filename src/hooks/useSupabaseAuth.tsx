
import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  userRoles: string[];
  loading: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [userRoles, setUserRoles] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchUserRoles = async (userId: string) => {
    try {
      console.log('Fetching roles for user:', userId);
      
      // First check if user profile exists and is approved
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('account_status, requested_role')
        .eq('id', userId)
        .single();

      if (profileError) {
        console.error('Error fetching profile:', profileError);
        setUserRoles([]);
        return;
      }

      console.log('User profile:', profile);

      // If account is not approved, don't fetch roles
      if (profile?.account_status !== 'approved') {
        console.log('Account not approved, no roles assigned');
        setUserRoles([]);
        return;
      }

      // Fetch user roles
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

  // Function to fix existing admin accounts that are still pending
  const fixPendingAdminAccounts = async () => {
    try {
      console.log('Checking for pending admin accounts to fix...');
      
      // Find profiles with admin requested_role but pending status
      const { data: pendingAdmins, error } = await supabase
        .from('profiles')
        .select('id, email, requested_role')
        .eq('requested_role', 'admin')
        .eq('account_status', 'pending_approval');

      if (error) {
        console.error('Error fetching pending admins:', error);
        return;
      }

      if (pendingAdmins && pendingAdmins.length > 0) {
        console.log('Found pending admin accounts to fix:', pendingAdmins);
        
        for (const admin of pendingAdmins) {
          // Approve the admin account using the RPC function
          const { error: approveError } = await supabase.rpc('approve_user_account', {
            _user_id: admin.id,
            _role: 'admin'
          });

          if (approveError) {
            console.error('Error approving admin account:', admin.email, approveError);
          } else {
            console.log('Successfully approved admin account:', admin.email);
          }
        }
      }
    } catch (error) {
      console.error('Error fixing pending admin accounts:', error);
    }
  };

  useEffect(() => {
    // Set up auth state listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('Auth state changed:', event, session?.user?.email);
        setSession(session);
        setUser(session?.user ?? null);
        
        if (session?.user) {
          // Fix any pending admin accounts when user logs in
          if (event === 'SIGNED_IN') {
            await fixPendingAdminAccounts();
          }
          
          // Fetch user roles with a delay to ensure profile is created/updated
          setTimeout(() => {
            fetchUserRoles(session.user.id);
          }, 1500);
        } else {
          setUserRoles([]);
        }
        
        setLoading(false);
      }
    );

    // Check for existing session
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      console.log('Initial session check:', session?.user?.email);
      setSession(session);
      setUser(session?.user ?? null);
      
      if (session?.user) {
        // Fix any pending admin accounts on initial load
        await fixPendingAdminAccounts();
        fetchUserRoles(session.user.id);
      }
      
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setSession(null);
    setUserRoles([]);
  };

  return (
    <AuthContext.Provider value={{ user, session, userRoles, loading, signOut }}>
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
