import React from 'react';
import { format } from 'date-fns';
import { el } from 'date-fns/locale';
import { Admission } from '@/types/hospital';

interface SimplePrintReportProps {
  admissions: Admission[];
  selectedDate?: Date;
  userRole?: string;
  userClinic?: string;
  userDepartment?: string;
}

export function SimplePrintReport({ 
  admissions, 
  selectedDate, 
  userRole, 
  userClinic, 
  userDepartment 
}: SimplePrintReportProps) {
  const printDate = selectedDate || new Date();
  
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
    } else if (userRole === 'doctor') {
      // For doctors, we would need the user ID, but for print reports doctors typically see all
      // or this could be filtered at the parent component level
    }
    
    return filtered;
  };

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

  const confirmedAdmissions = getFilteredAdmissions();
  const surgeries = confirmedAdmissions.filter(a => a.surgery);

  return (
    <div className="print-report bg-white text-black min-h-screen p-8 max-w-4xl mx-auto" style={{ fontFamily: 'Arial, sans-serif' }}>
      <style>
        {`
          @media print {
            body { margin: 0; padding: 0; font-family: Arial, sans-serif; }
            .print-report { 
              position: absolute; 
              left: 0; 
              top: 0; 
              width: 100%; 
              height: 100vh;
              margin: 0;
              padding: 15px;
              font-size: 12px;
              line-height: 1.4;
            }
            .no-print { display: none !important; }
            .page-break { page-break-before: always; }
            table { page-break-inside: avoid; width: 100%; border-collapse: collapse; }
            tr { page-break-inside: avoid; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #f5f5f5; font-weight: bold; }
          }
          @page {
            margin: 1cm;
            size: A4;
          }
        `}
      </style>
      
      {/* Header */}
      <header className="mb-6 text-center border-b-2 border-blue-600 pb-4">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          251 ΓΕΝΙΚΟ ΝΟΣΟΚΟΜΕΙΟ ΑΕΡΟΠΟΡΙΑΣ
        </h1>
        <h2 className="text-lg font-semibold text-blue-600 mb-2">
          ΑΝΑΦΟΡΑ ΕΠΙΒΕΒΑΙΩΜΕΝΩΝ ΕΙΣΑΓΩΓΩΝ
        </h2>
        <p className="text-gray-600 font-medium">
          {format(printDate, 'EEEE, dd MMMM yyyy', { locale: el })}
        </p>
        {userRole === 'clinic_director' && userClinic && (
          <p className="text-sm text-blue-600 mt-2">Κλινική: {userClinic}</p>
        )}
        {userRole === 'department_director' && userDepartment && (
          <p className="text-sm text-blue-600 mt-2">Τμήμα: {userDepartment}</p>
        )}
      </header>

      {/* Summary */}
      <section className="mb-6">
        <div className="grid grid-cols-2 gap-4 text-center">
          <div className="bg-blue-50 p-4 rounded border">
            <div className="text-3xl font-bold text-blue-600">{confirmedAdmissions.length}</div>
            <div className="text-sm text-gray-600">ΕΠΙΒΕΒΑΙΩΜΕΝΕΣ ΕΙΣΑΓΩΓΕΣ</div>
          </div>
          <div className="bg-red-50 p-4 rounded border">
            <div className="text-3xl font-bold text-red-600">{surgeries.length}</div>
            <div className="text-sm text-gray-600">ΧΕΙΡΟΥΡΓΕΙΑ</div>
          </div>
        </div>
      </section>

      {/* Admissions Table */}
      {confirmedAdmissions.length > 0 ? (
        <section className="mb-6">
          <h3 className="text-lg font-semibold mb-3 text-blue-600">
            ΕΠΙΒΕΒΑΙΩΜΕΝΕΣ ΕΙΣΑΓΩΓΕΣ
          </h3>
          <table className="w-full border-collapse border border-gray-300">
            <thead>
              <tr className="bg-blue-50">
                <th className="border border-gray-300 px-3 py-2 text-sm">Α/Α</th>
                <th className="border border-gray-300 px-3 py-2 text-sm">ΑΣΘΕΝΗΣ</th>
                <th className="border border-gray-300 px-3 py-2 text-sm">ΑΜΚΑ</th>
                <th className="border border-gray-300 px-3 py-2 text-sm">ΔΙΑΓΝΩΣΗ</th>
                <th className="border border-gray-300 px-3 py-2 text-sm">ΙΑΤΡΟΣ</th>
                <th className="border border-gray-300 px-3 py-2 text-sm">ΧΕΙΡΟΥΡΓΕΙΟ</th>
              </tr>
            </thead>
            <tbody>
              {confirmedAdmissions.map((admission, index) => (
                <tr key={admission.id} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                  <td className="border border-gray-300 px-3 py-2 text-sm font-bold">{index + 1}</td>
                  <td className="border border-gray-300 px-3 py-2 text-sm">
                    {`${admission.patient_first_name} ${admission.patient_last_name}`}
                  </td>
                  <td className="border border-gray-300 px-3 py-2 text-sm">{admission.social_insurance_number}</td>
                  <td className="border border-gray-300 px-3 py-2 text-sm">{admission.admission_diagnosis}</td>
                  <td className="border border-gray-300 px-3 py-2 text-sm">{admission.doctor_name}</td>
                  <td className="border border-gray-300 px-3 py-2 text-sm text-center">
                    {admission.surgery ? 'ΝΑΙ' : 'ΟΧΙ'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ) : (
        <section className="text-center py-8 bg-gray-50 rounded">
          <p className="text-gray-600">Δεν υπάρχουν επιβεβαιωμένες εισαγωγές για την επιλεγμένη ημερομηνία</p>
        </section>
      )}

      {/* Footer */}
      <footer className="mt-8 pt-4 border-t border-gray-300 text-sm text-gray-600">
        <div className="flex justify-between">
          <div>251 Γενικό Νοσοκομείο Αεροπορίας</div>
          <div>Εκτυπώθηκε: {format(new Date(), 'dd/MM/yyyy HH:mm', { locale: el })}</div>
        </div>
      </footer>
    </div>
  );
}