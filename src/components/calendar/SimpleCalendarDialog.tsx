
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Calendar, Eye, CalendarDays } from 'lucide-react';
import { Admission } from '@/types/hospital';
import { format } from 'date-fns';
import { el } from 'date-fns/locale';
import { DatePicker } from '@/components/ui/date-picker';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';

interface SimpleCalendarDialogProps {
  open: boolean;
  onClose: () => void;
  admissions: Admission[];
  onViewDate: (date: Date) => void;
}

export function SimpleCalendarDialog({ open, onClose, admissions, onViewDate }: SimpleCalendarDialogProps) {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [viewMode, setViewMode] = useState<'picker' | 'calendar'>('picker');

  const getAdmissionsForDate = (date: Date) => {
    return admissions.filter(admission => {
      const admissionDate = new Date(admission.admissionDate);
      return format(admissionDate, 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd');
    });
  };

  const dateAdmissions = getAdmissionsForDate(selectedDate);

  const handleViewDate = () => {
    console.log('Viewing date:', selectedDate);
    onViewDate(selectedDate);
    onClose();
  };

  const handleDateSelect = (date: Date | undefined) => {
    console.log('Date selected in SimpleCalendarDialog:', date);
    if (date) {
      setSelectedDate(date);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px] pointer-events-auto bg-white">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Επιλογή Ημερομηνίας Εισαγωγών
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6 pointer-events-auto">
          {/* View Mode Toggle */}
          <div className="flex items-center justify-center space-x-2">
            <Button
              variant={viewMode === 'picker' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('picker')}
              className="flex items-center gap-2 pointer-events-auto"
            >
              <CalendarDays className="h-4 w-4" />
              Επιλογή Ημερομηνίας
            </Button>
            <Button
              variant={viewMode === 'calendar' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('calendar')}
              className="flex items-center gap-2 pointer-events-auto"
            >
              <Calendar className="h-4 w-4" />
              Ημερολόγιο
            </Button>
          </div>

          {/* Date Selection */}
          <div className="pointer-events-auto">
            <label className="text-sm font-medium text-gray-700 mb-2 block">
              Επιλέξτε ημερομηνία:
            </label>
            <div className="border rounded-lg p-3 bg-white pointer-events-auto">
              {viewMode === 'picker' ? (
                <DatePicker
                  date={selectedDate}
                  onDateChange={handleDateSelect}
                  placeholder="Επιλέξτε ημερομηνία"
                  className="w-full pointer-events-auto"
                />
              ) : (
                <div className="flex justify-center pointer-events-auto">
                  <CalendarComponent
                    mode="single"
                    selected={selectedDate}
                    onSelect={handleDateSelect}
                    locale={el}
                    className="p-3 pointer-events-auto bg-white"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Admissions Summary */}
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

          {/* Action Buttons */}
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={onClose} className="pointer-events-auto">
              Ακύρωση
            </Button>
            <Button onClick={handleViewDate} className="flex items-center gap-2 pointer-events-auto">
              <Eye className="h-4 w-4" />
              Προβολή Εισαγωγών
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
