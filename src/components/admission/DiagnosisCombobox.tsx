
import { useState, useMemo, useEffect } from 'react';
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

  // Show more results when searching, limit when no search
  const filteredDiagnoses = useMemo(() => {
    if (!searchTerm.trim()) {
      // Show first 100 when no search term
      return diagnoses.slice(0, 100);
    }
    
    // When searching, filter all diagnoses and show up to 200 results
    const filtered = diagnoses.filter(diagnosis =>
      diagnosis.diagnosis_name.toLowerCase().includes(searchTerm.toLowerCase())
    );
    
    console.log(`Search "${searchTerm}" found ${filtered.length} results`);
    return filtered.slice(0, 200);
  }, [diagnoses, searchTerm]);

  const selectedDiagnosis = diagnoses.find(d => d.id.toString() === value);

  const handleSelect = (selectedValue: string) => {
    onChange(selectedValue);
    setOpen(false);
    setSearchTerm('');
  };

  // Debug logging
  useEffect(() => {
    console.log('Total diagnoses available:', diagnoses.length);
  }, [diagnoses]);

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
        <PopoverContent className="w-full p-0" style={{ width: 'var(--radix-popover-trigger-width)' }}>
          <Command shouldFilter={false}>
            <CommandInput
              placeholder="Πληκτρολογήστε για αναζήτηση..."
              value={searchTerm}
              onValueChange={(value) => {
                console.log('Search term changed to:', value);
                setSearchTerm(value);
              }}
            />
            <CommandList className="max-h-[300px] overflow-y-auto">
              <CommandEmpty>
                {searchTerm 
                  ? `Δεν βρέθηκε διάγνωση με τον όρο "${searchTerm}"`
                  : 'Δεν υπάρχουν διαγνώσεις.'
                }
              </CommandEmpty>
              <CommandGroup>
                {!searchTerm && (
                  <div className="px-2 py-1 text-xs text-muted-foreground border-b">
                    Εμφάνιση πρώτων 100 διαγνώσεων. Πληκτρολογήστε για αναζήτηση.
                  </div>
                )}
                {filteredDiagnoses.map((diagnosis) => (
                  <CommandItem
                    key={diagnosis.id}
                    value={diagnosis.id.toString()}
                    onSelect={() => handleSelect(diagnosis.id.toString())}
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
