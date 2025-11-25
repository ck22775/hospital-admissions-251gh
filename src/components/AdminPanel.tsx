import { Header } from '@/components/Header';
import { UserCard } from '@/components/admin/UserCard';
import { UserEditDialog } from '@/components/admin/UserEditDialog';
import { useAdminPanel } from '@/hooks/useAdminPanel';
import { useState } from 'react';
import { Database } from '@/integrations/supabase/types';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { RefreshCw, Users, Search } from 'lucide-react';

type UserRole = Database['public']['Enums']['user_role'];

interface Profile {
  id: string;
  email: string;
  full_name: string;
  requested_role: UserRole;
  account_status: string;
  is_active: boolean;
  created_at: string;
}

export function AdminPanel() {
  const { profiles, loading, handleApproveUser, handleRejectUser, handleToggleActive, fetchProfiles } = useAdminPanel();
  const [editingUser, setEditingUser] = useState<Profile | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  const filteredProfiles = profiles.filter(profile => {
    const matchesSearch = profile.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      profile.email?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = filterStatus === 'all' || profile.account_status === filterStatus;
    
    return matchesSearch && matchesStatus;
  });

  const statusCounts = {
    all: profiles.length,
    pending_approval: profiles.filter(p => p.account_status === 'pending_approval').length,
    approved: profiles.filter(p => p.account_status === 'approved').length,
    rejected: profiles.filter(p => p.account_status === 'rejected').length,
  };

  const handleEditUser = (profile: Profile) => {
    setEditingUser(profile);
  };

  const handleCloseEdit = () => {
    setEditingUser(null);
  };

  if (loading) {
    return <div className="flex justify-center p-8">Φόρτωση...</div>;
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="space-y-6">
          {/* Modern Header */}
          <div className="flex flex-col space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-primary/10 rounded-xl">
                <Users className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h1 className="text-3xl font-bold tracking-tight">Διαχείριση Χρηστών</h1>
                <p className="text-muted-foreground">Διαχειριστείτε και εποπτεύστε όλους τους χρήστες του συστήματος</p>
              </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <button
                onClick={() => setFilterStatus('all')}
                className={`p-4 rounded-xl border-2 transition-all hover:shadow-md ${
                  filterStatus === 'all' 
                    ? 'border-primary bg-primary/5' 
                    : 'border-border bg-card hover:border-primary/50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Σύνολο</p>
                    <p className="text-2xl font-bold">{statusCounts.all}</p>
                  </div>
                  <Badge variant="secondary">Όλοι</Badge>
                </div>
              </button>

              <button
                onClick={() => setFilterStatus('pending_approval')}
                className={`p-4 rounded-xl border-2 transition-all hover:shadow-md ${
                  filterStatus === 'pending_approval' 
                    ? 'border-primary bg-primary/5' 
                    : 'border-border bg-card hover:border-primary/50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Εκκρεμείς</p>
                    <p className="text-2xl font-bold">{statusCounts.pending_approval}</p>
                  </div>
                  <Badge variant="outline" className="bg-yellow-500/10 text-yellow-600 border-yellow-500/20">
                    Αναμονή
                  </Badge>
                </div>
              </button>

              <button
                onClick={() => setFilterStatus('approved')}
                className={`p-4 rounded-xl border-2 transition-all hover:shadow-md ${
                  filterStatus === 'approved' 
                    ? 'border-primary bg-primary/5' 
                    : 'border-border bg-card hover:border-primary/50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Εγκεκριμένοι</p>
                    <p className="text-2xl font-bold">{statusCounts.approved}</p>
                  </div>
                  <Badge variant="outline" className="bg-green-500/10 text-green-600 border-green-500/20">
                    Ενεργοί
                  </Badge>
                </div>
              </button>

              <button
                onClick={() => setFilterStatus('rejected')}
                className={`p-4 rounded-xl border-2 transition-all hover:shadow-md ${
                  filterStatus === 'rejected' 
                    ? 'border-primary bg-primary/5' 
                    : 'border-border bg-card hover:border-primary/50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Απορριφθέντες</p>
                    <p className="text-2xl font-bold">{statusCounts.rejected}</p>
                  </div>
                  <Badge variant="outline" className="bg-red-500/10 text-red-600 border-red-500/20">
                    Rejected
                  </Badge>
                </div>
              </button>
            </div>

            {/* Search and Actions */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Αναζήτηση με όνομα ή email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 h-11"
                />
              </div>
              <Button
                onClick={fetchProfiles}
                variant="outline"
                size="default"
                className="h-11"
                disabled={loading}
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                Ανανέωση
              </Button>
            </div>
          </div>

          {/* Users Grid */}
          <div className="grid gap-4">
            {loading ? (
              <div className="flex justify-center items-center py-12">
                <RefreshCw className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : filteredProfiles.length === 0 ? (
              <div className="bg-card rounded-xl border border-border p-12 text-center">
                <Users className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                <h3 className="text-lg font-semibold mb-2">Δεν βρέθηκαν χρήστες</h3>
                <p className="text-muted-foreground">
                  {searchTerm ? 'Δοκιμάστε διαφορετικά κριτήρια αναζήτησης' : 'Δεν υπάρχουν χρήστες στο σύστημα'}
                </p>
              </div>
            ) : (
              filteredProfiles.map((profile) => (
                <UserCard
                  key={profile.id}
                  profile={profile}
                  onApproveUser={handleApproveUser}
                  onRejectUser={handleRejectUser}
                  onToggleActive={handleToggleActive}
                  onEditUser={handleEditUser}
                />
              ))
            )}
          </div>
        </div>
      </div>

      {editingUser && (
        <UserEditDialog
          open={!!editingUser}
          onClose={handleCloseEdit}
          profile={editingUser}
          onSave={handleCloseEdit}
        />
      )}
    </div>
  );
}