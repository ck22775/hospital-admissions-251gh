import React from 'react';
import { Header } from '@/components/Header';
import { DirectorAbsenceManagement } from '@/components/admin/DirectorAbsenceManagement';
import { useAbsenceManagement } from '@/hooks/useAbsenceManagement';
import { useRoleDelegation } from '@/hooks/useRoleDelegation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Crown, Users, Shield, Calendar } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import hospitalDirectorBadge from '@/assets/hospital-director-badge.png';

const roleTranslations: Record<string, string> = {
  'hospital_director': 'Διοικητής Νοσοκομείου',
  'deputy_hospital_director': 'Αναπληρωτής Διοικητή',
  'pathological_department_director': 'Διευθυντής Παθολογικού Τμήματος',
  'surgical_department_director': 'Διευθυντής Χειρουργικού Τμήματος',
  'dental_department_director': 'Διευθυντής Οδοντιατρικού Τμήματος',
  'laboratories_department_director': 'Διευθυντής Εργαστηρίων',
  // Add other role translations as needed
};

export function HospitalDirectorDashboard() {
  const { absence, fetchAbsence } = useAbsenceManagement();
  const { effectiveRoles, isDelegatedRole, getDelegatorName } = useRoleDelegation();

  // Check if current hospital director role is delegated
  const isActingDirector = isDelegatedRole('hospital_director');
  const delegatorName = getDelegatorName('hospital_director');

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <Header />
      <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="space-y-8">
          {/* Header Section */}
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-yellow-100 dark:bg-yellow-900/20 rounded-xl">
                  <img 
                    src={hospitalDirectorBadge} 
                    alt="Hospital Director Badge" 
                    className="h-8 w-8 object-contain"
                  />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">
                    Πίνακας Διοικητή Νοσοκομείου
                  </h1>
                  <p className="text-slate-600 dark:text-slate-400 mt-2">
                    Διαχειριστείτε τις αρμοδιότητες και την απουσία σας
                  </p>
                </div>
              </div>
              
              {isActingDirector && (
                <Badge variant="outline" className="flex items-center gap-2 px-4 py-2">
                  <Shield className="h-4 w-4" />
                  Αναπληρωτής από: {delegatorName}
                </Badge>
              )}
            </div>
          </div>

          {/* Role Status */}
          <div className="grid gap-6 md:grid-cols-3">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Crown className="h-5 w-5 text-yellow-600" />
                  Κατάσταση Ρόλου
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {effectiveRoles.map((role, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <span className="text-sm font-medium">{roleTranslations[role.role] || role.role}</span>
                      <div className="flex items-center gap-2">
                        {role.is_delegated ? (
                          <Badge variant="secondary" className="text-xs">
                            Ανατεθείς
                          </Badge>
                        ) : (
                          <Badge variant="default" className="text-xs">
                            Μόνιμος
                          </Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Users className="h-5 w-5 text-blue-600" />
                  Αρμοδιότητες
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
                  <p>• Έγκριση εισαγωγών</p>
                  <p>• Διαχείριση ανώτερων εγκρίσεων</p>
                  <p>• Εποπτεία τμημάτων</p>
                  <p>• Ανάθεση αρμοδιοτήτων</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Calendar className="h-5 w-5 text-green-600" />
                  Κατάσταση Απουσίας
                </CardTitle>
              </CardHeader>
              <CardContent>
                {absence?.absent_from && absence?.absent_to ? (
                  <div className="space-y-2">
                    <Badge variant="outline" className="w-full justify-center">
                      Σε Απουσία
                    </Badge>
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      {new Date(absence.absent_from).toLocaleDateString('el-GR')} - 
                      {new Date(absence.absent_to).toLocaleDateString('el-GR')}
                    </p>
                  </div>
                ) : (
                  <Badge variant="outline" className="w-full justify-center">
                    Διαθέσιμος
                  </Badge>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Absence Management */}
          <div className="grid gap-6">
            <DirectorAbsenceManagement 
              currentAbsence={absence}
              onAbsenceUpdate={fetchAbsence}
              directorRole="hospital_director"
              title="Διαχείριση Απουσίας Διοικητή"
              description="Ως διοικητής νοσοκομείου, μπορείτε να ορίσετε περίοδο απουσίας και να αναθέσετε προσωρινά τις αρμοδιότητές σας σε άλλον χρήστη."
            />
          </div>

          {/* Additional Instructions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-blue-600" />
                Οδηγίες Ανάθεσης Αρμοδιοτήτων
              </CardTitle>
              <CardDescription>
                Σημαντικές πληροφορίες για τη διαχείριση απουσιών και ανάθεση ρόλων
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <h4 className="font-semibold text-slate-900 dark:text-slate-100">
                  Κατά την απουσία σας:
                </h4>
                <ul className="space-y-1 text-sm text-slate-600 dark:text-slate-400">
                  <li>• Ο επιλεγμένος χρήστης λαμβάνει προσωρινά όλες τις αρμοδιότητες διοικητή</li>
                  <li>• Οι εγκρίσεις προωθούνται αυτόματα στον αναπληρωτή</li>
                  <li>• Η ανάθεση ενεργοποιείται/απενεργοποιείται αυτόματα βάσει ημερομηνιών</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}