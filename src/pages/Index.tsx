
import { useState, useEffect } from 'react';
import { AuthPage } from '@/components/auth/AuthPage';
import { Dashboard } from '@/components/Dashboard';
import { AdminPanel } from '@/components/AdminPanel';
import { AuthProvider, useSupabaseAuth } from '@/hooks/useSupabaseAuth';
import { Admission } from '@/types/hospital';
import { toast } from '@/hooks/use-toast';
import { Logo } from '@/components/ui/logo';
import { Header } from '@/components/Header';

function AppContent() {
  const { user, userRoles, loading, profileStatus } = useSupabaseAuth();
  const [admissions, setAdmissions] = useState<Admission[]>([]);

  console.log('AppContent render:', { user: user?.email, userRoles, loading, profileStatus });

  // Initialize with a test admission to verify workflow
  useEffect(() => {
    if (user) {
      const testAdmission: Admission = {
        id: 'test-1',
        patientId: 'p1',
        patient: {
          id: 'p1',
          name: 'Τεστ Ασθενής',
          type: 'Εν Ενεργεία Στρατιωτικό προσωπικό',
          phone: '6912345678',
          amka: '12345678901'
        },
        doctorId: user.id,
        doctor: {
          id: user.id,
          name: user?.user_metadata?.full_name || user.email || 'Test Doctor',
          role: 'doctor',
          title: 'Ιατρός',
          department: 'surgical',
          clinic: 'axeir'
        },
        clinicDirectorId: '',
        departmentDirectorId: '',
        admissionDate: new Date(),
        reason: 'Τεστ διάγνωση',
        status: 'approved', // Regular patient -> auto-approved, needs confirmation
        surgery: false,
        createdAt: new Date(),
        updatedAt: new Date(),
        workflow: [
          {
            id: 'w1',
            userId: user.id,
            user: {
              id: user.id,
              name: user?.user_metadata?.full_name || user.email || 'Test Doctor',
              role: 'doctor',
              title: 'Ιατρός',
              department: 'surgical',
              clinic: 'axeir'
            },
            action: 'created',
            timestamp: new Date()
          }
        ]
      };
      setAdmissions([testAdmission]);
    }
  }, [user]);

  const handleNewAdmission = (newAdmission: Omit<Admission, 'id' | 'createdAt' | 'updatedAt'>) => {
    const admission: Admission = {
      ...newAdmission,
      id: Date.now().toString(),
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    setAdmissions(prev => [...prev, admission]);
    console.log('New admission created:', admission); // Debug log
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

  if (loading) {
    console.log('Showing loading screen');
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Φόρτωση...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    console.log('No user, showing auth page');
    return <AuthPage />;
  }

  console.log('User found:', user.email, 'Roles:', userRoles, 'Status:', profileStatus);

  // Show admin panel for admin users
  if (userRoles.includes('admin')) {
    console.log('Showing admin panel');
    return <AdminPanel />;
  }

  // Check account status using profileStatus instead of userRoles length
  if (profileStatus === 'pending_approval') {
    console.log('Showing pending approval screen');
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="text-center max-w-md mx-auto p-8">
          <div className="mb-6">
            <Logo className="h-16 w-16 mx-auto mb-4" />
          </div>
          <h1 className="text-2xl font-bold text-gray-800 mb-4">
            251 Γενικό Νοσοκομείο Αεροπορίας
          </h1>
          <p className="text-gray-600 mb-4">
            Ο λογαριασμός σας περιμένει έγκριση από διαχειριστή.
          </p>
          <p className="text-sm text-gray-500">
            Θα ειδοποιηθείτε μόλις εγκριθεί ο λογαριασμός σας.
          </p>
        </div>
      </div>
    );
  }

  if (profileStatus === 'rejected') {
    console.log('Showing rejected screen');
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 to-red-100">
        <div className="text-center max-w-md mx-auto p-8">
          <div className="mb-6">
            <Logo className="h-16 w-16 mx-auto mb-4" />
          </div>
          <h1 className="text-2xl font-bold text-gray-800 mb-4">
            251 Γενικό Νοσοκομείο Αεροπορίας
          </h1>
          <p className="text-gray-600 mb-4">
            Ο λογαριασμός σας δεν εγκρίθηκε.
          </p>
          <p className="text-sm text-gray-500">
            Παρακαλώ επικοινωνήστε με τη διοίκηση για περισσότερες πληροφορίες.
          </p>
        </div>
      </div>
    );
  }

  // If user is approved but has no roles yet, show a loading state
  if (profileStatus === 'approved' && userRoles.length === 0) {
    console.log('Approved but no roles, showing loading');
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Φόρτωση δικαιωμάτων χρήστη...</p>
        </div>
      </div>
    );
  }

  console.log('Showing dashboard');
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        <Dashboard 
          admissions={admissions}
          onNewAdmission={handleNewAdmission}
          onUpdateAdmission={handleUpdateAdmission}
        />
      </div>
    </div>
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
