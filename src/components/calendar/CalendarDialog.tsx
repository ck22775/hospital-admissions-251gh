
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { DatePicker } from '@/components/ui/date-picker';
import { Button } from '@/components/ui/button';
import { Calendar, Eye } from 'lucide-react';
import { Admission } from '@/types/hospital';
import { format } from 'date-fns';
import { el } from 'date-fns/locale';

interface CalendarDialogProps {
  open: boolean;
  onClose: () => void;
  admissions: Admission[];
  onViewDate: (date: Date) => void;
}

export function CalendarDialog({ open, onClose, admissions, onViewDate }: CalendarDialogProps) {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());

  const getAdmissionsForDate = (date: Date) => {
    return admissions.filter(admission => {
      const admissionDate = new Date(admission.admissionDate);
      return format(admissionDate, 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd');
    });
  };

  const dateAdmissions = getAdmissionsForDate(selectedDate);

  const handleViewDate = () => {
    onViewDate(selectedDate);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Επιλογή Ημερομηνίας Εισαγωγών
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          <div>
            <label className="text-sm font-medium text-gray-700 mb-2 block">
              Επιλέξτε ημερομηνία:
            </label>
            <DatePicker
              date={selectedDate}
              onDateChange={(date) => date && setSelectedDate(date)}
              placeholder="Επιλέξτε ημερομηνία"
            />
          </div>

          <div className="bg-gray-50 p-4 rounded-lg">
            <h4 className="font-medium text-gray-800 mb-2">
              Εισαγωγές για {format(selectedDate, 'dd/MM/yyyy', { locale: el })}:
            </h4>
            
            {dateAdmissions.length === 0 ? (
              <p className="text-gray-500 text-sm">Δεν υπάρχουν εισαγωγές για αυτή την ημερομηνία</p>
            ) : (
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Συνολικές εισαγωγές:</span>
                  <span className="font-medium">{dateAdmissions.length}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Χειρουργεία:</span>
                  <span className="font-medium">{dateAdmissions.filter(a => a.surgery).length}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Επιβεβαιωμένες:</span>
                  <span className="font-medium">{dateAdmissions.filter(a => a.status === 'confirmed').length}</span>
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={onClose}>
              Ακύρωση
            </Button>
            <Button onClick={handleViewDate} className="flex items-center gap-2">
              <Eye className="h-4 w-4" />
              Προβολή Εισαγωγών
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
