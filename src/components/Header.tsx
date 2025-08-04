
import { Button } from '@/components/ui/button';
import { LogOut, User } from 'lucide-react';
import { useSupabaseAuth } from '@/hooks/useSupabaseAuth';
import { Logo } from '@/components/ui/logo';

export function Header() {
  const { user, signOut, userRoles } = useSupabaseAuth();

  const getRoleDisplayName = (roles: string[]) => {
    if (roles.includes('admin')) return 'Διαχειριστής';
    if (roles.includes('hospital_director')) return 'Διοικητής Νοσοκομείου';
    if (roles.some(role => role.includes('department_director'))) return 'Διευθυντής Τομέα';
    if (roles.some(role => role.includes('clinic_director'))) return 'Διευθυντής Κλινικής';
    if (roles.some(role => role.includes('doctor'))) return 'Ιατρός';
    if (roles.includes('receptionist')) return 'Γραμματέας';
    return 'Χρήστης';
  };

  // Get full name from user metadata or default to email
  const getDisplayName = () => {
    return user?.user_metadata?.full_name || user?.email || 'Χρήστης';
  };

  return (
    <header className="bg-white shadow-sm border-b sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-4">
            <Logo className="h-10 w-10" />
            <div>
              <h1 className="text-xl font-semibold text-gray-900">
                251 Γενικό Νοσοκομείο Αεροπορίας
              </h1>
              <p className="text-sm text-gray-600">Σύστημα Διαχείρισης Εισαγωγών</p>
            </div>
          </div>
          
          {user && (
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 text-sm text-gray-700">
                <User className="h-4 w-4" />
                <div className="text-right">
                  <p className="font-medium">{getDisplayName()}</p>
                  {userRoles.length > 0 && (
                    <p className="text-xs text-gray-500">
                      {getRoleDisplayName(userRoles)}
                    </p>
                  )}
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={signOut}
                className="flex items-center space-x-2"
              >
                <LogOut className="h-4 w-4" />
                <span>Αποσύνδεση</span>
              </Button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
