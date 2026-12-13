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
        Relationships: [{ foreignKeyName: "addresses_user_id_fkey"; columns: ["user_id"]; isOneToOne: false; referencedRelation: "profiles"; referencedColumns: ["id"] }]
      }
      brands: {
        Row: {
          cashback_pct: number
          city: string | null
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
          slug: string
          status: Database["public"]["Enums"]["brand_status"]
          updated_at: string
          website_url: string | null
        }
        Insert: {
          cashback_pct?: number
          city?: string | null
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
          slug: string
          status?: Database["public"]["Enums"]["brand_status"]
          updated_at?: string
          website_url?: string | null
        }
        Update: {
          cashback_pct?: number
          city?: string | null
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
          slug?: string
          status?: Database["public"]["Enums"]["brand_status"]
          updated_at?: string
          website_url?: string | null
        }
        Relationships: [{ foreignKeyName: "brands_owner_id_fkey"; columns: ["owner_id"]; isOneToOne: false; referencedRelation: "profiles"; referencedColumns: ["id"] }]
      }
      cart_items: {
        Row: { created_at: string; id: string; quantity: number; user_id: string; variant_id: string }
        Insert: { created_at?: string; id?: string; quantity?: number; user_id: string; variant_id: string }
        Update: { created_at?: string; id?: string; quantity?: number; user_id?: string; variant_id?: string }
        Relationships: [
          { foreignKeyName: "cart_items_user_id_fkey"; columns: ["user_id"]; isOneToOne: false; referencedRelation: "profiles"; referencedColumns: ["id"] },
          { foreignKeyName: "cart_items_variant_id_fkey"; columns: ["variant_id"]; isOneToOne: false; referencedRelation: "product_variants"; referencedColumns: ["id"] },
        ]
      }
      categories: {
        Row: { created_at: string; id: string; image_url: string | null; name: string; parent_id: string | null; slug: string; sort_order: number }
        Insert: { created_at?: string; id?: string; image_url?: string | null; name: string; parent_id?: string | null; slug: string; sort_order?: number }
        Update: { created_at?: string; id?: string; image_url?: string | null; name?: string; parent_id?: string | null; slug?: string; sort_order?: number }
        Relationships: [{ foreignKeyName: "categories_parent_id_fkey"; columns: ["parent_id"]; isOneToOne: false; referencedRelation: "categories"; referencedColumns: ["id"] }]
      }
      order_items: {
        Row: { brand_id: string; id: string; order_id: string; product_snapshot: NonNullable<Json>; quantity: number; unit_price_pkr: number; variant_id: string }
        Insert: { brand_id: string; id?: string; order_id: string; product_snapshot: NonNullable<Json>; quantity: number; unit_price_pkr: number; variant_id: string }
        Update: { brand_id?: string; id?: string; order_id?: string; product_snapshot?: NonNullable<Json>; quantity?: number; unit_price_pkr?: number; variant_id?: string }
        Relationships: [
          { foreignKeyName: "order_items_brand_id_fkey"; columns: ["brand_id"]; isOneToOne: false; referencedRelation: "brands"; referencedColumns: ["id"] },
          { foreignKeyName: "order_items_order_id_fkey"; columns: ["order_id"]; isOneToOne: false; referencedRelation: "orders"; referencedColumns: ["id"] },
          { foreignKeyName: "order_items_variant_id_fkey"; columns: ["variant_id"]; isOneToOne: false; referencedRelation: "product_variants"; referencedColumns: ["id"] },
        ]
      }
      orders: {
        Row: { created_at: string; discount_pkr: number; id: string; notes: string | null; payment_status: Database["public"]["Enums"]["payment_status"]; shipping_address: NonNullable<Json>; shipping_pkr: number; status: Database["public"]["Enums"]["order_status"]; subtotal_pkr: number; total_pkr: number; updated_at: string; user_id: string }
        Insert: { created_at?: string; discount_pkr?: number; id?: string; notes?: string | null; payment_status?: Database["public"]["Enums"]["payment_status"]; shipping_address: NonNullable<Json>; shipping_pkr?: number; status?: Database["public"]["Enums"]["order_status"]; subtotal_pkr: number; total_pkr: number; updated_at?: string; user_id: string }
        Update: { created_at?: string; discount_pkr?: number; id?: string; notes?: string | null; payment_status?: Database["public"]["Enums"]["payment_status"]; shipping_address?: NonNullable<Json>; shipping_pkr?: number; status?: Database["public"]["Enums"]["order_status"]; subtotal_pkr?: number; total_pkr?: number; updated_at?: string; user_id?: string }
        Relationships: [{ foreignKeyName: "orders_user_id_fkey"; columns: ["user_id"]; isOneToOne: false; referencedRelation: "profiles"; referencedColumns: ["id"] }]
      }
      product_variants: {
        Row: { color: string | null; color_hex: string | null; compare_price_pkr: number | null; created_at: string; id: string; is_default: boolean; price_pkr: number; product_id: string; size: string | null; sku: string | null; stock: number }
        Insert: { color?: string | null; color_hex?: string | null; compare_price_pkr?: number | null; created_at?: string; id?: string; is_default?: boolean; price_pkr: number; product_id: string; size?: string | null; sku?: string | null; stock?: number }
        Update: { color?: string | null; color_hex?: string | null; compare_price_pkr?: number | null; created_at?: string; id?: string; is_default?: boolean; price_pkr?: number; product_id?: string; size?: string | null; sku?: string | null; stock?: number }
        Relationships: [{ foreignKeyName: "product_variants_product_id_fkey"; columns: ["product_id"]; isOneToOne: false; referencedRelation: "products"; referencedColumns: ["id"] }]
      }
      products: {
        Row: { brand_id: string; category_id: string | null; created_at: string; description: string | null; id: string; images: string[]; name: string; status: Database["public"]["Enums"]["product_status"]; tags: string[]; updated_at: string }
        Insert: { brand_id: string; category_id?: string | null; created_at?: string; description?: string | null; id?: string; images?: string[]; name: string; status?: Database["public"]["Enums"]["product_status"]; tags?: string[]; updated_at?: string }
        Update: { brand_id?: string; category_id?: string | null; created_at?: string; description?: string | null; id?: string; images?: string[]; name?: string; status?: Database["public"]["Enums"]["product_status"]; tags?: string[]; updated_at?: string }
        Relationships: [
          { foreignKeyName: "products_brand_id_fkey"; columns: ["brand_id"]; isOneToOne: false; referencedRelation: "brands"; referencedColumns: ["id"] },
          { foreignKeyName: "products_category_id_fkey"; columns: ["category_id"]; isOneToOne: false; referencedRelation: "categories"; referencedColumns: ["id"] },
        ]
      }
      profiles: {
        Row: { avatar_url: string | null; created_at: string; full_name: string | null; id: string; phone: string | null; role: Database["public"]["Enums"]["user_role"]; updated_at: string }
        Insert: { avatar_url?: string | null; created_at?: string; full_name?: string | null; id: string; phone?: string | null; role?: Database["public"]["Enums"]["user_role"]; updated_at?: string }
        Update: { avatar_url?: string | null; created_at?: string; full_name?: string | null; id?: string; phone?: string | null; role?: Database["public"]["Enums"]["user_role"]; updated_at?: string }
        Relationships: []
      }
      wishlists: {
        Row: { created_at: string; product_id: string; user_id: string }
        Insert: { created_at?: string; product_id: string; user_id: string }
        Update: { created_at?: string; product_id?: string; user_id?: string }
        Relationships: [
          { foreignKeyName: "wishlists_product_id_fkey"; columns: ["product_id"]; isOneToOne: false; referencedRelation: "products"; referencedColumns: ["id"] },
          { foreignKeyName: "wishlists_user_id_fkey"; columns: ["user_id"]; isOneToOne: false; referencedRelation: "profiles"; referencedColumns: ["id"] },
        ]
      }
      shopify_sessions: {
        Row: { id: string; shop: string; access_token: string; scope: string; brand_id: string | null; installed_at: string; updated_at: string }
        Insert: { id?: string; shop: string; access_token: string; scope: string; brand_id?: string | null; installed_at?: string; updated_at?: string }
        Update: { id?: string; shop?: string; access_token?: string; scope?: string; brand_id?: string | null; installed_at?: string; updated_at?: string }
        Relationships: [
          { foreignKeyName: "shopify_sessions_brand_id_fkey"; columns: ["brand_id"]; isOneToOne: false; referencedRelation: "brands"; referencedColumns: ["id"] }
        ]
      }
    }
    Views: { [_ in never]: never }
    Functions: {
      is_brand_admin: { Args: { brand_uuid: string }; Returns: boolean }
      is_superadmin: { Args: Record<PropertyKey, never>; Returns: boolean }
    }
    Enums: {
      address_type: "home" | "office" | "other"
      brand_status: "pending" | "approved" | "suspended"
      order_status: "pending" | "confirmed" | "processing" | "shipped" | "delivered" | "cancelled" | "refunded"
      payment_status: "pending" | "paid" | "failed" | "refunded"
      pk_province: "Punjab" | "Sindh" | "KPK" | "Balochistan" | "AJK" | "Gilgit-Baltistan" | "ICT"
      product_status: "draft" | "active" | "archived"
      user_role: "customer" | "brand_admin" | "staff" | "superadmin"
    }
    CompositeTypes: { [_ in never]: never }
  }
}

type PublicSchema = Database["public"]
type PublicTables = PublicSchema["Tables"]

export type Tables<T extends keyof PublicTables> = PublicTables[T]["Row"]
export type TablesInsert<T extends keyof PublicTables> = PublicTables[T]["Insert"]
export type TablesUpdate<T extends keyof PublicTables> = PublicTables[T]["Update"]
export type Enums<T extends keyof PublicSchema["Enums"]> = PublicSchema["Enums"][T]

// Convenience row types
export type Profile        = Tables<"profiles">
export type Brand          = Tables<"brands">
export type Category       = Tables<"categories">
export type Product        = Tables<"products">
export type ProductVariant = Tables<"product_variants">
export type Order          = Tables<"orders">
export type OrderItem      = Tables<"order_items">
export type Address        = Tables<"addresses">
export type WishlistEntry  = Tables<"wishlists">
export type CartItem       = Tables<"cart_items">

export type UserRole      = Enums<"user_role">
export type BrandStatus   = Enums<"brand_status">
export type ProductStatus = Enums<"product_status">
export type OrderStatus   = Enums<"order_status">
export type PaymentStatus = Enums<"payment_status">
export type PkProvince    = Enums<"pk_province">
export type AddressType   = Enums<"address_type">

export const Constants = {
  public: {
    Enums: {
      address_type:   ["home", "office", "other"],
      brand_status:   ["pending", "approved", "suspended"],
      order_status:   ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled", "refunded"],
      payment_status: ["pending", "paid", "failed", "refunded"],
      pk_province:    ["Punjab", "Sindh", "KPK", "Balochistan", "AJK", "Gilgit-Baltistan", "ICT"],
      product_status: ["draft", "active", "archived"],
      user_role:      ["customer", "brand_admin", "staff", "superadmin"],
    },
  },
} as const
