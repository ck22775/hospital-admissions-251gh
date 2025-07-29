
import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { CalendarIcon, Search } from 'lucide-react';
import { format } from 'date-fns';
import { el } from 'date-fns/locale';
import { Patient, WorkflowStep, Admission } from '@/types/hospital';
import { useAdmissionData } from '@/hooks/useAdmissionData';
import { NewAdmissionDialogProps, NewAdmissionFormData } from '@/types/admission';

export function NewAdmissionForm({ open, onClose, onSubmit, currentUser }: NewAdmissionDialogProps) {
  const [formData, setFormData] = useState<NewAdmissionFormData>({
    patientFirstName: '',
    patientLastName: '',
    patientAmka: '',
    patientType: '',
    admissionDate: new Date(),
    diagnosis: '',
    clinic: '',
    admissionType: 'Προγραμματισμένη',
    treatingDoctor: currentUser.name
  });

  const [surgery, setSurgery] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showDiagnosisDropdown, setShowDiagnosisDropdown] = useState(false);
  const [showClinicDropdown, setShowClinicDropdown] = useState(false);
  const [showPatientTypeDropdown, setShowPatientTypeDropdown] = useState(false);
  const [showAdmissionTypeDropdown, setShowAdmissionTypeDropdown] = useState(false);
  const [diagnosisSearch, setDiagnosisSearch] = useState('');

  const { diagnoses, clinics } = useAdmissionData(open);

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

  const filteredDiagnoses = diagnoses.filter(d => 
    d.diagnosis_name.toLowerCase().includes(diagnosisSearch.toLowerCase())
  ).slice(0, 100);

  const selectedDiagnosis = diagnoses.find(d => d.id.toString() === formData.diagnosis);
  const selectedClinic = clinics.find(c => c.id === formData.clinic);

  const handleOutsideClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      setShowDatePicker(false);
      setShowDiagnosisDropdown(false);
      setShowClinicDropdown(false);
      setShowPatientTypeDropdown(false);
      setShowAdmissionTypeDropdown(false);
    }
  };

  const handleDateChange = (date: Date) => {
    setFormData(prev => ({ ...prev, admissionDate: date }));
    setShowDatePicker(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.patientFirstName || !formData.patientLastName || !formData.patientAmka || 
        !formData.patientType || !formData.diagnosis || !formData.clinic) {
      return;
    }

    const patient: Patient = {
      id: Date.now().toString(),
      name: `${formData.patientFirstName} ${formData.patientLastName}`,
      phone: '',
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

    const admission = {
      patientId: patient.id,
      patient,
      doctorId: currentUser.id,
      doctor: currentUser,
      clinicDirectorId: '',
      departmentDirectorId: '',
      admissionDate: formData.admissionDate,
      reason: selectedDiagnosis ? selectedDiagnosis.diagnosis_name : '',
      status: (patient.type === 'Μη Δικαιούχος (Επιστ. Ενδιαφ.)' ? 'pending' : 'approved') as Admission['status'],
      surgery: surgery,
      created_by: currentUser.id, // Add missing created_by property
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
      admissionDate: new Date(),
      diagnosis: '',
      clinic: '',
      admissionType: 'Προγραμματισμένη',
      treatingDoctor: currentUser.name
    });
    setSurgery(false);
  };

  return (
    <>
      {(showDatePicker || showDiagnosisDropdown || showClinicDropdown || showPatientTypeDropdown || showAdmissionTypeDropdown) && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-[9999]" 
          onClick={handleOutsideClick}
        />
      )}
      
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Νέα Εισαγωγή Ασθενούς</DialogTitle>
          </DialogHeader>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Patient Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="patientFirstName">Όνομα Ασθενούς *</Label>
                <Input
                  id="patientFirstName"
                  value={formData.patientFirstName}
                  onChange={(e) => setFormData(prev => ({ ...prev, patientFirstName: e.target.value }))}
                  required
                />
              </div>
              
              <div>
                <Label htmlFor="patientLastName">Επώνυμο Ασθενούς *</Label>
                <Input
                  id="patientLastName"
                  value={formData.patientLastName}
                  onChange={(e) => setFormData(prev => ({ ...prev, patientLastName: e.target.value }))}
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
                  onChange={(e) => setFormData(prev => ({ ...prev, patientAmka: e.target.value }))}
                  required
                />
              </div>
              
              <div className="relative">
                <Label>Ιδιότητα Ασθενούς *</Label>
                <button
                  type="button"
                  onClick={() => setShowPatientTypeDropdown(!showPatientTypeDropdown)}
                  className="w-full flex items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                >
                  {formData.patientType || "Επιλέξτε ιδιότητα ασθενούς"}
                  <span className="ml-2">▼</span>
                </button>
                {showPatientTypeDropdown && (
                  <div className="absolute top-full left-0 right-0 z-[10000] mt-1 max-h-60 overflow-auto rounded-md border bg-white shadow-lg">
                    {patientTypes.map(type => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => {
                          setFormData(prev => ({ ...prev, patientType: type as Patient['type'] }));
                          setShowPatientTypeDropdown(false);
                        }}
                        className="w-full px-3 py-2 text-left text-sm hover:bg-gray-100 bg-white text-gray-900"
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Diagnosis */}
            <div className="relative">
              <Label>Διάγνωση Εισαγωγής *</Label>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowDiagnosisDropdown(!showDiagnosisDropdown)}
                  className="w-full flex items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                >
                  {selectedDiagnosis ? selectedDiagnosis.diagnosis_name : "Αναζήτηση διάγνωσης..."}
                  <Search className="ml-2 h-4 w-4" />
                </button>
                {showDiagnosisDropdown && (
                  <div className="absolute top-full left-0 right-0 z-[10000] mt-1 rounded-md border bg-white shadow-lg">
                    <div className="p-2 border-b bg-white">
                      <Input
                        placeholder="Αναζήτηση διάγνωσης..."
                        value={diagnosisSearch}
                        onChange={(e) => setDiagnosisSearch(e.target.value)}
                        className="w-full bg-white"
                      />
                    </div>
                    <div className="max-h-60 overflow-auto bg-white">
                      {filteredDiagnoses.length === 0 ? (
                        <div className="px-3 py-2 text-sm text-gray-500 bg-white">
                          {diagnosisSearch ? `Δεν βρέθηκε διάγνωση με τον όρο "${diagnosisSearch}"` : 'Δεν βρέθηκε διάγνωση'}
                        </div>
                      ) : (
                        filteredDiagnoses.map(diagnosis => (
                          <button
                            key={diagnosis.id}
                            type="button"
                            onClick={() => {
                              setFormData(prev => ({ ...prev, diagnosis: diagnosis.id.toString() }));
                              setShowDiagnosisDropdown(false);
                              setDiagnosisSearch('');
                            }}
                            className="w-full px-3 py-2 text-left text-sm hover:bg-gray-100 bg-white text-gray-900"
                          >
                            {diagnosis.diagnosis_name}
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Clinic and Admission Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="relative">
                <Label>Κλινική *</Label>
                <button
                  type="button"
                  onClick={() => setShowClinicDropdown(!showClinicDropdown)}
                  className="w-full flex items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                >
                  {selectedClinic ? selectedClinic.name : "Επιλέξτε κλινική"}
                  <span className="ml-2">▼</span>
                </button>
                {showClinicDropdown && (
                  <div className="absolute top-full left-0 right-0 z-[10000] mt-1 max-h-60 overflow-auto rounded-md border bg-white shadow-lg">
                    {clinics.map(clinic => (
                      <button
                        key={clinic.id}
                        type="button"
                        onClick={() => {
                          setFormData(prev => ({ ...prev, clinic: clinic.id }));
                          setShowClinicDropdown(false);
                        }}
                        className="w-full px-3 py-2 text-left text-sm hover:bg-gray-100 bg-white text-gray-900"
                      >
                        {clinic.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="relative">
                <Label>Είδος Εισαγωγής *</Label>
                <button
                  type="button"
                  onClick={() => setShowAdmissionTypeDropdown(!showAdmissionTypeDropdown)}
                  className="w-full flex items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                >
                  {formData.admissionType}
                  <span className="ml-2">▼</span>
                </button>
                {showAdmissionTypeDropdown && (
                  <div className="absolute top-full left-0 right-0 z-[10000] mt-1 max-h-60 overflow-auto rounded-md border bg-white shadow-lg">
                    {admissionTypes.map(type => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => {
                          setFormData(prev => ({ ...prev, admissionType: type }));
                          setShowAdmissionTypeDropdown(false);
                        }}
                        className="w-full px-3 py-2 text-left text-sm hover:bg-gray-100 bg-white text-gray-900"
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Date Picker */}
            <div className="relative">
              <Label>Ημερομηνία Εισαγωγής *</Label>
              <button
                type="button"
                onClick={() => setShowDatePicker(!showDatePicker)}
                className="w-full flex items-center justify-start rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {format(formData.admissionDate, 'dd/MM/yyyy', { locale: el })}
              </button>
              {showDatePicker && (
                <div className="absolute top-full left-0 z-[10000] mt-1 rounded-md border bg-background shadow-lg p-3">
                  <SimpleDatePicker
                    selectedDate={formData.admissionDate}
                    onDateChange={handleDateChange}
                  />
                </div>
              )}
            </div>

            {/* Surgery Toggle */}
            <div className="flex items-center space-x-2">
              <Switch
                id="surgery"
                checked={surgery}
                onCheckedChange={setSurgery}
              />
              <Label htmlFor="surgery">Χειρουργείο</Label>
            </div>

            <div>
              <Label htmlFor="treatingDoctor">Θεράπων Ιατρός</Label>
              <Input
                id="treatingDoctor"
                value={formData.treatingDoctor}
                readOnly
                className="bg-gray-100"
              />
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
    </>
  );
}

// Simple date picker component
function SimpleDatePicker({ selectedDate, onDateChange }: { selectedDate: Date; onDateChange: (date: Date) => void }) {
  const [currentMonth, setCurrentMonth] = useState(selectedDate.getMonth());
  const [currentYear, setCurrentYear] = useState(selectedDate.getFullYear());

  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();
  const adjustedFirstDay = firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1;

  const days = [];
  for (let i = 0; i < adjustedFirstDay; i++) {
    days.push(null);
  }
  for (let i = 1; i <= daysInMonth; i++) {
    days.push(i);
  }

  const monthNames = [
    'Ιανουάριος', 'Φεβρουάριος', 'Μάρτιος', 'Απρίλιος', 'Μάιος', 'Ιούνιος',
    'Ιούλιος', 'Αύγουστος', 'Σεπτέμβριος', 'Οκτώβριος', 'Νοέμβριος', 'Δεκέμβριος'
  ];

  const dayNames = ['Δε', 'Τρ', 'Τε', 'Πε', 'Πα', 'Σα', 'Κυ'];

  return (
    <div className="w-64">
      <div className="flex items-center justify-between mb-4">
        <button
          type="button"
          onClick={() => {
            if (currentMonth === 0) {
              setCurrentMonth(11);
              setCurrentYear(currentYear - 1);
            } else {
              setCurrentMonth(currentMonth - 1);
            }
          }}
          className="p-1 hover:bg-accent rounded"
        >
          ‹
        </button>
        <span className="text-sm font-medium">
          {monthNames[currentMonth]} {currentYear}
        </span>
        <button
          type="button"
          onClick={() => {
            if (currentMonth === 11) {
              setCurrentMonth(0);
              setCurrentYear(currentYear + 1);
            } else {
              setCurrentMonth(currentMonth + 1);
            }
          }}
          className="p-1 hover:bg-accent rounded"
        >
          ›
        </button>
      </div>
      
      <div className="grid grid-cols-7 gap-1 mb-2">
        {dayNames.map(day => (
          <div key={day} className="text-center text-xs font-medium text-muted-foreground p-1">
            {day}
          </div>
        ))}
      </div>
      
      <div className="grid grid-cols-7 gap-1">
        {days.map((day, index) => (
          <div key={index} className="h-8 w-8">
            {day && (
              <button
                type="button"
                onClick={() => onDateChange(new Date(currentYear, currentMonth, day))}
                className={`w-full h-full text-sm rounded hover:bg-accent ${
                  selectedDate.getDate() === day &&
                  selectedDate.getMonth() === currentMonth &&
                  selectedDate.getFullYear() === currentYear
                    ? 'bg-primary text-primary-foreground'
                    : ''
                }`}
              >
                {day}
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
