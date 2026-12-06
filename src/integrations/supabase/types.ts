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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      admin_audit_log: {
        Row: {
          action: string
          actor_email: string | null
          actor_id: string | null
          created_at: string
          id: string
          payload: NonNullable<Json>
          target_id: string | null
          target_table: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_email?: string | null
          actor_id?: string | null
          created_at?: string
          id?: string
          payload?: NonNullable<Json>
          target_id?: string | null
          target_table?: string | null
        }
        Update: {
          action?: string
          actor_email?: string | null
          actor_id?: string | null
          created_at?: string
          id?: string
          payload?: NonNullable<Json>
          target_id?: string | null
          target_table?: string | null
        }
        Relationships: []
      }
      admin_notifications: {
        Row: {
          body: string | null
          created_at: string
          id: string
          metadata: NonNullable<Json>
          read: boolean
          severity: string
          title: string
          type: string
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          created_at?: string
          id?: string
          metadata?: NonNullable<Json>
          read?: boolean
          severity?: string
          title: string
          type: string
        }
        Update: {
          body?: string | null
          created_at?: string
          id?: string
          metadata?: NonNullable<Json>
          read?: boolean
          severity?: string
          title?: string
          type?: string
        }
        Relationships: []
      }
      ai_reports: {
        Row: {
          content: string
          created_at: string
          id: string
          kind: string
          metrics: NonNullable<Json>
          report_date: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          id?: string
          kind?: string
          metrics?: NonNullable<Json>
          report_date?: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          kind?: string
          metrics?: NonNullable<Json>
          report_date?: string
        }
        Relationships: []
      }
      announcements: {
        Row: {
          button_link: string | null
          button_text: string | null
          created_at: string
          created_by: string | null
          description: string
          email_error: string | null
          email_failed_count: number
          email_sent_count: number
          email_status: string
          emailed_at: string | null
          ends_at: string | null
          id: string
          image_url: string | null
          inapp_count: number
          placements: string[]
          priority: number
          send_email: boolean
          starts_at: string
          status: string
          target_games: string[]
          title: string
          type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          button_link?: string | null
          button_text?: string | null
          created_at?: string
          created_by?: string | null
          description?: string
          email_error?: string | null
          email_failed_count?: number
          email_sent_count?: number
          email_status?: string
          emailed_at?: string | null
          ends_at?: string | null
          id?: string
          image_url?: string | null
          inapp_count?: number
          placements?: string[]
          priority?: number
          send_email?: boolean
          starts_at?: string
          status?: string
          target_games?: string[]
          title: string
          type?: string
          updated_at?: string
        }
        Update: {
          button_link?: string | null
          button_text?: string | null
          created_at?: string
          created_by?: string | null
          description?: string
          email_error?: string | null
          email_failed_count?: number
          email_sent_count?: number
          email_status?: string
          emailed_at?: string | null
          ends_at?: string | null
          id?: string
          image_url?: string | null
          inapp_count?: number
          placements?: string[]
          priority?: number
          send_email?: boolean
          starts_at?: string
          status?: string
          target_games?: string[]
          title?: string
          type?: string
          updated_at?: string
        }
        Relationships: []
      }
      app_config: {
        Row: {
          key: string
          updated_at: string
          value: string
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          value: string
        }
        Update: {
          key?: string
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      assistant_chats: {
        Row: {
          answer: string
          created_at: string
          id: string
          question: string
          rating: number | null
          session_id: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          answer: string
          created_at?: string
          id?: string
          question: string
          rating?: number | null
          session_id?: string | null
          user_id?: string | null
        }
        Update: {
          answer?: string
          created_at?: string
          id?: string
          question?: string
          rating?: number | null
          session_id?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      assistant_faqs: {
        Row: {
          active: boolean
          answer: string
          category: string
          created_at: string
          id: string
          question: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          answer: string
          category?: string
          created_at?: string
          id?: string
          question: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          active?: boolean
          answer?: string
          category?: string
          created_at?: string
          id?: string
          question?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      assistant_settings: {
        Row: {
          enabled: boolean
          extra_instructions: string | null
          id: number
          supported_games: string[]
          updated_at: string
          welcome_message: string
        }
        ComputedFields: never
        Insert: {
          enabled?: boolean
          extra_instructions?: string | null
          id?: number
          supported_games?: string[]
          updated_at?: string
          welcome_message?: string
        }
        Update: {
          enabled?: boolean
          extra_instructions?: string | null
          id?: number
          supported_games?: string[]
          updated_at?: string
          welcome_message?: string
        }
        Relationships: []
      }
      assistant_thread_messages: {
        Row: {
          attachments: NonNullable<Json>
          content: string
          created_at: string
          id: string
          role: string
          sources: NonNullable<Json>
          thread_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          attachments?: NonNullable<Json>
          content: string
          created_at?: string
          id?: string
          role: string
          sources?: NonNullable<Json>
          thread_id: string
          user_id: string
        }
        Update: {
          attachments?: NonNullable<Json>
          content?: string
          created_at?: string
          id?: string
          role?: string
          sources?: NonNullable<Json>
          thread_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "assistant_thread_messages_thread_id_fkey"
            columns: ["thread_id"]
            isOneToOne: false
            referencedRelation: "assistant_threads"
            referencedColumns: ["id"]
          },
        ]
      }
      assistant_threads: {
        Row: {
          archived: boolean
          created_at: string
          id: string
          last_message: string | null
          last_message_at: string
          pinned: boolean
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          archived?: boolean
          created_at?: string
          id?: string
          last_message?: string | null
          last_message_at?: string
          pinned?: boolean
          title?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          archived?: boolean
          created_at?: string
          id?: string
          last_message?: string | null
          last_message_at?: string
          pinned?: boolean
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      banners: {
        Row: {
          active: boolean
          button_link: string | null
          button_text: string | null
          created_at: string
          ends_at: string | null
          id: string
          image_url: string
          priority: number
          starts_at: string
          subtitle: string
          target_game: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          button_link?: string | null
          button_text?: string | null
          created_at?: string
          ends_at?: string | null
          id?: string
          image_url: string
          priority?: number
          starts_at?: string
          subtitle?: string
          target_game?: string | null
          title?: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          button_link?: string | null
          button_text?: string | null
          created_at?: string
          ends_at?: string | null
          id?: string
          image_url?: string
          priority?: number
          starts_at?: string
          subtitle?: string
          target_game?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      catalog_products: {
        Row: {
          auto_pricing: boolean
          auto_status: boolean
          category: string | null
          category_id: string | null
          competitor_price_inr: number | null
          created_at: string
          description: string | null
          display_status: string
          featured: boolean
          id: string
          image_url: string | null
          low_stock_threshold: number
          min_safe_price_inr: number | null
          name: string | null
          price_inr: number
          product_slug: string
          product_type: string
          sort_order: number
          status: string
          stock: number
          stock_status: string
          supplier_cost_inr: number
          supplier_id: string | null
          supplier_name: string | null
          supplier_url: string | null
          tier_label: string
          updated_at: string
          visible: boolean
        }
        ComputedFields: never
        Insert: {
          auto_pricing?: boolean
          auto_status?: boolean
          category?: string | null
          category_id?: string | null
          competitor_price_inr?: number | null
          created_at?: string
          description?: string | null
          display_status?: string
          featured?: boolean
          id?: string
          image_url?: string | null
          low_stock_threshold?: number
          min_safe_price_inr?: number | null
          name?: string | null
          price_inr?: number
          product_slug: string
          product_type?: string
          sort_order?: number
          status?: string
          stock?: number
          stock_status?: string
          supplier_cost_inr?: number
          supplier_id?: string | null
          supplier_name?: string | null
          supplier_url?: string | null
          tier_label: string
          updated_at?: string
          visible?: boolean
        }
        Update: {
          auto_pricing?: boolean
          auto_status?: boolean
          category?: string | null
          category_id?: string | null
          competitor_price_inr?: number | null
          created_at?: string
          description?: string | null
          display_status?: string
          featured?: boolean
          id?: string
          image_url?: string | null
          low_stock_threshold?: number
          min_safe_price_inr?: number | null
          name?: string | null
          price_inr?: number
          product_slug?: string
          product_type?: string
          sort_order?: number
          status?: string
          stock?: number
          stock_status?: string
          supplier_cost_inr?: number
          supplier_id?: string | null
          supplier_name?: string | null
          supplier_url?: string | null
          tier_label?: string
          updated_at?: string
          visible?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "catalog_products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "product_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "catalog_products_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      consumed_payment_rrns: {
        Row: {
          amount_inr: number
          consumed_at: string
          event_id: string
          payment_target: string
          rrn_normalized: string
          target_id: string
        }
        ComputedFields: never
        Insert: {
          amount_inr: number
          consumed_at?: string
          event_id: string
          payment_target: string
          rrn_normalized: string
          target_id: string
        }
        Update: {
          amount_inr?: number
          consumed_at?: string
          event_id?: string
          payment_target?: string
          rrn_normalized?: string
          target_id?: string
        }
        Relationships: []
      }
      customer_flags: {
        Row: {
          ban_reason: string | null
          banned: boolean
          created_at: string
          internal_notes: string | null
          updated_at: string
          user_id: string
          vip_level: string
        }
        ComputedFields: never
        Insert: {
          ban_reason?: string | null
          banned?: boolean
          created_at?: string
          internal_notes?: string | null
          updated_at?: string
          user_id: string
          vip_level?: string
        }
        Update: {
          ban_reason?: string | null
          banned?: boolean
          created_at?: string
          internal_notes?: string | null
          updated_at?: string
          user_id?: string
          vip_level?: string
        }
        Relationships: []
      }
      email_events: {
        Row: {
          announcement_id: string | null
          client: string | null
          country: string | null
          created_at: string
          device: string | null
          email: string | null
          event: string
          id: string
          recipient_token: string | null
          url: string | null
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          announcement_id?: string | null
          client?: string | null
          country?: string | null
          created_at?: string
          device?: string | null
          email?: string | null
          event: string
          id?: string
          recipient_token?: string | null
          url?: string | null
          user_agent?: string | null
        }
        Update: {
          announcement_id?: string | null
          client?: string | null
          country?: string | null
          created_at?: string
          device?: string | null
          email?: string | null
          event?: string
          id?: string
          recipient_token?: string | null
          url?: string | null
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "email_events_announcement_id_fkey"
            columns: ["announcement_id"]
            isOneToOne: false
            referencedRelation: "announcements"
            referencedColumns: ["id"]
          },
        ]
      }
      email_recipients: {
        Row: {
          announcement_id: string | null
          created_at: string
          email: string
          error_message: string | null
          id: string
          message_id: string | null
          status: string
          template_name: string
          token: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          announcement_id?: string | null
          created_at?: string
          email: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          status?: string
          template_name?: string
          token: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          announcement_id?: string | null
          created_at?: string
          email?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          status?: string
          template_name?: string
          token?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "email_recipients_announcement_id_fkey"
            columns: ["announcement_id"]
            isOneToOne: false
            referencedRelation: "announcements"
            referencedColumns: ["id"]
          },
        ]
      }
      email_send_log: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          message_id: string | null
          metadata: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email?: string
          status?: string
          template_name?: string
        }
        Relationships: []
      }
      email_send_state: {
        Row: {
          auth_email_ttl_minutes: number
          batch_size: number
          id: number
          retry_after_until: string | null
          send_delay_ms: number
          transactional_email_ttl_minutes: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Update: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Relationships: []
      }
      email_unsubscribe_tokens: {
        Row: {
          created_at: string
          email: string
          id: string
          token: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          token: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: []
      }
      game_news: {
        Row: {
          category: string
          created_at: string
          game_slug: string
          id: string
          published_at: string
          source_url: string | null
          summary: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          game_slug: string
          id?: string
          published_at?: string
          source_url?: string | null
          summary?: string
          title: string
          updated_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          game_slug?: string
          id?: string
          published_at?: string
          source_url?: string | null
          summary?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      game_servers: {
        Row: {
          active: boolean
          created_at: string
          id: string
          label: string
          product_slug: string
          server_code: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          id?: string
          label: string
          product_slug: string
          server_code: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          active?: boolean
          created_at?: string
          id?: string
          label?: string
          product_slug?: string
          server_code?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      inventory_history: {
        Row: {
          actor_id: string | null
          catalog_product_id: string | null
          change: number
          created_at: string
          id: string
          new_stock: number | null
          note: string | null
          order_id: string | null
          reason: string
        }
        ComputedFields: never
        Insert: {
          actor_id?: string | null
          catalog_product_id?: string | null
          change: number
          created_at?: string
          id?: string
          new_stock?: number | null
          note?: string | null
          order_id?: string | null
          reason: string
        }
        Update: {
          actor_id?: string | null
          catalog_product_id?: string | null
          change?: number
          created_at?: string
          id?: string
          new_stock?: number | null
          note?: string | null
          order_id?: string | null
          reason?: string
        }
        Relationships: [
          {
            foreignKeyName: "inventory_history_catalog_product_id_fkey"
            columns: ["catalog_product_id"]
            isOneToOne: false
            referencedRelation: "catalog_products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_history_catalog_product_id_fkey"
            columns: ["catalog_product_id"]
            isOneToOne: false
            referencedRelation: "catalog_products_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_history_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_preferences: {
        Row: {
          announcements_enabled: boolean
          created_at: string
          email_enabled: boolean
          last_promo_email_at: string | null
          push_enabled: boolean
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          announcements_enabled?: boolean
          created_at?: string
          email_enabled?: boolean
          last_promo_email_at?: string | null
          push_enabled?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          announcements_enabled?: boolean
          created_at?: string
          email_enabled?: boolean
          last_promo_email_at?: string | null
          push_enabled?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          announcement_id: string | null
          body: string
          category: string
          created_at: string
          game_slug: string | null
          id: string
          image_url: string | null
          link: string | null
          read: boolean
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          announcement_id?: string | null
          body?: string
          category?: string
          created_at?: string
          game_slug?: string | null
          id?: string
          image_url?: string | null
          link?: string | null
          read?: boolean
          title: string
          user_id: string
        }
        Update: {
          announcement_id?: string | null
          body?: string
          category?: string
          created_at?: string
          game_slug?: string | null
          id?: string
          image_url?: string | null
          link?: string | null
          read?: boolean
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_announcement_id_fkey"
            columns: ["announcement_id"]
            isOneToOne: false
            referencedRelation: "announcements"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          admin_notes: string | null
          amount_inr: number | null
          amount_usd: number | null
          cashback_credited: boolean
          cashback_inr: number
          catalog_product_id: string | null
          completed_at: string | null
          coupon_code: string | null
          created_at: string
          currency: string
          customer_contact: string | null
          customer_email: string | null
          delivery_details: string | null
          discount_inr: number
          expired_at: string | null
          expires_at: string | null
          failed_at: string | null
          game_id: string | null
          id: string
          idempotency_key: string | null
          needs_review: boolean
          notes: string | null
          order_code: string
          payment_method: string | null
          payment_status: string
          player_name: string | null
          processing_at: string | null
          product_name: string
          product_slug: string
          quantity: number
          reason: string | null
          refund_status: string
          region: string
          rejected_at: string | null
          screenshot_url: string | null
          server_id: string | null
          server_region: string | null
          status: string
          stock_deducted: boolean
          supplier_inputs: NonNullable<Json>
          supplier_order_id: string | null
          supplier_service_id: string | null
          supplier_status: string | null
          tier_label: string
          total_amount_paise: number
          updated_at: string
          user_id: string | null
          utr: string | null
          utr_submitted_at: string | null
          verified_at: string | null
          wallet_checkout_applied: boolean
          wallet_used_inr: number
          wallet_used_paise: number
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          amount_inr?: number | null
          amount_usd?: number | null
          cashback_credited?: boolean
          cashback_inr?: number
          catalog_product_id?: string | null
          completed_at?: string | null
          coupon_code?: string | null
          created_at?: string
          currency?: string
          customer_contact?: string | null
          customer_email?: string | null
          delivery_details?: string | null
          discount_inr?: number
          expired_at?: string | null
          expires_at?: string | null
          failed_at?: string | null
          game_id?: string | null
          id?: string
          idempotency_key?: string | null
          needs_review?: boolean
          notes?: string | null
          order_code: string
          payment_method?: string | null
          payment_status?: string
          player_name?: string | null
          processing_at?: string | null
          product_name: string
          product_slug: string
          quantity?: number
          reason?: string | null
          refund_status?: string
          region?: string
          rejected_at?: string | null
          screenshot_url?: string | null
          server_id?: string | null
          server_region?: string | null
          status?: string
          stock_deducted?: boolean
          supplier_inputs?: NonNullable<Json>
          supplier_order_id?: string | null
          supplier_service_id?: string | null
          supplier_status?: string | null
          tier_label: string
          total_amount_paise?: number
          updated_at?: string
          user_id?: string | null
          utr?: string | null
          utr_submitted_at?: string | null
          verified_at?: string | null
          wallet_checkout_applied?: boolean
          wallet_used_inr?: number
          wallet_used_paise?: number
        }
        Update: {
          admin_notes?: string | null
          amount_inr?: number | null
          amount_usd?: number | null
          cashback_credited?: boolean
          cashback_inr?: number
          catalog_product_id?: string | null
          completed_at?: string | null
          coupon_code?: string | null
          created_at?: string
          currency?: string
          customer_contact?: string | null
          customer_email?: string | null
          delivery_details?: string | null
          discount_inr?: number
          expired_at?: string | null
          expires_at?: string | null
          failed_at?: string | null
          game_id?: string | null
          id?: string
          idempotency_key?: string | null
          needs_review?: boolean
          notes?: string | null
          order_code?: string
          payment_method?: string | null
          payment_status?: string
          player_name?: string | null
          processing_at?: string | null
          product_name?: string
          product_slug?: string
          quantity?: number
          reason?: string | null
          refund_status?: string
          region?: string
          rejected_at?: string | null
          screenshot_url?: string | null
          server_id?: string | null
          server_region?: string | null
          status?: string
          stock_deducted?: boolean
          supplier_inputs?: NonNullable<Json>
          supplier_order_id?: string | null
          supplier_service_id?: string | null
          supplier_status?: string | null
          tier_label?: string
          total_amount_paise?: number
          updated_at?: string
          user_id?: string | null
          utr?: string | null
          utr_submitted_at?: string | null
          verified_at?: string | null
          wallet_checkout_applied?: boolean
          wallet_used_inr?: number
          wallet_used_paise?: number
        }
        Relationships: [
          {
            foreignKeyName: "orders_catalog_product_id_fkey"
            columns: ["catalog_product_id"]
            isOneToOne: false
            referencedRelation: "catalog_products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_catalog_product_id_fkey"
            columns: ["catalog_product_id"]
            isOneToOne: false
            referencedRelation: "catalog_products_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_supplier_service_id_fkey"
            columns: ["supplier_service_id"]
            isOneToOne: false
            referencedRelation: "supplier_services"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_webhook_events: {
        Row: {
          created_at: string
          error_message: string | null
          event_id: string
          event_type: string | null
          id: string
          order_code: string | null
          payload: NonNullable<Json>
          payment_reference: string | null
          processed_at: string | null
          provider: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          event_id: string
          event_type?: string | null
          id?: string
          order_code?: string | null
          payload?: NonNullable<Json>
          payment_reference?: string | null
          processed_at?: string | null
          provider?: string
          status?: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          event_id?: string
          event_type?: string | null
          id?: string
          order_code?: string | null
          payload?: NonNullable<Json>
          payment_reference?: string | null
          processed_at?: string | null
          provider?: string
          status?: string
        }
        Relationships: []
      }
      platform_settings: {
        Row: {
          ai_behaviour: string | null
          auto_ordering_enabled: boolean
          auto_pricing_mode: string
          discord_webhook_url: string | null
          email_alerts_enabled: boolean
          id: number
          low_profit_threshold_inr: number
          low_wallet_threshold_inr: number
          max_profit_inr: number
          max_profit_pct: number
          min_profit_inr: number
          min_profit_pct: number
          price_rounding: string
          telegram_alerts_enabled: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ai_behaviour?: string | null
          auto_ordering_enabled?: boolean
          auto_pricing_mode?: string
          discord_webhook_url?: string | null
          email_alerts_enabled?: boolean
          id?: number
          low_profit_threshold_inr?: number
          low_wallet_threshold_inr?: number
          max_profit_inr?: number
          max_profit_pct?: number
          min_profit_inr?: number
          min_profit_pct?: number
          price_rounding?: string
          telegram_alerts_enabled?: boolean
          updated_at?: string
        }
        Update: {
          ai_behaviour?: string | null
          auto_ordering_enabled?: boolean
          auto_pricing_mode?: string
          discord_webhook_url?: string | null
          email_alerts_enabled?: boolean
          id?: number
          low_profit_threshold_inr?: number
          low_wallet_threshold_inr?: number
          max_profit_inr?: number
          max_profit_pct?: number
          min_profit_inr?: number
          min_profit_pct?: number
          price_rounding?: string
          telegram_alerts_enabled?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      price_history: {
        Row: {
          ai_explanation: string | null
          catalog_product_id: string | null
          changed_by: string | null
          created_at: string
          id: string
          new_price_inr: number | null
          old_price_inr: number | null
          profit_inr: number | null
          reason: string | null
          supplier_cost_inr: number | null
          supplier_id: string | null
        }
        ComputedFields: never
        Insert: {
          ai_explanation?: string | null
          catalog_product_id?: string | null
          changed_by?: string | null
          created_at?: string
          id?: string
          new_price_inr?: number | null
          old_price_inr?: number | null
          profit_inr?: number | null
          reason?: string | null
          supplier_cost_inr?: number | null
          supplier_id?: string | null
        }
        Update: {
          ai_explanation?: string | null
          catalog_product_id?: string | null
          changed_by?: string | null
          created_at?: string
          id?: string
          new_price_inr?: number | null
          old_price_inr?: number | null
          profit_inr?: number | null
          reason?: string | null
          supplier_cost_inr?: number | null
          supplier_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "price_history_catalog_product_id_fkey"
            columns: ["catalog_product_id"]
            isOneToOne: false
            referencedRelation: "catalog_products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "price_history_catalog_product_id_fkey"
            columns: ["catalog_product_id"]
            isOneToOne: false
            referencedRelation: "catalog_products_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "price_history_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      price_schedules: {
        Row: {
          applied_at: string | null
          apply_at: string
          catalog_product_id: string
          created_at: string
          created_by: string | null
          id: string
          new_price_inr: number
          note: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          applied_at?: string | null
          apply_at: string
          catalog_product_id: string
          created_at?: string
          created_by?: string | null
          id?: string
          new_price_inr: number
          note?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          applied_at?: string | null
          apply_at?: string
          catalog_product_id?: string
          created_at?: string
          created_by?: string | null
          id?: string
          new_price_inr?: number
          note?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "price_schedules_catalog_product_id_fkey"
            columns: ["catalog_product_id"]
            isOneToOne: false
            referencedRelation: "catalog_products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "price_schedules_catalog_product_id_fkey"
            columns: ["catalog_product_id"]
            isOneToOne: false
            referencedRelation: "catalog_products_public"
            referencedColumns: ["id"]
          },
        ]
      }
      pricing_rules: {
        Row: {
          active: boolean
          created_at: string
          id: string
          markup_type: string
          markup_value: number
          priority: number
          scope: string
          scope_value: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          id?: string
          markup_type: string
          markup_value?: number
          priority?: number
          scope: string
          scope_value?: string | null
          updated_at?: string
        }
        Update: {
          active?: boolean
          created_at?: string
          id?: string
          markup_type?: string
          markup_value?: number
          priority?: number
          scope?: string
          scope_value?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      product_categories: {
        Row: {
          created_at: string
          id: string
          image_url: string | null
          name: string
          slug: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          image_url?: string | null
          name: string
          slug: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          image_url?: string | null
          name?: string
          slug?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      product_views: {
        Row: {
          created_at: string
          device_type: string | null
          id: string
          product_slug: string
          session_id: string | null
          tier_label: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          device_type?: string | null
          id?: string
          product_slug: string
          session_id?: string | null
          tier_label?: string | null
        }
        Update: {
          created_at?: string
          device_type?: string | null
          id?: string
          product_slug?: string
          session_id?: string | null
          tier_label?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          ai_history_enabled: boolean
          contact: string | null
          country: string | null
          created_at: string
          display_name: string | null
          email: string | null
          has_used_welcome_offer: boolean
          hide_popup: boolean
          id: string
          username: string | null
          wallet_balance: number
          wallet_balance_paise: number
        }
        ComputedFields: never
        Insert: {
          ai_history_enabled?: boolean
          contact?: string | null
          country?: string | null
          created_at?: string
          display_name?: string | null
          email?: string | null
          has_used_welcome_offer?: boolean
          hide_popup?: boolean
          id: string
          username?: string | null
          wallet_balance?: number
          wallet_balance_paise?: number
        }
        Update: {
          ai_history_enabled?: boolean
          contact?: string | null
          country?: string | null
          created_at?: string
          display_name?: string | null
          email?: string | null
          has_used_welcome_offer?: boolean
          hide_popup?: boolean
          id?: string
          username?: string | null
          wallet_balance?: number
          wallet_balance_paise?: number
        }
        Relationships: []
      }
      review_replies: {
        Row: {
          body: string
          created_at: string
          display_name: string
          id: string
          is_seller: boolean
          review_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          display_name?: string
          id?: string
          is_seller?: boolean
          review_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          body?: string
          created_at?: string
          display_name?: string
          id?: string
          is_seller?: boolean
          review_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "review_replies_review_id_fkey"
            columns: ["review_id"]
            isOneToOne: false
            referencedRelation: "reviews"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "review_replies_review_id_fkey"
            columns: ["review_id"]
            isOneToOne: false
            referencedRelation: "reviews_public"
            referencedColumns: ["id"]
          },
        ]
      }
      reviews: {
        Row: {
          created_at: string
          display_name: string
          full_name: string
          id: string
          product_slug: string | null
          rating: number
          review: string
          status: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_name?: string
          full_name: string
          id?: string
          product_slug?: string | null
          rating: number
          review: string
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          display_name?: string
          full_name?: string
          id?: string
          product_slug?: string | null
          rating?: number
          review?: string
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      site_visitors: {
        Row: {
          browser: string | null
          country: string | null
          device_type: string | null
          first_seen_at: string
          last_seen_at: string
          referrer: string | null
          session_id: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          browser?: string | null
          country?: string | null
          device_type?: string | null
          first_seen_at?: string
          last_seen_at?: string
          referrer?: string | null
          session_id: string
          user_id?: string | null
        }
        Update: {
          browser?: string | null
          country?: string | null
          device_type?: string | null
          first_seen_at?: string
          last_seen_at?: string
          referrer?: string | null
          session_id?: string
          user_id?: string | null
        }
        Relationships: []
      }
      social_links: {
        Row: {
          active: boolean
          created_at: string
          description: string
          emoji: string
          id: string
          key: string
          label: string
          sort_order: number
          updated_at: string
          url: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          description?: string
          emoji?: string
          id?: string
          key: string
          label: string
          sort_order?: number
          updated_at?: string
          url: string
        }
        Update: {
          active?: boolean
          created_at?: string
          description?: string
          emoji?: string
          id?: string
          key?: string
          label?: string
          sort_order?: number
          updated_at?: string
          url?: string
        }
        Relationships: []
      }
      supplier_checks: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          response_ms: number | null
          status: string
          supplier_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          response_ms?: number | null
          status: string
          supplier_id: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          response_ms?: number | null
          status?: string
          supplier_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "supplier_checks_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      supplier_orders: {
        Row: {
          created_at: string
          delivered_payload: Json | null
          error_message: string | null
          id: string
          last_response: NonNullable<Json>
          order_id: string
          reference_id: string
          service_code: string
          status: string
          supplier_key: string
          supplier_order_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          delivered_payload?: Json | null
          error_message?: string | null
          id?: string
          last_response?: NonNullable<Json>
          order_id: string
          reference_id: string
          service_code: string
          status?: string
          supplier_key?: string
          supplier_order_id?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          delivered_payload?: Json | null
          error_message?: string | null
          id?: string
          last_response?: NonNullable<Json>
          order_id?: string
          reference_id?: string
          service_code?: string
          status?: string
          supplier_key?: string
          supplier_order_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "supplier_orders_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: true
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      supplier_price_changes: {
        Row: {
          acquisition_cost_inr: number
          applied_customer_price_inr: number | null
          baseline_supplier_usd: number | null
          change_pct: number | null
          current_sell_price_inr: number | null
          detected_at: string
          expected_margin_pct: number
          expected_profit_inr: number
          id: string
          kind: string
          markup_pct: number
          new_supplier_price_usd: number
          old_supplier_price_usd: number | null
          previous_customer_price_inr: number | null
          product_name: string | null
          proposed_sell_price_inr: number
          reviewed_at: string | null
          reviewed_by: string | null
          rounding_step: number
          service_code: string
          service_name: string
          source_sync_run_id: string | null
          status: string
          supplier_key: string
          supplier_service_id: string
          usd_inr_rate: number
        }
        ComputedFields: never
        Insert: {
          acquisition_cost_inr: number
          applied_customer_price_inr?: number | null
          baseline_supplier_usd?: number | null
          change_pct?: number | null
          current_sell_price_inr?: number | null
          detected_at?: string
          expected_margin_pct: number
          expected_profit_inr: number
          id?: string
          kind?: string
          markup_pct: number
          new_supplier_price_usd: number
          old_supplier_price_usd?: number | null
          previous_customer_price_inr?: number | null
          product_name?: string | null
          proposed_sell_price_inr: number
          reviewed_at?: string | null
          reviewed_by?: string | null
          rounding_step: number
          service_code: string
          service_name: string
          source_sync_run_id?: string | null
          status?: string
          supplier_key?: string
          supplier_service_id: string
          usd_inr_rate: number
        }
        Update: {
          acquisition_cost_inr?: number
          applied_customer_price_inr?: number | null
          baseline_supplier_usd?: number | null
          change_pct?: number | null
          current_sell_price_inr?: number | null
          detected_at?: string
          expected_margin_pct?: number
          expected_profit_inr?: number
          id?: string
          kind?: string
          markup_pct?: number
          new_supplier_price_usd?: number
          old_supplier_price_usd?: number | null
          previous_customer_price_inr?: number | null
          product_name?: string | null
          proposed_sell_price_inr?: number
          reviewed_at?: string | null
          reviewed_by?: string | null
          rounding_step?: number
          service_code?: string
          service_name?: string
          source_sync_run_id?: string | null
          status?: string
          supplier_key?: string
          supplier_service_id?: string
          usd_inr_rate?: number
        }
        Relationships: [
          {
            foreignKeyName: "supplier_price_changes_supplier_service_id_fkey"
            columns: ["supplier_service_id"]
            isOneToOne: false
            referencedRelation: "supplier_services"
            referencedColumns: ["id"]
          },
        ]
      }
      supplier_price_history: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          id: string
          markup_pct: number
          new_customer_price_inr: number | null
          new_supplier_usd: number | null
          old_customer_price_inr: number | null
          old_supplier_usd: number | null
          price_change_id: string | null
          product_code: string | null
          rounding_step: number
          service_code: string
          source_sync_run_id: string | null
          supplier_key: string
          supplier_service_id: string
          usd_inr_rate: number
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          id?: string
          markup_pct: number
          new_customer_price_inr?: number | null
          new_supplier_usd?: number | null
          old_customer_price_inr?: number | null
          old_supplier_usd?: number | null
          price_change_id?: string | null
          product_code?: string | null
          rounding_step: number
          service_code: string
          source_sync_run_id?: string | null
          supplier_key: string
          supplier_service_id: string
          usd_inr_rate: number
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          id?: string
          markup_pct?: number
          new_customer_price_inr?: number | null
          new_supplier_usd?: number | null
          old_customer_price_inr?: number | null
          old_supplier_usd?: number | null
          price_change_id?: string | null
          product_code?: string | null
          rounding_step?: number
          service_code?: string
          source_sync_run_id?: string | null
          supplier_key?: string
          supplier_service_id?: string
          usd_inr_rate?: number
        }
        Relationships: [
          {
            foreignKeyName: "supplier_price_history_price_change_id_fkey"
            columns: ["price_change_id"]
            isOneToOne: false
            referencedRelation: "supplier_price_changes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_price_history_supplier_service_id_fkey"
            columns: ["supplier_service_id"]
            isOneToOne: false
            referencedRelation: "supplier_services"
            referencedColumns: ["id"]
          },
        ]
      }
      supplier_pricing_settings: {
        Row: {
          auto_apply_enabled: boolean
          id: number
          markup_pct: number
          min_change_pct: number
          min_change_usd: number
          rounding_step: number
          updated_at: string
          usd_inr_rate: number
        }
        ComputedFields: never
        Insert: {
          auto_apply_enabled?: boolean
          id?: number
          markup_pct?: number
          min_change_pct?: number
          min_change_usd?: number
          rounding_step?: number
          updated_at?: string
          usd_inr_rate?: number
        }
        Update: {
          auto_apply_enabled?: boolean
          id?: number
          markup_pct?: number
          min_change_pct?: number
          min_change_usd?: number
          rounding_step?: number
          updated_at?: string
          usd_inr_rate?: number
        }
        Relationships: []
      }
      supplier_products: {
        Row: {
          active: boolean
          catalog_product_id: string | null
          category: string | null
          created_at: string
          display_name: string | null
          enabled: boolean
          featured: boolean
          hidden: boolean
          icon_url: string | null
          id: string
          name: string
          product_code: string
          product_type: string | null
          raw: NonNullable<Json>
          region: string | null
          slug: string | null
          supplier_key: string
          updated_at: string
          validation_code: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          catalog_product_id?: string | null
          category?: string | null
          created_at?: string
          display_name?: string | null
          enabled?: boolean
          featured?: boolean
          hidden?: boolean
          icon_url?: string | null
          id?: string
          name?: string
          product_code: string
          product_type?: string | null
          raw?: NonNullable<Json>
          region?: string | null
          slug?: string | null
          supplier_key?: string
          updated_at?: string
          validation_code?: string | null
        }
        Update: {
          active?: boolean
          catalog_product_id?: string | null
          category?: string | null
          created_at?: string
          display_name?: string | null
          enabled?: boolean
          featured?: boolean
          hidden?: boolean
          icon_url?: string | null
          id?: string
          name?: string
          product_code?: string
          product_type?: string | null
          raw?: NonNullable<Json>
          region?: string | null
          slug?: string | null
          supplier_key?: string
          updated_at?: string
          validation_code?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "supplier_products_catalog_product_id_fkey"
            columns: ["catalog_product_id"]
            isOneToOne: false
            referencedRelation: "catalog_products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_products_catalog_product_id_fkey"
            columns: ["catalog_product_id"]
            isOneToOne: false
            referencedRelation: "catalog_products_public"
            referencedColumns: ["id"]
          },
        ]
      }
      supplier_services: {
        Row: {
          active: boolean
          available: boolean
          catalog_product_id: string | null
          created_at: string
          currency: string | null
          customer_price_approved_at: string | null
          customer_price_approved_by: string | null
          customer_price_inr: number | null
          description: string | null
          id: string
          input_fields: NonNullable<Json>
          max_quantity: number
          min_quantity: number
          priced_at_supplier_usd: number | null
          raw: NonNullable<Json>
          requires_validation: boolean
          sell_price_inr: number | null
          service_code: string
          service_name: string
          sort_order: number
          supplier_price: number | null
          supplier_product_id: string
          updated_at: string
          validation_code: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          available?: boolean
          catalog_product_id?: string | null
          created_at?: string
          currency?: string | null
          customer_price_approved_at?: string | null
          customer_price_approved_by?: string | null
          customer_price_inr?: number | null
          description?: string | null
          id?: string
          input_fields?: NonNullable<Json>
          max_quantity?: number
          min_quantity?: number
          priced_at_supplier_usd?: number | null
          raw?: NonNullable<Json>
          requires_validation?: boolean
          sell_price_inr?: number | null
          service_code: string
          service_name: string
          sort_order?: number
          supplier_price?: number | null
          supplier_product_id: string
          updated_at?: string
          validation_code?: string | null
        }
        Update: {
          active?: boolean
          available?: boolean
          catalog_product_id?: string | null
          created_at?: string
          currency?: string | null
          customer_price_approved_at?: string | null
          customer_price_approved_by?: string | null
          customer_price_inr?: number | null
          description?: string | null
          id?: string
          input_fields?: NonNullable<Json>
          max_quantity?: number
          min_quantity?: number
          priced_at_supplier_usd?: number | null
          raw?: NonNullable<Json>
          requires_validation?: boolean
          sell_price_inr?: number | null
          service_code?: string
          service_name?: string
          sort_order?: number
          supplier_price?: number | null
          supplier_product_id?: string
          updated_at?: string
          validation_code?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "supplier_services_catalog_product_id_fkey"
            columns: ["catalog_product_id"]
            isOneToOne: false
            referencedRelation: "catalog_products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_services_catalog_product_id_fkey"
            columns: ["catalog_product_id"]
            isOneToOne: false
            referencedRelation: "catalog_products_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_services_supplier_product_id_fkey"
            columns: ["supplier_product_id"]
            isOneToOne: false
            referencedRelation: "supplier_products"
            referencedColumns: ["id"]
          },
        ]
      }
      supplier_sync_runs: {
        Row: {
          created_at: string
          error: string | null
          finished_at: string | null
          id: string
          kind: string
          pages_fetched: number
          products_added: number
          products_disabled: number
          products_total: number
          products_updated: number
          services_total: number
          started_at: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error?: string | null
          finished_at?: string | null
          id?: string
          kind?: string
          pages_fetched?: number
          products_added?: number
          products_disabled?: number
          products_total?: number
          products_updated?: number
          services_total?: number
          started_at?: string
          status?: string
        }
        Update: {
          created_at?: string
          error?: string | null
          finished_at?: string | null
          id?: string
          kind?: string
          pages_fetched?: number
          products_added?: number
          products_disabled?: number
          products_total?: number
          products_updated?: number
          services_total?: number
          started_at?: string
          status?: string
        }
        Relationships: []
      }
      supplier_webhook_events: {
        Row: {
          created_at: string
          event_id: string
          id: string
          payload: NonNullable<Json>
          supplier_key: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_id: string
          id?: string
          payload?: NonNullable<Json>
          supplier_key?: string
        }
        Update: {
          created_at?: string
          event_id?: string
          id?: string
          payload?: NonNullable<Json>
          supplier_key?: string
        }
        Relationships: []
      }
      suppliers: {
        Row: {
          api_endpoint: string | null
          api_key_secret_name: string | null
          auto_ordering_enabled: boolean
          auto_pricing_enabled: boolean
          avg_response_ms: number | null
          created_at: string
          error_count: number
          id: string
          last_checked_at: string | null
          name: string
          notes: string | null
          priority: number
          status: string
          supported_products: string[]
          updated_at: string
          wallet_balance_inr: number
          website: string | null
        }
        ComputedFields: never
        Insert: {
          api_endpoint?: string | null
          api_key_secret_name?: string | null
          auto_ordering_enabled?: boolean
          auto_pricing_enabled?: boolean
          avg_response_ms?: number | null
          created_at?: string
          error_count?: number
          id?: string
          last_checked_at?: string | null
          name: string
          notes?: string | null
          priority?: number
          status?: string
          supported_products?: string[]
          updated_at?: string
          wallet_balance_inr?: number
          website?: string | null
        }
        Update: {
          api_endpoint?: string | null
          api_key_secret_name?: string | null
          auto_ordering_enabled?: boolean
          auto_pricing_enabled?: boolean
          avg_response_ms?: number | null
          created_at?: string
          error_count?: number
          id?: string
          last_checked_at?: string | null
          name?: string
          notes?: string | null
          priority?: number
          status?: string
          supported_products?: string[]
          updated_at?: string
          wallet_balance_inr?: number
          website?: string | null
        }
        Relationships: []
      }
      support_messages: {
        Row: {
          contact: string | null
          created_at: string
          id: string
          message: string
          name: string | null
          status: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          contact?: string | null
          created_at?: string
          id?: string
          message: string
          name?: string | null
          status?: string
          user_id?: string | null
        }
        Update: {
          contact?: string | null
          created_at?: string
          id?: string
          message?: string
          name?: string | null
          status?: string
          user_id?: string | null
        }
        Relationships: []
      }
      support_tickets: {
        Row: {
          admin_reply: string | null
          created_at: string
          email: string | null
          id: string
          message: string
          priority: string
          status: string
          subject: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          admin_reply?: string | null
          created_at?: string
          email?: string | null
          id?: string
          message: string
          priority?: string
          status?: string
          subject: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          admin_reply?: string | null
          created_at?: string
          email?: string | null
          id?: string
          message?: string
          priority?: string
          status?: string
          subject?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      suppressed_emails: {
        Row: {
          created_at: string
          email: string
          id: string
          metadata: Json | null
          reason: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          metadata?: Json | null
          reason: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          metadata?: Json | null
          reason?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      wallet_refunds: {
        Row: {
          admin_id: string
          amount_paise: number
          created_at: string
          customer_id: string
          id: string
          order_id: string
          reason: string
          request_key: string
          transaction_id: string
        }
        ComputedFields: never
        Insert: {
          admin_id: string
          amount_paise: number
          created_at?: string
          customer_id: string
          id?: string
          order_id: string
          reason: string
          request_key: string
          transaction_id: string
        }
        Update: {
          admin_id?: string
          amount_paise?: number
          created_at?: string
          customer_id?: string
          id?: string
          order_id?: string
          reason?: string
          request_key?: string
          transaction_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wallet_refunds_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wallet_refunds_transaction_id_fkey"
            columns: ["transaction_id"]
            isOneToOne: true
            referencedRelation: "wallet_transactions"
            referencedColumns: ["id"]
          },
        ]
      }
      wallet_topups: {
        Row: {
          amount_inr: number
          created_at: string
          credited_at: string | null
          expires_at: string
          id: string
          needs_review: boolean
          reason: string | null
          status: string
          topup_code: string
          updated_at: string
          user_id: string
          utr: string | null
          utr_submitted_at: string | null
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          amount_inr: number
          created_at?: string
          credited_at?: string | null
          expires_at?: string
          id?: string
          needs_review?: boolean
          reason?: string | null
          status?: string
          topup_code: string
          updated_at?: string
          user_id: string
          utr?: string | null
          utr_submitted_at?: string | null
          verified_at?: string | null
        }
        Update: {
          amount_inr?: number
          created_at?: string
          credited_at?: string | null
          expires_at?: string
          id?: string
          needs_review?: boolean
          reason?: string | null
          status?: string
          topup_code?: string
          updated_at?: string
          user_id?: string
          utr?: string | null
          utr_submitted_at?: string | null
          verified_at?: string | null
        }
        Relationships: []
      }
      wallet_transactions: {
        Row: {
          amount_inr: number
          amount_paise: number
          created_at: string
          description: string | null
          id: string
          idempotency_key: string | null
          order_id: string | null
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount_inr: number
          amount_paise: number
          created_at?: string
          description?: string | null
          id?: string
          idempotency_key?: string | null
          order_id?: string | null
          type: string
          user_id: string
        }
        Update: {
          amount_inr?: number
          amount_paise?: number
          created_at?: string
          description?: string | null
          id?: string
          idempotency_key?: string | null
          order_id?: string | null
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wallet_transactions_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      web_search_cache: {
        Row: {
          cache_key: string
          created_at: string
          expires_at: string
          id: string
          provider: string
          query: string
          results: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          cache_key: string
          created_at?: string
          expires_at?: string
          id?: string
          provider: string
          query: string
          results?: NonNullable<Json>
        }
        Update: {
          cache_key?: string
          created_at?: string
          expires_at?: string
          id?: string
          provider?: string
          query?: string
          results?: NonNullable<Json>
        }
        Relationships: []
      }
    }
    Views: {
      catalog_products_public: {
        Row: {
          auto_status: boolean | null
          category: string | null
          category_id: string | null
          created_at: string | null
          description: string | null
          display_status: string | null
          featured: boolean | null
          id: string | null
          image_url: string | null
          low_stock_threshold: number | null
          name: string | null
          price_inr: number | null
          product_slug: string | null
          product_type: string | null
          sort_order: number | null
          status: string | null
          stock: number | null
          stock_status: string | null
          tier_label: string | null
          updated_at: string | null
          visible: boolean | null
        }
        ComputedFields: never
        Insert: {
          auto_status?: boolean | null
          category?: string | null
          category_id?: string | null
          created_at?: string | null
          description?: string | null
          display_status?: string | null
          featured?: boolean | null
          id?: string | null
          image_url?: string | null
          low_stock_threshold?: number | null
          name?: string | null
          price_inr?: number | null
          product_slug?: string | null
          product_type?: string | null
          sort_order?: number | null
          status?: string | null
          stock?: number | null
          stock_status?: string | null
          tier_label?: string | null
          updated_at?: string | null
          visible?: boolean | null
        }
        Update: {
          auto_status?: boolean | null
          category?: string | null
          category_id?: string | null
          created_at?: string | null
          description?: string | null
          display_status?: string | null
          featured?: boolean | null
          id?: string | null
          image_url?: string | null
          low_stock_threshold?: number | null
          name?: string | null
          price_inr?: number | null
          product_slug?: string | null
          product_type?: string | null
          sort_order?: number | null
          status?: string | null
          stock?: number | null
          stock_status?: string | null
          tier_label?: string | null
          updated_at?: string | null
          visible?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "catalog_products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "product_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      public_orders_feed: {
        Row: {
          amount_inr: number | null
          created_at: string | null
          currency: string | null
          masked_buyer: string | null
          order_code: string | null
          product_name: string | null
          status: string | null
          tier_label: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      review_replies_public: {
        Row: {
          body: string | null
          created_at: string | null
          display_name: string | null
          id: string | null
          is_seller: boolean | null
          review_id: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "review_replies_review_id_fkey"
            columns: ["review_id"]
            isOneToOne: false
            referencedRelation: "reviews"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "review_replies_review_id_fkey"
            columns: ["review_id"]
            isOneToOne: false
            referencedRelation: "reviews_public"
            referencedColumns: ["id"]
          },
        ]
      }
      reviews_public: {
        Row: {
          created_at: string | null
          display_name: string | null
          id: string | null
          product_slug: string | null
          rating: number | null
          review: string | null
          verified: boolean | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          display_name?: string | null
          id?: string | null
          product_slug?: string | null
          rating?: number | null
          review?: string | null
          verified?: never
        }
        Update: {
          created_at?: string | null
          display_name?: string | null
          id?: string | null
          product_slug?: string | null
          rating?: number | null
          review?: string | null
          verified?: never
        }
        Relationships: []
      }
    }
    Functions: {
      admin_catalog_products: {
        Args: Record<PropertyKey, never>
        Returns: {
          auto_pricing: boolean
          auto_status: boolean
          category: string | null
          category_id: string | null
          competitor_price_inr: number | null
          created_at: string
          description: string | null
          display_status: string
          featured: boolean
          id: string
          image_url: string | null
          low_stock_threshold: number
          min_safe_price_inr: number | null
          name: string | null
          price_inr: number
          product_slug: string
          product_type: string
          sort_order: number
          status: string
          stock: number
          stock_status: string
          supplier_cost_inr: number
          supplier_id: string | null
          supplier_name: string | null
          supplier_url: string | null
          tier_label: string
          updated_at: string
          visible: boolean
        }[]
        SetofOptions: {
          from: "*"
          to: "catalog_products"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      admin_product_views: {
        Args: { _days?: number }
        Returns: {
          product_slug: string
          tier_label: string
          views: number
        }[]
      }
      admin_refund_order_to_wallet: {
        Args: {
          _amount_paise: number
          _order_code: string
          _reason: string
          _request_key: string
        }
        Returns: Json
      }
      admin_visitor_breakdown: {
        Args: Record<PropertyKey, never>
        Returns: {
          avg_session_seconds: number
          browser: string
          device_type: string
          referrer: string
          sessions: number
        }[]
      }
      admin_visitor_growth: {
        Args: { _days?: number }
        Returns: {
          day: string
          visitors: number
        }[]
      }
      apply_markup: {
        Args: { _category: string; _cost: number; _product_id: string }
        Returns: number
      }
      apply_wallet_to_supplier_order: {
        Args: { _order_code: string; _use_wallet: boolean }
        Returns: Json
      }
      compute_cashback_inr: { Args: { amount: number }; Returns: number }
      create_supplier_checkout: {
        Args: {
          _email: string
          _inputs: Json
          _key: string
          _quantity: number
          _service_id: string
          _user_id: string
        }
        Returns: string
      }
      credit_wallet_topup: {
        Args: { _amount: number; _ref: string; _user_id: string }
        Returns: number
      }
      delete_email: {
        Args: { message_id: number; queue_name: string }
        Returns: boolean
      }
      email_queue_dispatch: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      enqueue_email: {
        Args: { payload: Json; queue_name: string }
        Returns: number
      }
      expire_stale_orders: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      finalize_fatui_wallet_topup: {
        Args: {
          _amount: number
          _event_id: string
          _rrn: string
          _topup_code: string
        }
        Returns: Json
      }
      get_assistant_stats: {
        Args: Record<PropertyKey, never>
        Returns: {
          chats_today: number
          negative: number
          positive: number
          satisfaction: number
          total_chats: number
        }[]
      }
      get_category_stats: {
        Args: Record<PropertyKey, never>
        Returns: {
          active_products: number
          category_id: string
          out_of_stock_products: number
          profit_inr: number
          revenue_inr: number
          total_inventory: number
          total_products: number
          total_sales: number
        }[]
      }
      get_leaderboard: {
        Args: { _limit?: number }
        Returns: {
          country: string
          level: string
          masked_username: string
          rank: number
          total_orders: number
          total_spent_inr: number
        }[]
      }
      get_leaderboard_v2: {
        Args: { _limit?: number }
        Returns: {
          country: string
          level: string
          masked_username: string
          rank: number
          review_count: number
          total_orders: number
          total_spent_inr: number
        }[]
      }
      get_my_wallet_balance_paise: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      get_order_stats: {
        Args: Record<PropertyKey, never>
        Returns: {
          success_rate: number
          successful: number
          total_relevant: number
        }[]
      }
      get_visitor_stats: {
        Args: { _tz_offset_minutes?: number }
        Returns: {
          desktop: number
          mobile: number
          online: number
          tablet: number
          today: number
          total: number
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_verified_buyer: { Args: { _user_id: string }; Returns: boolean }
      move_to_dlq: {
        Args: {
          dlq_name: string
          message_id: number
          payload: Json
          source_queue: string
        }
        Returns: number
      }
      rate_assistant_chat: {
        Args: { _chat_id: string; _rating: number }
        Returns: undefined
      }
      read_email_batch: {
        Args: { batch_size: number; queue_name: string; vt: number }
        Returns: {
          message: Json
          msg_id: number
          read_ct: number
        }[]
      }
      read_supplier_storefront: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      recompute_sell_prices: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      record_product_view: {
        Args: {
          _device_type?: string
          _product_slug: string
          _session_id?: string
          _tier_label?: string
        }
        Returns: undefined
      }
      register_fatui_order_payment: {
        Args: {
          _amount: number
          _event_id: string
          _order_id: string
          _rrn: string
        }
        Returns: Json
      }
      sync_supplier_order_status: {
        Args: {
          p_delivered_payload: Json
          p_delivery_details: string
          p_error_message: string
          p_external_order_id: string
          p_raw_response: Json
          p_supplier_key: string
          p_supplier_order_row_id: string
          p_supplier_status: string
        }
        Returns: Json
      }
      visitor_heartbeat: {
        Args: {
          _browser?: string
          _country?: string
          _device_type?: string
          _referrer?: string
          _session_id: string
        }
        Returns: undefined
      }
    }
    Enums: {
      app_role: "admin" | "customer"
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
      app_role: ["admin", "customer"],
    },
  },
} as const
