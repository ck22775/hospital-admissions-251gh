
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { XCircle } from 'lucide-react';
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

interface UserCardProps {
  profile: Profile;
  onApproveUser: (userId: string, role: UserRole) => void;
  onRejectUser: (userId: string) => void;
  onToggleActive: (userId: string, isActive: boolean) => void;
}

export function UserCard({ profile, onApproveUser, onRejectUser, onToggleActive }: UserCardProps) {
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

  return (
    <Card>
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
                onCheckedChange={(checked) => onToggleActive(profile.id, checked)}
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
              <Select onValueChange={(role) => onApproveUser(profile.id, role as UserRole)}>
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
                onClick={() => onRejectUser(profile.id)}
              >
                <XCircle className="h-4 w-4 mr-1" />
                Απόρριψη
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
