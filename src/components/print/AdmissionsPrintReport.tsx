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
  const filteredAdmissions = admissions.filter(admission => 
    format(admission.admissionDate, 'yyyy-MM-dd') === format(printDate, 'yyyy-MM-dd')
  );

  return (
    <div className="print-report bg-white text-black p-8 max-w-4xl mx-auto">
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
            }
            .no-print {
              display: none !important;
            }
          }
        `}
      </style>
      
      {/* Header */}
      <div className="text-center mb-8 border-b-2 border-gray-300 pb-4">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">
          251 ΓΕΝΙΚΟ ΝΟΣΟΚΟΜΕΙΟ ΑΕΡΟΠΟΡΙΑΣ
        </h1>
        <h2 className="text-lg font-semibold text-gray-700 mb-1">
          ΑΝΑΦΟΡΑ ΕΙΣΑΓΩΓΩΝ ΑΣΘΕΝΩΝ
        </h2>
        <p className="text-sm text-gray-600">
          Ημερομηνία: {format(printDate, 'dd/MM/yyyy', { locale: el })}
        </p>
        <p className="text-sm text-gray-600">
          Ώρα εκτύπωσης: {format(new Date(), 'HH:mm', { locale: el })}
        </p>
      </div>

      {/* Summary Statistics */}
      <div className="mb-6 bg-gray-50 p-4 rounded border">
        <h3 className="font-semibold text-lg mb-3 text-gray-800">Σύνοψη</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div className="text-center">
            <div className="font-bold text-lg text-blue-600">{filteredAdmissions.length}</div>
            <div className="text-gray-600">Συνολικές Εισαγωγές</div>
          </div>
          <div className="text-center">
            <div className="font-bold text-lg text-green-600">
              {filteredAdmissions.filter(a => a.surgery).length}
            </div>
            <div className="text-gray-600">Χειρουργεία</div>
          </div>
          <div className="text-center">
            <div className="font-bold text-lg text-yellow-600">
              {filteredAdmissions.filter(a => a.status === 'pending').length}
            </div>
            <div className="text-gray-600">Εκκρεμείς</div>
          </div>
          <div className="text-center">
            <div className="font-bold text-lg text-purple-600">
              {filteredAdmissions.filter(a => a.status === 'confirmed').length}
            </div>
            <div className="text-gray-600">Επιβεβαιωμένες</div>
          </div>
        </div>
      </div>

      {/* Admissions Table */}
      <div className="mb-6">
        <h3 className="font-semibold text-lg mb-3 text-gray-800">Λίστα Εισαγωγών</h3>
        
        {filteredAdmissions.length === 0 ? (
          <div className="text-center py-8 text-gray-500 border border-gray-200 rounded">
            Δεν βρέθηκαν εισαγωγές για την επιλεγμένη ημερομηνία
          </div>
        ) : (
          <div className="overflow-hidden border border-gray-300 rounded">
            <table className="w-full text-sm">
              <thead className="bg-gray-100">
                <tr>
                  <th className="border-b border-gray-300 p-3 text-left font-semibold">Α/Α</th>
                  <th className="border-b border-gray-300 p-3 text-left font-semibold">Ασθενής</th>
                  <th className="border-b border-gray-300 p-3 text-left font-semibold">ΑΜΚΑ</th>
                  <th className="border-b border-gray-300 p-3 text-left font-semibold">Τύπος</th>
                  <th className="border-b border-gray-300 p-3 text-left font-semibold">Διάγνωση</th>
                  <th className="border-b border-gray-300 p-3 text-left font-semibold">Ιατρός</th>
                  <th className="border-b border-gray-300 p-3 text-center font-semibold">Χειρουργείο</th>
                  <th className="border-b border-gray-300 p-3 text-center font-semibold">Κατάσταση</th>
                </tr>
              </thead>
              <tbody>
                {filteredAdmissions.map((admission, index) => (
                  <tr key={admission.id} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-25'}>
                    <td className="border-b border-gray-200 p-3 font-medium">{index + 1}</td>
                    <td className="border-b border-gray-200 p-3">{admission.patient.name}</td>
                    <td className="border-b border-gray-200 p-3">{admission.patient.amka}</td>
                    <td className="border-b border-gray-200 p-3">
                      <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                        {admission.patient.type}
                      </span>
                    </td>
                    <td className="border-b border-gray-200 p-3">{admission.reason}</td>
                    <td className="border-b border-gray-200 p-3">{admission.doctor.name}</td>
                    <td className="border-b border-gray-200 p-3 text-center">
                      <span className={`text-xs px-2 py-1 rounded font-medium ${
                        admission.surgery 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-gray-100 text-gray-600'
                      }`}>
                        {admission.surgery ? 'ΝΑΙ' : 'ΟΧΙ'}
                      </span>
                    </td>
                    <td className="border-b border-gray-200 p-3 text-center">
                      <span className={`text-xs px-2 py-1 rounded font-medium ${
                        admission.status === 'confirmed' ? 'bg-blue-100 text-blue-800' :
                        admission.status === 'approved' ? 'bg-green-100 text-green-800' :
                        admission.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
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
      <div className="mt-8 pt-4 border-t border-gray-300 text-xs text-gray-500 text-center">
        <p>Αυτό το έγγραφο παράχθηκε αυτόματα από το Σύστημα Διαχείρισης Εισαγωγών</p>
        <p className="mt-1">251 Γενικό Νοσοκομείο Αεροπορίας - {format(new Date(), 'yyyy')}</p>
      </div>
    </div>
  );
}