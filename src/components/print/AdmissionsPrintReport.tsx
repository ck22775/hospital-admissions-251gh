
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

  const confirmedAdmissions = filteredAdmissions.filter(a => a.status === 'confirmed');
  const surgeries = confirmedAdmissions.filter(a => a.surgery);

  return (
    <div className="print-report bg-white text-black p-8 max-w-4xl mx-auto">
      <style>
        {`
          @media print {
            body * { visibility: hidden; }
            .print-report, .print-report * { visibility: visible; }
            .print-report { position: absolute; left: 0; top: 0; width: 100%; }
            .no-print { display: none !important; }
          }
        `}
      </style>
      
      {/* Simple Header */}
      <div className="text-center mb-8 border-b-2 border-gray-800 pb-6">
        <h1 className="text-3xl font-bold mb-2">251 ΓΕΝΙΚΟ ΝΟΣΟΚΟΜΕΙΟ ΑΕΡΟΠΟΡΙΑΣ</h1>
        <h2 className="text-xl mb-4">ΗΜΕΡΗΣΙΑ ΑΝΑΦΟΡΑ ΕΙΣΑΓΩΓΩΝ</h2>
        <div className="text-lg font-semibold">
          {format(printDate, 'EEEE dd MMMM yyyy', { locale: el })}
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-3 gap-8 mb-8 text-center">
        <div className="border-2 border-gray-300 p-4">
          <div className="text-4xl font-bold text-blue-600">{confirmedAdmissions.length}</div>
          <div className="text-sm font-medium">ΟΡΙΣΤΙΚΟΠΟΙΗΜΕΝΕΣ ΕΙΣΑΓΩΓΕΣ</div>
        </div>
        <div className="border-2 border-gray-300 p-4">
          <div className="text-4xl font-bold text-green-600">{surgeries.length}</div>
          <div className="text-sm font-medium">ΧΕΙΡΟΥΡΓΕΙΑ</div>
        </div>
        <div className="border-2 border-gray-300 p-4">
          <div className="text-4xl font-bold text-orange-600">{filteredAdmissions.length - confirmedAdmissions.length}</div>
          <div className="text-sm font-medium">ΕΚΚΡΕΜΕΙΣ</div>
        </div>
      </div>

      {/* Confirmed Admissions Table */}
      {confirmedAdmissions.length > 0 && (
        <div className="mb-8">
          <h3 className="text-xl font-bold mb-4 bg-gray-200 p-3">ΟΡΙΣΤΙΚΟΠΟΙΗΜΕΝΕΣ ΕΙΣΑΓΩΓΕΣ</h3>
          <table className="w-full border-collapse border-2 border-gray-400">
            <thead>
              <tr className="bg-gray-100">
                <th className="border border-gray-400 p-2 text-left">Α/Α</th>
                <th className="border border-gray-400 p-2 text-left">ΟΝΟΜΑΤΕΠΩΝΥΜΟ</th>
                <th className="border border-gray-400 p-2 text-left">ΑΜΚΑ</th>
                <th className="border border-gray-400 p-2 text-left">ΔΙΑΓΝΩΣΗ</th>
                <th className="border border-gray-400 p-2 text-center">ΧΕΙΡ.</th>
                <th className="border border-gray-400 p-2 text-left">ΙΑΤΡΟΣ</th>
              </tr>
            </thead>
            <tbody>
              {confirmedAdmissions.map((admission, index) => (
                <tr key={admission.id}>
                  <td className="border border-gray-400 p-2 font-bold">{index + 1}</td>
                  <td className="border border-gray-400 p-2">{admission.patient.name}</td>
                  <td className="border border-gray-400 p-2 text-xs">{admission.patient.amka}</td>
                  <td className="border border-gray-400 p-2 text-sm">{admission.reason}</td>
                  <td className="border border-gray-400 p-2 text-center">
                    {admission.surgery ? '✓' : '✗'}
                  </td>
                  <td className="border border-gray-400 p-2">{admission.doctor.name}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Surgeries Section */}
      {surgeries.length > 0 && (
        <div className="mb-8">
          <h3 className="text-xl font-bold mb-4 bg-green-200 p-3">ΠΡΟΓΡΑΜΜΑΤΙΣΜΕΝΑ ΧΕΙΡΟΥΡΓΕΙΑ</h3>
          <table className="w-full border-collapse border-2 border-gray-400">
            <thead>
              <tr className="bg-gray-100">
                <th className="border border-gray-400 p-2 text-left">Α/Α</th>
                <th className="border border-gray-400 p-2 text-left">ΑΣΘΕΝΗΣ</th>
                <th className="border border-gray-400 p-2 text-left">ΕΠΕΜΒΑΣΗ</th>
                <th className="border border-gray-400 p-2 text-left">ΧΕΙΡΟΥΡΓΟΣ</th>
              </tr>
            </thead>
            <tbody>
              {surgeries.map((surgery, index) => (
                <tr key={surgery.id}>
                  <td className="border border-gray-400 p-2 font-bold">{index + 1}</td>
                  <td className="border border-gray-400 p-2">{surgery.patient.name}</td>
                  <td className="border border-gray-400 p-2">{surgery.reason}</td>
                  <td className="border border-gray-400 p-2">{surgery.doctor.name}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Empty State */}
      {filteredAdmissions.length === 0 && (
        <div className="text-center py-12 border-2 border-gray-300">
          <div className="text-xl text-gray-600">
            Δεν υπάρχουν εισαγωγές για την ημερομηνία {format(printDate, 'dd/MM/yyyy', { locale: el })}
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="mt-12 pt-6 border-t-2 border-gray-800 text-center">
        <div className="text-sm space-y-1">
          <p>251 Γενικό Νοσοκομείο Αεροπορίας</p>
          <p>Εκτυπώθηκε: {format(new Date(), 'dd/MM/yyyy HH:mm', { locale: el })}</p>
        </div>
      </div>
    </div>
  );
}
