
export interface User {
  id: string;
  name: string;
  role: 'hospital_director' | 'department_director' | 'clinic_director' | 'doctor' | 'receptionist' | 'admin';
  department?: string;
  clinic?: string;
  title: string;
}

export interface Patient {
  id: string;
  name: string;
  type: 'Εν Ενεργεία Στρατιωτικό προσωπικό' | 'Εν Ενεργεία Πολιτικό Προσωπικό' | 'Λοιποί (μέλη)' | 'Μη Δικαιούχος (Επιστ. Ενδιαφ.)';
  phone: string;
  amka: string;
}

export interface Admission {
  id: string;
  patientId: string;
  patient: Patient;
  doctorId: string;
  doctor: User;
  clinicDirectorId: string;
  departmentDirectorId: string;
  admissionDate: Date;
  reason: string;
  status: 'pending' | 'approved' | 'rejected' | 'confirmed';
  approval_stage?: string; // Add this field to track approval stages
  surgery: boolean;
  created_by: string; // Add this missing property
  createdAt: Date;
  updatedAt: Date;
  workflow: WorkflowStep[];
}

export interface WorkflowStep {
  id: string;
  userId: string;
  user: User;
  action: 'created' | 'approved' | 'rejected' | 'confirmed';
  comment?: string;
  timestamp: Date;
}

export const HOSPITAL_HIERARCHY = {
  hospital_director: {
    title: "Διοικητής Νοσοκομείου"
  },
  departments: {
    surgical: {
      title: "Διευθυντής Χειρουργικού Τομέα",
      clinics: [
        { id: 'aggx', title: 'Διευθυντής Αγγειοχειρουργικής' },
        { id: 'aorth', title: 'Διευθυντής Α Ορθοπεδικής' },
        { id: 'axeir', title: 'Διευθυντής Α Χειρουργικής' },
        { id: 'borth', title: 'Διευθυντής Β Ορθοπεδικής' },
        { id: 'bxeir', title: 'Διευθυντής Β Χειρουργικής' },
        { id: 'gyn', title: 'Διευθυντής Γυναικολογικής' },
        { id: 'thrx', title: 'Διευθυντής Θωρακοχειρουργικής' },
        { id: 'nrx', title: 'Διευθυντής Νευροχειρουργικής' },
        { id: 'our', title: 'Διευθυντής Ουρολογικής' },
        { id: 'ofth', title: 'Διευθυντής Οφθαλμολογικής' },
        { id: 'plast', title: 'Διευθυντής Πλαστικής Χειρουργικής' },
        { id: 'orl', title: 'Διευθυντής ΩΡΛ' }
      ]
    },
    pathological: {
      title: "Διευθυντής Παθολογικού Τομέα",
      clinics: [
        { id: 'aimat', title: 'Διευθυντής Αιματολογικής' },
        { id: 'apath', title: 'Διευθυντής Α Παθολογικής' },
        { id: 'bpath', title: 'Διευθυντής Β Παθολογικής' },
        { id: 'gastr', title: 'Διευθυντής Γαστρεντερολογικής' },
        { id: 'derm', title: 'Διευθυντής Δερματολογικής' },
        { id: 'endokr', title: 'Διευθυντής Ενδοκρινολογικής' },
        { id: 'kard', title: 'Διευθυντής Καρδιολογικής' },
        { id: 'neur', title: 'Διευθυντής Νευρολογικής' },
        { id: 'nefr', title: 'Διευθυντής Νεφρολογικής' },
        { id: 'ogk', title: 'Διευθυντής Ογκολογικής' },
        { id: 'pneum', title: 'Διευθυντής Πνευμονολογικής' },
        { id: 'reum', title: 'Διευθυντής Ρευματολογικής' },
        { id: 'psych', title: 'Διευθυντής Ψυχιατρικής' }
      ]
    },
    laboratories: {
      title: "Διευθυντής Τομέα Εργαστηρίων",
      clinics: [
        { id: 'epakt', title: 'Διευθυντής Επεμβατικής Ακτινολογίας' }
      ]
    },
    dental: {
      title: "Διευθυντής Οδοντιατρικού Τομέα",
      clinics: [
        { id: 'gnath', title: 'Διευθυντής Γναθοχειρουργικής' }
      ]
    }
  }
};
