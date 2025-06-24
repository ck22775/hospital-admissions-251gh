
import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';
import { el } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { User, Admission, Patient, WorkflowStep } from '@/types/hospital';

interface NewAdmissionDialogProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (admission: Omit<Admission, 'id' | 'createdAt' | 'updatedAt'>) => void;
  currentUser: User;
}

export function NewAdmissionDialog({ open, onClose, onSubmit, currentUser }: NewAdmissionDialogProps) {
  const [formData, setFormData] = useState({
    patientName: '',
    patientPhone: '',
    patientAmka: '',
    patientType: '' as Patient['type'] | '',
    admissionDate: new Date(),
    reason: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.patientName || !formData.patientAmka || !formData.patientType || !formData.reason) {
      return;
    }

    const patient: Patient = {
      id: Date.now().toString(),
      name: formData.patientName,
      phone: formData.patientPhone,
      amka: formData.patientAmka,
      type: formData.patientType as Patient['type']
    };

    const initialWorkflowStep: WorkflowStep = {
      id: Date.now().toString(),
      userId: currentUser.id,
      user: currentUser,
      action: 'created',
      timestamp: new Date()
    };

    const admission: Omit<Admission, 'id' | 'createdAt' | 'updatedAt'> = {
      patientId: patient.id,
      patient,
      doctorId: currentUser.id,
      doctor: currentUser,
      clinicDirectorId: '', // This would be determined by the system
      departmentDirectorId: '', // This would be determined by the system
      admissionDate: formData.admissionDate,
      reason: formData.reason,
      status: patient.type === 'Μη Δικαιούχος (Επιστ. Ενδιαφ.)' ? 'pending' : 'approved',
      surgery: false,
      workflow: [initialWorkflowStep]
    };

    onSubmit(admission);
    onClose();
    
    // Reset form
    setFormData({
      patientName: '',
      patientPhone: '',
      patientAmka: '',
      patientType: '',
      admissionDate: new Date(),
      reason: ''
    });
  };

  const patientTypes: Patient['type'][] = [
    'Εν Ενεργεία Στρατιωτικό προσωπικό',
    'Εν Ενεργεία Πολιτικό Προσωπικό',
    'Λοιποί (μέλη)',
    'Μη Δικαιούχος (Επιστ. Ενδιαφ.)'
  ];

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Νέα Εισαγωγή Ασθενούς</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="patientName">Όνομα Ασθενούς *</Label>
              <Input
                id="patientName"
                value={formData.patientName}
                onChange={(e) => setFormData({ ...formData, patientName: e.target.value })}
                required
              />
            </div>
            
            <div>
              <Label htmlFor="patientPhone">Τηλέφωνο</Label>
              <Input
                id="patientPhone"
                value={formData.patientPhone}
                onChange={(e) => setFormData({ ...formData, patientPhone: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="patientAmka">ΑΜΚΑ *</Label>
              <Input
                id="patientAmka"
                value={formData.patientAmka}
                onChange={(e) => setFormData({ ...formData, patientAmka: e.target.value })}
                required
              />
            </div>
            
            <div>
              <Label>Τύπος Ασθενούς *</Label>
              <Select onValueChange={(value) => setFormData({ ...formData, patientType: value as Patient['type'] })}>
                <SelectTrigger>
                  <SelectValue placeholder="Επιλέξτε τύπο ασθενούς" />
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
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={formData.admissionDate}
                  onSelect={(date) => date && setFormData({ ...formData, admissionDate: date })}
                  initialFocus
                  className="pointer-events-auto"
                />
              </PopoverContent>
            </Popover>
          </div>

          <div>
            <Label htmlFor="reason">Λόγος Εισαγωγής *</Label>
            <Textarea
              id="reason"
              value={formData.reason}
              onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              placeholder="Περιγράψτε τον λόγο εισαγωγής..."
              rows={4}
              required
            />
          </div>

          <div className="flex justify-end space-x-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Ακύρωση
            </Button>
            <Button type="submit">
              Δημιουργία Εισαγωγής
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
