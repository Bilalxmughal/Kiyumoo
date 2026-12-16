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
      addresses: {
        Row: {
          city: string
          created_at: string
          full_name: string
          id: string
          is_default: boolean
          label: Database["public"]["Enums"]["address_type"]
          line1: string
          line2: string | null
          phone: string
          postal_code: string | null
          province: Database["public"]["Enums"]["pk_province"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          city: string
          created_at?: string
          full_name: string
          id?: string
          is_default?: boolean
          label?: Database["public"]["Enums"]["address_type"]
          line1: string
          line2?: string | null
          phone: string
          postal_code?: string | null
          province: Database["public"]["Enums"]["pk_province"]
          user_id: string
        }
        Update: {
          city?: string
          created_at?: string
          full_name?: string
          id?: string
          is_default?: boolean
          label?: Database["public"]["Enums"]["address_type"]
          line1?: string
          line2?: string | null
          phone?: string
          postal_code?: string | null
          province?: Database["public"]["Enums"]["pk_province"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "addresses_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      admin_audit_log: {
        Row: {
          action: string
          actor_id: string | null
          changes: NonNullable<Json>
          created_at: string
          id: number
          record_id: string | null
          table_name: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          changes: NonNullable<Json>
          created_at?: string
          id?: never
          record_id?: string | null
          table_name: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          changes?: NonNullable<Json>
          created_at?: string
          id?: never
          record_id?: string | null
          table_name?: string
        }
        Relationships: []
      }
      admin_members: {
        Row: {
          created_at: string
          role_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          role_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          role_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "admin_members_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "admin_roles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "admin_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      admin_roles: {
        Row: {
          created_at: string
          description: string | null
          id: string
          name: string
          permissions: string[]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          name: string
          permissions?: string[]
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          permissions?: string[]
          updated_at?: string
        }
        Relationships: []
      }
      brands: {
        Row: {
          cashback_pct: number
          city: string | null
          contact_email: string | null
          cover_url: string | null
          created_at: string
          description: string | null
          id: string
          instagram_url: string | null
          is_verified: boolean
          logo_url: string | null
          name: string
          owner_id: string | null
          province: Database["public"]["Enums"]["pk_province"] | null
          shopify_domain: string | null
          slug: string
          status: Database["public"]["Enums"]["brand_status"]
          updated_at: string
          website_url: string | null
        }
        ComputedFields: never
        Insert: {
          cashback_pct?: number
          city?: string | null
          contact_email?: string | null
          cover_url?: string | null
          created_at?: string
          description?: string | null
          id?: string
          instagram_url?: string | null
          is_verified?: boolean
          logo_url?: string | null
          name: string
          owner_id?: string | null
          province?: Database["public"]["Enums"]["pk_province"] | null
          shopify_domain?: string | null
          slug: string
          status?: Database["public"]["Enums"]["brand_status"]
          updated_at?: string
          website_url?: string | null
        }
        Update: {
          cashback_pct?: number
          city?: string | null
          contact_email?: string | null
          cover_url?: string | null
          created_at?: string
          description?: string | null
          id?: string
          instagram_url?: string | null
          is_verified?: boolean
          logo_url?: string | null
          name?: string
          owner_id?: string | null
          province?: Database["public"]["Enums"]["pk_province"] | null
          shopify_domain?: string | null
          slug?: string
          status?: Database["public"]["Enums"]["brand_status"]
          updated_at?: string
          website_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "brands_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      cart_items: {
        Row: {
          created_at: string
          id: string
          quantity: number
          user_id: string
          variant_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          quantity?: number
          user_id: string
          variant_id: string
        }
        Update: {
          created_at?: string
          id?: string
          quantity?: number
          user_id?: string
          variant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cart_items_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cart_items_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      categories: {
        Row: {
          created_at: string
          id: string
          image_url: string | null
          name: string
          parent_id: string | null
          slug: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          image_url?: string | null
          name: string
          parent_id?: string | null
          slug: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          id?: string
          image_url?: string | null
          name?: string
          parent_id?: string | null
          slug?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "categories_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      cms_items: {
        Row: {
          body: string | null
          created_at: string
          deep_link: string | null
          ends_at: string | null
          id: string
          image_url: string | null
          kind: string
          sort_order: number
          starts_at: string | null
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          created_at?: string
          deep_link?: string | null
          ends_at?: string | null
          id?: string
          image_url?: string | null
          kind: string
          sort_order?: number
          starts_at?: string | null
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          body?: string | null
          created_at?: string
          deep_link?: string | null
          ends_at?: string | null
          id?: string
          image_url?: string | null
          kind?: string
          sort_order?: number
          starts_at?: string | null
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      merchant_applications: {
        Row: {
          applicant_id: string
          brand_id: string | null
          brand_name: string
          city: string | null
          created_at: string
          description: string | null
          id: string
          instagram_url: string | null
          logo_url: string | null
          province: Database["public"]["Enums"]["pk_province"] | null
          reviewed_at: string | null
          reviewer_id: string | null
          reviewer_note: string | null
          shopify_domain: string | null
          status: Database["public"]["Enums"]["application_status"]
          updated_at: string
          website_url: string | null
        }
        ComputedFields: never
        Insert: {
          applicant_id: string
          brand_id?: string | null
          brand_name: string
          city?: string | null
          created_at?: string
          description?: string | null
          id?: string
          instagram_url?: string | null
          logo_url?: string | null
          province?: Database["public"]["Enums"]["pk_province"] | null
          reviewed_at?: string | null
          reviewer_id?: string | null
          reviewer_note?: string | null
          shopify_domain?: string | null
          status?: Database["public"]["Enums"]["application_status"]
          updated_at?: string
          website_url?: string | null
        }
        Update: {
          applicant_id?: string
          brand_id?: string | null
          brand_name?: string
          city?: string | null
          created_at?: string
          description?: string | null
          id?: string
          instagram_url?: string | null
          logo_url?: string | null
          province?: Database["public"]["Enums"]["pk_province"] | null
          reviewed_at?: string | null
          reviewer_id?: string | null
          reviewer_note?: string | null
          shopify_domain?: string | null
          status?: Database["public"]["Enums"]["application_status"]
          updated_at?: string
          website_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "merchant_applications_applicant_id_fkey"
            columns: ["applicant_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "merchant_applications_brand_id_fkey"
            columns: ["brand_id"]
            isOneToOne: false
            referencedRelation: "brands"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "merchant_applications_reviewer_id_fkey"
            columns: ["reviewer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      order_items: {
        Row: {
          brand_id: string
          id: string
          order_id: string
          product_snapshot: NonNullable<Json>
          quantity: number
          unit_price_pkr: number
          variant_id: string
        }
        ComputedFields: never
        Insert: {
          brand_id: string
          id?: string
          order_id: string
          product_snapshot: NonNullable<Json>
          quantity: number
          unit_price_pkr: number
          variant_id: string
        }
        Update: {
          brand_id?: string
          id?: string
          order_id?: string
          product_snapshot?: NonNullable<Json>
          quantity?: number
          unit_price_pkr?: number
          variant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_items_brand_id_fkey"
            columns: ["brand_id"]
            isOneToOne: false
            referencedRelation: "brands"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          created_at: string
          discount_pkr: number
          id: string
          notes: string | null
          payment_status: Database["public"]["Enums"]["payment_status"]
          shipping_address: NonNullable<Json>
          shipping_pkr: number
          status: Database["public"]["Enums"]["order_status"]
          subtotal_pkr: number
          total_pkr: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          discount_pkr?: number
          id?: string
          notes?: string | null
          payment_status?: Database["public"]["Enums"]["payment_status"]
          shipping_address: NonNullable<Json>
          shipping_pkr?: number
          status?: Database["public"]["Enums"]["order_status"]
          subtotal_pkr: number
          total_pkr: number
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          discount_pkr?: number
          id?: string
          notes?: string | null
          payment_status?: Database["public"]["Enums"]["payment_status"]
          shipping_address?: NonNullable<Json>
          shipping_pkr?: number
          status?: Database["public"]["Enums"]["order_status"]
          subtotal_pkr?: number
          total_pkr?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "orders_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      product_variants: {
        Row: {
          color: string | null
          color_hex: string | null
          compare_price_pkr: number | null
          created_at: string
          external_variant_id: string | null
          id: string
          inventory_item_id: string | null
          is_default: boolean
          price_pkr: number
          product_id: string
          size: string | null
          sku: string | null
          stock: number
        }
        ComputedFields: never
        Insert: {
          color?: string | null
          color_hex?: string | null
          compare_price_pkr?: number | null
          created_at?: string
          external_variant_id?: string | null
          id?: string
          inventory_item_id?: string | null
          is_default?: boolean
          price_pkr: number
          product_id: string
          size?: string | null
          sku?: string | null
          stock?: number
        }
        Update: {
          color?: string | null
          color_hex?: string | null
          compare_price_pkr?: number | null
          created_at?: string
          external_variant_id?: string | null
          id?: string
          inventory_item_id?: string | null
          is_default?: boolean
          price_pkr?: number
          product_id?: string
          size?: string | null
          sku?: string | null
          stock?: number
        }
        Relationships: [
          {
            foreignKeyName: "product_variants_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          admin_hidden: boolean
          brand_id: string
          category_id: string | null
          created_at: string
          default_price_pkr: number
          description: string | null
          external_product_id: string | null
          id: string
          images: string[]
          name: string
          shopify_updated_at: string | null
          status: Database["public"]["Enums"]["product_status"]
          tags: string[]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admin_hidden?: boolean
          brand_id: string
          category_id?: string | null
          created_at?: string
          default_price_pkr?: number
          description?: string | null
          external_product_id?: string | null
          id?: string
          images?: string[]
          name: string
          shopify_updated_at?: string | null
          status?: Database["public"]["Enums"]["product_status"]
          tags?: string[]
          updated_at?: string
        }
        Update: {
          admin_hidden?: boolean
          brand_id?: string
          category_id?: string | null
          created_at?: string
          default_price_pkr?: number
          description?: string | null
          external_product_id?: string | null
          id?: string
          images?: string[]
          name?: string
          shopify_updated_at?: string | null
          status?: Database["public"]["Enums"]["product_status"]
          tags?: string[]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "products_brand_id_fkey"
            columns: ["brand_id"]
            isOneToOne: false
            referencedRelation: "brands"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          full_name: string | null
          id: string
          phone: string | null
          role: Database["public"]["Enums"]["user_role"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id: string
          phone?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          phone?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          updated_at?: string
        }
        Relationships: []
      }
      shopify_sessions: {
        Row: {
          access_token: string
          brand_id: string | null
          id: string
          installed_at: string
          scope: string
          shop: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          access_token: string
          brand_id?: string | null
          id?: string
          installed_at?: string
          scope: string
          shop: string
          updated_at?: string
        }
        Update: {
          access_token?: string
          brand_id?: string | null
          id?: string
          installed_at?: string
          scope?: string
          shop?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "shopify_sessions_brand_id_fkey"
            columns: ["brand_id"]
            isOneToOne: false
            referencedRelation: "brands"
            referencedColumns: ["id"]
          },
        ]
      }
      webhook_inbox: {
        Row: {
          error: string | null
          id: string
          idempotency_key: string
          payload: NonNullable<Json>
          processed_at: string | null
          received_at: string
          shop: string | null
          source: string
          status: string
          topic: string
        }
        ComputedFields: never
        Insert: {
          error?: string | null
          id?: string
          idempotency_key: string
          payload: NonNullable<Json>
          processed_at?: string | null
          received_at?: string
          shop?: string | null
          source: string
          status?: string
          topic: string
        }
        Update: {
          error?: string | null
          id?: string
          idempotency_key?: string
          payload?: NonNullable<Json>
          processed_at?: string | null
          received_at?: string
          shop?: string | null
          source?: string
          status?: string
          topic?: string
        }
        Relationships: []
      }
      wishlists: {
        Row: {
          created_at: string
          product_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          product_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          product_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wishlists_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wishlists_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_dashboard_stats: { Args: Record<PropertyKey, never>; Returns: Json }
      has_permission: { Args: { perm: string }; Returns: boolean }
      is_brand_admin: { Args: { brand_uuid: string }; Returns: boolean }
      is_superadmin: { Args: Record<PropertyKey, never>; Returns: boolean }
      my_admin_access: { Args: Record<PropertyKey, never>; Returns: Json }
      show_limit: { Args: Record<PropertyKey, never>; Returns: number }
      show_trgm: { Args: { "": string }; Returns: string[] }
    }
    Enums: {
      address_type: "home" | "office" | "other"
      application_status: "pending" | "approved" | "rejected" | "withdrawn"
      brand_status: "pending" | "approved" | "suspended"
      order_status:
        | "pending"
        | "confirmed"
        | "processing"
        | "shipped"
        | "delivered"
        | "cancelled"
        | "refunded"
      payment_status: "pending" | "paid" | "failed" | "refunded"
      pk_province:
        | "Punjab"
        | "Sindh"
        | "KPK"
        | "Balochistan"
        | "AJK"
        | "Gilgit-Baltistan"
        | "ICT"
      product_status: "draft" | "active" | "archived"
      user_role: "customer" | "brand_admin" | "staff" | "superadmin"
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
      address_type: ["home", "office", "other"],
      application_status: ["pending", "approved", "rejected", "withdrawn"],
      brand_status: ["pending", "approved", "suspended"],
      order_status: [
        "pending",
        "confirmed",
        "processing",
        "shipped",
        "delivered",
        "cancelled",
        "refunded",
      ],
      payment_status: ["pending", "paid", "failed", "refunded"],
      pk_province: [
        "Punjab",
        "Sindh",
        "KPK",
        "Balochistan",
        "AJK",
        "Gilgit-Baltistan",
        "ICT",
      ],
      product_status: ["draft", "active", "archived"],
      user_role: ["customer", "brand_admin", "staff", "superadmin"],
    },
  },
} as const
