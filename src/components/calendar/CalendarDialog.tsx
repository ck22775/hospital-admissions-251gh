
import { DateFilterDialog } from './DateFilterDialog';

interface CalendarDialogProps {
  open: boolean;
  onClose: () => void;
  onDateSelect: (date: Date | null) => void;
  currentDate: Date | null;
}

export function CalendarDialog(props: CalendarDialogProps) {
  return <DateFilterDialog {...props} />;
}
