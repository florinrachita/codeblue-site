// Generated from the Supabase project's database schema. Regenerate after changing the
// schema (Supabase CLI: `supabase gen types typescript`), don't edit by hand.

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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      admins: {
        Row: {
          created_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          user_id?: string
        }
        Relationships: []
      }
      participants: {
        Row: {
          full_name: string
          id: string
          phone: string
          position: number
          program: string
          registration_id: string
          university: string
        }
        ComputedFields: never
        Insert: {
          full_name: string
          id?: string
          phone: string
          position: number
          program: string
          registration_id: string
          university: string
        }
        Update: {
          full_name?: string
          id?: string
          phone?: string
          position?: number
          program?: string
          registration_id?: string
          university?: string
        }
        Relationships: [
          {
            foreignKeyName: "participants_registration_id_fkey"
            columns: ["registration_id"]
            isOneToOne: false
            referencedRelation: "registrations"
            referencedColumns: ["id"]
          },
        ]
      }
      registrations: {
        Row: {
          consent_at: string
          created_at: string
          id: string
          team_name: string
        }
        ComputedFields: never
        Insert: {
          consent_at?: string
          created_at?: string
          id?: string
          team_name: string
        }
        Update: {
          consent_at?: string
          created_at?: string
          id?: string
          team_name?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      submit_registration: {
        Args: { p_members: Json; p_team_name: string }
        Returns: string
      }
      update_registration: {
        Args: { p_id: string; p_members: Json; p_team_name: string }
        Returns: undefined
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}
