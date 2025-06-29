
import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Patient, WorkflowStep, Admission } from '@/types/hospital';
import { useAdmissionData } from '@/hooks/useAdmissionData';
import { DiagnosisCombobox } from '@/components/admission/DiagnosisCombobox';
import { PatientInfoFields } from '@/components/admission/PatientInfoFields';
import { AdmissionDetailsFields } from '@/components/admission/AdmissionDetailsFields';
import { NewAdmissionDialogProps, NewAdmissionFormData } from '@/types/admission';

export function NewAdmissionDialog({ open, onClose, onSubmit, currentUser }: NewAdmissionDialogProps) {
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

  const { diagnoses, clinics } = useAdmissionData(open);

  useEffect(() => {
    if (open) {
      setFormData(prev => ({ ...prev, treatingDoctor: currentUser.name }));
    }
  }, [open, currentUser.name]);

  const handleFieldChange = (field: keyof NewAdmissionFormData, value: string | Date) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.patientFirstName || !formData.patientLastName || !formData.patientAmka || !formData.patientType || !formData.diagnosis || !formData.clinic) {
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

    const selectedDiagnosis = diagnoses.find(d => d.id.toString() === formData.diagnosis);
    const selectedClinic = clinics.find(c => c.id === formData.clinic);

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
      admissionDate: new Date(),
      diagnosis: '',
      clinic: '',
      admissionType: 'Προγραμματισμένη',
      treatingDoctor: currentUser.name
    });
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Νέα Εισαγωγή Ασθενούς</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <PatientInfoFields 
            formData={formData} 
            onChange={handleFieldChange} 
          />

          <DiagnosisCombobox
            diagnoses={diagnoses}
            value={formData.diagnosis}
            onChange={(value) => handleFieldChange('diagnosis', value)}
          />

          <AdmissionDetailsFields
            formData={formData}
            clinics={clinics}
            onChange={handleFieldChange}
          />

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
