
import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

interface SignUpFormData {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  requestedRole: string;
}

export function useSignUpForm(onSignUpSuccess?: () => void) {
  const [formData, setFormData] = useState<SignUpFormData>({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    requestedRole: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const validateForm = (): boolean => {
    if (formData.password !== formData.confirmPassword) {
      setError('Οι κωδικοί δεν ταιριάζουν');
      return false;
    }

    if (formData.password.length < 6) {
      setError('Ο κωδικός πρέπει να είναι τουλάχιστον 6 χαρακτήρες');
      return false;
    }

    if (!formData.requestedRole) {
      setError('Παρακαλώ επιλέξτε ρόλο');
      return false;
    }

    if (!formData.fullName.trim()) {
      setError('Παρακαλώ εισάγετε το πλήρες όνομα');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    if (!validateForm()) {
      setIsLoading(false);
      return;
    }

    try {
      console.log('Attempting signup with role:', formData.requestedRole);
      
      const redirectUrl = `${window.location.origin}/auth`;
      
      const { data, error } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          emailRedirectTo: redirectUrl,
          data: {
            full_name: formData.fullName,
            requested_role: formData.requestedRole
          }
        }
      });

      console.log('Signup response:', { data, error });

      if (error) {
        console.error('Signup error:', error);
        
        if (error.message.includes('User already registered')) {
          setError('Αυτό το email είναι ήδη εγγεγραμμένο');
        } else if (error.message.includes('Database error') || error.message.includes('enum')) {
          console.error('Database/enum error during signup');
          setError('Σφάλμα βάσης δεδομένων. Παρακαλώ επικοινωνήστε με τον διαχειριστή.');
        } else if (error.message.includes('Invalid input')) {
          setError('Μη έγκυρα στοιχεία. Παρακαλώ ελέγξτε τα πεδία.');
        } else {
          setError(`Σφάλμα εγγραφής: ${error.message}`);
        }
        return;
      }

      if (data?.user && !data?.user?.email_confirmed_at) {
        toast({
          title: "Επιτυχής εγγραφή",
          description: "Παρακαλώ ελέγξτε το email σας για επιβεβαίωση και στη συνέχεια συνδεθείτε."
        });
      }

      // Reset form
      setFormData({
        fullName: '',
        email: '',
        password: '',
        confirmPassword: '',
        requestedRole: ''
      });

      // Call the success callback to switch to login tab
      if (onSignUpSuccess) {
        onSignUpSuccess();
      }

    } catch (err) {
      console.error('Signup catch error:', err);
      setError('Παρουσιάστηκε απροσδόκητο σφάλμα κατά την εγγραφή');
    } finally {
      setIsLoading(false);
    }
  };

  return {
    formData,
    setFormData,
    isLoading,
    error,
    handleSubmit
  };
}
