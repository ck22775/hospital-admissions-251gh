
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
  const pendingAdmissions = filteredAdmissions.filter(a => a.status === 'pending');
  const surgeries = confirmedAdmissions.filter(a => a.surgery);

  return (
    <div className="print-report bg-white text-black min-h-screen p-8 max-w-none mx-auto font-serif">
      <style>
        {`
          @media print {
            body { margin: 0; padding: 0; }
            .print-report { 
              position: absolute; 
              left: 0; 
              top: 0; 
              width: 100%; 
              height: 100vh;
              margin: 0;
              padding: 20px;
              font-size: 12px;
              line-height: 1.4;
            }
            .no-print { display: none !important; }
            .page-break { page-break-before: always; }
            table { page-break-inside: avoid; }
            tr { page-break-inside: avoid; }
          }
          @page {
            margin: 1cm;
            size: A4;
          }
        `}
      </style>
      
      {/* Modern Header */}
      <header className="mb-8 text-center border-b-4 border-blue-600 pb-6">
        <div className="flex items-center justify-center mb-4">
          <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold text-2xl mr-4">
            251
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-800 mb-1">
              251 ΓΕΝΙΚΟ ΝΟΣΟΚΟΜΕΙΟ ΑΕΡΟΠΟΡΙΑΣ
            </h1>
            <p className="text-gray-600 text-sm">Υπουργείο Εθνικής Άμυνας</p>
          </div>
        </div>
        <div className="bg-blue-50 py-3 px-6 rounded-lg">
          <h2 className="text-xl font-semibold text-blue-800 mb-1">
            ΗΜΕΡΗΣΙΑ ΑΝΑΦΟΡΑ ΕΙΣΑΓΩΓΩΝ
          </h2>
          <p className="text-blue-600 font-medium">
            {format(printDate, 'EEEE, dd MMMM yyyy', { locale: el }).toUpperCase()}
          </p>
        </div>
      </header>

      {/* Executive Summary */}
      <section className="mb-8 bg-gray-50 p-6 rounded-lg">
        <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b border-gray-300 pb-2">
          ΣΥΝΟΠΤΙΚΑ ΣΤΟΙΧΕΙΑ
        </h3>
        <div className="grid grid-cols-4 gap-4 text-center">
          <div className="bg-white p-4 rounded-lg border border-gray-200">
            <div className="text-3xl font-bold text-blue-600 mb-1">{filteredAdmissions.length}</div>
            <div className="text-xs text-gray-600 font-medium">ΣΥΝΟΛΙΚΕΣ ΕΙΣΑΓΩΓΕΣ</div>
          </div>
          <div className="bg-white p-4 rounded-lg border border-gray-200">
            <div className="text-3xl font-bold text-green-600 mb-1">{confirmedAdmissions.length}</div>
            <div className="text-xs text-gray-600 font-medium">ΕΠΙΒΕΒΑΙΩΜΕΝΕΣ</div>
          </div>
          <div className="bg-white p-4 rounded-lg border border-gray-200">
            <div className="text-3xl font-bold text-orange-600 mb-1">{pendingAdmissions.length}</div>
            <div className="text-xs text-gray-600 font-medium">ΕΚΚΡΕΜΕΙΣ</div>
          </div>
          <div className="bg-white p-4 rounded-lg border border-gray-200">
            <div className="text-3xl font-bold text-purple-600 mb-1">{surgeries.length}</div>
            <div className="text-xs text-gray-600 font-medium">ΧΕΙΡΟΥΡΓΕΙΑ</div>
          </div>
        </div>
      </section>

      {/* Confirmed Admissions */}
      {confirmedAdmissions.length > 0 && (
        <section className="mb-8">
          <div className="bg-green-600 text-white p-3 rounded-t-lg">
            <h3 className="text-lg font-semibold">
              📋 ΕΠΙΒΕΒΑΙΩΜΕΝΕΣ ΕΙΣΑΓΩΓΕΣ ({confirmedAdmissions.length})
            </h3>
          </div>
          <div className="overflow-hidden rounded-b-lg border border-green-600">
            <table className="w-full text-sm">
              <thead className="bg-green-50">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold text-green-800 border-b">Α/Α</th>
                  <th className="px-4 py-3 text-left font-semibold text-green-800 border-b">ΑΣΘΕΝΗΣ</th>
                  <th className="px-4 py-3 text-left font-semibold text-green-800 border-b">ΑΜΚΑ</th>
                  <th className="px-4 py-3 text-left font-semibold text-green-800 border-b">ΙΔΙΟΤΗΤΑ</th>
                  <th className="px-4 py-3 text-left font-semibold text-green-800 border-b">ΔΙΑΓΝΩΣΗ</th>
                  <th className="px-4 py-3 text-center font-semibold text-green-800 border-b">ΧΕΙΡ.</th>
                  <th className="px-4 py-3 text-left font-semibold text-green-800 border-b">ΘΕΡΑΠΩΝ ΙΑΤΡΟΣ</th>
                </tr>
              </thead>
              <tbody>
                {confirmedAdmissions.map((admission, index) => (
                  <tr key={admission.id} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                    <td className="px-4 py-3 font-bold text-green-700 border-b">{index + 1}</td>
                    <td className="px-4 py-3 font-medium border-b">{admission.patient.name}</td>
                    <td className="px-4 py-3 text-xs font-mono border-b">{admission.patient.amka}</td>
                    <td className="px-4 py-3 text-xs border-b">{admission.patient.type}</td>
                    <td className="px-4 py-3 text-xs border-b">{admission.reason}</td>
                    <td className="px-4 py-3 text-center border-b">
                      <span className={`inline-block w-6 h-6 rounded-full text-white text-xs leading-6 font-bold ${
                        admission.surgery ? 'bg-red-500' : 'bg-gray-400'
                      }`}>
                        {admission.surgery ? '✓' : '✗'}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-medium border-b">{admission.doctor.name}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Scheduled Surgeries */}
      {surgeries.length > 0 && (
        <section className="mb-8">
          <div className="bg-red-600 text-white p-3 rounded-t-lg">
            <h3 className="text-lg font-semibold">
              🔪 ΠΡΟΓΡΑΜΜΑΤΙΣΜΕΝΑ ΧΕΙΡΟΥΡΓΕΙΑ ({surgeries.length})
            </h3>
          </div>
          <div className="overflow-hidden rounded-b-lg border border-red-600">
            <table className="w-full text-sm">
              <thead className="bg-red-50">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold text-red-800 border-b">Α/Α</th>
                  <th className="px-4 py-3 text-left font-semibold text-red-800 border-b">ΑΣΘΕΝΗΣ</th>
                  <th className="px-4 py-3 text-left font-semibold text-red-800 border-b">ΕΠΕΜΒΑΣΗ/ΔΙΑΓΝΩΣΗ</th>
                  <th className="px-4 py-3 text-left font-semibold text-red-800 border-b">ΧΕΙΡΟΥΡΓΟΣ</th>
                  <th className="px-4 py-3 text-left font-semibold text-red-800 border-b">ΣΗΜΕΙΩΣΕΙΣ</th>
                </tr>
              </thead>
              <tbody>
                {surgeries.map((surgery, index) => (
                  <tr key={surgery.id} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                    <td className="px-4 py-3 font-bold text-red-700 border-b">{index + 1}</td>
                    <td className="px-4 py-3 font-medium border-b">{surgery.patient.name}</td>
                    <td className="px-4 py-3 text-xs border-b">{surgery.reason}</td>
                    <td className="px-4 py-3 font-medium border-b">{surgery.doctor.name}</td>
                    <td className="px-4 py-3 text-xs border-b">Προγραμματισμένο</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Pending Admissions */}
      {pendingAdmissions.length > 0 && (
        <section className="mb-8">
          <div className="bg-orange-600 text-white p-3 rounded-t-lg">
            <h3 className="text-lg font-semibold">
              ⏳ ΕΚΚΡΕΜΕΙΣ ΕΙΣΑΓΩΓΕΣ ({pendingAdmissions.length})
            </h3>
          </div>
          <div className="overflow-hidden rounded-b-lg border border-orange-600">
            <table className="w-full text-sm">
              <thead className="bg-orange-50">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold text-orange-800 border-b">ΑΣΘΕΝΗΣ</th>
                  <th className="px-4 py-3 text-left font-semibold text-orange-800 border-b">ΔΙΑΓΝΩΣΗ</th>
                  <th className="px-4 py-3 text-left font-semibold text-orange-800 border-b">ΘΕΡΑΠΩΝ</th>
                  <th className="px-4 py-3 text-left font-semibold text-orange-800 border-b">ΚΑΤΑΣΤΑΣΗ</th>
                </tr>
              </thead>
              <tbody>
                {pendingAdmissions.map((admission) => (
                  <tr key={admission.id} className="bg-white">
                    <td className="px-4 py-3 font-medium border-b">{admission.patient.name}</td>
                    <td className="px-4 py-3 text-xs border-b">{admission.reason}</td>
                    <td className="px-4 py-3 font-medium border-b">{admission.doctor.name}</td>
                    <td className="px-4 py-3 text-xs border-b">Εκκρεμεί έγκριση</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Empty State */}
      {filteredAdmissions.length === 0 && (
        <section className="text-center py-16 bg-gray-50 rounded-lg">
          <div className="text-6xl mb-4">📅</div>
          <h3 className="text-xl font-semibold text-gray-600 mb-2">Δεν υπάρχουν εισαγωγές</h3>
          <p className="text-gray-500">
            Δεν καταγράφηκαν εισαγωγές για την ημερομηνία {format(printDate, 'dd/MM/yyyy', { locale: el })}
          </p>
        </section>
      )}

      {/* Footer */}
      <footer className="mt-12 pt-6 border-t-2 border-gray-300">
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
