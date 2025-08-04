import React, { useState } from 'react';
import { format } from 'date-fns';
import { el } from 'date-fns/locale';
import { Calendar, Printer, X, Filter, Building2, FileText, Users, Activity } from 'lucide-react';
import { Admission } from '@/types/hospital';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DatePicker } from '@/components/ui/date-picker';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

interface ModernPrintReportProps {
  admissions: Admission[];
  userRole?: string;
  userClinic?: string;
  userDepartment?: string;
  onClose: () => void;
}

export function ModernPrintReport({ 
  admissions, 
  userRole, 
  userClinic, 
  userDepartment,
  onClose 
}: ModernPrintReportProps) {
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);

  // Helper function to get clinics for a department
  const getDepartmentClinics = (department: string): string[] => {
    const clinicsByDepartment: Record<string, string[]> = {
      'surgical': ['aggx', 'aorth', 'axeir', 'borth', 'bxeir', 'gyn', 'thrx', 'nrx', 'our', 'ofth', 'plast', 'orl'],
      'pathological': ['aimat', 'apath', 'bpath', 'gastr', 'derm', 'endokr', 'kard', 'neur', 'nefr', 'ogk', 'pneum', 'reum', 'psych'],
      'laboratories': ['epakt'],
      'dental': ['gnath']
    };
    return clinicsByDepartment[department] || [];
  };

  // Helper function to translate clinic codes to Greek names
  const getClinicGreekName = (clinicCode: string): string => {
    const clinicTranslations: Record<string, string> = {
      'aggx': 'Αγγειοχειρουργική',
      'aorth': 'Α\' Ορθοπεδική',
      'axeir': 'Α\' Χειρουργική',
      'borth': 'Β\' Ορθοπεδική',
      'bxeir': 'Β\' Χειρουργική',
      'gyn': 'Γυναικολογική',
      'thrx': 'Θωρακοχειρουργική',
      'nrx': 'Νευροχειρουργική',
      'our': 'Ουρολογική',
      'ofth': 'Οφθαλμολογική',
      'plast': 'Πλαστική Χειρουργική',
      'orl': 'Ωτορινολαρυγγολογική',
      'aimat': 'Α\' Παθολογική',
      'apath': 'Α\' Παθολογική',
      'bpath': 'Β\' Παθολογική',
      'gastr': 'Γαστρεντερολογική',
      'derm': 'Δερματολογική',
      'endokr': 'Ενδοκρινολογική',
      'kard': 'Καρδιολογική',
      'neur': 'Νευρολογική',
      'nefr': 'Νεφρολογική',
      'ogk': 'Ογκολογική',
      'pneum': 'Πνευμονολογική',
      'reum': 'Ρευματολογική',
      'psych': 'Ψυχιατρική',
      'epakt': 'Επείγοντα',
      'gnath': 'Γναθοχειρουργική'
    };
    return clinicTranslations[clinicCode] || clinicCode;
  };

  // Filter admissions based on user role and selected date
  const getFilteredAdmissions = () => {
    let filtered = admissions.filter(admission => admission.status === 'confirmed');
    
    // Filter by date if selected
    if (selectedDate) {
      filtered = filtered.filter(admission => {
        const admissionDate = new Date(admission.admission_date);
        return admissionDate.toDateString() === selectedDate.toDateString();
      });
    }
    
    if (userRole === 'clinic_director' && userClinic) {
      filtered = filtered.filter(admission => admission.clinic === userClinic);
    } else if (userRole === 'department_director' && userDepartment) {
      const departmentClinics = getDepartmentClinics(userDepartment);
      filtered = filtered.filter(admission => departmentClinics.includes(admission.clinic || ''));
    }
    
    return filtered;
  };

  const confirmedAdmissions = getFilteredAdmissions();
  const surgeries = confirmedAdmissions.filter(a => a.surgery);
  const todaysAdmissions = confirmedAdmissions.filter(a => {
    const admissionDate = new Date(a.admission_date);
    const today = new Date();
    return admissionDate.toDateString() === today.toDateString();
  });

  const handlePrint = () => {
    window.print();
  };

  const handleDateSelect = (date: Date | undefined) => {
    setSelectedDate(date || null);
    setShowDatePicker(false);
  };

  const clearDateFilter = () => {
    setSelectedDate(null);
  };

  return (
    <>
      <style>
        {`
          @media print {
            body { margin: 0; padding: 0; font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; }
            .print-container { 
              position: static !important; 
              width: 100% !important; 
              height: auto !important;
              margin: 0 !important;
              padding: 0 !important;
              font-size: 12px;
              line-height: 1.5;
              background: white !important;
              box-shadow: none !important;
            }
            .no-print { display: none !important; }
            .print-header { border-bottom: 3px solid #2563eb; padding-bottom: 20px; margin-bottom: 30px; }
            .print-stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin-bottom: 30px; }
            .print-stat-card { 
              border: 1px solid #e5e7eb; 
              border-radius: 8px; 
              padding: 15px; 
              text-align: center;
              background: #f8fafc;
            }
            .print-table { 
              width: 100%; 
              border-collapse: collapse; 
              margin-bottom: 30px;
              font-size: 11px;
            }
            .print-table th, .print-table td { 
              border: 1px solid #d1d5db; 
              padding: 8px; 
              text-align: left; 
              vertical-align: top;
            }
            .print-table th { 
              background-color: #f3f4f6; 
              font-weight: 600; 
              color: #374151;
            }
            .print-table tr:nth-child(even) { background-color: #f9fafb; }
            .print-footer { 
              border-top: 1px solid #d1d5db; 
              padding-top: 15px; 
              font-size: 10px; 
              color: #6b7280;
              display: flex;
              justify-content: space-between;
            }
            .page-break { page-break-before: always; }
          }
          @page {
            margin: 15mm;
            size: A4 landscape;
          }
        `}
      </style>

      <div className="print-container bg-background min-h-screen">
        {/* Header - No Print Controls */}
        <div className="no-print mb-6 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <FileText className="h-6 w-6 text-primary" />
            <h1 className="text-2xl font-bold text-foreground">Αναφορά Εισαγωγών</h1>
          </div>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Date Filter Controls - No Print */}
        <Card className="no-print mb-6">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Filter className="h-5 w-5" />
              <span>Φίλτρα Αναφοράς</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Επιλογή Ημερομηνίας:</span>
                <DatePicker
                  date={selectedDate}
                  onDateChange={handleDateSelect}
                  placeholder="Επιλέξτε ημερομηνία"
                />
              </div>
              {selectedDate && (
                <Button variant="outline" size="sm" onClick={clearDateFilter}>
                  Καθαρισμός
                </Button>
              )}
              <div className="flex-1" />
              <Button onClick={handlePrint} className="flex items-center space-x-2">
                <Printer className="h-4 w-4" />
                <span>Εκτύπωση</span>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Print Header */}
        <div className="print-header text-center mb-8">
          <div className="flex items-center justify-center space-x-3 mb-4">
            <Building2 className="h-8 w-8 text-primary" />
            <div>
              <h1 className="text-3xl font-bold text-foreground">
                251 ΓΕΝΙΚΟ ΝΟΣΟΚΟΜΕΙΟ ΑΕΡΟΠΟΡΙΑΣ
              </h1>
              <h2 className="text-xl font-semibold text-primary mt-2">
                ΑΝΑΦΟΡΑ ΕΠΙΒΕΒΑΙΩΜΕΝΩΝ ΕΙΣΑΓΩΓΩΝ
              </h2>
            </div>
          </div>
          
          <div className="space-y-2">
            <p className="text-lg font-medium text-muted-foreground">
              {selectedDate 
                ? format(selectedDate, 'EEEE, dd MMMM yyyy', { locale: el })
                : `Όλες οι εισαγωγές`
              }
            </p>
            {userRole === 'clinic_director' && userClinic && (
              <Badge variant="outline" className="text-sm">
                Κλινική: {userClinic}
              </Badge>
            )}
            {userRole === 'department_director' && userDepartment && (
              <Badge variant="outline" className="text-sm">
                Τμήμα: {userDepartment}
              </Badge>
            )}
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="print-stats grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardContent className="p-6 text-center">
              <div className="flex items-center justify-center space-x-2 mb-2">
                <Users className="h-6 w-6 text-blue-600" />
                <span className="text-2xl font-bold text-blue-600">{confirmedAdmissions.length}</span>
              </div>
              <p className="text-sm text-muted-foreground font-medium">ΕΠΙΒΕΒΑΙΩΜΕΝΕΣ ΕΙΣΑΓΩΓΕΣ</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <div className="flex items-center justify-center space-x-2 mb-2">
                <Activity className="h-6 w-6 text-red-600" />
                <span className="text-2xl font-bold text-red-600">{surgeries.length}</span>
              </div>
              <p className="text-sm text-muted-foreground font-medium">ΧΕΙΡΟΥΡΓΕΙΑ</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <div className="flex items-center justify-center space-x-2 mb-2">
                <Calendar className="h-6 w-6 text-green-600" />
                <span className="text-2xl font-bold text-green-600">{todaysAdmissions.length}</span>
              </div>
              <p className="text-sm text-muted-foreground font-medium">ΣΗΜΕΡΙΝΕΣ ΕΙΣΑΓΩΓΕΣ</p>
            </CardContent>
          </Card>
        </div>

        {/* Admissions Table */}
        {confirmedAdmissions.length > 0 ? (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <FileText className="h-5 w-5" />
                <span>Λεπτομέρειες Εισαγωγών</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <table className="print-table w-full">
                <thead>
                  <tr className="bg-muted">
                    <th className="text-left p-3 font-semibold">Α/Α</th>
                    <th className="text-left p-3 font-semibold">ΑΣΘΕΝΗΣ</th>
                    <th className="text-left p-3 font-semibold">ΑΜΚΑ</th>
                    <th className="text-left p-3 font-semibold">ΗΜΕΡΟΜΗΝΙΑ</th>
                    <th className="text-left p-3 font-semibold">ΚΛΙΝΙΚΗ</th>
                    <th className="text-left p-3 font-semibold">ΔΙΑΓΝΩΣΗ</th>
                    <th className="text-left p-3 font-semibold">ΙΑΤΡΟΣ</th>
                    <th className="text-center p-3 font-semibold">ΧΕΙΡΟΥΡΓΕΙΟ</th>
                  </tr>
                </thead>
                <tbody>
                  {confirmedAdmissions.map((admission, index) => (
                    <tr key={admission.id} className="border-b hover:bg-muted/50">
                      <td className="p-3 font-medium">{index + 1}</td>
                      <td className="p-3">
                        <div className="font-medium">
                          {`${admission.patient_first_name} ${admission.patient_last_name}`}
                        </div>
                      </td>
                      <td className="p-3 font-mono text-sm">{admission.social_insurance_number}</td>
                      <td className="p-3 text-sm">
                        {format(new Date(admission.admission_date), 'dd/MM/yyyy', { locale: el })}
                      </td>
                      <td className="p-3 text-sm">{getClinicGreekName(admission.clinic || '')}</td>
                      <td className="p-3 text-sm">{admission.admission_diagnosis}</td>
                      <td className="p-3 text-sm">{admission.doctor_name}</td>
                      <td className="p-3 text-center">
                        <Badge variant={admission.surgery ? "default" : "secondary"}>
                          {admission.surgery ? 'ΝΑΙ' : 'ΟΧΙ'}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="p-12 text-center">
              <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-muted-foreground mb-2">
                Δεν βρέθηκαν εισαγωγές
              </h3>
              <p className="text-muted-foreground">
                {selectedDate 
                  ? `Δεν υπάρχουν επιβεβαιωμένες εισαγωγές για την ${format(selectedDate, 'dd/MM/yyyy', { locale: el })}`
                  : 'Δεν υπάρχουν επιβεβαιωμένες εισαγωγές'
                }
              </p>
            </CardContent>
          </Card>
        )}

        <Separator className="my-8" />

        {/* Footer */}
        <div className="print-footer text-center">
          <div className="flex justify-between items-center w-full">
            <div className="text-sm text-muted-foreground">
              251 Γενικό Νοσοκομείο Αεροπορίας
            </div>
            <div className="text-sm text-muted-foreground">
              Εκτυπώθηκε: {format(new Date(), 'dd/MM/yyyy HH:mm', { locale: el })}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}