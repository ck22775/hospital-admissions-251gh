import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar, RefreshCw, Printer, Plus } from 'lucide-react';
import { useSupabaseAuth } from '@/hooks/useSupabaseAuth';
import { Admission, User } from '@/types/hospital';
import { NewAdmissionDialog } from './NewAdmissionDialog';
import { AdmissionCard } from './AdmissionCard';
import { CalendarDialog } from './calendar/CalendarDialog';
import { ModernPrintReport } from './print/ModernPrintReport';
import { DirectorAbsenceManagement } from './admin/DirectorAbsenceManagement';
import { useAbsenceManagement } from '../hooks/useAbsenceManagement';
import { Database } from '@/integrations/supabase/types';

interface DashboardProps {
  admissions: Admission[];
  loading?: boolean;
  onNewAdmission: (admission: Omit<Admission, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onUpdateAdmission: (admissionId: string, updates: Partial<Admission>) => void;
}

export function Dashboard({ admissions, loading = false, onNewAdmission, onUpdateAdmission }: DashboardProps) {
  const { user, userRoles } = useSupabaseAuth();
  const { absence, fetchAbsence } = useAbsenceManagement();
  const [showNewAdmission, setShowNewAdmission] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);
  const [showPrintReport, setShowPrintReport] = useState(false);
  const [selectedPrintDate, setSelectedPrintDate] = useState<Date>(new Date());
  const [calendarAdmissions, setCalendarAdmissions] = useState<Admission[]>([]);
  const [filteredDate, setFilteredDate] = useState<Date | null>(null);

  if (!user) return null;

  // Determine user role based on userRoles array
  const getUserRole = (): User['role'] => {
    console.log('=== USER ROLES DEBUGGING ===');
    console.log('All userRoles:', userRoles);
    console.log('User object:', user);
    
    if (userRoles.includes('admin')) return 'admin';
    if (userRoles.includes('hospital_director')) return 'hospital_director';
    if (userRoles.includes('deputy_hospital_director')) return 'deputy_hospital_director';
    if (userRoles.some(role => role.includes('department_director'))) return 'department_director';
    if (userRoles.some(role => role.includes('clinic_director'))) {
      console.log('Detected as clinic_director');
      return 'clinic_director';
    }
    if (userRoles.includes('receptionist')) return 'receptionist';
    console.log('Defaulting to doctor role');
    return 'doctor'; // default fallback
  };
  
  const getDefaultTab = () => {
    const role = getUserRole();
    return (role === 'receptionist' || role === 'deputy_hospital_director') ? 'confirmed' : 'pending';
  };
  
  const [activeTab, setActiveTab] = useState(getDefaultTab());

  const getUserTitle = (): string => {
    if (userRoles.includes('admin')) return 'Administrator';
    if (userRoles.includes('hospital_director')) return 'Διοικητής Νοσοκομείου';
    if (userRoles.includes('deputy_hospital_director')) return 'Α\' Υποδιοικητής';
    if (userRoles.some(role => role.includes('department_director'))) return 'Διευθυντής Τμήματος';
    if (userRoles.some(role => role.includes('clinic_director'))) return 'Διευθυντής Κλινικής';
    if (userRoles.includes('receptionist')) return 'Διακίνηση Ασθενών';
    return 'Ιατρός'; // default fallback
  };

  // Get user's clinic and department from their roles
  const getUserClinicFromRoles = (): string | undefined => {
    // First check if they're a clinic director
    const clinicRole = userRoles.find(role => role.includes('clinic_director_'));
    if (clinicRole) {
      return clinicRole.replace('clinic_director_', '');
    }
    
    // Then check if they're a doctor with clinic-specific role
    const doctorRole = userRoles.find(role => role.includes('doctor_'));
    if (doctorRole) {
      return doctorRole.replace('doctor_', '');
    }
    
    return undefined;
  };

  const getUserDepartmentFromRoles = (): string | undefined => {
    const deptRole = userRoles.find(role => role.includes('_department_director'));
    if (deptRole) {
      return deptRole.replace('_department_director', '');
    }
    
    // If user has a clinic, determine department from clinic
    const clinic = getUserClinicFromRoles();
    if (clinic) {
      // Map clinic to department
      const surgicalClinics = ['aggx', 'aorth', 'axeir', 'borth', 'bxeir', 'gyn', 'thrx', 'nrx', 'our', 'ofth', 'plast', 'orl'];
      const pathologicalClinics = ['aimat', 'apath', 'bpath', 'gastr', 'derm', 'endokr', 'kard', 'neur', 'nefr', 'ogk', 'pneum', 'reum', 'psych'];
      const laboratoriesClinics = ['epakt'];
      const dentalClinics = ['gnath'];
      
      if (surgicalClinics.includes(clinic)) return 'surgical';
      if (pathologicalClinics.includes(clinic)) return 'pathological';
      if (laboratoriesClinics.includes(clinic)) return 'laboratories';
      if (dentalClinics.includes(clinic)) return 'dental';
    }
    
    return undefined;
  };

  const currentUser: User = {
    id: user.id,
    name: user?.user_metadata?.full_name || user.email || 'Unknown User',
    role: getUserRole(),
    title: getUserTitle(),
    department: getUserDepartmentFromRoles() || 'pathological', // Better default for general doctors
    clinic: getUserClinicFromRoles() || 'apath' // Better default for general doctors
  };

  console.log('=== CURRENT USER DEBUG ===');
  console.log('User roles:', userRoles);
  console.log('Detected role:', currentUser.role);
  console.log('Clinic from roles:', getUserClinicFromRoles());
  console.log('Current user object:', currentUser);
  console.log('Active tab:', activeTab);

  // Apply date filtering to the admissions
  const getDateFilteredAdmissions = (admissions: Admission[]) => {
    if (!filteredDate) return admissions;
    
    return admissions.filter(admission => {
      const admissionDate = new Date(admission.admission_date);
      return admissionDate.toDateString() === filteredDate.toDateString();
    });
  };

  // Filter admissions based on user role and hierarchy
  const getFilteredAdmissions = (status: string) => {
    let filtered = admissions.filter(admission => admission.status === status);
    
    console.log('=== DEBUGGING ADMISSIONS FILTERING ===');
    console.log('Current user:', currentUser);
    console.log('Status being filtered:', status);
    console.log('All admissions:', admissions.map(a => ({
      id: a.id,
      patient_type: a.patient_type,
      clinic: a.clinic,
      status: a.status,
      approval_stage: a.approval_stage,
      created_by: a.created_by
    })));
    console.log('Filtered by status:', filtered.map(a => ({
      id: a.id,
      patient_type: a.patient_type,
      clinic: a.clinic,
      status: a.status,
      approval_stage: a.approval_stage
    })));
    
    if (currentUser.role === 'doctor') {
      filtered = filtered.filter(admission => admission.created_by === currentUser.id);
    } else if (currentUser.role === 'clinic_director') {
      // Show pending admissions from doctors in their clinic that need clinic director approval
      console.log('=== CLINIC DIRECTOR FILTERING DEBUG ===');
      console.log('Current user clinic:', currentUser.clinic);
      console.log('Admissions before filter:', filtered.length);
      console.log('All admissions details:', filtered.map(a => ({
        id: a.id,
        clinic: a.clinic,
        approval_stage: a.approval_stage,
        patient_type: a.patient_type
      })));
      
      filtered = filtered.filter(admission => {
        // Compare clinic codes directly since admissions store codes, not full names
        const matches = admission.clinic === currentUser.clinic && 
                       admission.approval_stage === 'pending_clinic_director';
        console.log('Admission match check:', {
          admissionId: admission.id,
          admissionClinic: admission.clinic,
          userClinic: currentUser.clinic,
          approvalStage: admission.approval_stage,
          patientType: admission.patient_type,
          clinicMatches: admission.clinic === currentUser.clinic,
          stageMatches: admission.approval_stage === 'pending_clinic_director',
          finalMatch: matches
        });
        return matches;
      });
      
      console.log('After clinic director filter:', filtered.length);
      console.log('Final filtered admissions:', filtered.map(a => a.id));
    } else if (currentUser.role === 'department_director') {
      // Show ALL pending admissions from all clinics in their department - full override capability
      const departmentClinics = getDepartmentClinics(currentUser.department);
      console.log('Department director filtering:', { 
        department: currentUser.department, 
        departmentClinics, 
        admissionsCount: filtered.length,
        filteredAdmissions: filtered.map(a => ({ clinic: a.clinic, status: a.status, approval_stage: a.approval_stage }))
      });
      filtered = filtered.filter(admission => {
        // Compare clinic codes directly since admissions store codes
        return departmentClinics.includes(admission.clinic || '');
      });
      console.log('After department filtering:', filtered.length);
    } else if (currentUser.role === 'hospital_director') {
      // Hospital director sees all pending admissions to allow override capability
      filtered = filtered.filter(admission => {
        return admission.approval_stage === 'pending_hospital_director' ||
               admission.approval_stage === 'pending_department_director' ||
               admission.approval_stage === 'pending_clinic_director';
      });
    }
    // Admin sees all admissions
    
    return filtered;
  };

  // Helper function to get clinics for a department
  const getDepartmentClinics = (department?: string): string[] => {
    const clinicsByDepartment: Record<string, string[]> = {
      'surgical': ['aggx', 'aorth', 'axeir', 'borth', 'bxeir', 'gyn', 'thrx', 'nrx', 'our', 'ofth', 'plast', 'orl'],
      'pathological': ['aimat', 'apath', 'bpath', 'gastr', 'derm', 'endokr', 'HMAT', 'HOGK', 'kard', 'MTN', 'neur', 'nefr', 'ogk', 'pneum', 'reum', 'psych'],
      'laboratories': ['epakt'],
      'dental': ['gnath']
    };
    return clinicsByDepartment[department || ''] || [];
  };

  // Helper function to map clinic codes to full clinic names
  const getClinicNameFromCode = (clinicCode?: string): string => {
    const clinicMapping: Record<string, string> = {
      'aggx': 'ΑΓΓΕΙΟΛΟΓΙΚΗ',
      'aorth': 'Α ΟΡΘΟΠΕΔΙΚΗ',
      'axeir': 'Α ΧΕΙΡΟΥΡΓΙΚΗ',
      'borth': 'Β ΟΡΘΟΠΕΔΙΚΗ', 
      'bxeir': 'Β ΧΕΙΡΟΥΡΓΙΚΗ',
      'gyn': 'ΓΥΝΑΙΚΟΛΟΓΙΚΗ',
      'thrx': 'ΘΩΡΑΚΟΧΕΙΡΟΥΡΓΙΚΗ',
      'nrx': 'ΝΕΥΡΟΧΕΙΡΟΥΡΓΙΚΗ',
      'our': 'ΟΥΡΟΛΟΓΙΚΗ',
      'ofth': 'ΟΦΘΑΛΜΟΛΟΓΙΚΗ',
      'plast': 'ΠΛΑΣΤΙΚΗ ΧΕΙΡΟΥΡΓΙΚΗ',
      'orl': 'ΩΡΛ',
      'aimat': 'ΑΙΜΑΤΟΛΟΓΙΚΗ',
      'apath': 'Α ΠΑΘΟΛΟΓΙΚΗ',
      'bpath': 'Β ΠΑΘΟΛΟΓΙΚΗ',
      'gastr': 'ΓΑΣΤΡΕΝΤΕΡΟΛΟΓΙΚΗ',
      'derm': 'ΔΕΡΜΑΤΟΛΟΓΙΚΗ',
      'endokr': 'ΕΝΔΟΚΡΙΝΟΛΟΓΙΚΗ',
      'kard': 'ΚΑΡΔΙΟΛΟΓΙΚΗ',
      'neur': 'ΝΕΥΡΟΛΟΓΙΚΗ',
      'nefr': 'ΝΕΦΡΟΛΟΓΙΚΗ',
      'ogk': 'ΟΓΚΟΛΟΓΙΚΗ',
      'pneum': 'ΠΝΕΥΜΟΝΟΛΟΓΙΚΗ',
      'reum': 'ΡΕΥΜΑΤΟΛΟΓΙΚΗ',
      'psych': 'ΨΥΧΙΑΤΡΙΚΗ',
      'epakt': 'ΕΠΕΙΓΟΥΣΑ ΠΑΘΗΣΗ',
      'gnath': 'ΓΝΑΘΟΧΕΙΡΟΥΡΓΙΚΗ'
    };
    return clinicMapping[clinicCode || ''] || '';
  };

  // Helper function to map department codes to clinic names  
  const getDepartmentClinicNames = (department?: string): string[] => {
    const clinicCodes = getDepartmentClinics(department);
    return clinicCodes.map(code => getClinicNameFromCode(code)).filter(name => name !== '');
  };

  const pendingAdmissions = getFilteredAdmissions('pending');
  const approvedAdmissions = getFilteredAdmissions('approved');
  const rejectedAdmissions = getFilteredAdmissions('rejected');
  const confirmedAdmissions = getFilteredAdmissions('confirmed');

  const canCreateAdmission = ['doctor', 'clinic_director', 'department_director', 'hospital_director'].includes(currentUser.role);
  const showConfirmedTab = ['doctor', 'hospital_director', 'receptionist', 'deputy_hospital_director'].includes(currentUser.role);
  
  const getReceptionistAdmissions = (status: string) => {
    if ((currentUser.role === 'receptionist' || currentUser.role === 'deputy_hospital_director') && status === 'confirmed') {
      return admissions.filter(admission => admission.status === 'confirmed');
    }
    return (currentUser.role === 'receptionist' || currentUser.role === 'deputy_hospital_director') ? [] : getFilteredAdmissions(status);
  };

  const isReceptionistType = currentUser.role === 'receptionist' || currentUser.role === 'deputy_hospital_director';
  
  const displayPendingAdmissions = getDateFilteredAdmissions(isReceptionistType ? [] : pendingAdmissions);
  const displayApprovedAdmissions = getDateFilteredAdmissions(isReceptionistType ? [] : approvedAdmissions);
  const displayRejectedAdmissions = getDateFilteredAdmissions(isReceptionistType ? [] : rejectedAdmissions);
  const displayConfirmedAdmissions = getDateFilteredAdmissions(isReceptionistType ? getReceptionistAdmissions('confirmed') : confirmedAdmissions);

  const handleCalendarView = (date: Date, admissionsToShow: Admission[]) => {
    setSelectedPrintDate(date);
    setCalendarAdmissions(admissionsToShow);
    setShowPrintReport(true);
  };

  const handlePrintReport = (admissionsToShow: Admission[]) => {
    // Filter admissions based on current user role for print report
    let roleBased = admissionsToShow;
    if (currentUser.role === 'clinic_director') {
      const fullClinicName = getClinicNameFromCode(currentUser.clinic);
      roleBased = admissionsToShow.filter(admission => admission.clinic === fullClinicName);
    } else if (currentUser.role === 'department_director') {
      const departmentClinicNames = getDepartmentClinicNames(currentUser.department);
      roleBased = admissionsToShow.filter(admission => departmentClinicNames.includes(admission.clinic || ''));
    } else if (currentUser.role === 'doctor') {
      roleBased = admissionsToShow.filter(admission => admission.created_by === currentUser.id);
    }
    
    setCalendarAdmissions(roleBased);
    setShowPrintReport(true);
  };

  const openCalendar = () => {
    setShowCalendar(true);
  };

  const handleDateFilter = (date: Date | null) => {
    setFilteredDate(date);
    setShowCalendar(false);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-6">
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
          </div>
        </div>

        {/* Show absence management for clinic and department directors */}
        <div className="mb-6 space-y-4">
          {currentUser.role === 'clinic_director' && (
            <DirectorAbsenceManagement 
              currentAbsence={absence}
              onAbsenceUpdate={fetchAbsence}
              directorRole={userRoles.find(role => role.includes('clinic_director_')) as Database['public']['Enums']['user_role']}
              title="Διαχείριση Απουσίας Διευθυντή Κλινικής"
              description="Ως διευθυντής κλινικής, μπορείτε να ορίσετε περίοδο απουσίας και να αναθέσετε προσωρινά τις αρμοδιότητές σας σε άλλον χρήστη."
            />
          )}
          {currentUser.role === 'department_director' && (
            <DirectorAbsenceManagement 
              currentAbsence={absence}
              onAbsenceUpdate={fetchAbsence}
              directorRole={userRoles.find(role => role.includes('department_director')) as Database['public']['Enums']['user_role']}
              title="Διαχείριση Απουσίας Διευθυντή Τμήματος"
              description="Ως διευθυντής τμήματος, μπορείτε να ορίσετε περίοδο απουσίας και να αναθέσετε προσωρινά τις αρμοδιότητές σας σε άλλον χρήστη."
            />
          )}
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className={`grid w-full ${isReceptionistType ? 'grid-cols-1' : 'grid-cols-4'}`}>
            {!isReceptionistType && (
              <>
                <TabsTrigger value="pending" className="flex items-center space-x-2">
                  <span>Εκκρεμείς</span>
                  <Badge variant="secondary">{displayPendingAdmissions.length}</Badge>
                </TabsTrigger>
                <TabsTrigger value="approved" className="flex items-center space-x-2">
                  <span>Εγκεκριμένες</span>
                  <Badge variant="secondary">{displayApprovedAdmissions.length}</Badge>
                </TabsTrigger>
                <TabsTrigger value="rejected" className="flex items-center space-x-2">
                  <span>Απορριφθείσες</span>
                  <Badge variant="secondary">{displayRejectedAdmissions.length}</Badge>
                </TabsTrigger>
              </>
            )}
            {showConfirmedTab && (
              <TabsTrigger value="confirmed" className="flex items-center space-x-2">
                <span>Επιβεβαιωμένες</span>
                <Badge variant="secondary">{displayConfirmedAdmissions.length}</Badge>
              </TabsTrigger>
            )}
          </TabsList>

          <div className="mt-6">
            {!isReceptionistType && (
              <>
                <TabsContent value="pending" className="space-y-4">
                  {displayPendingAdmissions.length === 0 ? (
                    <Card>
                      <CardContent className="flex items-center justify-center py-8">
                        <p className="text-gray-500">Δεν υπάρχουν εκκρεμείς εισαγωγές</p>
                      </CardContent>
                    </Card>
                  ) : (
                    <div className="grid gap-4">
                      {displayPendingAdmissions.map(admission => (
                        <AdmissionCard 
                          key={admission.id} 
                          admission={admission} 
                          currentUser={currentUser}
                          onUpdateAdmission={onUpdateAdmission}
                          userRoles={userRoles}
                        />
                      ))}
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="approved" className="space-y-4">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-semibold">Εγκεκριμένες Εισαγωγές</h3>
                  </div>
                  {displayApprovedAdmissions.length === 0 ? (
                    <Card>
                      <CardContent className="flex items-center justify-center py-8">
                        <p className="text-gray-500">Δεν υπάρχουν εγκεκριμένες εισαγωγές</p>
                      </CardContent>
                    </Card>
                  ) : (
                    <div className="grid gap-4">
                      {displayApprovedAdmissions.map(admission => (
                        <AdmissionCard 
                          key={admission.id} 
                          admission={admission} 
                          currentUser={currentUser}
                          onUpdateAdmission={onUpdateAdmission}
                          userRoles={userRoles}
                        />
                      ))}
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="rejected" className="space-y-4">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-semibold">Απορριφθείσες Εισαγωγές</h3>
                  </div>
                  {displayRejectedAdmissions.length === 0 ? (
                    <Card>
                      <CardContent className="flex items-center justify-center py-8">
                        <p className="text-gray-500">Δεν υπάρχουν απορριφθείσες εισαγωγές</p>
                      </CardContent>
                    </Card>
                  ) : (
                    <div className="grid gap-4">
                      {displayRejectedAdmissions.map(admission => (
                        <AdmissionCard 
                          key={admission.id} 
                          admission={admission} 
                          currentUser={currentUser}
                          onUpdateAdmission={onUpdateAdmission}
                          userRoles={userRoles}
                        />
                      ))}
                    </div>
                  )}
                </TabsContent>
              </>
            )}

            {showConfirmedTab && (
              <TabsContent value="confirmed" className="space-y-4">
                 <div className="flex justify-between items-center mb-4">
                   <div>
                     <h3 className="text-lg font-semibold">Επιβεβαιωμένες Εισαγωγές</h3>
                     {filteredDate && (
                       <p className="text-sm text-gray-600 mt-1">
                         Φιλτραρισμένες για: {filteredDate.toLocaleDateString('el-GR')}
                         <Button 
                           variant="ghost" 
                           size="sm" 
                           onClick={() => setFilteredDate(null)}
                           className="ml-2 text-xs"
                         >
                           Καθαρισμός φίλτρου
                         </Button>
                       </p>
                     )}
                   </div>
                   <div className="flex space-x-2">
                     <Button variant="outline" size="sm" onClick={openCalendar}>
                       <Calendar className="h-4 w-4 mr-2" />
                       {filteredDate ? 'Αλλαγή Ημερομηνίας' : 'Φίλτρο Ημερομηνίας'}
                     </Button>
                     <Button variant="outline" size="sm" onClick={() => handlePrintReport(displayConfirmedAdmissions)}>
                       <Printer className="h-4 w-4 mr-2" />
                       Εκτύπωση
                     </Button>
                   </div>
                 </div>
                {displayConfirmedAdmissions.length === 0 ? (
                  <Card>
                    <CardContent className="flex items-center justify-center py-8">
                      <p className="text-gray-500">Δεν υπάρχουν επιβεβαιωμένες εισαγωγές</p>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="grid gap-4">
                    {displayConfirmedAdmissions.map(admission => (
                      <AdmissionCard 
                        key={admission.id} 
                        admission={admission} 
                        currentUser={currentUser}
                        onUpdateAdmission={onUpdateAdmission}
                        readonly={isReceptionistType}
                        userRoles={userRoles}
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
          currentUser={currentUser}
        />
      )}

       {showCalendar && (
         <CalendarDialog
           open={showCalendar}
           onClose={() => setShowCalendar(false)}
           onDateSelect={handleDateFilter}
           currentDate={filteredDate}
         />
       )}

      {showPrintReport && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg max-w-7xl max-h-[95vh] overflow-auto relative">
            <ModernPrintReport
              admissions={calendarAdmissions}
              userRole={currentUser.role}
              userClinic={currentUser.clinic}
              userDepartment={currentUser.department}
              onClose={() => setShowPrintReport(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
