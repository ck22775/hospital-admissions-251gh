
import { SimpleCalendarDialog } from './SimpleCalendarDialog';

interface CalendarDialogProps {
  open: boolean;
  onClose: () => void;
  admissions: any[];
  onViewDate: (date: Date) => void;
}

export function CalendarDialog(props: CalendarDialogProps) {
  return <SimpleCalendarDialog {...props} />;
}
