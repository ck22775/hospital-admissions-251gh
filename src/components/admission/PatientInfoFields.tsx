
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Patient } from '@/types/hospital';
import { NewAdmissionFormData } from '@/types/admission';

interface PatientInfoFieldsProps {
  formData: NewAdmissionFormData;
  onChange: (field: keyof NewAdmissionFormData, value: string) => void;
}

const patientTypes: Patient['type'][] = [
  'Εν Ενεργεία Στρατιωτικό προσωπικό',
  'Εν Ενεργεία Πολιτικό Προσωπικό',
  'Λοιποί (μέλη)',
  'Μη Δικαιούχος (Επιστ. Ενδιαφ.)'
];

export function PatientInfoFields({ formData, onChange }: PatientInfoFieldsProps) {
  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="patientFirstName">Όνομα Ασθενούς *</Label>
          <Input
            id="patientFirstName"
            value={formData.patientFirstName}
            onChange={(e) => onChange('patientFirstName', e.target.value)}
            required
          />
        </div>
        
        <div>
          <Label htmlFor="patientLastName">Επώνυμο Ασθενούς *</Label>
          <Input
            id="patientLastName"
            value={formData.patientLastName}
            onChange={(e) => onChange('patientLastName', e.target.value)}
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="patientAmka">ΑΜΚΑ *</Label>
          <Input
            id="patientAmka"
            value={formData.patientAmka}
            onChange={(e) => onChange('patientAmka', e.target.value)}
            required
          />
        </div>
        
        <div>
          <Label>Ιδιότητα Ασθενούς *</Label>
          <Select value={formData.patientType} onValueChange={(value) => onChange('patientType', value as Patient['type'])}>
            <SelectTrigger>
              <SelectValue placeholder="Επιλέξτε ιδιότητα ασθενούς" />
            </SelectTrigger>
            <SelectContent>
              {patientTypes.map(type => (
                <SelectItem key={type} value={type}>
                  {type}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div>
        <Label htmlFor="treatingDoctor">Θεράπων Ιατρός</Label>
        <Input
          id="treatingDoctor"
          value={formData.treatingDoctor}
          readOnly
          className="bg-gray-100"
        />
      </div>
    </>
  );
}
