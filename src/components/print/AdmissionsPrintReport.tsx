
import React from 'react';
import { format } from 'date-fns';
import { el } from 'date-fns/locale';
import { Admission } from '@/types/hospital';

interface AdmissionsPrintReportProps {
  admissions: Admission[];
  selectedDate?: Date;
}

export function AdmissionsPrintReport({ admissions, selectedDate }: AdmissionsPrintReportProps) {
  const printDate = selectedDate || new Date();
  const filteredAdmissions = admissions.filter(admission => {
    const admissionDate = new Date(admission.admissionDate);
    return format(admissionDate, 'yyyy-MM-dd') === format(printDate, 'yyyy-MM-dd');
  });

  console.log('Print Report - Total admissions:', admissions.length);
  console.log('Print Report - Filtered admissions for date:', filteredAdmissions.length);
  console.log('Print Report - Date filter:', format(printDate, 'yyyy-MM-dd'));

  return (
    <div className="print-report bg-white text-black min-h-screen">
      <style>
        {`
          @media print {
            body * {
              visibility: hidden;
            }
            .print-report, .print-report * {
              visibility: visible;
            }
            .print-report {
              position: absolute;
              left: 0;
              top: 0;
              width: 100%;
              background: white !important;
              -webkit-print-color-adjust: exact;
              color-adjust: exact;
              font-size: 12px;
            }
            .no-print {
              display: none !important;
            }
            .page-break {
              page-break-before: always;
            }
          }
          @media screen {
            .print-report {
              max-width: 210mm;
              margin: 0 auto;
              padding: 20mm;
              box-shadow: 0 0 10px rgba(0,0,0,0.1);
            }
          }
        `}
      </style>
      
      {/* Header */}
      <div className="text-center mb-8 pb-6 border-b-2 border-blue-600">
        <div className="mb-4">
          <img 
            src="/lovable-uploads/c88e7c30-cfef-4882-a738-2dc592e96ac6.png" 
            alt="Hospital Logo" 
            className="mx-auto h-16 mb-4"
          />
        </div>
        <h1 className="text-2xl font-bold text-blue-800 mb-2">
          251 ΓΕΝΙΚΟ ΝΟΣΟΚΟΜΕΙΟ ΑΕΡΟΠΟΡΙΑΣ
        </h1>
        <h2 className="text-lg font-semibold text-gray-700 mb-2">
          ΑΝΑΦΟΡΑ ΕΙΣΑΓΩΓΩΝ ΑΣΘΕΝΩΝ
        </h2>
        <div className="flex justify-between text-sm text-gray-600 max-w-md mx-auto">
          <span>Ημερομηνία: {format(printDate, 'dd/MM/yyyy', { locale: el })}</span>
          <span>Ώρα εκτύπωσης: {format(new Date(), 'HH:mm', { locale: el })}</span>
        </div>
      </div>

      {/* Summary Statistics */}
      <div className="mb-8 bg-gradient-to-r from-blue-50 to-gray-50 p-6 rounded-lg border">
        <h3 className="font-bold text-xl mb-4 text-blue-800 border-b border-blue-200 pb-2">
          ΣΥΝΟΨΗ ΕΙΣΑΓΩΓΩΝ
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="text-center bg-white p-4 rounded-lg shadow-sm">
            <div className="text-3xl font-bold text-blue-600 mb-1">{filteredAdmissions.length}</div>
            <div className="text-sm text-gray-600 font-medium">Συνολικές Εισαγωγές</div>
          </div>
          <div className="text-center bg-white p-4 rounded-lg shadow-sm">
            <div className="text-3xl font-bold text-green-600 mb-1">
              {filteredAdmissions.filter(a => a.surgery).length}
            </div>
            <div className="text-sm text-gray-600 font-medium">Χειρουργεία</div>
          </div>
          <div className="text-center bg-white p-4 rounded-lg shadow-sm">
            <div className="text-3xl font-bold text-orange-600 mb-1">
              {filteredAdmissions.filter(a => a.status === 'pending').length}
            </div>
            <div className="text-sm text-gray-600 font-medium">Εκκρεμείς</div>
          </div>
          <div className="text-center bg-white p-4 rounded-lg shadow-sm">
            <div className="text-3xl font-bold text-purple-600 mb-1">
              {filteredAdmissions.filter(a => a.status === 'confirmed').length}
            </div>
            <div className="text-sm text-gray-600 font-medium">Επιβεβαιωμένες</div>
          </div>
        </div>
      </div>

      {/* Admissions Table */}
      <div className="mb-8">
        <h3 className="font-bold text-xl mb-4 text-blue-800 border-b border-blue-200 pb-2">
          ΑΝΑΛΥΤΙΚΗ ΛΙΣΤΑ ΕΙΣΑΓΩΓΩΝ
        </h3>
        
        {filteredAdmissions.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg">
            <div className="text-gray-500 text-lg mb-2">Δεν βρέθηκαν εισαγωγές</div>
            <div className="text-gray-400 text-sm">για την ημερομηνία {format(printDate, 'dd/MM/yyyy', { locale: el })}</div>
          </div>
        ) : (
          <div className="overflow-hidden border-2 border-gray-200 rounded-lg shadow-sm">
            <table className="w-full text-sm bg-white">
              <thead className="bg-gradient-to-r from-blue-600 to-blue-700 text-white">
                <tr>
                  <th className="border-b border-blue-500 p-4 text-left font-bold">Α/Α</th>
                  <th className="border-b border-blue-500 p-4 text-left font-bold">Ασθενής</th>
                  <th className="border-b border-blue-500 p-4 text-left font-bold">ΑΜΚΑ</th>
                  <th className="border-b border-blue-500 p-4 text-left font-bold">Τύπος</th>
                  <th className="border-b border-blue-500 p-4 text-left font-bold">Διάγνωση</th>
                  <th className="border-b border-blue-500 p-4 text-left font-bold">Ιατρός</th>
                  <th className="border-b border-blue-500 p-4 text-center font-bold">Χειρουργείο</th>
                  <th className="border-b border-blue-500 p-4 text-center font-bold">Κατάσταση</th>
                </tr>
              </thead>
              <tbody>
                {filteredAdmissions.map((admission, index) => (
                  <tr key={admission.id} className={`${index % 2 === 0 ? 'bg-white' : 'bg-blue-25'} hover:bg-blue-50 transition-colors`}>
                    <td className="border-b border-gray-200 p-4 font-bold text-blue-600">{index + 1}</td>
                    <td className="border-b border-gray-200 p-4 font-medium">
                      {admission.patient.name}
                    </td>
                    <td className="border-b border-gray-200 p-4 font-mono text-xs">
                      {admission.patient.amka}
                    </td>
                    <td className="border-b border-gray-200 p-4">
                      <span className="text-xs bg-blue-100 text-blue-800 px-3 py-1 rounded-full font-medium">
                        {admission.patient.type}
                      </span>
                    </td>
                    <td className="border-b border-gray-200 p-4 text-sm max-w-xs">
                      <div className="truncate" title={admission.reason}>
                        {admission.reason}
                      </div>
                    </td>
                    <td className="border-b border-gray-200 p-4 font-medium">
                      {admission.doctor.name}
                    </td>
                    <td className="border-b border-gray-200 p-4 text-center">
                      <span className={`text-xs px-3 py-1 rounded-full font-bold ${
                        admission.surgery 
                          ? 'bg-green-100 text-green-800 border border-green-300' 
                          : 'bg-gray-100 text-gray-600 border border-gray-300'
                      }`}>
                        {admission.surgery ? 'ΝΑΙ' : 'ΟΧΙ'}
                      </span>
                    </td>
                    <td className="border-b border-gray-200 p-4 text-center">
                      <span className={`text-xs px-3 py-1 rounded-full font-bold border ${
                        admission.status === 'confirmed' ? 'bg-blue-100 text-blue-800 border-blue-300' :
                        admission.status === 'approved' ? 'bg-green-100 text-green-800 border-green-300' :
                        admission.status === 'pending' ? 'bg-yellow-100 text-yellow-800 border-yellow-300' :
                        'bg-red-100 text-red-800 border-red-300'
                      }`}>
                        {admission.status === 'confirmed' ? 'Επιβεβαιωμένη' :
                         admission.status === 'approved' ? 'Εγκεκριμένη' :
                         admission.status === 'pending' ? 'Εκκρεμής' : 'Απορριφθείσα'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="mt-12 pt-6 border-t-2 border-blue-600 text-center">
        <div className="text-xs text-gray-500 space-y-1">
          <p className="font-medium">Αυτό το έγγραφο παράχθηκε αυτόματα από το Σύστημα Διαχείρισης Εισαγωγών</p>
          <p>251 Γενικό Νοσοκομείο Αεροπορίας - {format(new Date(), 'yyyy')} | Σελίδα 1</p>
          <p className="text-xs mt-2 text-gray-400">
            Εκτυπώθηκε στις {format(new Date(), 'dd/MM/yyyy HH:mm', { locale: el })}
          </p>
        </div>
      </div>
    </div>
  );
}
