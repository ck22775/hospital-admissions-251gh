
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';
import { el } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { NewAdmissionFormData, HospitalClinic } from '@/types/admission';

interface AdmissionDetailsFieldsProps {
  formData: NewAdmissionFormData;
  clinics: HospitalClinic[];
  onChange: (field: keyof NewAdmissionFormData, value: string | Date) => void;
}

const admissionTypes = [
  'Προγραμματισμένη',
  'Έκτακτη',
  'Διακομιδή'
];

export function AdmissionDetailsFields({ formData, clinics, onChange }: AdmissionDetailsFieldsProps) {
  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label>Κλινική *</Label>
          <Select 
            value={formData.clinic} 
            onValueChange={(value) => onChange('clinic', value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Επιλέξτε κλινική" />
            </SelectTrigger>
            <SelectContent className="max-h-[200px] overflow-y-auto z-[100001]">
              {clinics.map(clinic => (
                <SelectItem key={clinic.id} value={clinic.id}>
                  {clinic.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label>Είδος Εισαγωγής *</Label>
          <Select 
            value={formData.admissionType}
            onValueChange={(value) => onChange('admissionType', value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Επιλέξτε είδος εισαγωγής" />
            </SelectTrigger>
            <SelectContent className="z-[100001]">
              {admissionTypes.map(type => (
                <SelectItem key={type} value={type}>
                  {type}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div>
        <Label>Ημερομηνία Εισαγωγής *</Label>
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={cn(
                "w-full justify-start text-left font-normal",
                !formData.admissionDate && "text-muted-foreground"
              )}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {formData.admissionDate ? 
                format(formData.admissionDate, 'dd/MM/yyyy', { locale: el }) : 
                "Επιλέξτε ημερομηνία"
              }
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0 z-[100001]" align="start">
            <Calendar
              mode="single"
              selected={formData.admissionDate}
              onSelect={(date) => date && onChange('admissionDate', date)}
              initialFocus
            />
          </PopoverContent>
        </Popover>
      </div>
    </>
  );
}
