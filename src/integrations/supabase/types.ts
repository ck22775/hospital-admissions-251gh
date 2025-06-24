export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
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
      clinics: {
        Row: {
          clinic: string
          created_at: string
          id: number
        }
        Insert: {
          clinic: string
          created_at: string
          id?: number
        }
        Update: {
          clinic?: string
          created_at?: string
          id?: number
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
          account_status: string | null
          created_at: string
          email: string
          full_name: string | null
          id: string
          requested_role: Database["public"]["Enums"]["user_role"] | null
          updated_at: string
        }
        Insert: {
          account_status?: string | null
          created_at?: string
          email: string
          full_name?: string | null
          id: string
          requested_role?: Database["public"]["Enums"]["user_role"] | null
          updated_at?: string
        }
        Update: {
          account_status?: string | null
          created_at?: string
          email?: string
          full_name?: string | null
          id?: string
          requested_role?: Database["public"]["Enums"]["user_role"] | null
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          assigned_at: string
          assigned_by: string | null
          email: string | null
          id: string
          role: Database["public"]["Enums"]["user_role"] | null
          user_id: string
        }
        Insert: {
          assigned_at?: string
          assigned_by?: string | null
          email?: string | null
          id?: string
          role?: Database["public"]["Enums"]["user_role"] | null
          user_id: string
        }
        Update: {
          assigned_at?: string
          assigned_by?: string | null
          email?: string | null
          id?: string
          role?: Database["public"]["Enums"]["user_role"] | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_roles_email_fkey"
            columns: ["email"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["email"]
          },
        ]
      }
      users: {
        Row: {
          created_at: string
          id: number
          username: string
        }
        Insert: {
          created_at?: string
          id?: number
          username: string
        }
        Update: {
          created_at?: string
          id?: number
          username?: string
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
          _user_id: string
          _role: Database["public"]["Enums"]["user_role"]
        }
        Returns: undefined
      }
      get_department_director_role: {
        Args: { clinic_name: string }
        Returns: string
      }
      get_user_roles: {
        Args: { _user_id: string }
        Returns: {
          role: Database["public"]["Enums"]["user_role"]
        }[]
      }
      has_role: {
        Args: {
          _user_id: string
          _role: Database["public"]["Enums"]["user_role"]
        }
        Returns: boolean
      }
      reject_user_account: {
        Args: { _user_id: string }
        Returns: undefined
      }
    }
    Enums: {
      user_role:
        | "admin"
        | "doctor"
        | "nurse"
        | "receptionist"
        | "hospital_director"
        | "deputy_hospital_director"
        | "clinic_director"
        | "doctor_aorth"
        | "doctor_borth"
        | "doctor_axeir"
        | "doctor_bxeir"
        | "doctor_gnath"
        | "doctor_gyn"
        | "doctor_derm"
        | "doctor_thrx"
        | "doctor_nrx"
        | "doctor_our"
        | "doctor_ofth"
        | "doctor_plast"
        | "doctor_orl"
        | "director_aorth"
        | "director_borth"
        | "director_axeir"
        | "director_bxeir"
        | "director_gnath"
        | "director_gyn"
        | "director_derm"
        | "director_thrx"
        | "director_nrx"
        | "director_our"
        | "director_ofth"
        | "director_plast"
        | "director_orl"
        | "director_apath"
        | "director_bpath"
        | "director_aimat"
        | "director_cpath"
        | "director_gastr"
        | "director_endok"
        | "director_kard"
        | "director_neur"
        | "director_nefr"
        | "director_ogk"
        | "director_pneum"
        | "director_reum"
        | "director_psych"
        | "doctor_apath"
        | "doctor_bpath"
        | "doctor_aimat"
        | "doctor_cpath"
        | "dental_department_director"
        | "pathological_department_director"
        | "surgical_department_director"
        | "laboratories_department_director"
        | "doctor_gastr"
        | "doctor_endok"
        | "doctor_kard"
        | "doctor_neur"
        | "doctor_nefr"
        | "doctor_ogk"
        | "doctor_pneum"
        | "doctor_reum"
        | "doctor_psych"
        | "doctor_aggx"
        | "doctor_epakt"
        | "director_epakt"
        | "director_aggx"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DefaultSchema = Database[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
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
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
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
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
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
    | { schema: keyof Database },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof Database },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof Database }
  ? Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      user_role: [
        "admin",
        "doctor",
        "nurse",
        "receptionist",
        "hospital_director",
        "deputy_hospital_director",
        "clinic_director",
        "doctor_aorth",
        "doctor_borth",
        "doctor_axeir",
        "doctor_bxeir",
        "doctor_gnath",
        "doctor_gyn",
        "doctor_derm",
        "doctor_thrx",
        "doctor_nrx",
        "doctor_our",
        "doctor_ofth",
        "doctor_plast",
        "doctor_orl",
        "director_aorth",
        "director_borth",
        "director_axeir",
        "director_bxeir",
        "director_gnath",
        "director_gyn",
        "director_derm",
        "director_thrx",
        "director_nrx",
        "director_our",
        "director_ofth",
        "director_plast",
        "director_orl",
        "director_apath",
        "director_bpath",
        "director_aimat",
        "director_cpath",
        "director_gastr",
        "director_endok",
        "director_kard",
        "director_neur",
        "director_nefr",
        "director_ogk",
        "director_pneum",
        "director_reum",
        "director_psych",
        "doctor_apath",
        "doctor_bpath",
        "doctor_aimat",
        "doctor_cpath",
        "dental_department_director",
        "pathological_department_director",
        "surgical_department_director",
        "laboratories_department_director",
        "doctor_gastr",
        "doctor_endok",
        "doctor_kard",
        "doctor_neur",
        "doctor_nefr",
        "doctor_ogk",
        "doctor_pneum",
        "doctor_reum",
        "doctor_psych",
        "doctor_aggx",
        "doctor_epakt",
        "director_epakt",
        "director_aggx",
      ],
    },
  },
} as const
