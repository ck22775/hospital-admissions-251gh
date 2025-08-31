
import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { USER_ROLES } from '@/constants/userRoles';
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

interface UserEditDialogProps {
  open: boolean;
  onClose: () => void;
  profile: Profile;
  onSave: () => void;
}

export function UserEditDialog({ open, onClose, profile, onSave }: UserEditDialogProps) {
  const [formData, setFormData] = useState({
    full_name: profile.full_name || '',
    requested_role: profile.requested_role,
    account_status: profile.account_status,
    is_active: profile.is_active
  });
  const [currentRoles, setCurrentRoles] = useState<UserRole[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      fetchUserRoles();
    }
  }, [open, profile.id]);

  const fetchUserRoles = async () => {
    try {
      const { data, error } = await supabase.rpc('get_user_roles', {
        _user_id: profile.id
      });
      
      if (error) throw error;
      setCurrentRoles(data?.map((r: any) => r.role) || []);
    } catch (error) {
      console.error('Error fetching user roles:', error);
    }
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      // Update profile information first
      const { error: profileError } = await supabase
        .from('profiles')
        .update({
          full_name: formData.full_name,
          requested_role: formData.requested_role,
          account_status: formData.account_status,
          is_active: formData.is_active
        })
        .eq('id', profile.id);

      if (profileError) throw profileError;

      // If user is being approved and role is assigned, use the secure approve_user_account function
      if (formData.account_status === 'approved' && 
          formData.requested_role && 
          profile.account_status !== 'approved') {
        
        // Use the secure approve_user_account function instead of direct role manipulation
        const { error: approveError } = await supabase.rpc('approve_user_account', {
          _user_id: profile.id,
          _role: formData.requested_role
        });

        if (approveError) throw approveError;

        // Log the approval action for audit trail
        console.log(`User ${profile.email} approved with role ${formData.requested_role} by admin`);
      }
      // If user is already approved but role changed, update roles securely
      else if (formData.account_status === 'approved' && 
               formData.requested_role && 
               profile.account_status === 'approved') {
        
        // Remove existing roles and add new one
        const { error: deleteError } = await supabase
          .from('user_roles')
          .delete()
          .eq('user_id', profile.id);

        if (deleteError) throw deleteError;

        const { error: insertError } = await supabase
          .from('user_roles')
          .insert({
            user_id: profile.id,
            role: formData.requested_role
          });

        if (insertError) throw insertError;

        // Log the role change for audit trail
        console.log(`User ${profile.email} role changed to ${formData.requested_role} by admin`);
      }

      toast({
        title: "Επιτυχία",
        description: "Ο χρήστης ενημερώθηκε επιτυχώς"
      });

      onSave();
      onClose();

    } catch (error) {
      console.error('Error updating user:', error);
      toast({
        title: "Σφάλμα",
        description: "Δεν ήταν δυνατή η ενημέρωση του χρήστη",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Επεξεργασία Χρήστη</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              value={profile.email}
              disabled
              className="bg-gray-100"
            />
          </div>

          <div>
            <Label htmlFor="full_name">Πλήρες Όνομα</Label>
            <Input
              id="full_name"
              value={formData.full_name}
              onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
            />
          </div>

          <div>
            <Label>Ρόλος</Label>
            <Select 
              value={formData.requested_role} 
              onValueChange={(value: UserRole) => setFormData({ ...formData, requested_role: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Επιλέξτε ρόλο" />
              </SelectTrigger>
              <SelectContent>
                {USER_ROLES.map(role => (
                  <SelectItem key={role.value} value={role.value}>
                    {role.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>Κατάσταση Λογαριασμού</Label>
            <Select 
              value={formData.account_status} 
              onValueChange={(value) => setFormData({ ...formData, account_status: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Επιλέξτε κατάσταση" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pending_approval">Εκκρεμεί Έγκριση</SelectItem>
                <SelectItem value="approved">Εγκεκριμένος</SelectItem>
                <SelectItem value="rejected">Απορριφθείς</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="is_active"
              checked={formData.is_active}
              onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
            />
            <Label htmlFor="is_active">Ενεργός Χρήστης</Label>
          </div>

          {currentRoles.length > 0 && (
            <div>
              <Label>Τρέχοντες Ρόλοι</Label>
              <div className="flex flex-wrap gap-2 mt-2">
                {currentRoles.map(role => (
                  <span key={role} className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-sm">
                    {USER_ROLES.find(r => r.value === role)?.label || role}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="flex justify-end space-x-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Ακύρωση
            </Button>
            <Button onClick={handleSave} disabled={loading}>
              {loading ? 'Αποθήκευση...' : 'Αποθήκευση'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
