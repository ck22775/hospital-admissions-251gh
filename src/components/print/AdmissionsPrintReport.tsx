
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
  
  // Only show confirmed admissions
  const confirmedAdmissions = admissions.filter(admission => {
    const admissionDate = new Date(admission.admissionDate);
    return format(admissionDate, 'yyyy-MM-dd') === format(printDate, 'yyyy-MM-dd') && 
           admission.status === 'confirmed';
  });

  const surgeries = confirmedAdmissions.filter(a => a.surgery);

  return (
    <div className="print-report bg-white text-black min-h-screen p-8 max-w-4xl mx-auto" style={{ fontFamily: 'Aptos, system-ui, sans-serif' }}>
      <style>
        {`
          @media print {
            body { margin: 0; padding: 0; font-family: 'Aptos', system-ui, sans-serif; }
            .print-report { 
              position: absolute; 
              left: 0; 
              top: 0; 
              width: 100%; 
              height: 100vh;
              margin: 0;
              padding: 15px;
              font-size: 11px;
              line-height: 1.3;
              font-family: 'Aptos', system-ui, sans-serif;
            }
            .no-print { display: none !important; }
            .page-break { page-break-before: always; }
            table { page-break-inside: avoid; }
            tr { page-break-inside: avoid; }
          }
          @page {
            margin: 0.8cm;
            size: A4;
          }
        `}
      </style>
      
      {/* Header with Logo */}
      <header className="mb-6 text-center border-b-3 border-blue-600 pb-4">
        <div className="flex items-center justify-center mb-3">
          <img 
            src="/lovable-uploads/c88e7c30-cfef-4882-a738-2dc592e96ac6.png" 
            alt="251 ΓΝΑ Logo" 
            className="h-16 w-16 mr-4"
          />
          <div>
            <h1 className="text-xl font-bold text-gray-900 mb-1">
              251 ΓΕΝΙΚΟ ΝΟΣΟΚΟΜΕΙΟ ΑΕΡΟΠΟΡΙΑΣ
            </h1>
          </div>
        </div>
        <div className="bg-blue-600 text-white py-2 px-4 rounded-lg inline-block">
          <h2 className="text-lg font-semibold mb-1">
            ΗΜΕΡΗΣΙΑ ΑΝΑΦΟΡΑ ΕΠΙΒΕΒΑΙΩΜΕΝΩΝ ΕΙΣΑΓΩΓΩΝ
          </h2>
          <p className="text-blue-100 font-medium text-sm">
            {format(printDate, 'EEEE, dd MMMM yyyy', { locale: el }).toUpperCase()}
          </p>
        </div>
      </header>

      {/* Summary Stats */}
      <section className="mb-6 bg-gray-50 p-4 rounded-lg">
        <h3 className="text-base font-semibold text-gray-800 mb-3 border-b border-gray-300 pb-1">
          ΣΥΝΟΠΤΙΚΑ ΣΤΟΙΧΕΙΑ
        </h3>
        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="bg-white p-3 rounded border">
            <div className="text-2xl font-bold text-blue-600 mb-1">{confirmedAdmissions.length}</div>
            <div className="text-xs text-gray-600 font-medium">ΕΠΙΒΕΒΑΙΩΜΕΝΕΣ ΕΙΣΑΓΩΓΕΣ</div>
          </div>
          <div className="bg-white p-3 rounded border">
            <div className="text-2xl font-bold text-red-600 mb-1">{surgeries.length}</div>
            <div className="text-xs text-gray-600 font-medium">ΧΕΙΡΟΥΡΓΕΙΑ</div>
          </div>
          <div className="bg-white p-3 rounded border">
            <div className="text-2xl font-bold text-green-600 mb-1">{confirmedAdmissions.length - surgeries.length}</div>
            <div className="text-xs text-gray-600 font-medium">ΣΥΝΤΗΡΗΤΙΚΗ ΘΕΡΑΠΕΙΑ</div>
          </div>
        </div>
      </section>

      {/* Confirmed Admissions Table */}
      {confirmedAdmissions.length > 0 ? (
        <section className="mb-6">
          <div className="bg-blue-600 text-white p-2 rounded-t-lg">
            <h3 className="text-base font-semibold">
              📋 ΕΠΙΒΕΒΑΙΩΜΕΝΕΣ ΕΙΣΑΓΩΓΕΣ ({confirmedAdmissions.length})
            </h3>
          </div>
          <div className="overflow-hidden rounded-b-lg border border-blue-600">
            <table className="w-full text-xs">
              <thead className="bg-blue-50">
                <tr>
                  <th className="px-3 py-2 text-left font-semibold text-blue-800 border-b">Α/Α</th>
                  <th className="px-3 py-2 text-left font-semibold text-blue-800 border-b">ΑΣΘΕΝΗΣ</th>
                  <th className="px-3 py-2 text-left font-semibold text-blue-800 border-b">ΑΜΚΑ</th>
                  <th className="px-3 py-2 text-left font-semibold text-blue-800 border-b">ΙΔΙΟΤΗΤΑ</th>
                  <th className="px-3 py-2 text-left font-semibold text-blue-800 border-b">ΔΙΑΓΝΩΣΗ</th>
                  <th className="px-3 py-2 text-center font-semibold text-blue-800 border-b">ΧΕΙΡΟΥΡΓΕΙΟ</th>
                  <th className="px-3 py-2 text-left font-semibold text-blue-800 border-b">ΘΕΡΑΠΩΝ ΙΑΤΡΟΣ</th>
                </tr>
              </thead>
              <tbody>
                {confirmedAdmissions.map((admission, index) => (
                  <tr key={admission.id} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                    <td className="px-3 py-2 font-bold text-blue-700 border-b">{index + 1}</td>
                    <td className="px-3 py-2 font-medium border-b">{admission.patient.name}</td>
                    <td className="px-3 py-2 font-mono border-b">{admission.patient.amka}</td>
                    <td className="px-3 py-2 border-b">{admission.patient.type}</td>
                    <td className="px-3 py-2 border-b">{admission.reason}</td>
                    <td className="px-3 py-2 text-center border-b">
                      <span className={`inline-block px-2 py-1 rounded text-white text-xs font-bold ${
                        admission.surgery ? 'bg-red-500' : 'bg-green-500'
                      }`}>
                        {admission.surgery ? 'ΝΑΙ' : 'ΟΧΙ'}
                      </span>
                    </td>
                    <td className="px-3 py-2 font-medium border-b">{admission.doctor.name}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : (
        <section className="text-center py-12 bg-gray-50 rounded-lg">
          <div className="text-4xl mb-3">📅</div>
          <h3 className="text-lg font-semibold text-gray-600 mb-2">Δεν υπάρχουν επιβεβαιωμένες εισαγωγές</h3>
          <p className="text-gray-500 text-sm">
            Δεν καταγράφηκαν επιβεβαιωμένες εισαγωγές για την ημερομηνία {format(printDate, 'dd/MM/yyyy', { locale: el })}
          </p>
        </section>
      )}

      {/* Scheduled Surgeries */}
      {surgeries.length > 0 && (
        <section className="mb-6">
          <div className="bg-red-600 text-white p-2 rounded-t-lg">
            <h3 className="text-base font-semibold">
              🔪 ΠΡΟΓΡΑΜΜΑΤΙΣΜΕΝΑ ΧΕΙΡΟΥΡΓΕΙΑ ({surgeries.length})
            </h3>
          </div>
          <div className="overflow-hidden rounded-b-lg border border-red-600">
            <table className="w-full text-xs">
              <thead className="bg-red-50">
                <tr>
                  <th className="px-3 py-2 text-left font-semibold text-red-800 border-b">Α/Α</th>
                  <th className="px-3 py-2 text-left font-semibold text-red-800 border-b">ΑΣΘΕΝΗΣ</th>
                  <th className="px-3 py-2 text-left font-semibold text-red-800 border-b">ΕΠΕΜΒΑΣΗ</th>
                  <th className="px-3 py-2 text-left font-semibold text-red-800 border-b">ΧΕΙΡΟΥΡΓΟΣ</th>
                </tr>
              </thead>
              <tbody>
                {surgeries.map((surgery, index) => (
                  <tr key={surgery.id} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                    <td className="px-3 py-2 font-bold text-red-700 border-b">{index + 1}</td>
                    <td className="px-3 py-2 font-medium border-b">{surgery.patient.name}</td>
                    <td className="px-3 py-2 border-b">{surgery.reason}</td>
                    <td className="px-3 py-2 font-medium border-b">{surgery.doctor.name}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="mt-8 pt-4 border-t border-gray-300">
        <div className="flex justify-between items-center text-xs text-gray-600">
          <div>
            <p className="font-semibold">251 Γενικό Νοσοκομείο Αεροπορίας</p>
            <p>Τηλ: 210-7461000 | Email: info@251gna.gr</p>
          </div>
          <div className="text-right">
            <p>Εκτυπώθηκε: {format(new Date(), 'dd/MM/yyyy HH:mm', { locale: el })}</p>
            <p>Σελίδα 1 από 1</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
