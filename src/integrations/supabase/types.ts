export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "12.2.3 (519615d)"
  }
  public: {
    Tables: {
      admissions: {
        Row: {
          admission_date: string
          admission_diagnosis: string
          admission_type: string | null
          allergies: string | null
          approval_stage: string | null
          approved_at: string | null
          approved_by: string | null
          clinic: string | null
          clinic_director_approved_at: string | null
          clinic_director_approved_by: string | null
          clinic_director_comment: string | null
          created_at: string | null
          created_by: string
          creator_role: string
          date_of_birth: string | null
          department_director_approved_at: string | null
          department_director_approved_by: string | null
          department_director_comment: string | null
          doctor_final_comment: string | null
          doctor_final_confirmation: boolean | null
          doctor_final_confirmation_at: string | null
          doctor_name: string
          gender: string | null
          hospital_director_approved_at: string | null
          hospital_director_approved_by: string | null
          hospital_director_comment: string | null
          id: string
          medications: string | null
          patient_first_name: string
          patient_last_name: string
          patient_type: string | null
          phone_number: string | null
          pre_op_notes: string | null
          social_insurance_number: string
          status: string
          surgery_date: string | null
        }
        Insert: {
          admission_date: string
          admission_diagnosis: string
          admission_type?: string | null
          allergies?: string | null
          approval_stage?: string | null
          approved_at?: string | null
          approved_by?: string | null
          clinic?: string | null
          clinic_director_approved_at?: string | null
          clinic_director_approved_by?: string | null
          clinic_director_comment?: string | null
          created_at?: string | null
          created_by: string
          creator_role: string
          date_of_birth?: string | null
          department_director_approved_at?: string | null
          department_director_approved_by?: string | null
          department_director_comment?: string | null
          doctor_final_comment?: string | null
          doctor_final_confirmation?: boolean | null
          doctor_final_confirmation_at?: string | null
          doctor_name: string
          gender?: string | null
          hospital_director_approved_at?: string | null
          hospital_director_approved_by?: string | null
          hospital_director_comment?: string | null
          id?: string
          medications?: string | null
          patient_first_name: string
          patient_last_name: string
          patient_type?: string | null
          phone_number?: string | null
          pre_op_notes?: string | null
          social_insurance_number: string
          status?: string
          surgery_date?: string | null
        }
        Update: {
          admission_date?: string
          admission_diagnosis?: string
          admission_type?: string | null
          allergies?: string | null
          approval_stage?: string | null
          approved_at?: string | null
          approved_by?: string | null
          clinic?: string | null
          clinic_director_approved_at?: string | null
          clinic_director_approved_by?: string | null
          clinic_director_comment?: string | null
          created_at?: string | null
          created_by?: string
          creator_role?: string
          date_of_birth?: string | null
          department_director_approved_at?: string | null
          department_director_approved_by?: string | null
          department_director_comment?: string | null
          doctor_final_comment?: string | null
          doctor_final_confirmation?: boolean | null
          doctor_final_confirmation_at?: string | null
          doctor_name?: string
          gender?: string | null
          hospital_director_approved_at?: string | null
          hospital_director_approved_by?: string | null
          hospital_director_comment?: string | null
          id?: string
          medications?: string | null
          patient_first_name?: string
          patient_last_name?: string
          patient_type?: string | null
          phone_number?: string | null
          pre_op_notes?: string | null
          social_insurance_number?: string
          status?: string
          surgery_date?: string | null
        }
        Relationships: []
      }
      diagnosis: {
        Row: {
          created_at: string
          diagnosis_name: string
          id: number
        }
        Insert: {
          created_at: string
          diagnosis_name: string
          id?: number
        }
        Update: {
          created_at?: string
          diagnosis_name?: string
          id?: number
        }
        Relationships: []
      }
      doctors: {
        Row: {
          active: boolean
          created_at: string
          doctor_name: string
          id: number
          specialty: string | null
          updated_at: string | null
        }
        Insert: {
          active?: boolean
          created_at: string
          doctor_name: string
          id?: number
          specialty?: string | null
          updated_at?: string | null
        }
        Update: {
          active?: boolean
          created_at?: string
          doctor_name?: string
          id?: number
          specialty?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      hospital_clinics: {
        Row: {
          code: string
          created_at: string | null
          department: string
          id: string
          name: string
        }
        Insert: {
          code: string
          created_at?: string | null
          department: string
          id?: string
          name: string
        }
        Update: {
          code?: string
          created_at?: string | null
          department?: string
          id?: string
          name?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          admission_id: string | null
          created_at: string
          id: string
          message: string
          read: boolean
          title: string
          type: string
          user_id: string
        }
        Insert: {
          admission_id?: string | null
          created_at?: string
          id?: string
          message: string
          read?: boolean
          title: string
          type?: string
          user_id: string
        }
        Update: {
          admission_id?: string | null
          created_at?: string
          id?: string
          message?: string
          read?: boolean
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      patient_type: {
        Row: {
          created_at: string
          id: number
          patient_type: string | null
        }
        Insert: {
          created_at?: string
          id?: number
          patient_type?: string | null
        }
        Update: {
          created_at?: string
          id?: number
          patient_type?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          absence_reason: string | null
          absent_from: string | null
          absent_to: string | null
          account_status: string | null
          created_at: string | null
          email: string
          full_name: string | null
          id: string
          is_active: boolean | null
          requested_role: Database["public"]["Enums"]["user_role"] | null
          updated_at: string | null
        }
        Insert: {
          absence_reason?: string | null
          absent_from?: string | null
          absent_to?: string | null
          account_status?: string | null
          created_at?: string | null
          email: string
          full_name?: string | null
          id: string
          is_active?: boolean | null
          requested_role?: Database["public"]["Enums"]["user_role"] | null
          updated_at?: string | null
        }
        Update: {
          absence_reason?: string | null
          absent_from?: string | null
          absent_to?: string | null
          account_status?: string | null
          created_at?: string | null
          email?: string
          full_name?: string | null
          id?: string
          is_active?: boolean | null
          requested_role?: Database["public"]["Enums"]["user_role"] | null
          updated_at?: string | null
        }
        Relationships: []
      }
      role_delegations: {
        Row: {
          created_at: string
          delegate_id: string
          delegated_role: Database["public"]["Enums"]["user_role"]
          delegation_end: string
          delegation_start: string
          delegator_id: string
          id: string
          is_active: boolean
        }
        Insert: {
          created_at?: string
          delegate_id: string
          delegated_role: Database["public"]["Enums"]["user_role"]
          delegation_end: string
          delegation_start: string
          delegator_id: string
          id?: string
          is_active?: boolean
        }
        Update: {
          created_at?: string
          delegate_id?: string
          delegated_role?: Database["public"]["Enums"]["user_role"]
          delegation_end?: string
          delegation_start?: string
          delegator_id?: string
          id?: string
          is_active?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "role_delegations_delegate_id_fkey"
            columns: ["delegate_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "role_delegations_delegator_id_fkey"
            columns: ["delegator_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          assigned_at: string | null
          assigned_by: string | null
          email: string | null
          id: string
          role: Database["public"]["Enums"]["user_role"]
          user_id: string
        }
        Insert: {
          assigned_at?: string | null
          assigned_by?: string | null
          email?: string | null
          id?: string
          role: Database["public"]["Enums"]["user_role"]
          user_id: string
        }
        Update: {
          assigned_at?: string | null
          assigned_by?: string | null
          email?: string | null
          id?: string
          role?: Database["public"]["Enums"]["user_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      approve_user_account: {
        Args: {
          _role: Database["public"]["Enums"]["user_role"]
          _user_id: string
        }
        Returns: undefined
      }
      get_absent_users_by_role: {
        Args: { _role: Database["public"]["Enums"]["user_role"] }
        Returns: {
          absence_reason: string
          absent_from: string
          absent_to: string
          full_name: string
          user_id: string
        }[]
      }
      get_department_director_role: {
        Args: { clinic_name: string }
        Returns: string
      }
      get_effective_user_roles: {
        Args: { _user_id: string }
        Returns: {
          delegator_name: string
          is_delegated: boolean
          role: Database["public"]["Enums"]["user_role"]
        }[]
      }
      get_user_roles: {
        Args: { _user_id: string }
        Returns: {
          role: Database["public"]["Enums"]["user_role"]
        }[]
      }
      is_admin: {
        Args: { _user_id: string }
        Returns: boolean
      }
      is_user_absent: {
        Args: { _user_id: string }
        Returns: boolean
      }
      manage_role_delegations: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      reject_user_account: {
        Args: { _user_id: string }
        Returns: undefined
      }
    }
    Enums: {
      user_role:
        | "admin"
        | "hospital_director"
        | "surgical_department_director"
        | "pathological_department_director"
        | "laboratories_department_director"
        | "dental_department_director"
        | "clinic_director_aimat"
        | "clinic_director_apath"
        | "clinic_director_bpath"
        | "clinic_director_gastr"
        | "clinic_director_derm"
        | "clinic_director_endokr"
        | "clinic_director_kard"
        | "clinic_director_neur"
        | "clinic_director_nefr"
        | "clinic_director_ogk"
        | "clinic_director_pneum"
        | "clinic_director_reum"
        | "clinic_director_psych"
        | "clinic_director_aggx"
        | "clinic_director_aorth"
        | "clinic_director_axeir"
        | "clinic_director_borth"
        | "clinic_director_bxeir"
        | "clinic_director_gyn"
        | "clinic_director_thrx"
        | "clinic_director_nrx"
        | "clinic_director_our"
        | "clinic_director_ofth"
        | "clinic_director_plast"
        | "clinic_director_orl"
        | "clinic_director_gnath"
        | "clinic_director_epakt"
        | "doctor_aimat"
        | "doctor_apath"
        | "doctor_bpath"
        | "doctor_gastr"
        | "doctor_derm"
        | "doctor_endokr"
        | "doctor_kard"
        | "doctor_neur"
        | "doctor_nefr"
        | "doctor_ogk"
        | "doctor_pneum"
        | "doctor_reum"
        | "doctor_psych"
        | "doctor_aggx"
        | "doctor_aorth"
        | "doctor_axeir"
        | "doctor_borth"
        | "doctor_bxeir"
        | "doctor_gyn"
        | "doctor_thrx"
        | "doctor_nrx"
        | "doctor_our"
        | "doctor_ofth"
        | "doctor_plast"
        | "doctor_orl"
        | "doctor_gnath"
        | "doctor_epakt"
        | "receptionist"
        | "deputy_hospital_director"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      user_role: [
        "admin",
        "hospital_director",
        "surgical_department_director",
        "pathological_department_director",
        "laboratories_department_director",
        "dental_department_director",
        "clinic_director_aimat",
        "clinic_director_apath",
        "clinic_director_bpath",
        "clinic_director_gastr",
        "clinic_director_derm",
        "clinic_director_endokr",
        "clinic_director_kard",
        "clinic_director_neur",
        "clinic_director_nefr",
        "clinic_director_ogk",
        "clinic_director_pneum",
        "clinic_director_reum",
        "clinic_director_psych",
        "clinic_director_aggx",
        "clinic_director_aorth",
        "clinic_director_axeir",
        "clinic_director_borth",
        "clinic_director_bxeir",
        "clinic_director_gyn",
        "clinic_director_thrx",
        "clinic_director_nrx",
        "clinic_director_our",
        "clinic_director_ofth",
        "clinic_director_plast",
        "clinic_director_orl",
        "clinic_director_gnath",
        "clinic_director_epakt",
        "doctor_aimat",
        "doctor_apath",
        "doctor_bpath",
        "doctor_gastr",
        "doctor_derm",
        "doctor_endokr",
        "doctor_kard",
        "doctor_neur",
        "doctor_nefr",
        "doctor_ogk",
        "doctor_pneum",
        "doctor_reum",
        "doctor_psych",
        "doctor_aggx",
        "doctor_aorth",
        "doctor_axeir",
        "doctor_borth",
        "doctor_bxeir",
        "doctor_gyn",
        "doctor_thrx",
        "doctor_nrx",
        "doctor_our",
        "doctor_ofth",
        "doctor_plast",
        "doctor_orl",
        "doctor_gnath",
        "doctor_epakt",
        "receptionist",
        "deputy_hospital_director",
      ],
    },
  },
} as const
