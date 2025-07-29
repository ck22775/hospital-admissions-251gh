
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Calendar, Eye, CalendarDays } from 'lucide-react';
import { Admission } from '@/types/hospital';
import { format } from 'date-fns';
import { el } from 'date-fns/locale';
import { DatePicker } from '@/components/ui/date-picker';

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
    onViewDate(selectedDate);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px]">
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
              Επιλογή Ημερομηνίας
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
            <label className="text-sm font-medium text-gray-700 mb-2 block">
              Επιλέξτε ημερομηνία:
            </label>
            <div className="border rounded-lg p-3">
              {viewMode === 'picker' ? (
                <DatePicker
                  date={selectedDate}
                  onDateChange={(date) => date && setSelectedDate(date)}
                  placeholder="Επιλέξτε ημερομηνία"
                  className="w-full"
                />
              ) : (
                <SimpleDatePicker
                  selectedDate={selectedDate}
                  onDateChange={setSelectedDate}
                />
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

// Simple date picker component
function SimpleDatePicker({ selectedDate, onDateChange }: { selectedDate: Date; onDateChange: (date: Date) => void }) {
  const [currentMonth, setCurrentMonth] = useState(selectedDate.getMonth());
  const [currentYear, setCurrentYear] = useState(selectedDate.getFullYear());

  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();
  const adjustedFirstDay = firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1;

  const days = [];
  for (let i = 0; i < adjustedFirstDay; i++) {
    days.push(null);
  }
  for (let i = 1; i <= daysInMonth; i++) {
    days.push(i);
  }

  const monthNames = [
    'Ιανουάριος', 'Φεβρουάριος', 'Μάρτιος', 'Απρίλιος', 'Μάιος', 'Ιούνιος',
    'Ιούλιος', 'Αύγουστος', 'Σεπτέμβριος', 'Οκτώβριος', 'Νοέμβριος', 'Δεκέμβριος'
  ];

  const dayNames = ['Δε', 'Τρ', 'Τε', 'Πε', 'Πα', 'Σα', 'Κυ'];

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-4">
        <button
          type="button"
          onClick={() => {
            if (currentMonth === 0) {
              setCurrentMonth(11);
              setCurrentYear(currentYear - 1);
            } else {
              setCurrentMonth(currentMonth - 1);
            }
          }}
          className="p-2 hover:bg-accent rounded text-lg font-bold"
        >
          ‹
        </button>
        <span className="text-sm font-medium">
          {monthNames[currentMonth]} {currentYear}
        </span>
        <button
          type="button"
          onClick={() => {
            if (currentMonth === 11) {
              setCurrentMonth(0);
              setCurrentYear(currentYear + 1);
            } else {
              setCurrentMonth(currentMonth + 1);
            }
          }}
          className="p-2 hover:bg-accent rounded text-lg font-bold"
        >
          ›
        </button>
      </div>
      
      <div className="grid grid-cols-7 gap-1 mb-2">
        {dayNames.map(day => (
          <div key={day} className="text-center text-xs font-medium text-muted-foreground p-2">
            {day}
          </div>
        ))}
      </div>
      
      <div className="grid grid-cols-7 gap-1">
        {days.map((day, index) => (
          <div key={index} className="h-10 w-10">
            {day && (
              <button
                type="button"
                onClick={() => onDateChange(new Date(currentYear, currentMonth, day))}
                className={`w-full h-full text-sm rounded hover:bg-accent transition-colors ${
                  selectedDate.getDate() === day &&
                  selectedDate.getMonth() === currentMonth &&
                  selectedDate.getFullYear() === currentYear
                    ? 'bg-primary text-primary-foreground'
                    : ''
                }`}
              >
                {day}
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
