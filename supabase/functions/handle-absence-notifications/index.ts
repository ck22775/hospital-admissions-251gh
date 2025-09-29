import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface NotificationRequest {
  admissionId: string;
  currentStage: string;
  nextStage: string;
  clinic: string;
}

interface UserWithProfile {
  user_id: string;
  profiles: {
    full_name: string;
  }[];
}

interface AbsentUser {
  user_id: string;
  full_name: string;
  absent_from: string;
  absent_to: string;
  absence_reason?: string;
}

serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    const { admissionId, currentStage, nextStage, clinic }: NotificationRequest = await req.json();

    // Check if the responsible user for current stage is absent
    let absentUser: AbsentUser | null = null;
    let nextStageUsers: UserWithProfile[] = [];

    if (currentStage === 'pending_clinic_director') {
      // Check if clinic director is absent
      const { data: clinicDirectors } = await supabase.rpc('get_absent_users_by_role', {
        _role: `clinic_director_${clinic}`
      });
      absentUser = clinicDirectors?.[0];
      
      if (absentUser) {
        // Get department directors for escalation
        const { data: deptDirectors } = await supabase
          .from('user_roles')
          .select('user_id, profiles!inner(full_name)')
          .like('role', '%_department_director')
          .eq('profiles.is_active', true);
        
        nextStageUsers = deptDirectors || [];
      }
    } else if (currentStage === 'pending_department_director') {
      // Check if department director is absent
      const { data: deptDirectors } = await supabase.rpc('get_absent_users_by_role', {
        _role: `${getDepartmentFromClinic(clinic)}_department_director`
      });
      absentUser = deptDirectors?.[0];
      
      if (absentUser) {
        // Get hospital directors for escalation
        const { data: hospitalDirectors } = await supabase
          .from('user_roles')
          .select('user_id, profiles!inner(full_name)')
          .eq('role', 'hospital_director')
          .eq('profiles.is_active', true);
        
        nextStageUsers = hospitalDirectors || [];
      }
    }

    // If someone is absent, send notifications to next level
    if (absentUser && nextStageUsers.length > 0) {
      const notifications = nextStageUsers.map(user => ({
        user_id: user.user_id,
        admission_id: admissionId,
        title: 'Κλιμάκωση λόγω Απουσίας',
        message: `Η εισαγωγή κλιμακώθηκε σε εσάς επειδή ο/η ${absentUser.full_name} βρίσκεται σε απουσία (${absentUser.absent_from} - ${absentUser.absent_to})${absentUser.absence_reason ? ': ' + absentUser.absence_reason : ''}.`,
        type: 'info'
      }));

      await supabase.from('notifications').insert(notifications);
      
      // Update admission stage to skip absent user
      await supabase
        .from('admissions')
        .update({ approval_stage: nextStage })
        .eq('id', admissionId);

      return new Response(
        JSON.stringify({ 
          escalated: true, 
          absentUser: absentUser.full_name,
          notifiedUsers: nextStageUsers.length 
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify({ escalated: false }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("Error in handle-absence-notifications:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error occurred' }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

function getDepartmentFromClinic(clinic: string): string {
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
}