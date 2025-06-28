
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Building2 } from 'lucide-react';

// Mock users for the old login system (this component is likely not used anymore)
const MOCK_USERS = [
  {
    id: '1',
    name: 'Ιατρός Δοκιμή',
    title: 'Ιατρός Α Χειρουργικής',
    role: 'doctor'
  }
];

export function LoginPage() {
  const [selectedUserId, setSelectedUserId] = useState<string>('');

  const handleLogin = () => {
    // This component appears to be for the old mock login system
    // The actual authentication now uses Supabase via AuthPage
    console.log('LoginPage called - redirecting to proper auth flow');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <Building2 className="h-12 w-12 text-blue-600" />
          </div>
          <CardTitle className="text-2xl font-bold text-gray-800">
            Σύστημα Εισαγωγών Νοσοκομείου
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Επιλέξτε Χρήστη
            </label>
            <Select onValueChange={setSelectedUserId}>
              <SelectTrigger>
                <SelectValue placeholder="Επιλέξτε χρήστη..." />
              </SelectTrigger>
              <SelectContent>
                {MOCK_USERS.map(user => (
                  <SelectItem key={user.id} value={user.id}>
                    {user.name} - {user.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button 
            onClick={handleLogin} 
            disabled={!selectedUserId}
            className="w-full"
          >
            Σύνδεση
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
