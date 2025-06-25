
import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { CalendarIcon, Check, ChevronsUpDown } from 'lucide-react';
import { format } from 'date-fns';
import { el } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { User, Admission, Patient, WorkflowStep } from '@/types/hospital';
import { supabase } from '@/integrations/supabase/client';

interface NewAdmissionDialogProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (admission: Omit<Admission, 'id' | 'createdAt' | 'updatedAt'>) => void;
  currentUser: User;
}

interface ICD10Diagnosis {
  id: string;
  code: string;
  description: string;
  category: string;
}

interface HospitalClinic {
  id: string;
  code: string;
  name: string;
  department: string;
}

export function NewAdmissionDialog({ open, onClose, onSubmit, currentUser }: NewAdmissionDialogProps) {
  const [formData, setFormData] = useState({
    patientFirstName: '',
    patientLastName: '',
    patientAmka: '',
    patientType: '' as Patient['type'] | '',
    gender: '',
    dateOfBirth: new Date(),
    admissionDate: new Date(),
    diagnosis: '',
    clinic: '',
    admissionType: 'Προγραμματισμένη'
  });

  const [diagnoses, setDiagnoses] = useState<ICD10Diagnosis[]>([]);
  const [clinics, setClinics] = useState<HospitalClinic[]>([]);
  const [openDiagnosisCombobox, setOpenDiagnosisCombobox] = useState(false);
  const [openClinicCombobox, setOpenClinicCombobox] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (open) {
      fetchDiagnoses();
      fetchClinics();
    }
  }, [open]);

  const fetchDiagnoses = async () => {
    try {
      const { data, error } = await supabase
        .from('icd10_diagnoses')
        .select('*')
        .order('code');
      
      if (error) throw error;
      setDiagnoses(data || []);
    } catch (error) {
      console.error('Error fetching diagnoses:', error);
    }
  };

  const fetchClinics = async () => {
    try {
      const { data, error } = await supabase
        .from('hospital_clinics')
        .select('*')
        .order('name');
      
      if (error) throw error;
      setClinics(data || []);
    } catch (error) {
      console.error('Error fetching clinics:', error);
    }
  };

  const filteredDiagnoses = diagnoses.filter(diagnosis =>
    diagnosis.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
    diagnosis.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.patientFirstName || !formData.patientLastName || !formData.patientAmka || !formData.patientType || !formData.diagnosis || !formData.clinic) {
      return;
    }

    const patient: Patient = {
      id: Date.now().toString(),
      name: `${formData.patientFirstName} ${formData.patientLastName}`,
      phone: '', // Removed phone field as requested
      amka: formData.patientAmka,
      type: formData.patientType as Patient['type']
    };

    const initialWorkflowStep: WorkflowStep = {
      id: Date.now().toString(),
      userId: currentUser.id,
      user: currentUser,
      action: 'created',
      timestamp: new Date()
    };

    const selectedDiagnosis = diagnoses.find(d => d.id === formData.diagnosis);
    const selectedClinic = clinics.find(c => c.id === formData.clinic);

    const admission: Omit<Admission, 'id' | 'createdAt' | 'updatedAt'> = {
      patientId: patient.id,
      patient,
      doctorId: currentUser.id,
      doctor: currentUser,
      clinicDirectorId: '', // This would be determined by the system
      departmentDirectorId: '', // This would be determined by the system
      admissionDate: formData.admissionDate,
      reason: selectedDiagnosis ? `${selectedDiagnosis.code} - ${selectedDiagnosis.description}` : '',
      status: patient.type === 'Μη Δικαιούχος (Επιστ. Ενδιαφ.)' ? 'pending' : 'approved',
      surgery: false,
      workflow: [initialWorkflowStep]
    };

    onSubmit(admission);
    onClose();
    
    // Reset form
    setFormData({
      patientFirstName: '',
      patientLastName: '',
      patientAmka: '',
      patientType: '',
      gender: '',
      dateOfBirth: new Date(),
      admissionDate: new Date(),
      diagnosis: '',
      clinic: '',
      admissionType: 'Προγραμματισμένη'
    });
  };

  const patientTypes: Patient['type'][] = [
    'Εν Ενεργεία Στρατιωτικό προσωπικό',
    'Εν Ενεργεία Πολιτικό Προσωπικό',
    'Λοιποί (μέλη)',
    'Μη Δικαιούχος (Επιστ. Ενδιαφ.)'
  ];

  const admissionTypes = [
    'Προγραμματισμένη',
    'Έκτακτη',
    'Διακομιδή'
  ];

  const genderOptions = [
    { value: 'male', label: 'Άνδρας' },
    { value: 'female', label: 'Γυναίκα' }
  ];

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Νέα Εισαγωγή Ασθενούς</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="patientFirstName">Όνομα Ασθενούς *</Label>
              <Input
                id="patientFirstName"
                value={formData.patientFirstName}
                onChange={(e) => setFormData({ ...formData, patientFirstName: e.target.value })}
                required
              />
            </div>
            
            <div>
              <Label htmlFor="patientLastName">Επώνυμο Ασθενούς *</Label>
              <Input
                id="patientLastName"
                value={formData.patientLastName}
                onChange={(e) => setFormData({ ...formData, patientLastName: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="patientAmka">ΑΜΚΑ *</Label>
              <Input
                id="patientAmka"
                value={formData.patientAmka}
                onChange={(e) => setFormData({ ...formData, patientAmka: e.target.value })}
                required
              />
            </div>
            
            <div>
              <Label>Φύλο</Label>
              <Select onValueChange={(value) => setFormData({ ...formData, gender: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Επιλέξτε φύλο" />
                </SelectTrigger>
                <SelectContent>
                  {genderOptions.map(option => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>Ημερομηνία Γέννησης</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !formData.dateOfBirth && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {formData.dateOfBirth ? 
                      format(formData.dateOfBirth, 'dd/MM/yyyy', { locale: el }) : 
                      "Επιλέξτε ημερομηνία"
                    }
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={formData.dateOfBirth}
                    onSelect={(date) => date && setFormData({ ...formData, dateOfBirth: date })}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div>
              <Label>Τύπος Ασθενούς *</Label>
              <Select onValueChange={(value) => setFormData({ ...formData, patientType: value as Patient['type'] })}>
                <SelectTrigger>
                  <SelectValue placeholder="Επιλέξτε τύπο ασθενούς" />
                </SelectTrigger>
                <SelectContent>
                  {patientTypes.map(type => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label>Διάγνωση Εισαγωγής (ICD10) *</Label>
            <Popover open={openDiagnosisCombobox} onOpenChange={setOpenDiagnosisCombobox}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  role="combobox"
                  aria-expanded={openDiagnosisCombobox}
                  className="w-full justify-between"
                >
                  {formData.diagnosis
                    ? diagnoses.find(d => d.id === formData.diagnosis)?.code + ' - ' + diagnoses.find(d => d.id === formData.diagnosis)?.description
                    : "Αναζήτηση διάγνωσης..."}
                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-full p-0">
                <Command>
                  <CommandInput
                    placeholder="Αναζήτηση διάγνωσης..."
                    value={searchTerm}
                    onValueChange={setSearchTerm}
                  />
                  <CommandList>
                    <CommandEmpty>Δεν βρέθηκε διάγνωση.</CommandEmpty>
                    <CommandGroup>
                      {filteredDiagnoses.slice(0, 50).map((diagnosis) => (
                        <CommandItem
                          key={diagnosis.id}
                          value={diagnosis.id}
                          onSelect={() => {
                            setFormData({ ...formData, diagnosis: diagnosis.id });
                            setOpenDiagnosisCombobox(false);
                            setSearchTerm('');
                          }}
                        >
                          <Check
                            className={cn(
                              "mr-2 h-4 w-4",
                              formData.diagnosis === diagnosis.id ? "opacity-100" : "opacity-0"
                            )}
                          />
                          <div>
                            <div className="font-medium">{diagnosis.code}</div>
                            <div className="text-sm text-gray-600">{diagnosis.description}</div>
                          </div>
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>Κλινική *</Label>
              <Select onValueChange={(value) => setFormData({ ...formData, clinic: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Επιλέξτε κλινική" />
                </SelectTrigger>
                <SelectContent>
                  {clinics.map(clinic => (
                    <SelectItem key={clinic.id} value={clinic.id}>
                      {clinic.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Είδος Εισαγωγής *</Label>
              <Select 
                value={formData.admissionType}
                onValueChange={(value) => setFormData({ ...formData, admissionType: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Επιλέξτε είδος εισαγωγής" />
                </SelectTrigger>
                <SelectContent>
                  {admissionTypes.map(type => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label>Ημερομηνία Εισαγωγής *</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-full justify-start text-left font-normal",
                    !formData.admissionDate && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {formData.admissionDate ? 
                    format(formData.admissionDate, 'dd/MM/yyyy', { locale: el }) : 
                    "Επιλέξτε ημερομηνία"
                  }
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={formData.admissionDate}
                  onSelect={(date) => date && setFormData({ ...formData, admissionDate: date })}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>

          <div className="flex justify-end space-x-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Ακύρωση
            </Button>
            <Button type="submit">
              Δημιουργία Εισαγωγής
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
