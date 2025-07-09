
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
    if (!isNonBeneficiary || admission.status !== 'pending') {
      return false;
    }
    
    // Sequential approval based on approval_stage from database
    if (currentUser.role === 'clinic_director' && admission.approval_stage === 'pending_clinic_director') {
      return true;
    }
    
    if (currentUser.role === 'department_director' && admission.approval_stage === 'pending_department_director') {
      return true;
    }
    
    if (currentUser.role === 'hospital_director' && admission.approval_stage === 'pending_hospital_director') {
      return true;
    }
    
    return false;
  };

  const canReject = () => {
    return canApprove(); // Same logic as approve
  };

  const canConfirm = () => {
    // Only the original creator can confirm when status is approved
    return currentUser.id === admission.doctorId && admission.status === 'approved';
  };

  const canEditSurgery = () => {
    // Surgery can be edited while admission is pending (by creator) or during confirmation
    return (currentUser.id === admission.doctorId && admission.status === 'pending') || canConfirm();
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

    // Determine next approval stage or final approval
    let newStatus = admission.status;
    let nextApprovalStage = admission.approval_stage;
    
    if (currentUser.role === 'clinic_director') {
      nextApprovalStage = 'pending_department_director';
    } else if (currentUser.role === 'department_director') {
      nextApprovalStage = 'pending_hospital_director';
    } else if (currentUser.role === 'hospital_director') {
      newStatus = 'approved';
      nextApprovalStage = 'approved';
    }

    onUpdate(admission.id, {
      status: newStatus,
      approval_stage: nextApprovalStage,
      surgery, // Include current surgery setting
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
      approval_stage: 'rejected',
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

  const handleSurgeryUpdate = () => {
    if (canEditSurgery() && admission.status === 'pending') {
      onUpdate(admission.id, {
        surgery
      });
    }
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
    
    switch (admission.approval_stage) {
      case 'pending_clinic_director':
        return 'Αναμένει έγκριση από Διευθυντή Κλινικής';
      case 'pending_department_director':
        return 'Αναμένει έγκριση από Διευθυντή Τμήματος';
      case 'pending_hospital_director':
        return 'Αναμένει έγκριση από Διοικητή Νοσοκομείου';
      default:
        return null;
    }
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

        {!readonly && (canApprove() || canReject() || canConfirm() || canEditSurgery()) && (
          <>
            <Separator />
            <div className="space-y-4">
              {canEditSurgery() && (
                <div className="flex items-center space-x-2">
                  <Switch
                    id="surgery"
                    checked={surgery}
                    onCheckedChange={(checked) => {
                      setSurgery(checked);
                      if (admission.status === 'pending') {
                        handleSurgeryUpdate();
                      }
                    }}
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
