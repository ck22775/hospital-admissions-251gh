
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

export function SignInForm() {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    domain: '',
    username: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [authType, setAuthType] = useState<'email' | 'ad'>('email');
  const [error, setError] = useState('');

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: formData.email,
        password: formData.password,
      });

      if (error) {
        if (error.message.includes('Invalid login credentials')) {
          setError('Λάθος στοιχεία σύνδεσης. Παρακαλώ ελέγξτε το email και τον κωδικό σας.');
        } else if (error.message.includes('Email not confirmed')) {
          setError('Το email δεν έχει επιβεβαιωθεί. Παρακαλώ ελέγξτε τα εισερχόμενά σας.');
        } else {
          setError(error.message);
        }
        return;
      }

      toast({
        title: "Επιτυχής σύνδεση",
        description: "Καλώς ήρθατε στο σύστημα!"
      });
    } catch (err) {
      setError('Παρουσιάστηκε σφάλμα κατά τη σύνδεση');
    } finally {
      setIsLoading(false);
    }
  };

  const handleADSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('Η σύνδεση με Active Directory δεν είναι διαθέσιμη προς το παρόν.');
  };

  return (
    <div className="space-y-4">
      <div className="flex space-x-2">
        <Button
          type="button"
          variant={authType === 'email' ? 'default' : 'outline'}
          onClick={() => setAuthType('email')}
          className="flex-1"
        >
          Email/Password
        </Button>
        <Button
          type="button"
          variant={authType === 'ad' ? 'default' : 'outline'}
          onClick={() => setAuthType('ad')}
          className="flex-1"
        >
          Active Directory
        </Button>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {authType === 'email' ? (
        <form onSubmit={handleEmailSignIn} className="space-y-4">
          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
            />
          </div>
          <div>
            <Label htmlFor="password">Κωδικός</Label>
            <Input
              id="password"
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              required
            />
          </div>
          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? 'Σύνδεση...' : 'Σύνδεση'}
          </Button>
        </form>
      ) : (
        <form onSubmit={handleADSignIn} className="space-y-4">
          <div>
            <Label htmlFor="domain">Domain</Label>
            <Input
              id="domain"
              value={formData.domain}
              onChange={(e) => setFormData({ ...formData, domain: e.target.value })}
              placeholder="π.χ. 251gna.local"
              required
            />
          </div>
          <div>
            <Label htmlFor="username">Username</Label>
            <Input
              id="username"
              value={formData.username}
              onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              required
            />
          </div>
          <div>
            <Label htmlFor="ad-password">Κωδικός</Label>
            <Input
              id="ad-password"
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              required
            />
          </div>
          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? 'Σύνδεση...' : 'Σύνδεση με AD'}
          </Button>
        </form>
      )}
    </div>
  );
}
