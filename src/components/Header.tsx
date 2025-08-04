
import { Button } from '@/components/ui/button';
import { LogOut, User, Stethoscope, Settings } from 'lucide-react';
import { useSupabaseAuth } from '@/hooks/useSupabaseAuth';
import { Logo } from '@/components/ui/logo';
import { useNavigate, useLocation } from 'react-router-dom';

export function Header() {
  const { user, signOut, userRoles } = useSupabaseAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const getRoleDisplayName = (roles: string[]) => {
    if (roles.includes('admin')) return 'Διαχειριστής';
    if (roles.includes('hospital_director')) return 'Διοικητής Νοσοκομείου';
    if (roles.includes('deputy_hospital_director')) return 'Α\' Υποδιοικητής';
    if (roles.some(role => role.includes('department_director'))) return 'Διευθυντής Τομέα';
    if (roles.some(role => role.includes('clinic_director'))) return 'Διευθυντής Κλινικής';
    if (roles.some(role => role.includes('doctor'))) return 'Ιατρός';
    if (roles.includes('receptionist')) return 'Διακίνηση Ασθενών';
    return 'Χρήστης';
  };

  // Get full name from user metadata or default to email
  const getDisplayName = () => {
    return user?.user_metadata?.full_name || user?.email || 'Χρήστης';
  };

  const handleNavigateToDirectorDashboard = () => {
    navigate('/hospital-director');
  };

  const handleNavigateToMain = () => {
    navigate('/');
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
              {/* Navigation buttons for specific roles */}
              {userRoles.includes('hospital_director') && (
                <div className="flex items-center space-x-2">
                  {location.pathname !== '/hospital-director' && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleNavigateToDirectorDashboard}
                      className="flex items-center space-x-2"
                    >
                      <Stethoscope className="h-4 w-4" />
                      <span>Πίνακας Διοικητή</span>
                    </Button>
                  )}
                  {location.pathname === '/hospital-director' && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleNavigateToMain}
                      className="flex items-center space-x-2"
                    >
                      <Settings className="h-4 w-4" />
                      <span>Κύρια Σελίδα</span>
                    </Button>
                  )}
                </div>
              )}
              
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
