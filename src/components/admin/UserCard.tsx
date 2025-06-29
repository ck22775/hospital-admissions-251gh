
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
        return <Badge variant="default" className="bg-green-500">Εγκεκριμένος</Badge>;
      case 'rejected':
        return <Badge variant="destructive">Απορριφθείς</Badge>;
      case 'pending_approval':
      default:
        return <Badge variant="secondary">Εκκρεμής</Badge>;
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="text-lg">{profile.full_name || 'Χωρίς όνομα'}</CardTitle>
            <p className="text-sm text-gray-600">{profile.email}</p>
          </div>
          {getStatusBadge(profile.account_status)}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label className="text-sm font-medium">Αιτούμενος Ρόλος:</Label>
          <p className="text-sm">{profile.requested_role ? getRoleLabel(profile.requested_role) : 'Δεν έχει οριστεί'}</p>
        </div>

        <div className="flex items-center space-x-2">
          <Switch
            id={`active-${profile.id}`}
            checked={profile.is_active}
            onCheckedChange={(checked) => onToggleActive(profile.id, checked)}
          />
          <Label htmlFor={`active-${profile.id}`}>
            {profile.is_active ? 'Ενεργός' : 'Ανενεργός'}
          </Label>
        </div>

        <div className="flex space-x-2">
          <Button
            onClick={() => onEditUser(profile)}
            variant="outline"
            className="flex-1"
          >
            Επεξεργασία
          </Button>
        </div>

        {profile.account_status === 'pending_approval' && (
          <div className="flex space-x-2">
            <Button
              onClick={() => profile.requested_role && onApproveUser(profile.id, profile.requested_role)}
              className="flex-1 bg-green-600 hover:bg-green-700"
              disabled={!profile.requested_role}
            >
              Έγκριση
            </Button>
            <Button
              onClick={() => onRejectUser(profile.id)}
              variant="destructive"
              className="flex-1"
            >
              Απόρριψη
            </Button>
          </div>
        )}

        <div className="text-xs text-gray-500">
          Δημιουργήθηκε: {new Date(profile.created_at).toLocaleDateString('el-GR')}
        </div>
      </CardContent>
    </Card>
  );
}
