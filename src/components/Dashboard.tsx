
import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar, RefreshCw, Printer, Plus, LogOut } from 'lucide-react';
import { useSupabaseAuth } from '@/hooks/useSupabaseAuth';
import { Admission, User } from '@/types/hospital';
import { NewAdmissionDialog } from './NewAdmissionDialog';
import { AdmissionCard } from './AdmissionCard';

interface DashboardProps {
  admissions: Admission[];
  onNewAdmission: (admission: Omit<Admission, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onUpdateAdmission: (admissionId: string, updates: Partial<Admission>) => void;
}

export function Dashboard({ admissions, onNewAdmission, onUpdateAdmission }: DashboardProps) {
  const { user, userRoles, signOut } = useSupabaseAuth();
  const [showNewAdmission, setShowNewAdmission] = useState(false);
  const [activeTab, setActiveTab] = useState('pending');

  if (!user) return null;

  // Determine user role based on userRoles array
  const getUserRole = (): User['role'] => {
    if (userRoles.includes('admin')) return 'admin';
    if (userRoles.includes('hospital_director')) return 'hospital_director';
    if (userRoles.includes('department_director')) return 'department_director';
    if (userRoles.includes('clinic_director')) return 'clinic_director';
    if (userRoles.includes('receptionist')) return 'receptionist';
    return 'doctor'; // default fallback
  };

  const getUserTitle = (): string => {
    if (userRoles.includes('admin')) return 'Administrator';
    if (userRoles.includes('hospital_director')) return 'Διοικητής Νοσοκομείου';
    if (userRoles.includes('department_director')) return 'Διευθυντής Τμήματος';
    if (userRoles.includes('clinic_director')) return 'Διευθυντής Κλινικής';
    if (userRoles.includes('receptionist')) return 'Υπεύθυνος Εισαγωγών';
    return 'Ιατρός'; // default fallback
  };

  // Create a mock user object with the necessary properties for the existing logic
  const mockUser: User = {
    id: user.id,
    name: user.email || 'Unknown User',
    role: getUserRole(),
    title: getUserTitle(),
    department: 'surgical',
    clinic: 'axeir'
  };

  // Filter admissions based on user role and hierarchy
  const getFilteredAdmissions = (status: string) => {
    let filtered = admissions.filter(admission => admission.status === status);
    
    if (mockUser.role === 'doctor') {
      filtered = filtered.filter(admission => admission.doctorId === mockUser.id);
    } else if (mockUser.role === 'clinic_director') {
      // Show admissions from doctors in their clinic
      filtered = filtered.filter(admission => 
        admission.doctor.clinic === mockUser.clinic && 
        admission.doctor.department === mockUser.department
      );
    } else if (mockUser.role === 'department_director') {
      // Show admissions from all clinics in their department
      filtered = filtered.filter(admission => admission.doctor.department === mockUser.department);
    }
    // Hospital director sees all admissions
    
    return filtered;
  };

  const pendingAdmissions = getFilteredAdmissions('pending');
  const approvedAdmissions = getFilteredAdmissions('approved');
  const rejectedAdmissions = getFilteredAdmissions('rejected');
  const confirmedAdmissions = getFilteredAdmissions('confirmed');

  const canCreateAdmission = ['doctor', 'clinic_director', 'department_director', 'hospital_director'].includes(mockUser.role);
  const showConfirmedTab = mockUser.role === 'receptionist';

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Σύστημα Εισαγωγών Νοσοκομείου
              </h1>
              <p className="text-gray-600">{mockUser.name} - {mockUser.title}</p>
            </div>
            <div className="flex items-center space-x-4">
              {canCreateAdmission && (
                <Button onClick={() => setShowNewAdmission(true)} className="flex items-center space-x-2">
                  <Plus className="h-4 w-4" />
                  <span>Νέα Εισαγωγή</span>
                </Button>
              )}
              <Button variant="outline" onClick={() => window.location.reload()}>
                <RefreshCw className="h-4 w-4" />
              </Button>
              <Button variant="outline" onClick={signOut}>
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="pending" className="flex items-center space-x-2">
              <span>Εκκρεμείς</span>
              <Badge variant="secondary">{pendingAdmissions.length}</Badge>
            </TabsTrigger>
            <TabsTrigger value="approved" className="flex items-center space-x-2">
              <span>Εγκεκριμένες</span>
              <Badge variant="secondary">{approvedAdmissions.length}</Badge>
            </TabsTrigger>
            <TabsTrigger value="rejected" className="flex items-center space-x-2">
              <span>Απορριφθείσες</span>
              <Badge variant="secondary">{rejectedAdmissions.length}</Badge>
            </TabsTrigger>
            {showConfirmedTab && (
              <TabsTrigger value="confirmed" className="flex items-center space-x-2">
                <span>Επιβεβαιωμένες</span>
                <Badge variant="secondary">{confirmedAdmissions.length}</Badge>
              </TabsTrigger>
            )}
          </TabsList>

          <div className="mt-6">
            <TabsContent value="pending" className="space-y-4">
              {pendingAdmissions.length === 0 ? (
                <Card>
                  <CardContent className="flex items-center justify-center py-8">
                    <p className="text-gray-500">Δεν υπάρχουν εκκρεμείς εισαγωγές</p>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid gap-4">
                  {pendingAdmissions.map(admission => (
                    <AdmissionCard 
                      key={admission.id} 
                      admission={admission} 
                      currentUser={mockUser}
                      onUpdate={onUpdateAdmission}
                    />
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="approved" className="space-y-4">
              {approvedAdmissions.length === 0 ? (
                <Card>
                  <CardContent className="flex items-center justify-center py-8">
                    <p className="text-gray-500">Δεν υπάρχουν εγκεκριμένες εισαγωγές</p>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid gap-4">
                  {approvedAdmissions.map(admission => (
                    <AdmissionCard 
                      key={admission.id} 
                      admission={admission} 
                      currentUser={mockUser}
                      onUpdate={onUpdateAdmission}
                    />
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="rejected" className="space-y-4">
              {rejectedAdmissions.length === 0 ? (
                <Card>
                  <CardContent className="flex items-center justify-center py-8">
                    <p className="text-gray-500">Δεν υπάρχουν απορριφθείσες εισαγωγές</p>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid gap-4">
                  {rejectedAdmissions.map(admission => (
                    <AdmissionCard 
                      key={admission.id} 
                      admission={admission} 
                      currentUser={mockUser}
                      onUpdate={onUpdateAdmission}
                    />
                  ))}
                </div>
              )}
            </TabsContent>

            {showConfirmedTab && (
              <TabsContent value="confirmed" className="space-y-4">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold">Επιβεβαιωμένες Εισαγωγές</h3>
                  <div className="flex space-x-2">
                    <Button variant="outline" size="sm">
                      <Calendar className="h-4 w-4 mr-2" />
                      Ημερολόγιο
                    </Button>
                    <Button variant="outline" size="sm">
                      <Printer className="h-4 w-4 mr-2" />
                      Εκτύπωση
                    </Button>
                  </div>
                </div>
                {confirmedAdmissions.length === 0 ? (
                  <Card>
                    <CardContent className="flex items-center justify-center py-8">
                      <p className="text-gray-500">Δεν υπάρχουν επιβεβαιωμένες εισαγωγές</p>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="grid gap-4">
                    {confirmedAdmissions.map(admission => (
                      <AdmissionCard 
                        key={admission.id} 
                        admission={admission} 
                        currentUser={mockUser}
                        onUpdate={onUpdateAdmission}
                        readonly
                      />
                    ))}
                  </div>
                )}
              </TabsContent>
            )}
          </div>
        </Tabs>
      </div>

      {showNewAdmission && (
        <NewAdmissionDialog
          open={showNewAdmission}
          onClose={() => setShowNewAdmission(false)}
          onSubmit={onNewAdmission}
          currentUser={mockUser}
        />
      )}
    </div>
  );
}
