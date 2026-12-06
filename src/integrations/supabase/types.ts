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
      pilot_shake_options: {
        Row: { id: string; name: string; price: number }
        Insert: never
        Update: never
        Relationships: []
      }
      pilot_catalog: {
        Row: {
          id: boolean
          shake_price: number
          weekly_price: number | null
          weekly_terms: string | null
          accepting_orders: boolean
        }
        Insert: never
        Update: never
        Relationships: []
      }
      pilot_orders: {
        Row: {
          id: string
          customer_id: string
          request_id: string
          plan: "one-time" | "weekly"
          shake_name: string | null
          price: number
          weekly_terms: string | null
          status: "placed" | "confirmed" | "completed" | "cancelled"
          created_at: string
        }
        Insert: never
        Update: never
        Relationships: []
      }
      admin_users: {
        Row: {
          created_at: string
          user_id: string
        }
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
      customer_order_items: {
        Row: {
          created_at: string
          id: string
          order_id: string
          product_id: string
          quantity: number
          unit_price_max: number
          unit_price_min: number
        }
        Insert: {
          created_at?: string
          id?: string
          order_id: string
          product_id: string
          quantity: number
          unit_price_max: number
          unit_price_min: number
        }
        Update: {
          created_at?: string
          id?: string
          order_id?: string
          product_id?: string
          quantity?: number
          unit_price_max?: number
          unit_price_min?: number
        }
        Relationships: [
          {
            foreignKeyName: "customer_order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "customer_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      customer_orders: {
        Row: {
          created_at: string
          delivery_location: string
          delivery_name: string
          delivery_phone: string
          id: string
          payment_method: string
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          delivery_location: string
          delivery_name: string
          delivery_phone: string
          id?: string
          payment_method?: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          delivery_location?: string
          delivery_name?: string
          delivery_phone?: string
          id?: string
          payment_method?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "customer_orders_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "customer_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      customer_profiles: {
        Row: {
          created_at: string
          full_name: string
          id: string
          phone: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          full_name?: string
          id: string
          phone?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          full_name?: string
          id?: string
          phone?: string
          updated_at?: string
        }
        Relationships: []
      }
      customer_subscriptions: {
        Row: {
          bottles_per_month: number
          created_at: string
          delivery_location: string
          delivery_name: string
          delivery_phone: string
          id: string
          payment_method: string
          plan_type: string
          product_id: string
          status: string
          unit_price: number
          updated_at: string
          user_id: string
        }
        Insert: {
          bottles_per_month: number
          created_at?: string
          delivery_location: string
          delivery_name: string
          delivery_phone: string
          id?: string
          payment_method?: string
          plan_type: string
          product_id?: string
          status?: string
          unit_price?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          bottles_per_month?: number
          created_at?: string
          delivery_location?: string
          delivery_name?: string
          delivery_phone?: string
          id?: string
          payment_method?: string
          plan_type?: string
          product_id?: string
          status?: string
          unit_price?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "customer_subscriptions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "customer_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      pilot_interest_contacts: {
        Row: {
          consent_text_version: string
          contact_consent: boolean
          contact_source: string
          created_at: string
          email: string | null
          id: string
          updated_at: string
          whatsapp_number: string | null
        }
        Insert: {
          consent_text_version?: string
          contact_consent: boolean
          contact_source?: string
          created_at?: string
          email?: string | null
          id?: string
          updated_at?: string
          whatsapp_number?: string | null
        }
        Update: {
          consent_text_version?: string
          contact_consent?: boolean
          contact_source?: string
          created_at?: string
          email?: string | null
          id?: string
          updated_at?: string
          whatsapp_number?: string | null
        }
        Relationships: []
      }
      prototype_events: {
        Row: {
          anonymous_session_id: string
          created_at: string
          event_name: string
          id: string
          product_id: string | null
          prototype_version: string
          updated_at: string
        }
        Insert: {
          anonymous_session_id: string
          created_at?: string
          event_name: string
          id?: string
          product_id?: string | null
          prototype_version?: string
          updated_at?: string
        }
        Update: {
          anonymous_session_id?: string
          created_at?: string
          event_name?: string
          id?: string
          product_id?: string | null
          prototype_version?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      validation_responses: {
        Row: {
          acceptable_deposit_preference: string | null
          acceptable_price_band: string
          created_at: string
          current_protein_method: string[]
          id: string
          intended_purchase_frequency: string | null
          main_barriers: string[]
          main_reason: string | null
          participant_type: string
          pickup_preference: string | null
          pilot_contact_interest: string | null
          preferred_product: string
          preferred_purchase_model: string
          prototype_version: string
          purchase_likelihood_650: string
          research_source: string | null
          reusable_shaker_concern: string | null
          reusable_shaker_interest: string
          trust_requirements: string[]
          updated_at: string
          workout_frequency: string
        }
        Insert: {
          acceptable_deposit_preference?: string | null
          acceptable_price_band: string
          created_at?: string
          current_protein_method: string[]
          id?: string
          intended_purchase_frequency?: string | null
          main_barriers: string[]
          main_reason?: string | null
          participant_type: string
          pickup_preference?: string | null
          pilot_contact_interest?: string | null
          preferred_product: string
          preferred_purchase_model: string
          prototype_version?: string
          purchase_likelihood_650: string
          research_source?: string | null
          reusable_shaker_concern?: string | null
          reusable_shaker_interest: string
          trust_requirements: string[]
          updated_at?: string
          workout_frequency: string
        }
        Update: {
          acceptable_deposit_preference?: string | null
          acceptable_price_band?: string
          created_at?: string
          current_protein_method?: string[]
          id?: string
          intended_purchase_frequency?: string | null
          main_barriers?: string[]
          main_reason?: string | null
          participant_type?: string
          pickup_preference?: string | null
          pilot_contact_interest?: string | null
          preferred_product?: string
          preferred_purchase_model?: string
          prototype_version?: string
          purchase_likelihood_650?: string
          research_source?: string | null
          reusable_shaker_concern?: string | null
          reusable_shaker_interest?: string
          trust_requirements?: string[]
          updated_at?: string
          workout_frequency?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      save_pilot_shake_option: {
        Args: { option_id: string | null; option_name: string; option_price: number }
        Returns: undefined
      }
      place_pilot_shake_order: {
        Args: { option_id: string; shown_name: string; shown_price: number; client_request_id: string }
        Returns: string
      }
      save_pilot_catalog: {
        Args: { single_price: number; plan_price: number | null; plan_terms: string | null; is_open: boolean }
        Returns: undefined
      }
      place_pilot_order: {
        Args: { selected_plan: string; shown_price: number; shown_terms: string | null; client_request_id: string }
        Returns: string
      }
      update_pilot_order_status: {
        Args: { order_id: string; old_status: string; new_status: string }
        Returns: undefined
      }
      create_customer_order: {
        Args: {
          p_delivery_location: string
          p_delivery_name: string
          p_delivery_phone: string
          p_items: Json
        }
        Returns: string
      }
      create_customer_order_with_payment: {
        Args: {
          p_delivery_location: string
          p_delivery_name: string
          p_delivery_phone: string
          p_items: Json
          p_payment_method: string
        }
        Returns: string
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_admin: { Args: never; Returns: boolean }
      request_customer_subscription: {
        Args: {
          p_bottles_per_month: number
          p_delivery_location: string
          p_delivery_name: string
          p_delivery_phone: string
          p_plan_type: string
        }
        Returns: string
      }
      request_customer_subscription_with_payment:
        | {
            Args: {
              p_bottles_per_month: number
              p_delivery_location: string
              p_delivery_name: string
              p_delivery_phone: string
              p_payment_method: string
              p_plan_type: string
            }
            Returns: string
          }
        | {
            Args: {
              p_bottles_per_month: number
              p_delivery_location: string
              p_delivery_name: string
              p_delivery_phone: string
              p_payment_method: string
              p_plan_type: string
              p_product_id: string
            }
            Returns: string
          }
      text_array_max_len: { Args: { a: string[]; n: number }; Returns: boolean }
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
