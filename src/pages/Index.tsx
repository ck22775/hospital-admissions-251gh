
import { useState, useEffect } from 'react';
import { LoginPage } from '@/components/LoginPage';
import { Dashboard } from '@/components/Dashboard';
import { AuthProvider, useAuth } from '@/hooks/useAuth';
import { Admission } from '@/types/hospital';
import { toast } from '@/hooks/use-toast';

function AppContent() {
  const { user } = useAuth();
  const [admissions, setAdmissions] = useState<Admission[]>([]);

  // Mock data for demonstration
  useEffect(() => {
    const mockAdmissions: Admission[] = [
      {
        id: '1',
        patientId: '1',
        patient: {
          id: '1',
          name: 'Μαρία Παπαδοπούλου',
          type: 'Μη Δικαιούχος (Επιστ. Ενδιαφ.)',
          phone: '6912345678',
          amka: '12345678901'
        },
        doctorId: '4',
        doctor: {
          id: '4',
          name: 'Ελένη Δημητρίου',
          role: 'doctor',
          department: 'surgical',
          clinic: 'axeir',
          title: 'Ιατρός Α Χειρουργικής'
        },
        clinicDirectorId: '3',
        departmentDirectorId: '2',
        admissionDate: new Date('2024-06-25'),
        reason: 'Χολολιθίαση - Χρειάζεται χειρουργική αφαίρεση χολής',
        status: 'pending',
        surgery: false,
        createdAt: new Date(),
        updatedAt: new Date(),
        workflow: [
          {
            id: '1',
            userId: '4',
            user: {
              id: '4',
              name: 'Ελένη Δημητρίου',
              role: 'doctor',
              department: 'surgical',
              clinic: 'axeir',
              title: 'Ιατρός Α Χειρουργικής'
            },
            action: 'created',
            timestamp: new Date('2024-06-24T10:00:00')
          }
        ]
      }
    ];
    
    setAdmissions(mockAdmissions);
  }, []);

  const handleNewAdmission = (newAdmission: Omit<Admission, 'id' | 'createdAt' | 'updatedAt'>) => {
    const admission: Admission = {
      ...newAdmission,
      id: Date.now().toString(),
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    setAdmissions(prev => [...prev, admission]);
    toast({
      title: "Επιτυχής Δημιουργία",
      description: "Η εισαγωγή δημιουργήθηκε επιτυχώς"
    });
  };

  const handleUpdateAdmission = (admissionId: string, updates: Partial<Admission>) => {
    setAdmissions(prev => prev.map(admission => 
      admission.id === admissionId 
        ? { ...admission, ...updates, updatedAt: new Date() }
        : admission
    ));
    
    toast({
      title: "Επιτυχής Ενημέρωση",
      description: "Η εισαγωγή ενημερώθηκε επιτυχώς"
    });
  };

  if (!user) {
    return <LoginPage />;
  }

  return (
    <Dashboard 
      admissions={admissions}
      onNewAdmission={handleNewAdmission}
      onUpdateAdmission={handleUpdateAdmission}
    />
  );
}

const Index = () => {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
};

export default Index;
