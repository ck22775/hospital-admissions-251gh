import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Calendar, User, Stethoscope, CheckCircle, XCircle, Clock, MessageSquare } from 'lucide-react';
import { Admission, User as UserType, WorkflowStep } from '@/types/hospital';
import { format } from 'date-fns';
import { el } from 'date-fns/locale';

interface AdmissionCardProps {
  admission: Admission;
  currentUser: UserType;
  onUpdate: (admissionId: string, updates: Partial<Admission>) => void;
  readonly?: boolean;
}

export function AdmissionCard({ admission, currentUser, onUpdate, readonly = false }: AdmissionCardProps) {
  const [comment, setComment] = useState('');
  const [surgery, setSurgery] = useState(admission.surgery);
  const [showWorkflow, setShowWorkflow] = useState(false);

  const isNonBeneficiary = admission.patient.type === 'Μη Δικαιούχος (Επιστ. Ενδιαφ.)';

  const canApprove = () => {
    // For regular patients (non-beneficiary), they are auto-approved, so no manual approval needed
    if (!isNonBeneficiary) {
      return false;
    }
    
    // For non-beneficiary patients, check workflow chain
    const lastStep = admission.workflow[admission.workflow.length - 1];
    
    // Clinic director can approve if status is pending and last action was 'created' by doctor
    if (currentUser.role === 'clinic_director' && 
        admission.status === 'pending' &&
        lastStep?.action === 'created') {
      return true;
    }
    
    // Department director can approve if status is pending and last action was 'approved' by clinic director
    if (currentUser.role === 'department_director' && 
        admission.status === 'pending' &&
        lastStep?.action === 'approved' && 
        lastStep?.user.role === 'clinic_director') {
      return true;
    }
    
    // Hospital director can approve if status is pending and last action was 'approved' by department director
    if (currentUser.role === 'hospital_director' && 
        admission.status === 'pending' &&
        lastStep?.action === 'approved' && 
        lastStep?.user.role === 'department_director') {
      return true;
    }
    
    return false;
  };

  const canReject = () => {
    // Only non-beneficiary patients can be rejected, and only during the approval chain
    return isNonBeneficiary && canApprove();
  };

  const canConfirm = () => {
    // Only the original creator can confirm when status is approved
    return currentUser.id === admission.doctorId && admission.status === 'approved';
  };

  const handleApprove = () => {
    const newStep: WorkflowStep = {
      id: Date.now().toString(),
      userId: currentUser.id,
      user: currentUser,
      action: 'approved',
      comment: comment || undefined,
      timestamp: new Date()
    };

    let newStatus = admission.status;
    
    // For non-beneficiary patients, final approval by hospital director moves to 'approved' status
    if (isNonBeneficiary && currentUser.role === 'hospital_director') {
      newStatus = 'approved';
    } else {
      // For all other approvals in the chain, keep status as 'pending'
      newStatus = 'pending';
    }

    onUpdate(admission.id, {
      status: newStatus,
      workflow: [...admission.workflow, newStep]
    });

    setComment('');
  };

  const handleReject = () => {
    const newStep: WorkflowStep = {
      id: Date.now().toString(),
      userId: currentUser.id,
      user: currentUser,
      action: 'rejected',
      comment: comment || undefined,
      timestamp: new Date()
    };

    onUpdate(admission.id, {
      status: 'rejected',
      workflow: [...admission.workflow, newStep]
    });

    setComment('');
  };

  const handleConfirm = () => {
    const newStep: WorkflowStep = {
      id: Date.now().toString(),
      userId: currentUser.id,
      user: currentUser,
      action: 'confirmed',
      comment: comment || undefined,
      timestamp: new Date()
    };

    onUpdate(admission.id, {
      status: 'confirmed',
      surgery,
      workflow: [...admission.workflow, newStep]
    });

    setComment('');
  };

  const getStatusBadge = () => {
    switch (admission.status) {
      case 'pending':
        return <Badge variant="outline" className="text-yellow-600 border-yellow-200"><Clock className="h-3 w-3 mr-1" />Εκκρεμής</Badge>;
      case 'approved':
        return <Badge variant="outline" className="text-green-600 border-green-200"><CheckCircle className="h-3 w-3 mr-1" />Εγκεκριμένη</Badge>;
      case 'rejected':
        return <Badge variant="outline" className="text-red-600 border-red-200"><XCircle className="h-3 w-3 mr-1" />Απορριφθείσα</Badge>;
      case 'confirmed':
        return <Badge variant="outline" className="text-blue-600 border-blue-200"><CheckCircle className="h-3 w-3 mr-1" />Επιβεβαιωμένη</Badge>;
      default:
        return null;
    }
  };

  const getNextApprover = () => {
    if (!isNonBeneficiary || admission.status !== 'pending') return null;
    
    const lastStep = admission.workflow[admission.workflow.length - 1];
    
    if (lastStep?.action === 'created') {
      return 'Αναμένει έγκριση από Διευθυντή Κλινικής';
    } else if (lastStep?.action === 'approved' && lastStep?.user.role === 'clinic_director') {
      return 'Αναμένει έγκριση από Διευθυντή Τμήματος';
    } else if (lastStep?.action === 'approved' && lastStep?.user.role === 'department_director') {
      return 'Αναμένει έγκριση από Διοικητή Νοσοκομείου';
    }
    
    return null;
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="text-lg font-semibold">{admission.patient.name}</CardTitle>
            <div className="flex flex-col space-y-1">
              <p className="text-sm text-gray-600">{admission.patient.type}</p>
              {getNextApprover() && (
                <p className="text-xs text-orange-600 font-medium">{getNextApprover()}</p>
              )}
            </div>
          </div>
          {getStatusBadge()}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex items-center space-x-2">
            <User className="h-4 w-4 text-gray-500" />
            <span className="text-sm">ΑΜΚΑ: {admission.patient.amka}</span>
          </div>
          <div className="flex items-center space-x-2">
            <Calendar className="h-4 w-4 text-gray-500" />
            <span className="text-sm">
              Ημερομηνία: {format(admission.admissionDate, 'dd/MM/yyyy', { locale: el })}
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <Stethoscope className="h-4 w-4 text-gray-500" />
            <span className="text-sm">Ιατρός: {admission.doctor.name}</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-sm">Χειρουργείο: {admission.surgery ? 'ΝΑΙ' : 'ΟΧΙ'}</span>
          </div>
        </div>

        <div>
          <Label className="text-sm font-medium">Λόγος Εισαγωγής:</Label>
          <p className="text-sm mt-1 p-2 bg-gray-50 rounded">{admission.reason}</p>
        </div>

        {admission.workflow.length > 0 && (
          <div>
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => setShowWorkflow(!showWorkflow)}
              className="flex items-center space-x-2"
            >
              <MessageSquare className="h-4 w-4" />
              <span>Ιστορικό Εργασίας ({admission.workflow.length})</span>
            </Button>
            
            {showWorkflow && (
              <div className="mt-2 space-y-2">
                {admission.workflow.map((step, index) => (
                  <div key={step.id} className="border-l-2 border-gray-200 pl-4 pb-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">{step.user.name}</span>
                      <span className="text-xs text-gray-500">
                        {format(step.timestamp, 'dd/MM/yyyy HH:mm', { locale: el })}
                      </span>
                    </div>
                    <p className="text-xs text-gray-600">{step.user.title}</p>
                    <Badge variant="outline" className="mt-1">
                      {step.action === 'created' && 'Δημιουργήθηκε'}
                      {step.action === 'approved' && 'Εγκρίθηκε'}
                      {step.action === 'rejected' && 'Απορρίφθηκε'}
                      {step.action === 'confirmed' && 'Επιβεβαιώθηκε'}
                    </Badge>
                    {step.comment && (
                      <p className="text-sm mt-1 text-gray-700">{step.comment}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {!readonly && (canApprove() || canReject() || canConfirm()) && (
          <>
            <Separator />
            <div className="space-y-4">
              {canConfirm() && (
                <div className="flex items-center space-x-2">
                  <Switch
                    id="surgery"
                    checked={surgery}
                    onCheckedChange={setSurgery}
                  />
                  <Label htmlFor="surgery">Χειρουργείο</Label>
                </div>
              )}
              
              <div>
                <Label htmlFor="comment" className="text-sm font-medium">Σχόλια:</Label>
                <Textarea
                  id="comment"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Προσθέστε σχόλια..."
                  className="mt-1"
                  rows={3}
                />
              </div>
              
              <div className="flex space-x-2">
                {canApprove() && (
                  <Button onClick={handleApprove} className="flex-1 bg-green-600 hover:bg-green-700 text-white">
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Έγκριση
                  </Button>
                )}
                
                {canReject() && (
                  <Button onClick={handleReject} variant="destructive" className="flex-1">
                    <XCircle className="h-4 w-4 mr-2" />
                    Απόρριψη
                  </Button>
                )}
                
                {canConfirm() && (
                  <Button onClick={handleConfirm} className="flex-1">
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Επιβεβαίωση
                  </Button>
                )}
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
