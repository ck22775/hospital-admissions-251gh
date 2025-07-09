
import { NewAdmissionDialogProps } from '@/types/admission';
import { NewAdmissionForm } from '@/components/admission/NewAdmissionForm';

export function NewAdmissionDialog(props: NewAdmissionDialogProps) {
  return <NewAdmissionForm {...props} />;
}
