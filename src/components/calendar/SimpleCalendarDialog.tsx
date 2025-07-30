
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
  const [viewMode, setViewMode] = useState<'picker' | 'calendar'>('calendar');

  const getAdmissionsForDate = (date: Date) => {
    return admissions.filter(admission => {
      const admissionDate = new Date(admission.admission_date);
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
      <DialogContent className="sm:max-w-[600px] bg-white z-[9999]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Επιλογή Ημερομηνίας Εισαγωγών
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* View Mode Toggle */}
          <div className="flex items-center justify-center space-x-2">
            <Button
              variant={viewMode === 'picker' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('picker')}
              className="flex items-center gap-2"
            >
              <CalendarDays className="h-4 w-4" />
              Γρήγορη Επιλογή
            </Button>
            <Button
              variant={viewMode === 'calendar' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('calendar')}
              className="flex items-center gap-2"
            >
              <Calendar className="h-4 w-4" />
              Ημερολόγιο
            </Button>
          </div>

          {/* Date Selection */}
          <div>
            <label className="text-sm font-medium text-gray-700 mb-3 block">
              Επιλέξτε ημερομηνία για προβολή εισαγωγών:
            </label>
            <div className="bg-gray-50 rounded-lg p-4">
              {viewMode === 'picker' ? (
                <DatePicker
                  date={selectedDate}
                  onDateChange={handleDateSelect}
                  placeholder="Επιλέξτε ημερομηνία"
                  className="w-full"
                />
              ) : (
                <div className="flex justify-center bg-white rounded-lg p-4">
                  <CalendarComponent
                    mode="single"
                    selected={selectedDate}
                    onSelect={handleDateSelect}
                    locale={el}
                    className="border-0 shadow-none"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Current Selection Display */}
          <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-medium text-blue-800">
                Επιλεγμένη Ημερομηνία:
              </h4>
              <span className="text-blue-600 font-semibold">
                {format(selectedDate, 'dd/MM/yyyy', { locale: el })}
              </span>
            </div>
            <div className="text-sm text-blue-700">
              {format(selectedDate, 'EEEE', { locale: el })}
            </div>
          </div>

          {/* Admissions Summary */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h4 className="font-medium text-gray-800 mb-3">
              Στοιχεία Εισαγωγών για {format(selectedDate, 'dd/MM/yyyy', { locale: el })}:
            </h4>
            
            {dateAdmissions.length === 0 ? (
              <div className="text-center py-4">
                <div className="text-4xl mb-2">📅</div>
                <p className="text-gray-500 text-sm">Δεν υπάρχουν εισαγωγές για αυτή την ημερομηνία</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white p-3 rounded border">
                  <div className="text-2xl font-bold text-blue-600">{dateAdmissions.length}</div>
                  <div className="text-xs text-gray-600">Συνολικές εισαγωγές</div>
                </div>
                <div className="bg-white p-3 rounded border">
                  <div className="text-2xl font-bold text-green-600">{dateAdmissions.filter(a => a.status === 'confirmed').length}</div>
                  <div className="text-xs text-gray-600">Επιβεβαιωμένες</div>
                </div>
                <div className="bg-white p-3 rounded border">
                  <div className="text-2xl font-bold text-red-600">{dateAdmissions.filter(a => a.surgery).length}</div>
                  <div className="text-xs text-gray-600">Χειρουργεία</div>
                </div>
                <div className="bg-white p-3 rounded border">
                  <div className="text-2xl font-bold text-orange-600">{dateAdmissions.filter(a => a.status === 'pending').length}</div>
                  <div className="text-xs text-gray-600">Εκκρεμείς</div>
                </div>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-3 pt-4 border-t">
            <Button variant="outline" onClick={onClose}>
              Ακύρωση
            </Button>
            <Button 
              onClick={handleViewDate} 
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700"
            >
              <Eye className="h-4 w-4" />
              Προβολή Εισαγωγών
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
