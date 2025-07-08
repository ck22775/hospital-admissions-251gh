
import { useState, useMemo } from 'react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Check, ChevronsUpDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Label } from '@/components/ui/label';
import { Diagnosis } from '@/types/admission';

interface DiagnosisComboboxProps {
  diagnoses: Diagnosis[];
  value: string;
  onChange: (value: string) => void;
}

export function DiagnosisCombobox({ diagnoses, value, onChange }: DiagnosisComboboxProps) {
  const [open, setOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Memoized filter for better performance
  const filteredDiagnoses = useMemo(() => {
    if (!searchTerm.trim()) return diagnoses.slice(0, 50); // Show first 50 when no search
    return diagnoses.filter(diagnosis =>
      diagnosis.diagnosis_name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [diagnoses, searchTerm]);

  const selectedDiagnosis = diagnoses.find(d => d.id.toString() === value);

  return (
    <div>
      <Label>Διάγνωση Εισαγωγής *</Label>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="w-full justify-between"
          >
            {selectedDiagnosis
              ? selectedDiagnosis.diagnosis_name
              : "Αναζήτηση διάγνωσης..."}
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-full p-0 z-[99999] pointer-events-auto" style={{ width: 'var(--radix-popover-trigger-width)' }}>
          <Command shouldFilter={false} className="pointer-events-auto">
            <CommandInput
              placeholder="Αναζήτηση διάγνωσης..."
              value={searchTerm}
              onValueChange={setSearchTerm}
            />
            <CommandList className="max-h-[300px] overflow-y-auto pointer-events-auto">
              <CommandEmpty>
                {searchTerm ? 'Δεν βρέθηκε διάγνωση με αυτόν τον όρο.' : 'Δεν υπάρχουν διαγνώσεις.'}
              </CommandEmpty>
              <CommandGroup>
                {filteredDiagnoses.map((diagnosis) => (
                  <CommandItem
                    key={diagnosis.id}
                    value={diagnosis.id.toString()}
                    onSelect={() => {
                      onChange(diagnosis.id.toString());
                      setOpen(false);
                      setSearchTerm('');
                    }}
                  >
                    <Check
                      className={cn(
                        "mr-2 h-4 w-4",
                        value === diagnosis.id.toString() ? "opacity-100" : "opacity-0"
                      )}
                    />
                    <div className="flex-1">
                      <div className="font-medium text-sm">{diagnosis.diagnosis_name}</div>
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
}
