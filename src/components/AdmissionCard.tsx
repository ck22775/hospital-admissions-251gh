import React from 'react';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { User, Calendar, Stethoscope, FileText, CheckCircle, XCircle, Clock, Scissors } from 'lucide-react';
import { Admission } from '@/types/hospital';
import { format } from 'date-fns';
import { el } from 'date-fns/locale';
import { useState, useEffect } from 'react';
import { useAbsenceManagement } from '@/hooks/useAbsenceManagement';

interface AdmissionCardProps {
  admission: Admission;
  currentUser: any;
  onUpdateAdmission: (admissionId: string, updates: Partial<Admission>) => void;
  readonly?: boolean;
  userRoles?: string[]; // Add userRoles to check for delegated permissions
}

export function AdmissionCard({ admission, currentUser, onUpdateAdmission, readonly = false, userRoles = [] }: AdmissionCardProps) {
  const [comment, setComment] = useState('');
  const [surgeryEnabled, setSurgeryEnabled] = useState(admission.surgery || false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [canApproveOverride, setCanApproveOverride] = useState(false);
  const { getAbsentUsersByRole } = useAbsenceManagement();

  // Check if director can approve due to previous stage absence
  useEffect(() => {
    const checkAbsenceOverride = async () => {
      if (currentUser.role === 'department_director' && admission.approval_stage === 'pending_clinic_director') {
        // Check if clinic director is absent
        const absentUsers = await getAbsentUsersByRole(`clinic_director_${admission.clinic}` as any);
        setCanApproveOverride(absentUsers.length > 0);
      } else if (currentUser.role === 'hospital_director' && admission.approval_stage === 'pending_department_director') {
        // Check if department director is absent
        const departmentRole = getDepartmentFromClinic(admission.clinic || '');
        const absentUsers = await getAbsentUsersByRole(`${departmentRole}_department_director` as any);
        setCanApproveOverride(absentUsers.length > 0);
      } else {
        setCanApproveOverride(false);
      }
    };

    checkAbsenceOverride();
  }, [admission.approval_stage, admission.clinic, currentUser.role, getAbsentUsersByRole]);

  const getDepartmentFromClinic = (clinic: string): string => {
    const clinicToDepartment: Record<string, string> = {
      'gnath': 'dental',
      'aggx': 'surgical', 'aorth': 'surgical', 'axeir': 'surgical', 'borth': 'surgical', 
      'bxeir': 'surgical', 'gyn': 'surgical', 'thrx': 'surgical', 'nrx': 'surgical', 
      'our': 'surgical', 'ofth': 'surgical', 'plast': 'surgical', 'orl': 'surgical',
      'aimat': 'pathological', 'apath': 'pathological', 'bpath': 'pathological', 
      'gastr': 'pathological', 'derm': 'pathological', 'endokr': 'pathological', 
      'kard': 'pathological', 'neur': 'pathological', 'nefr': 'pathological', 
      'ogk': 'pathological', 'pneum': 'pathological', 'reum': 'pathological', 'psych': 'pathological',
      'epakt': 'laboratories'
    };
    return clinicToDepartment[clinic] || 'laboratories';
  };

  const getStatusBadge = (status: Admission['status']) => {
    const variants = {
      pending: { variant: 'secondary' as const, label: 'Εκκρεμεί', icon: Clock },
      approved: { variant: 'default' as const, label: 'Εγκεκριμένη', icon: CheckCircle },
      rejected: { variant: 'destructive' as const, label: 'Απορριφθείσα', icon: XCircle },
      confirmed: { variant: 'default' as const, label: 'Οριστικοποιημένη', icon: CheckCircle }
    };
    
    const { variant, label, icon: Icon } = variants[status] || variants.pending;
    return (
      <Badge variant={variant} className="flex items-center gap-1">
        <Icon className="h-3 w-3" />
        {label}
      </Badge>
    );
  };

  const canApprove = () => {
    if (admission.status !== 'pending' || readonly) return false;
    
    // Check if user has the required roles (including delegated ones)
    const hasRole = (role: string) => userRoles.includes(role) || currentUser.role === role;
    
    switch (admission.approval_stage) {
      case 'pending_clinic_director':
        return hasRole('clinic_director') || 
               (hasRole('department_director') && canApproveOverride);
      case 'pending_department_director': 
        return hasRole('department_director') || 
               (hasRole('hospital_director') && canApproveOverride);
      case 'pending_hospital_director':
        return hasRole('hospital_director');
      default:
        return false;
    }
  };

  const canConfirm = () => {
    if (readonly || isUpdating) return false;
    
    console.log('Checking confirmation eligibility:', {
      status: admission.status,
      approvalStage: admission.approval_stage,
      currentUserRole: currentUser.role,
      createdBy: admission.created_by,
      currentUserId: currentUser.id
    });
    
    return admission.status === 'approved' && 
           admission.approval_stage === 'approved' &&
           currentUser.role === 'doctor' && 
           admission.created_by === currentUser.id;
  };

  const getNextApprovalStage = (currentStage: string) => {
    switch (currentStage) {
      case 'pending_clinic_director':
        return 'pending_department_director';
      case 'pending_department_director':
        return 'pending_hospital_director';
      case 'pending_hospital_director':
        return 'approved';
      default:
        return 'approved';
    }
  };

  const handleApproval = async (approved: boolean) => {
    if (approved) {
      const nextStage = getNextApprovalStage(admission.approval_stage || 'pending_clinic_director');
      const updates: Partial<Admission> = {
        status: nextStage === 'approved' ? 'approved' : 'pending',
        approval_stage: nextStage
      };
      
      console.log('Updating admission with:', updates);
      onUpdateAdmission(admission.id, updates);

      // Check for absence notifications after approval
      try {
        const response = await fetch('https://yzqgfaxjeholfnrjlouz.supabase.co/functions/v1/handle-absence-notifications', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl6cWdmYXhqZWhvbGZucmpsb3V6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDgzMjI1MTUsImV4cCI6MjA2Mzg5ODUxNX0.TJoBpi8WG-vfxyrzWilByKVJiKbFSoJbQhQIL4ytTu0`
          },
          body: JSON.stringify({
            admissionId: admission.id,
            currentStage: admission.approval_stage,
            nextStage: nextStage,
            clinic: admission.clinic
          })
        });
        
        const result = await response.json();
        if (result.escalated) {
          console.log(`Admission escalated due to absence of ${result.absentUser}`);
        }
      } catch (error) {
        console.error('Error checking absence notifications:', error);
      }
    } else {
      const updates: Partial<Admission> = {
        status: 'rejected',
        approval_stage: 'rejected'
      };
      
      console.log('Rejecting admission with:', updates);
      onUpdateAdmission(admission.id, updates);
    }
  };

  const handleFinalConfirmation = async () => {
    console.log('=== CONFIRMATION BUTTON CLICKED ===');
    console.log('Current admission:', admission);
    console.log('Current user:', currentUser);
    console.log('Surgery enabled:', surgeryEnabled);
    
    setIsUpdating(true);
    
    try {
      const updates: Partial<Admission> = {
        status: 'confirmed' as const,
        surgery: surgeryEnabled
      };
      
      console.log('=== CALLING UPDATE WITH ===', updates);
      
      // Use await to ensure the update completes
      await onUpdateAdmission(admission.id, updates);
      console.log('=== UPDATE COMPLETED ===');
      
    } catch (error) {
      console.error('=== CONFIRMATION ERROR ===', error);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleSurgeryToggle = (enabled: boolean) => {
    if (readonly) return;
    
    setSurgeryEnabled(enabled);
    onUpdateAdmission(admission.id, { surgery: enabled });
  };

  const getApprovalStageText = () => {
    switch (admission.approval_stage) {
      case 'pending_clinic_director':
        return 'Εκκρεμεί έγκριση από Διευθυντή Κλινικής';
      case 'pending_department_director':
        return 'Εκκρεμεί έγκριση από Διευθυντή Τμήματος';
      case 'pending_hospital_director':
        return 'Εκκρεμεί έγκριση από Διευθυντή Νοσοκομείου';
      case 'approved':
        return '';
      case 'rejected':
        return 'Απορριφθείσα';
      default:
        return 'Άγνωστη κατάσταση';
    }
  };

  return (
    <Card className="w-full">
      <CardHeader className="pb-4">
        <div className="flex justify-between items-start">
          <CardTitle className="flex items-center gap-2 text-lg">
            <User className="h-5 w-5" />
            {`${admission.patient_first_name} ${admission.patient_last_name}`}
          </CardTitle>
          <div className="flex items-center gap-2">
            {getStatusBadge(admission.status)}
            {(admission.surgery || surgeryEnabled) && (
              <Badge variant="outline" className="flex items-center gap-1">
                <Scissors className="h-3 w-3" />
                Χειρουργείο
              </Badge>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Patient Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm">
              <User className="h-4 w-4 text-muted-foreground" />
              <span className="font-medium">ΑΜΚΑ:</span>
              <span>{admission.social_insurance_number}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <span className="font-medium">Ημ/νία Εισαγωγής:</span>
              <span>{format(admission.admission_date, 'dd/MM/yyyy', { locale: el })}</span>
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm">
              <FileText className="h-4 w-4 text-muted-foreground" />
              <span className="font-medium">Ιδιότητα:</span>
              <span>{admission.patient_type}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Stethoscope className="h-4 w-4 text-muted-foreground" />
              <span className="font-medium">Θεράπων:</span>
              <span>{admission.doctor_name}</span>
            </div>
          </div>
        </div>

        {/* Diagnosis */}
        <div className="space-y-2">
          <div className="flex items-start gap-2 text-sm">
            <FileText className="h-4 w-4 text-muted-foreground mt-0.5" />
            <div className="flex-1">
              <span className="font-medium">Διάγνωση:</span>
              <p className="text-muted-foreground mt-1">{admission.admission_diagnosis}</p>
            </div>
          </div>
        </div>

        {/* Status Info */}
        <div className="p-3 bg-muted/50 rounded-lg">
          <p className="text-sm font-medium text-muted-foreground">
            {getApprovalStageText()}
          </p>
        </div>

        {/* Surgery Toggle - Always visible for doctors, but disabled in readonly mode */}
        {(currentUser.role === 'doctor' && admission.created_by === currentUser.id) && (
          <div className="flex items-center space-x-2 p-3 bg-blue-50 rounded-lg">
            <Switch
              id={`surgery-${admission.id}`}
              checked={surgeryEnabled}
              onCheckedChange={handleSurgeryToggle}
              disabled={readonly}
            />
            <Label htmlFor={`surgery-${admission.id}`} className="text-sm font-medium">
              Χειρουργείο
            </Label>
          </div>
        )}

        {/* Approval Actions */}
        {canApprove() && (
          <div className="space-y-3 p-4 bg-yellow-50 rounded-lg border">
            <h4 className="font-medium text-sm">Ενέργειες Έγκρισης</h4>
            <Textarea
              placeholder="Προσθήκη σχολίου (προαιρετικό)"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="min-h-[80px]"
            />
            <div className="flex gap-2">
              <Button 
                onClick={() => handleApproval(true)}
                className="flex-1 bg-green-600 hover:bg-green-700"
                size="sm"
              >
                <CheckCircle className="h-4 w-4 mr-2" />
                Έγκριση
              </Button>
              <Button 
                onClick={() => handleApproval(false)}
                variant="destructive"
                className="flex-1"
                size="sm"
              >
                <XCircle className="h-4 w-4 mr-2" />
                Απόρριψη
              </Button>
            </div>
          </div>
        )}
      </CardContent>

      {/* Final Confirmation */}
      {canConfirm() && (
        <CardFooter className="bg-green-50 border-t">
          <div className="w-full space-y-3">
            <h4 className="font-medium text-sm text-green-800">Οριστικοποίηση Εισαγωγής</h4>
            <p className="text-sm text-green-700">
              Η εισαγωγή έχει εγκριθεί από όλα τα επίπεδα. Κάντε κλικ για οριστικοποίηση.
            </p>
            <Button 
              onClick={handleFinalConfirmation}
              className="w-full bg-green-600 hover:bg-green-700"
              size="sm"
              disabled={isUpdating}
            >
              <CheckCircle className="h-4 w-4 mr-2" />
              {isUpdating ? 'Οριστικοποίηση...' : 'Οριστικοποίηση Εισαγωγής'}
            </Button>
          </div>
        </CardFooter>
      )}
    </Card>
  );
}
