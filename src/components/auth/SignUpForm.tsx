
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

const USER_ROLES = [
  { value: 'hospital_director', label: 'Διοικητής Νοσοκομείου' },
  { value: 'surgical_department_director', label: 'Διευθυντής Χειρουργικού Τομέα' },
  { value: 'pathological_department_director', label: 'Διευθυντής Παθολογικού Τομέα' },
  { value: 'laboratories_department_director', label: 'Διευθυντής Τομέα Εργαστηρίων' },
  { value: 'dental_department_director', label: 'Διευθυντής Οδοντιατρικού Τομέα' },
  { value: 'clinic_director_aimat', label: 'Διευθυντής Αιματολογικής' },
  { value: 'clinic_director_apath', label: 'Διευθυντής Α Παθολογικής' },
  { value: 'clinic_director_bpath', label: 'Διευθυντής Β Παθολογικής' },
  { value: 'clinic_director_gastr', label: 'Διευθυντής Γαστρεντερολογικής' },
  { value: 'clinic_director_derm', label: 'Διευθυντής Δερματολογικής' },
  { value: 'clinic_director_endokr', label: 'Διευθυντής Ενδοκρινολογικής' },
  { value: 'clinic_director_kard', label: 'Διευθυντής Καρδιολογικής' },
  { value: 'clinic_director_neur', label: 'Διευθυντής Νευρολογικής' },
  { value: 'clinic_director_nefr', label: 'Διευθυντής Νεφρολογικής' },
  { value: 'clinic_director_ogk', label: 'Διευθυντής Ογκολογικής' },
  { value: 'clinic_director_pneum', label: 'Διευθυντής Πνευμονολογικής' },
  { value: 'clinic_director_reum', label: 'Διευθυντής Ρευματολογικής' },
  { value: 'clinic_director_psych', label: 'Διευθυντής Ψυχιατρικής' },
  { value: 'clinic_director_aggx', label: 'Διευθυντής Αγγειοχειρουργικής' },
  { value: 'clinic_director_aorth', label: 'Διευθυντής Α Ορθοπεδικής' },
  { value: 'clinic_director_axeir', label: 'Διευθυντής Α Χειρουργικής' },
  { value: 'clinic_director_borth', label: 'Διευθυντής Β Ορθοπεδικής' },
  { value: 'clinic_director_bxeir', label: 'Διευθυντής Β Χειρουργικής' },
  { value: 'clinic_director_gyn', label: 'Διευθυντής Γυναικολογικής' },
  { value: 'clinic_director_thrx', label: 'Διευθυντής Θωρακοχειρουργικής' },
  { value: 'clinic_director_nrx', label: 'Διευθυντής Νευροχειρουργικής' },
  { value: 'clinic_director_our', label: 'Διευθυντής Ουρολογικής' },
  { value: 'clinic_director_ofth', label: 'Διευθυντής Οφθαλμολογικής' },
  { value: 'clinic_director_plast', label: 'Διευθυντής Πλαστικής Χειρουργικής' },
  { value: 'clinic_director_orl', label: 'Διευθυντής ΩΡΛ' },
  { value: 'clinic_director_gnath', label: 'Διευθυντής Γναθοχειρουργικής' },
  { value: 'clinic_director_epakt', label: 'Διευθυντής Επεμβατικής Ακτινολογίας' },
  { value: 'doctor_aimat', label: 'Ιατρός Αιματολογικής' },
  { value: 'doctor_apath', label: 'Ιατρός Α Παθολογικής' },
  { value: 'doctor_bpath', label: 'Ιατρός Β Παθολογικής' },
  { value: 'doctor_gastr', label: 'Ιατρός Γαστρεντερολογικής' },
  { value: 'doctor_derm', label: 'Ιατρός Δερματολογικής' },
  { value: 'doctor_endokr', label: 'Ιατρός Ενδοκρινολογικής' },
  { value: 'doctor_kard', label: 'Ιατρός Καρδιολογικής' },
  { value: 'doctor_neur', label: 'Ιατρός Νευρολογικής' },
  { value: 'doctor_nefr', label: 'Ιατρός Νεφρολογικής' },
  { value: 'doctor_ogk', label: 'Ιατρός Ογκολογικής' },
  { value: 'doctor_pneum', label: 'Ιατρός Πνευμονολογικής' },
  { value: 'doctor_reum', label: 'Ιατρός Ρευματολογικής' },
  { value: 'doctor_psych', label: 'Ιατρός Ψυχιατρικής' },
  { value: 'doctor_aggx', label: 'Ιατρός Αγγειοχειρουργικής' },
  { value: 'doctor_aorth', label: 'Ιατρός Α Ορθοπεδικής' },
  { value: 'doctor_axeir', label: 'Ιατρός Α Χειρουργικής' },
  { value: 'doctor_borth', label: 'Ιατρός Β Ορθοπεδικής' },
  { value: 'doctor_bxeir', label: 'Ιατρός Β Χειρουργικής' },
  { value: 'doctor_gyn', label: 'Ιατρός Γυναικολογικής' },
  { value: 'doctor_thrx', label: 'Ιατρός Θωρακοχειρουργικής' },
  { value: 'doctor_nrx', label: 'Ιατρός Νευροχειρουργικής' },
  { value: 'doctor_our', label: 'Ιατρός Ουρολογικής' },
  { value: 'doctor_ofth', label: 'Ιατρός Οφθαλμολογικής' },
  { value: 'doctor_plast', label: 'Ιατρός Πλαστικής Χειρουργικής' },
  { value: 'doctor_orl', label: 'Ιατρός ΩΡΛ' },
  { value: 'doctor_gnath', label: 'Ιατρός Γναθοχειρουργικής' },
  { value: 'doctor_epakt', label: 'Ιατρός Επεμβατικής Ακτινολογίας' },
  { value: 'receptionist', label: 'Γραμματέας' },
];

export function SignUpForm() {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    requestedRole: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Οι κωδικοί δεν ταιριάζουν');
      setIsLoading(false);
      return;
    }

    if (formData.password.length < 6) {
      setError('Ο κωδικός πρέπει να είναι τουλάχιστον 6 χαρακτήρες');
      setIsLoading(false);
      return;
    }

    if (!formData.requestedRole) {
      setError('Παρακαλώ επιλέξτε ρόλο');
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

      toast({
        title: "Επιτυχής εγγραφή",
        description: "Ο λογαριασμός σας δημιουργήθηκε και περιμένει έγκριση από διαχειριστή."
      });

      // Reset form
      setFormData({
        fullName: '',
        email: '',
        password: '',
        confirmPassword: '',
        requestedRole: ''
      });
    } catch (err) {
      setError('Παρουσιάστηκε σφάλμα κατά την εγγραφή');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div>
        <Label htmlFor="fullName">Πλήρες Όνομα *</Label>
        <Input
          id="fullName"
          value={formData.fullName}
          onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
          required
        />
      </div>

      <div>
        <Label htmlFor="email">Email *</Label>
        <Input
          id="email"
          type="email"
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          required
        />
      </div>

      <div>
        <Label htmlFor="password">Κωδικός *</Label>
        <Input
          id="password"
          type="password"
          value={formData.password}
          onChange={(e) => setFormData({ ...formData, password: e.target.value })}
          required
        />
      </div>

      <div>
        <Label htmlFor="confirmPassword">Επιβεβαίωση Κωδικού *</Label>
        <Input
          id="confirmPassword"
          type="password"
          value={formData.confirmPassword}
          onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
          required
        />
      </div>

      <div>
        <Label>Αιτούμενος Ρόλος *</Label>
        <Select onValueChange={(value) => setFormData({ ...formData, requestedRole: value })}>
          <SelectTrigger>
            <SelectValue placeholder="Επιλέξτε ρόλο" />
          </SelectTrigger>
          <SelectContent>
            {USER_ROLES.map(role => (
              <SelectItem key={role.value} value={role.value}>
                {role.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Button type="submit" className="w-full" disabled={isLoading}>
        {isLoading ? 'Εγγραφή...' : 'Εγγραφή'}
      </Button>
    </form>
  );
}
