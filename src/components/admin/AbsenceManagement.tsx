import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { CalendarDays, Clock } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { useSupabaseAuth } from '@/hooks/useSupabaseAuth';

interface AbsenceManagementProps {
  currentAbsence?: {
    absent_from: string | null;
    absent_to: string | null;
    absence_reason: string | null;
  };
  onAbsenceUpdate: () => void;
}

export function AbsenceManagement({ currentAbsence, onAbsenceUpdate }: AbsenceManagementProps) {
  const { user } = useSupabaseAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    absent_from: currentAbsence?.absent_from || '',
    absent_to: currentAbsence?.absent_to || '',
    absence_reason: currentAbsence?.absence_reason || ''
  });

  const isCurrentlyAbsent = currentAbsence?.absent_from && currentAbsence?.absent_to && 
    new Date() >= new Date(currentAbsence.absent_from) && 
    new Date() <= new Date(currentAbsence.absent_to);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          absent_from: formData.absent_from || null,
          absent_to: formData.absent_to || null,
          absence_reason: formData.absence_reason || null
        })
        .eq('id', user.id);

      if (error) throw error;

      toast({
        title: "Επιτυχία",
        description: "Οι ρυθμίσεις απουσίας ενημερώθηκαν επιτυχώς"
      });

      setIsOpen(false);
      onAbsenceUpdate();
    } catch (error) {
      console.error('Error updating absence:', error);
      toast({
        title: "Σφάλμα",
        description: "Δεν ήταν δυνατή η ενημέρωση των ρυθμίσεων απουσίας",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleClearAbsence = async () => {
    if (!user) return;

    setLoading(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          absent_from: null,
          absent_to: null,
          absence_reason: null
        })
        .eq('id', user.id);

      if (error) throw error;

      toast({
        title: "Επιτυχία",
        description: "Η απουσία διαγράφηκε επιτυχώς"
      });

      setFormData({ absent_from: '', absent_to: '', absence_reason: '' });
      setIsOpen(false);
      onAbsenceUpdate();
    } catch (error) {
      console.error('Error clearing absence:', error);
      toast({
        title: "Σφάλμα",
        description: "Δεν ήταν δυνατή η διαγραφή της απουσίας",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="mb-6">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CalendarDays className="h-5 w-5" />
          Διαχείριση Απουσίας
        </CardTitle>
        <CardDescription>
          Ορίστε τις ημερομηνίες απουσίας σας για αυτόματη προώθηση των αιτημάτων εισαγωγών
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isCurrentlyAbsent && (
          <div className="mb-4 p-3 bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg">
            <div className="flex items-center gap-2 text-orange-800 dark:text-orange-200">
              <Clock className="h-4 w-4" />
              <span className="font-medium">Βρίσκεστε σε απουσία</span>
            </div>
            <p className="text-sm text-orange-700 dark:text-orange-300 mt-1">
              Από {new Date(currentAbsence.absent_from!).toLocaleDateString('el-GR')} 
              έως {new Date(currentAbsence.absent_to!).toLocaleDateString('el-GR')}
            </p>
            {currentAbsence.absence_reason && (
              <p className="text-sm text-orange-700 dark:text-orange-300 mt-1">
                Αιτία: {currentAbsence.absence_reason}
              </p>
            )}
          </div>
        )}

        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" onClick={() => setFormData({
              absent_from: currentAbsence?.absent_from || '',
              absent_to: currentAbsence?.absent_to || '',
              absence_reason: currentAbsence?.absence_reason || ''
            })}>
              {currentAbsence?.absent_from ? 'Επεξεργασία Απουσίας' : 'Ορισμός Απουσίας'}
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Ρυθμίσεις Απουσίας</DialogTitle>
              <DialogDescription>
                Ορίστε το διάστημα απουσίας σας και τον λόγο
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="absent_from">Από</Label>
                  <Input
                    id="absent_from"
                    type="date"
                    value={formData.absent_from}
                    onChange={(e) => setFormData({ ...formData, absent_from: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="absent_to">Έως</Label>
                  <Input
                    id="absent_to"
                    type="date"
                    value={formData.absent_to}
                    onChange={(e) => setFormData({ ...formData, absent_to: e.target.value })}
                    min={formData.absent_from}
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="absence_reason">Αιτία Απουσίας (προαιρετικά)</Label>
                <Textarea
                  id="absence_reason"
                  value={formData.absence_reason}
                  onChange={(e) => setFormData({ ...formData, absence_reason: e.target.value })}
                  placeholder="Άδεια, ασθένεια, συνέδριο..."
                  rows={3}
                />
              </div>
              <div className="flex justify-between">
                <div className="space-x-2">
                  <Button type="submit" disabled={loading}>
                    {loading ? 'Αποθήκευση...' : 'Αποθήκευση'}
                  </Button>
                  <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>
                    Ακύρωση
                  </Button>
                </div>
                {currentAbsence?.absent_from && (
                  <Button 
                    type="button" 
                    variant="destructive" 
                    onClick={handleClearAbsence}
                    disabled={loading}
                  >
                    Διαγραφή Απουσίας
                  </Button>
                )}
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}
