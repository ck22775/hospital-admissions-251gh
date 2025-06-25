import { Header } from '@/components/ui/Header';
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { CheckCircle, XCircle, UserCheck, UserX } from 'lucide-react';
import { Database } from '@/integrations/supabase/types';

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

const USER_ROLES: { value: UserRole; label: string }[] = [
  { value: 'admin', label: 'Διαχειριστής' },
  { value: 'hospital_director', label: 'Διοικητής Νοσοκομείου' },
  { value: 'surgical_department_director', label: 'Διευθυντής Χειρουργικού Τομέα' },
  { value: 'pathological_department_director', label: 'Διευθυντής Παθολογικού Τομέα' },
  { value: 'laboratories_department_director', label: 'Διευθυντής Τομέα Εργαστηρίων' },
  { value: 'dental_department_director', label: 'Διευθυντής Οδοντιατρικού Τομέα' },
  { value: 'receptionist', label: 'Γραμματέας' }
];

export function AdminPanel() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfiles();
  }, []);

  const fetchProfiles = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setProfiles(data || []);
    } catch (error) {
      console.error('Error fetching profiles:', error);
      toast({
        title: "Σφάλμα",
        description: "Δεν ήταν δυνατή η φόρτωση των χρηστών",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleApproveUser = async (userId: string, role: UserRole) => {
    try {
      const { error } = await supabase.rpc('approve_user_account', {
        _user_id: userId,
        _role: role
      });

      if (error) throw error;

      toast({
        title: "Επιτυχία",
        description: "Ο χρήστης εγκρίθηκε επιτυχώς"
      });

      fetchProfiles();
    } catch (error) {
      console.error('Error approving user:', error);
      toast({
        title: "Σφάλμα",
        description: "Δεν ήταν δυνατή η έγκριση του χρήστη",
        variant: "destructive"
      });
    }
  };

  const handleRejectUser = async (userId: string) => {
    try {
      const { error } = await supabase.rpc('reject_user_account', {
        _user_id: userId
      });

      if (error) throw error;

      toast({
        title: "Επιτυχία",
        description: "Ο χρήστης απορρίφθηκε"
      });

      fetchProfiles();
    } catch (error) {
      console.error('Error rejecting user:', error);
      toast({
        title: "Σφάλμα",
        description: "Δεν ήταν δυνατή η απόρριψη του χρήστη",
        variant: "destructive"
      });
    }
  };

  const handleToggleActive = async (userId: string, isActive: boolean) => {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ is_active: isActive })
        .eq('id', userId);

      if (error) throw error;

      toast({
        title: "Επιτυχία",
        description: `Ο χρήστης ${isActive ? 'ενεργοποιήθηκε' : 'απενεργοποιήθηκε'}`
      });

      fetchProfiles();
    } catch (error) {
      console.error('Error toggling user status:', error);
      toast({
        title: "Σφάλμα",
        description: "Δεν ήταν δυνατή η ενημέρωση του χρήστη",
        variant: "destructive"
      });
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending_approval':
        return <Badge variant="outline" className="text-yellow-600">Εκκρεμεί</Badge>;
      case 'approved':
        return <Badge variant="outline" className="text-green-600">Εγκεκριμένος</Badge>;
      case 'rejected':
        return <Badge variant="outline" className="text-red-600">Απορριφθείς</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  if (loading) {
    return <div className="flex justify-center p-8">Φόρτωση...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        <div className="space-y-6">
          <h1 className="text-2xl font-bold">Διαχείριση Χρηστών</h1>
          
          <div className="grid gap-4">
            {profiles.map((profile) => (
              <Card key={profile.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg">{profile.full_name}</CardTitle>
                      <p className="text-sm text-gray-600">{profile.email}</p>
                    </div>
                    <div className="flex items-center space-x-2">
                      {getStatusBadge(profile.account_status)}
                      <div className="flex items-center space-x-2">
                        <Label htmlFor={`active-${profile.id}`}>Ενεργός</Label>
                        <Switch
                          id={`active-${profile.id}`}
                          checked={profile.is_active}
                          onCheckedChange={(checked) => handleToggleActive(profile.id, checked)}
                        />
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <Label>Αιτούμενος Ρόλος:</Label>
                      <p className="text-sm font-medium">
                        {profile.requested_role ? USER_ROLES.find(r => r.value === profile.requested_role)?.label || profile.requested_role : 'Δεν έχει επιλεχθεί'}
                      </p>
                    </div>
                    
                    {profile.account_status === 'pending_approval' && (
                      <div className="flex space-x-2">
                        <Select onValueChange={(role) => handleApproveUser(profile.id, role as UserRole)}>
                          <SelectTrigger className="flex-1">
                            <SelectValue placeholder="Επιλέξτε ρόλο για έγκριση" />
                          </SelectTrigger>
                          <SelectContent>
                            {USER_ROLES.map(role => (
                              <SelectItem key={role.value} value={role.value}>
                                {role.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleRejectUser(profile.id)}
                        >
                          <XCircle className="h-4 w-4 mr-1" />
                          Απόρριψη
                        </Button>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
