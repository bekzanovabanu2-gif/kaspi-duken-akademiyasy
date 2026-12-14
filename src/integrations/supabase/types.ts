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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      academy_announcements: {
        Row: {
          data: NonNullable<Json>
          id: string
          position: number
          published: boolean
          title: string
        }
        ComputedFields: never
        Insert: {
          data?: NonNullable<Json>
          id: string
          position?: number
          published?: boolean
          title: string
        }
        Update: {
          data?: NonNullable<Json>
          id?: string
          position?: number
          published?: boolean
          title?: string
        }
        Relationships: []
      }
      academy_content_revision: {
        Row: {
          id: number
          version: number
        }
        ComputedFields: never
        Insert: {
          id?: number
          version?: number
        }
        Update: {
          id?: number
          version?: number
        }
        Relationships: []
      }
      academy_lessons: {
        Row: {
          category: string
          content: string
          cover: string
          description: string
          duration: number
          id: string
          module_id: string | null
          position: number
          published: boolean
          resources: NonNullable<Json>
          title: string
          updated_at: string
          video_name: string | null
          video_path: string | null
          video_url: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          content?: string
          cover?: string
          description?: string
          duration?: number
          id: string
          module_id?: string | null
          position?: number
          published?: boolean
          resources?: NonNullable<Json>
          title: string
          updated_at?: string
          video_name?: string | null
          video_path?: string | null
          video_url?: string
        }
        Update: {
          category?: string
          content?: string
          cover?: string
          description?: string
          duration?: number
          id?: string
          module_id?: string | null
          position?: number
          published?: boolean
          resources?: NonNullable<Json>
          title?: string
          updated_at?: string
          video_name?: string | null
          video_path?: string | null
          video_url?: string
        }
        Relationships: []
      }
      academy_materials: {
        Row: {
          data: NonNullable<Json>
          id: string
          position: number
          published: boolean
          title: string
        }
        ComputedFields: never
        Insert: {
          data?: NonNullable<Json>
          id: string
          position?: number
          published?: boolean
          title: string
        }
        Update: {
          data?: NonNullable<Json>
          id?: string
          position?: number
          published?: boolean
          title?: string
        }
        Relationships: []
      }
      academy_modules: {
        Row: {
          description: string
          id: string
          position: number
          published: boolean
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          description?: string
          id: string
          position?: number
          published?: boolean
          title: string
          updated_at?: string
        }
        Update: {
          description?: string
          id?: string
          position?: number
          published?: boolean
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      academy_quizzes: {
        Row: {
          data: NonNullable<Json>
          id: string
          position: number
          published: boolean
          title: string
        }
        ComputedFields: never
        Insert: {
          data?: NonNullable<Json>
          id: string
          position?: number
          published?: boolean
          title: string
        }
        Update: {
          data?: NonNullable<Json>
          id?: string
          position?: number
          published?: boolean
          title?: string
        }
        Relationships: []
      }
      lesson_schedules: {
        Row: {
          created_at: string
          format: string
          id: string
          lesson_date: string
          note: string
          payment_status: string
          phone: string
          start_time: string
          status: string
          student_id: string | null
          student_name: string
          student_user_id: string | null
          topic: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          format?: string
          id?: string
          lesson_date: string
          note?: string
          payment_status?: string
          phone?: string
          start_time: string
          status?: string
          student_id?: string | null
          student_name: string
          student_user_id?: string | null
          topic: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          format?: string
          id?: string
          lesson_date?: string
          note?: string
          payment_status?: string
          phone?: string
          start_time?: string
          status?: string
          student_id?: string | null
          student_name?: string
          student_user_id?: string | null
          topic?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "lesson_schedules_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      student_lessons: {
        Row: {
          created_at: string
          lesson_id: string
          student_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          lesson_id: string
          student_id: string
        }
        Update: {
          created_at?: string
          lesson_id?: string
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "student_lessons_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "academy_lessons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "student_lessons_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      student_materials: {
        Row: {
          created_at: string
          material_id: string
          student_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          material_id: string
          student_id: string
        }
        Update: {
          created_at?: string
          material_id?: string
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "student_materials_material_id_fkey"
            columns: ["material_id"]
            isOneToOne: false
            referencedRelation: "academy_materials"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "student_materials_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      students: {
        Row: {
          active: boolean
          created_at: string
          full_name: string
          id: string
          phone: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          full_name: string
          id?: string
          phone?: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          created_at?: string
          full_name?: string
          id?: string
          phone?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_academy_content: { Args: Record<PropertyKey, never>; Returns: Json }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_published_lesson_media: { Args: { _name: string }; Returns: boolean }
      list_student_accounts: {
        Args: Record<PropertyKey, never>
        Returns: {
          display_name: string
          email: string
          user_id: string
        }[]
      }
      save_academy_content: {
        Args: { _content: Json; _version: number }
        Returns: number
      }
      save_student: {
        Args: {
          _active: boolean
          _full_name: string
          _id: string
          _lesson_ids: string[]
          _material_ids: string[]
          _phone: string
        }
        Returns: string
      }
    }
    Enums: {
      app_role: "admin" | "user"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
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
      app_role: ["admin", "user"],
    },
  },
} as const
