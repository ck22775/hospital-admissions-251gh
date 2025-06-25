
import { Button } from '@/components/ui/button';
import { LogOut } from 'lucide-react';
import { useSupabaseAuth } from '@/hooks/useSupabaseAuth';
import { Logo } from '@/components/ui/logo';

export function Header() {
  const { signOut } = useSupabaseAuth();

  const handleSignOut = async () => {
    await signOut();
  };

  return (
    <header className="bg-white shadow-sm border-b">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-4">
            <Logo className="h-10 w-10" />
            <div>
              <h1 className="text-lg font-semibold text-gray-900">
                251 Γενικό Νοσοκομείο Αεροπορίας
              </h1>
              <p className="text-sm text-gray-600">
                Σύστημα Διαχείρισης Εισαγωγών
              </p>
            </div>
          </div>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={handleSignOut}
            className="flex items-center space-x-2"
          >
            <LogOut className="h-4 w-4" />
            <span>Αποσύνδεση</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
