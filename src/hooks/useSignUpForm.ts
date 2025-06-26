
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
      const redirectUrl = `${window.location.origin}/auth`;
      
      const { error } = await supabase.auth.signUp({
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

      if (error) {
        if (error.message.includes('User already registered')) {
          setError('Αυτό το email είναι ήδη εγγεγραμμένο');
        } else {
          setError(error.message);
        }
        return;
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

      toast({
        title: "Επιτυχής εγγραφή",
        description: "Ο λογαριασμός σας δημιουργήθηκε. Παρακαλώ συνδεθείτε για να συνεχίσετε."
      });

    } catch (err) {
      setError('Παρουσιάστηκε σφάλμα κατά την εγγραφή');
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
