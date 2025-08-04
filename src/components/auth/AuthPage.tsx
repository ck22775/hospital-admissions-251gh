
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Logo } from '@/components/ui/logo';
import { SignInForm } from './SignInForm';
import { SignUpForm } from './SignUpForm';

export function AuthPage() {
  const [activeTab, setActiveTab] = useState('signin');
  const [pendingApprovalMessage, setPendingApprovalMessage] = useState(false);

  useEffect(() => {
    const hasPendingMessage = localStorage.getItem('pendingApprovalMessage');
    if (hasPendingMessage) {
      setPendingApprovalMessage(true);
      localStorage.removeItem('pendingApprovalMessage');
    }
  }, []);

  const handleSignUpSuccess = () => {
    setActiveTab('signin');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <Logo />
          </div>
          <CardTitle className="text-xl font-bold text-gray-800">
            251 Γενικό Νοσοκομείο Αεροπορίας
          </CardTitle>
          <p className="text-sm text-gray-600 mt-2">
            Σύστημα Διαχείρισης Εισαγωγών
          </p>
        </CardHeader>
        <CardContent>
          {pendingApprovalMessage && (
            <Alert className="mb-4">
              <AlertDescription>
                Ο λογαριασμός σας δημιουργήθηκε επιτυχώς και περιμένει έγκριση από διαχειριστή. Θα ειδοποιηθείτε μόλις εγκριθεί.
              </AlertDescription>
            </Alert>
          )}
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="signin">Σύνδεση</TabsTrigger>
              <TabsTrigger value="signup">Εγγραφή</TabsTrigger>
            </TabsList>
            <TabsContent value="signin">
              <SignInForm />
            </TabsContent>
            <TabsContent value="signup">
              <SignUpForm onSignUpSuccess={handleSignUpSuccess} />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
