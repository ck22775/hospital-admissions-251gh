import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Calendar, CalendarDays } from 'lucide-react';
import { format } from 'date-fns';
import { el } from 'date-fns/locale';
import { DatePicker } from '@/components/ui/date-picker';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';

interface DateFilterDialogProps {
  open: boolean;
  onClose: () => void;
  onDateSelect: (date: Date | null) => void;
  currentDate: Date | null;
}

export function DateFilterDialog({ open, onClose, onDateSelect, currentDate }: DateFilterDialogProps) {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(currentDate || undefined);
  const [viewMode, setViewMode] = useState<'picker' | 'calendar'>('calendar');

  const handleDateSelect = (date: Date | undefined) => {
    setSelectedDate(date);
  };

  const handleApplyFilter = () => {
    onDateSelect(selectedDate || null);
  };

  const handleClearFilter = () => {
    setSelectedDate(undefined);
    onDateSelect(null);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px] bg-white z-[9999]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Φίλτρο Ημερομηνίας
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
              Επιλέξτε ημερομηνία για φιλτράρισμα:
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
                    className="border-0 shadow-none pointer-events-auto"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Current Selection Display */}
          {selectedDate && (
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
          )}

          {/* Action Buttons */}
          <div className="flex justify-between pt-4 border-t">
            <Button variant="outline" onClick={handleClearFilter}>
              Καθαρισμός Φίλτρου
            </Button>
            <div className="flex space-x-2">
              <Button variant="outline" onClick={onClose}>
                Ακύρωση
              </Button>
              <Button onClick={handleApplyFilter} className="bg-blue-600 hover:bg-blue-700">
                Εφαρμογή Φίλτρου
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}