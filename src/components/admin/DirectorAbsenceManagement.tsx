import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertTriangle, Calendar, User, Crown, Shield, Building2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { format } from 'date-fns';
import { el } from 'date-fns/locale';
import { Database } from '@/integrations/supabase/types';

type UserRole = Database['public']['Enums']['user_role'];

interface DirectorAbsenceManagementProps {
  currentAbsence?: {
    absent_from: string | null;
    absent_to: string | null;
    absence_reason: string | null;
  } | null;
  onAbsenceUpdate?: () => void;
  directorRole: UserRole;
  title: string;
  description: string;
}

interface Profile {
  id: string;
  full_name: string;
  email: string;
}

interface RoleDelegation {
  id: string;
  delegate_id: string;
  delegation_start: string;
  delegation_end: string;
  delegate_name: string;
}

const getRoleIcon = (role: UserRole) => {
  if (role === 'hospital_director') return Crown;
  if (role.includes('department_director')) return Shield;
  if (role.includes('clinic_director')) return Building2;
  return User;
};

export function DirectorAbsenceManagement({ 
  currentAbsence, 
  onAbsenceUpdate,
  directorRole,
  title,
  description
}: DirectorAbsenceManagementProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    absentFrom: '',
    absentTo: '',
    reason: '',
    delegateId: ''
  });
  const [availableUsers, setAvailableUsers] = useState<Profile[]>([]);
  const [currentDelegation, setCurrentDelegation] = useState<RoleDelegation | null>(null);
  const { toast } = useToast();

  const isCurrentlyAbsent = currentAbsence?.absent_from && currentAbsence?.absent_to &&
    new Date() >= new Date(currentAbsence.absent_from) &&
    new Date() <= new Date(currentAbsence.absent_to);

  const RoleIcon = getRoleIcon(directorRole);

  useEffect(() => {
    if (isOpen) {
      fetchAvailableUsers();
      fetchCurrentDelegation();
      if (currentAbsence) {
        setFormData({
          absentFrom: currentAbsence.absent_from || '',
          absentTo: currentAbsence.absent_to || '',
          reason: currentAbsence.absence_reason || '',
          delegateId: ''
        });
      }
    }
  }, [isOpen, currentAbsence]);

  const fetchAvailableUsers = async () => {
    try {
      const { data: userData, error: userError } = await supabase.auth.getUser();
      if (userError) throw userError;

      const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name, email')
        .eq('account_status', 'approved')
        .eq('is_active', true)
        .neq('id', userData.user?.id);

      if (error) throw error;
      setAvailableUsers(data || []);
    } catch (error) {
      console.error('Error fetching users:', error);
      toast({
        title: "Σφάλμα",
        description: "Αδυναμία φόρτωσης λίστας χρηστών",
        variant: "destructive"
      });
    }
  };

  const fetchCurrentDelegation = async () => {
    try {
      const { data: user } = await supabase.auth.getUser();
      if (!user.user) return;

      const { data, error } = await supabase
        .from('role_delegations')
        .select(`
          id,
          delegate_id,
          delegation_start,
          delegation_end,
          profiles!role_delegations_delegate_id_fkey(full_name)
        `)
        .eq('delegator_id', user.user.id)
        .eq('delegated_role', directorRole)
        .eq('is_active', true)
        .single();

      if (error && error.code !== 'PGRST116') throw error;
      
      if (data) {
        setCurrentDelegation({
          id: data.id,
          delegate_id: data.delegate_id,
          delegation_start: data.delegation_start,
          delegation_end: data.delegation_end,
          delegate_name: (data.profiles as any)?.full_name || 'Άγνωστος'
        });
      }
    } catch (error) {
      console.error('Error fetching delegation:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data: user } = await supabase.auth.getUser();
      if (!user.user) throw new Error('No user found');

      if (!formData.delegateId) {
        toast({
          title: "Σφάλμα",
          description: "Πρέπει να επιλέξετε χρήστη για ανάθεση αρμοδιοτήτων",
          variant: "destructive"
        });
        return;
      }

      // Update absence in profiles
      const { error: profileError } = await supabase
        .from('profiles')
        .update({
          absent_from: formData.absentFrom,
          absent_to: formData.absentTo,
          absence_reason: formData.reason
        })
        .eq('id', user.user.id);

      if (profileError) throw profileError;

      // Create or update role delegation
      const { error: delegationError } = await supabase
        .from('role_delegations')
        .upsert({
          delegator_id: user.user.id,
          delegate_id: formData.delegateId,
          delegated_role: directorRole,
          delegation_start: formData.absentFrom,
          delegation_end: formData.absentTo,
          is_active: true
        }, {
          onConflict: 'delegator_id,delegated_role,is_active'
        });

      if (delegationError) throw delegationError;

      // Run delegation management function
      await supabase.rpc('manage_role_delegations');

      toast({
        title: "Επιτυχία",
        description: "Η απουσία και η ανάθεση αρμοδιοτήτων καταχωρήθηκαν επιτυχώς"
      });

      setIsOpen(false);
      onAbsenceUpdate?.();
    } catch (error) {
      console.error('Error saving absence:', error);
      toast({
        title: "Σφάλμα",
        description: "Αδυναμία αποθήκευσης της απουσίας",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleClearAbsence = async () => {
    setLoading(true);
    try {
      const { data: user } = await supabase.auth.getUser();
      if (!user.user) throw new Error('No user found');

      // Clear absence
      const { error: profileError } = await supabase
        .from('profiles')
        .update({
          absent_from: null,
          absent_to: null,
          absence_reason: null
        })
        .eq('id', user.user.id);

      if (profileError) throw profileError;

      // Deactivate delegation
      const { error: delegationError } = await supabase
        .from('role_delegations')
        .update({ is_active: false })
        .eq('delegator_id', user.user.id)
        .eq('delegated_role', directorRole);

      if (delegationError) throw delegationError;

      // Run delegation management function
      await supabase.rpc('manage_role_delegations');

      toast({
        title: "Επιτυχία",
        description: "Η απουσία και η ανάθεση διαγράφηκαν επιτυχώς"
      });

      setIsOpen(false);
      onAbsenceUpdate?.();
    } catch (error) {
      console.error('Error clearing absence:', error);
      toast({
        title: "Σφάλμα",
        description: "Αδυναμία διαγραφής της απουσίας",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="w-full">
      <CardHeader className="space-y-4">
        <div className="flex items-center gap-2">
          <RoleIcon className="h-5 w-5 text-primary" />
          <CardTitle>{title}</CardTitle>
        </div>
        <CardDescription>
          {description}
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {isCurrentlyAbsent && (
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              <div className="space-y-2">
                <p><strong>Βρίσκεστε σε απουσία:</strong></p>
                <p>Από: {format(new Date(currentAbsence!.absent_from!), 'dd/MM/yyyy', { locale: el })}</p>
                <p>Έως: {format(new Date(currentAbsence!.absent_to!), 'dd/MM/yyyy', { locale: el })}</p>
                {currentAbsence!.absence_reason && (
                  <p>Λόγος: {currentAbsence!.absence_reason}</p>
                )}
                {currentDelegation && (
                  <p><strong>Αρμοδιότητες ανατέθηκαν σε:</strong> {currentDelegation.delegate_name}</p>
                )}
              </div>
            </AlertDescription>
          </Alert>
        )}

        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" className="w-full">
              <Calendar className="h-4 w-4 mr-2" />
              {currentAbsence?.absent_from ? 'Επεξεργασία Απουσίας' : 'Ορισμός Απουσίας'}
            </Button>
          </DialogTrigger>

          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <RoleIcon className="h-5 w-5 text-primary" />
                Διαχείριση Απουσίας & Ανάθεσης
              </DialogTitle>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="absentFrom">Από</Label>
                  <Input
                    id="absentFrom"
                    type="date"
                    value={formData.absentFrom}
                    onChange={(e) => setFormData({ ...formData, absentFrom: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="absentTo">Έως</Label>
                  <Input
                    id="absentTo"
                    type="date"
                    value={formData.absentTo}
                    onChange={(e) => setFormData({ ...formData, absentTo: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="reason">Λόγος Απουσίας</Label>
                <Textarea
                  id="reason"
                  value={formData.reason}
                  onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                  placeholder="Εισάγετε τον λόγο της απουσίας..."
                  rows={3}
                />
              </div>

              <div>
                <Label htmlFor="delegate">Ανάθεση Αρμοδιοτήτων</Label>
                <Select
                  value={formData.delegateId}
                  onValueChange={(value) => setFormData({ ...formData, delegateId: value })}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Επιλέξτε χρήστη για ανάθεση..." />
                  </SelectTrigger>
                  <SelectContent>
                    {availableUsers.map((user) => (
                      <SelectItem key={user.id} value={user.id}>
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4" />
                          <div>
                            <div className="font-medium">{user.full_name}</div>
                            <div className="text-sm text-muted-foreground">{user.email}</div>
                          </div>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-sm text-muted-foreground mt-1">
                  Ο επιλεγμένος χρήστης θα έχει προσωρινά τα δικαιώματά σας κατά τη διάρκεια της απουσίας σας.
                </p>
              </div>

              <div className="flex gap-2 pt-4">
                <Button type="submit" disabled={loading} className="flex-1">
                  {loading ? 'Αποθήκευση...' : 'Αποθήκευση'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsOpen(false)}
                  disabled={loading}
                >
                  Ακύρωση
                </Button>
              </div>

              {currentAbsence?.absent_from && (
                <Button
                  type="button"
                  variant="destructive"
                  onClick={handleClearAbsence}
                  disabled={loading}
                  className="w-full"
                >
                  Διαγραφή Απουσίας
                </Button>
              )}
            </form>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}