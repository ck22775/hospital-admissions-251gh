
import { User, Patient, WorkflowStep } from '@/types/hospital';

export interface NewAdmissionFormData {
  patientFirstName: string;
  patientLastName: string;
  patientAmka: string;
  patientType: Patient['type'] | '';
  admissionDate: Date;
  diagnosis: string;
  clinic: string;
  admissionType: string;
  treatingDoctor: string;
}

export interface Diagnosis {
  id: number;
  diagnosis_name: string;
}

export interface HospitalClinic {
  id: string;
  code: string;
  name: string;
  department: string;
}

export interface NewAdmissionDialogProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (admission: Omit<import('@/types/hospital').Admission, 'id' | 'createdAt' | 'updatedAt'>) => void;
  currentUser: User;
}
