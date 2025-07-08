
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Database } from '@/integrations/supabase/types';
import { USER_ROLES } from '@/constants/userRoles';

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

interface UserCardProps {
  profile: Profile;
  onApproveUser: (userId: string, role: UserRole) => Promise<void>;
  onRejectUser: (userId: string) => Promise<void>;
  onToggleActive: (userId: string, isActive: boolean) => Promise<void>;
  onEditUser: (profile: Profile) => void;
}

export function UserCard({ profile, onApproveUser, onRejectUser, onToggleActive, onEditUser }: UserCardProps) {
  const getRoleLabel = (role: UserRole) => {
    const roleObj = USER_ROLES.find(r => r.value === role);
    return roleObj?.label || role;
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
        return <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200 hover:bg-emerald-100">Εγκεκριμένος</Badge>;
      case 'rejected':
        return <Badge className="bg-red-100 text-red-800 border-red-200 hover:bg-red-100">Απορριφθείς</Badge>;
      case 'pending_approval':
      default:
        return <Badge className="bg-amber-100 text-amber-800 border-amber-200 hover:bg-amber-100">Εκκρεμής</Badge>;
    }
  };

  return (
    <Card className="bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md transition-shadow duration-200">
      <CardHeader className="pb-4">
        <div className="flex justify-between items-start">
          <div className="flex-1">
            <CardTitle className="text-xl font-semibold text-slate-900 dark:text-slate-100">
              {profile.full_name || 'Χωρίς όνομα'}
            </CardTitle>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{profile.email}</p>
            <div className="mt-3">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">ΑΙΤΟΥΜΕΝΟΣ ΡΟΛΟΣ</span>
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mt-1">
                {profile.requested_role ? getRoleLabel(profile.requested_role) : 'Δεν έχει οριστεί'}
              </p>
            </div>
          </div>
          <div className="flex flex-col items-end space-y-2">
            {getStatusBadge(profile.account_status)}
            <div className="flex items-center space-x-2 bg-slate-50 dark:bg-slate-700 px-3 py-1 rounded-lg">
              <Switch
                id={`active-${profile.id}`}
                checked={profile.is_active}
                onCheckedChange={(checked) => onToggleActive(profile.id, checked)}
              />
              <Label htmlFor={`active-${profile.id}`} className="text-xs font-medium">
                {profile.is_active ? 'Ενεργός' : 'Ανενεργός'}
              </Label>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="flex flex-col space-y-3">
          {/* Action Buttons */}
          {profile.account_status === 'pending_approval' && (
            <div className="flex space-x-3">
              <Button
                onClick={() => profile.requested_role && onApproveUser(profile.id, profile.requested_role)}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm"
                disabled={!profile.requested_role}
              >
                ✓ Έγκριση
              </Button>
              <Button
                onClick={() => onRejectUser(profile.id)}
                variant="destructive"
                className="flex-1 shadow-sm"
              >
                ✗ Απόρριψη
              </Button>
            </div>
          )}
          
          <div className="flex justify-between items-center pt-2 border-t border-slate-200 dark:border-slate-600">
            <Button
              onClick={() => onEditUser(profile)}
              variant="outline"
              size="sm"
              className="border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700"
            >
              Επεξεργασία
            </Button>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {new Date(profile.created_at).toLocaleDateString('el-GR', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric'
              })}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
