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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      api_keys: {
        Row: {
          created_at: string
          expires_at: string | null
          id: string
          is_active: boolean
          key_hash: string
          key_prefix: string
          last_used_at: string | null
          name: string
          owner_id: string | null
          product: string
          revoked_at: string | null
          scopes: string[]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at?: string | null
          id?: string
          is_active?: boolean
          key_hash: string
          key_prefix: string
          last_used_at?: string | null
          name: string
          owner_id?: string | null
          product?: string
          revoked_at?: string | null
          scopes?: string[]
          updated_at?: string
        }
        Update: {
          created_at?: string
          expires_at?: string | null
          id?: string
          is_active?: boolean
          key_hash?: string
          key_prefix?: string
          last_used_at?: string | null
          name?: string
          owner_id?: string | null
          product?: string
          revoked_at?: string | null
          scopes?: string[]
          updated_at?: string
        }
        Relationships: []
      }
      app_settings: {
        Row: {
          category: string
          created_at: string
          description: string | null
          key: string
          updated_at: string
          updated_by: string | null
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          description?: string | null
          key: string
          updated_at?: string
          updated_by?: string | null
          value: NonNullable<Json>
        }
        Update: {
          category?: string
          created_at?: string
          description?: string | null
          key?: string
          updated_at?: string
          updated_by?: string | null
          value?: NonNullable<Json>
        }
        Relationships: []
      }
      audit_logs: {
        Row: {
          action: string
          actor_id: string
          after: Json | null
          before: Json | null
          created_at: string
          id: string
          target_id: string | null
          target_type: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id: string
          after?: Json | null
          before?: Json | null
          created_at?: string
          id?: string
          target_id?: string | null
          target_type?: string | null
        }
        Update: {
          action?: string
          actor_id?: string
          after?: Json | null
          before?: Json | null
          created_at?: string
          id?: string
          target_id?: string | null
          target_type?: string | null
        }
        Relationships: []
      }
      badges: {
        Row: {
          category: string
          created_at: string
          description: string
          icon: string
          id: string
          name: string
          slug: string
          threshold: number
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          description: string
          icon?: string
          id?: string
          name: string
          slug: string
          threshold?: number
        }
        Update: {
          category?: string
          created_at?: string
          description?: string
          icon?: string
          id?: string
          name?: string
          slug?: string
          threshold?: number
        }
        Relationships: []
      }
      bet_markets: {
        Row: {
          created_at: string
          description: string | null
          display_name: string
          enabled: boolean
          key: string
          selections: string[]
          sort_order: number
          supports_line: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          display_name: string
          enabled?: boolean
          key: string
          selections?: string[]
          sort_order?: number
          supports_line?: boolean
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          display_name?: string
          enabled?: boolean
          key?: string
          selections?: string[]
          sort_order?: number
          supports_line?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      bet_slips: {
        Row: {
          combined_odds: number
          created_at: string
          id: string
          idempotency_key: string | null
          payout: number
          potential_payout: number
          selection_count: number
          settled_at: string | null
          slip_type: string
          stake: number
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          combined_odds: number
          created_at?: string
          id?: string
          idempotency_key?: string | null
          payout?: number
          potential_payout?: number
          selection_count?: number
          settled_at?: string | null
          slip_type?: string
          stake: number
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          combined_odds?: number
          created_at?: string
          id?: string
          idempotency_key?: string | null
          payout?: number
          potential_payout?: number
          selection_count?: number
          settled_at?: string | null
          slip_type?: string
          stake?: number
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      cache_entries: {
        Row: {
          created_at: string
          expires_at: string
          key: string
          tags: string[]
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at: string
          key: string
          tags?: string[]
          value: NonNullable<Json>
        }
        Update: {
          created_at?: string
          expires_at?: string
          key?: string
          tags?: string[]
          value?: NonNullable<Json>
        }
        Relationships: []
      }
      casino_games: {
        Row: {
          created_at: string
          enabled: boolean
          house_edge: number
          id: string
          key: string
          max_payout: number
          max_stake: number
          min_stake: number
          name: string
          sort_order: number
          tagline: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          enabled?: boolean
          house_edge?: number
          id?: string
          key: string
          max_payout?: number
          max_stake?: number
          min_stake?: number
          name: string
          sort_order?: number
          tagline?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          enabled?: boolean
          house_edge?: number
          id?: string
          key?: string
          max_payout?: number
          max_stake?: number
          min_stake?: number
          name?: string
          sort_order?: number
          tagline?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      competitions: {
        Row: {
          competition_type: string
          country: string | null
          country_code: string | null
          created_at: string
          id: string
          is_active: boolean
          logo_url: string | null
          name: string
          short_name: string | null
          slug: string
          tier: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          competition_type?: string
          country?: string | null
          country_code?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          logo_url?: string | null
          name: string
          short_name?: string | null
          slug: string
          tier?: number | null
          updated_at?: string
        }
        Update: {
          competition_type?: string
          country?: string | null
          country_code?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          logo_url?: string | null
          name?: string
          short_name?: string | null
          slug?: string
          tier?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      crash_bets: {
        Row: {
          auto_cashout: number | null
          cashout_multiplier: number | null
          created_at: string
          id: string
          payout: number
          round_id: string
          stake: number
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          auto_cashout?: number | null
          cashout_multiplier?: number | null
          created_at?: string
          id?: string
          payout?: number
          round_id: string
          stake: number
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          auto_cashout?: number | null
          cashout_multiplier?: number | null
          created_at?: string
          id?: string
          payout?: number
          round_id?: string
          stake?: number
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "crash_bets_round_id_fkey"
            columns: ["round_id"]
            isOneToOne: false
            referencedRelation: "crash_rounds"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crash_bets_round_id_fkey"
            columns: ["round_id"]
            isOneToOne: false
            referencedRelation: "v_crash_rounds_public"
            referencedColumns: ["id"]
          },
        ]
      }
      crash_rounds: {
        Row: {
          betting_ends_at: string
          crash_point: number
          crashed_at: string | null
          created_at: string
          game_key: string
          id: string
          round_no: number
          seed_hash: string
          seed_revealed: boolean
          server_seed: string
          settled_at: string | null
          started_at: string | null
          status: string
          total_paid: number
          total_staked: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          betting_ends_at: string
          crash_point: number
          crashed_at?: string | null
          created_at?: string
          game_key?: string
          id?: string
          round_no?: number
          seed_hash: string
          seed_revealed?: boolean
          server_seed: string
          settled_at?: string | null
          started_at?: string | null
          status?: string
          total_paid?: number
          total_staked?: number
          updated_at?: string
        }
        Update: {
          betting_ends_at?: string
          crash_point?: number
          crashed_at?: string | null
          created_at?: string
          game_key?: string
          id?: string
          round_no?: number
          seed_hash?: string
          seed_revealed?: boolean
          server_seed?: string
          settled_at?: string | null
          started_at?: string | null
          status?: string
          total_paid?: number
          total_staked?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "crash_rounds_game_key_fkey"
            columns: ["game_key"]
            isOneToOne: false
            referencedRelation: "casino_games"
            referencedColumns: ["key"]
          },
        ]
      }
      creator_payouts: {
        Row: {
          amount_kes: number
          approved_at: string | null
          approved_by: string | null
          basis_volume: number
          created_at: string
          creator_id: string
          id: string
          ledger_entry_id: string | null
          market_id: string | null
          notes: string | null
          paid_at: string | null
          rate_bps: number
          status: Database["public"]["Enums"]["creator_payout_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount_kes: number
          approved_at?: string | null
          approved_by?: string | null
          basis_volume?: number
          created_at?: string
          creator_id: string
          id?: string
          ledger_entry_id?: string | null
          market_id?: string | null
          notes?: string | null
          paid_at?: string | null
          rate_bps?: number
          status?: Database["public"]["Enums"]["creator_payout_status"]
          updated_at?: string
        }
        Update: {
          amount_kes?: number
          approved_at?: string | null
          approved_by?: string | null
          basis_volume?: number
          created_at?: string
          creator_id?: string
          id?: string
          ledger_entry_id?: string | null
          market_id?: string | null
          notes?: string | null
          paid_at?: string | null
          rate_bps?: number
          status?: Database["public"]["Enums"]["creator_payout_status"]
          updated_at?: string
        }
        Relationships: []
      }
      creator_profiles: {
        Row: {
          bio: string | null
          created_at: string
          id: string
          is_active: boolean
          lifetime_payout_kes: number
          markets_published: number
          payout_destination: string | null
          payout_method: string | null
          payout_rate_bps: number
          score: number
          tier: Database["public"]["Enums"]["creator_tier"]
          total_volume_attributed: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          bio?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          lifetime_payout_kes?: number
          markets_published?: number
          payout_destination?: string | null
          payout_method?: string | null
          payout_rate_bps?: number
          score?: number
          tier?: Database["public"]["Enums"]["creator_tier"]
          total_volume_attributed?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          bio?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          lifetime_payout_kes?: number
          markets_published?: number
          payout_destination?: string | null
          payout_method?: string | null
          payout_rate_bps?: number
          score?: number
          tier?: Database["public"]["Enums"]["creator_tier"]
          total_volume_attributed?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      creator_subscriptions: {
        Row: {
          auto_renew: boolean
          created_at: string
          creator_id: string
          id: string
          period_end: string | null
          period_start: string
          price_kes: number
          status: Database["public"]["Enums"]["creator_subscription_status"]
          subscriber_id: string
          tier: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auto_renew?: boolean
          created_at?: string
          creator_id: string
          id?: string
          period_end?: string | null
          period_start?: string
          price_kes?: number
          status?: Database["public"]["Enums"]["creator_subscription_status"]
          subscriber_id: string
          tier?: string
          updated_at?: string
        }
        Update: {
          auto_renew?: boolean
          created_at?: string
          creator_id?: string
          id?: string
          period_end?: string | null
          period_start?: string
          price_kes?: number
          status?: Database["public"]["Enums"]["creator_subscription_status"]
          subscriber_id?: string
          tier?: string
          updated_at?: string
        }
        Relationships: []
      }
      cron_tokens: {
        Row: {
          created_at: string
          name: string
          token: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          name: string
          token?: string
        }
        Update: {
          created_at?: string
          name?: string
          token?: string
        }
        Relationships: []
      }
      event_log: {
        Row: {
          actor_id: string | null
          aggregate_id: string | null
          aggregate_type: string
          created_at: string
          event_type: string
          id: string
          idempotency_key: string | null
          payload: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          actor_id?: string | null
          aggregate_id?: string | null
          aggregate_type: string
          created_at?: string
          event_type: string
          id?: string
          idempotency_key?: string | null
          payload?: NonNullable<Json>
        }
        Update: {
          actor_id?: string | null
          aggregate_id?: string | null
          aggregate_type?: string
          created_at?: string
          event_type?: string
          id?: string
          idempotency_key?: string | null
          payload?: NonNullable<Json>
        }
        Relationships: []
      }
      feature_flags: {
        Row: {
          created_at: string
          description: string | null
          is_enabled: boolean
          key: string
          payload: NonNullable<Json>
          product: string
          rollout_percentage: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          is_enabled?: boolean
          key: string
          payload?: NonNullable<Json>
          product?: string
          rollout_percentage?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          is_enabled?: boolean
          key?: string
          payload?: NonNullable<Json>
          product?: string
          rollout_percentage?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      follows: {
        Row: {
          created_at: string
          follower_id: string
          following_id: string
          id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          follower_id: string
          following_id: string
          id?: string
        }
        Update: {
          created_at?: string
          follower_id?: string
          following_id?: string
          id?: string
        }
        Relationships: []
      }
      guest_sessions: {
        Row: {
          converted_user_id: string | null
          created_at: string
          credits: number
          device_fingerprint: string | null
          expired: boolean
          guest_id: string
          id: string
          last_active_at: string
        }
        ComputedFields: never
        Insert: {
          converted_user_id?: string | null
          created_at?: string
          credits?: number
          device_fingerprint?: string | null
          expired?: boolean
          guest_id: string
          id?: string
          last_active_at?: string
        }
        Update: {
          converted_user_id?: string | null
          created_at?: string
          credits?: number
          device_fingerprint?: string | null
          expired?: boolean
          guest_id?: string
          id?: string
          last_active_at?: string
        }
        Relationships: []
      }
      ingestion_logs: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          raw_data: Json | null
          records_fetched: number | null
          records_processed: number | null
          source_id: string | null
          source_name: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          raw_data?: Json | null
          records_fetched?: number | null
          records_processed?: number | null
          source_id?: string | null
          source_name: string
          status?: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          raw_data?: Json | null
          records_fetched?: number | null
          records_processed?: number | null
          source_id?: string | null
          source_name?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "ingestion_logs_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "source_registry"
            referencedColumns: ["id"]
          },
        ]
      }
      intelligence_subscriptions: {
        Row: {
          created_at: string
          expires_at: string
          id: string
          idempotency_key: string
          plan_key: string
          price_kes: number
          starts_at: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at: string
          id?: string
          idempotency_key: string
          plan_key: string
          price_kes: number
          starts_at: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          expires_at?: string
          id?: string
          idempotency_key?: string
          plan_key?: string
          price_kes?: number
          starts_at?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      job_definitions: {
        Row: {
          created_at: string
          cron_expression: string | null
          default_payload: NonNullable<Json>
          description: string | null
          display_name: string
          enabled: boolean
          handler: string
          job_type: string
          owner_group: string
          timeout_seconds: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          cron_expression?: string | null
          default_payload?: NonNullable<Json>
          description?: string | null
          display_name: string
          enabled?: boolean
          handler: string
          job_type: string
          owner_group?: string
          timeout_seconds?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          cron_expression?: string | null
          default_payload?: NonNullable<Json>
          description?: string | null
          display_name?: string
          enabled?: boolean
          handler?: string
          job_type?: string
          owner_group?: string
          timeout_seconds?: number
          updated_at?: string
        }
        Relationships: []
      }
      ledger_entries: {
        Row: {
          amount: number
          balance_after: number
          bucket: string
          created_at: string
          description: string | null
          entry_type: string
          event_id: string | null
          guest_id: string | null
          id: string
          idempotency_key: string | null
          reference_id: string | null
          treasury_bucket: Database["public"]["Enums"]["treasury_bucket"]
          user_id: string | null
          wallet_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          balance_after: number
          bucket?: string
          created_at?: string
          description?: string | null
          entry_type: string
          event_id?: string | null
          guest_id?: string | null
          id?: string
          idempotency_key?: string | null
          reference_id?: string | null
          treasury_bucket?: Database["public"]["Enums"]["treasury_bucket"]
          user_id?: string | null
          wallet_id?: string | null
        }
        Update: {
          amount?: number
          balance_after?: number
          bucket?: string
          created_at?: string
          description?: string | null
          entry_type?: string
          event_id?: string | null
          guest_id?: string | null
          id?: string
          idempotency_key?: string | null
          reference_id?: string | null
          treasury_bucket?: Database["public"]["Enums"]["treasury_bucket"]
          user_id?: string | null
          wallet_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ledger_entries_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "event_log"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ledger_entries_wallet_id_fkey"
            columns: ["wallet_id"]
            isOneToOne: false
            referencedRelation: "wallets"
            referencedColumns: ["id"]
          },
        ]
      }
      market_audit_log: {
        Row: {
          action: string
          created_at: string
          details: Json | null
          id: string
          market_id: string | null
          performed_by: string
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          details?: Json | null
          id?: string
          market_id?: string | null
          performed_by: string
        }
        Update: {
          action?: string
          created_at?: string
          details?: Json | null
          id?: string
          market_id?: string | null
          performed_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "market_audit_log_market_id_fkey"
            columns: ["market_id"]
            isOneToOne: false
            referencedRelation: "markets"
            referencedColumns: ["id"]
          },
        ]
      }
      market_comments: {
        Row: {
          content: string
          created_at: string
          id: string
          market_id: string
          parent_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          id?: string
          market_id: string
          parent_id?: string | null
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          market_id?: string
          parent_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "market_comments_market_id_fkey"
            columns: ["market_id"]
            isOneToOne: false
            referencedRelation: "markets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "market_comments_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "market_comments"
            referencedColumns: ["id"]
          },
        ]
      }
      market_disputes: {
        Row: {
          admin_response: string | null
          created_at: string
          evidence: string | null
          id: string
          market_id: string
          reason: string
          resolved_at: string | null
          resolved_by: string | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          admin_response?: string | null
          created_at?: string
          evidence?: string | null
          id?: string
          market_id: string
          reason: string
          resolved_at?: string | null
          resolved_by?: string | null
          status?: string
          user_id: string
        }
        Update: {
          admin_response?: string | null
          created_at?: string
          evidence?: string | null
          id?: string
          market_id?: string
          reason?: string
          resolved_at?: string | null
          resolved_by?: string | null
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "market_disputes_market_id_fkey"
            columns: ["market_id"]
            isOneToOne: false
            referencedRelation: "markets"
            referencedColumns: ["id"]
          },
        ]
      }
      market_import_audit: {
        Row: {
          action: string
          batch_id: string | null
          created_at: string
          id: string
          operator_id: string | null
          payload: Json | null
          row_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          batch_id?: string | null
          created_at?: string
          id?: string
          operator_id?: string | null
          payload?: Json | null
          row_id?: string | null
        }
        Update: {
          action?: string
          batch_id?: string | null
          created_at?: string
          id?: string
          operator_id?: string | null
          payload?: Json | null
          row_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "market_import_audit_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "market_import_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "market_import_audit_row_id_fkey"
            columns: ["row_id"]
            isOneToOne: false
            referencedRelation: "market_import_rows"
            referencedColumns: ["id"]
          },
        ]
      }
      market_import_batches: {
        Row: {
          batch_name: string
          created_at: string
          description: string | null
          generated_at: string | null
          generated_by: string | null
          id: string
          markets_failed: number
          markets_published: number
          markets_ready: number
          markets_total: number
          markets_warned: number
          operator_id: string | null
          payload_hash: string | null
          processing_ms: number | null
          raw_payload: Json | null
          source_mode: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          batch_name: string
          created_at?: string
          description?: string | null
          generated_at?: string | null
          generated_by?: string | null
          id?: string
          markets_failed?: number
          markets_published?: number
          markets_ready?: number
          markets_total?: number
          markets_warned?: number
          operator_id?: string | null
          payload_hash?: string | null
          processing_ms?: number | null
          raw_payload?: Json | null
          source_mode: string
          status?: string
          updated_at?: string
        }
        Update: {
          batch_name?: string
          created_at?: string
          description?: string | null
          generated_at?: string | null
          generated_by?: string | null
          id?: string
          markets_failed?: number
          markets_published?: number
          markets_ready?: number
          markets_total?: number
          markets_warned?: number
          operator_id?: string | null
          payload_hash?: string | null
          processing_ms?: number | null
          raw_payload?: Json | null
          source_mode?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      market_import_rows: {
        Row: {
          batch_id: string
          created_at: string
          error_message: string | null
          id: string
          issues: NonNullable<Json>
          normalized_market: Json | null
          published_at: string | null
          published_market_id: string | null
          question_hash: string | null
          raw_market: NonNullable<Json>
          row_index: number
          slug: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          batch_id: string
          created_at?: string
          error_message?: string | null
          id?: string
          issues?: NonNullable<Json>
          normalized_market?: Json | null
          published_at?: string | null
          published_market_id?: string | null
          question_hash?: string | null
          raw_market: NonNullable<Json>
          row_index: number
          slug?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          batch_id?: string
          created_at?: string
          error_message?: string | null
          id?: string
          issues?: NonNullable<Json>
          normalized_market?: Json | null
          published_at?: string | null
          published_market_id?: string | null
          question_hash?: string | null
          raw_market?: NonNullable<Json>
          row_index?: number
          slug?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "market_import_rows_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "market_import_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "market_import_rows_published_market_id_fkey"
            columns: ["published_market_id"]
            isOneToOne: false
            referencedRelation: "markets"
            referencedColumns: ["id"]
          },
        ]
      }
      market_intelligence: {
        Row: {
          bear_case: string | null
          bull_case: string | null
          buy_pressure: number | null
          confidence: number | null
          event_timeline: Json | null
          generated_at: string | null
          generated_by: string | null
          lang: string | null
          liquidity_score: number | null
          market_id: string
          momentum: number | null
          oracle_run_id: string | null
          risk_level: string | null
          risk_notes: string | null
          sell_pressure: number | null
          sources: Json | null
          summary: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          bear_case?: string | null
          bull_case?: string | null
          buy_pressure?: number | null
          confidence?: number | null
          event_timeline?: Json | null
          generated_at?: string | null
          generated_by?: string | null
          lang?: string | null
          liquidity_score?: number | null
          market_id: string
          momentum?: number | null
          oracle_run_id?: string | null
          risk_level?: string | null
          risk_notes?: string | null
          sell_pressure?: number | null
          sources?: Json | null
          summary?: string | null
          updated_at?: string
        }
        Update: {
          bear_case?: string | null
          bull_case?: string | null
          buy_pressure?: number | null
          confidence?: number | null
          event_timeline?: Json | null
          generated_at?: string | null
          generated_by?: string | null
          lang?: string | null
          liquidity_score?: number | null
          market_id?: string
          momentum?: number | null
          oracle_run_id?: string | null
          risk_level?: string | null
          risk_notes?: string | null
          sell_pressure?: number | null
          sources?: Json | null
          summary?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "market_intelligence_market_id_fkey"
            columns: ["market_id"]
            isOneToOne: true
            referencedRelation: "markets"
            referencedColumns: ["id"]
          },
        ]
      }
      market_outcomes: {
        Row: {
          created_at: string
          id: string
          is_winner: boolean | null
          label: string
          market_id: string
          pool_shares: number
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_winner?: boolean | null
          label: string
          market_id: string
          pool_shares?: number
          sort_order?: number
        }
        Update: {
          created_at?: string
          id?: string
          is_winner?: boolean | null
          label?: string
          market_id?: string
          pool_shares?: number
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "market_outcomes_market_id_fkey"
            columns: ["market_id"]
            isOneToOne: false
            referencedRelation: "markets"
            referencedColumns: ["id"]
          },
        ]
      }
      market_quality_scores: {
        Row: {
          breakdown: NonNullable<Json>
          created_at: string
          id: string
          market_id: string | null
          oracle_run_id: string | null
          score: number
          scored_by: string
          suggestion_id: string | null
        }
        ComputedFields: never
        Insert: {
          breakdown?: NonNullable<Json>
          created_at?: string
          id?: string
          market_id?: string | null
          oracle_run_id?: string | null
          score: number
          scored_by?: string
          suggestion_id?: string | null
        }
        Update: {
          breakdown?: NonNullable<Json>
          created_at?: string
          id?: string
          market_id?: string | null
          oracle_run_id?: string | null
          score?: number
          scored_by?: string
          suggestion_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "market_quality_scores_market_id_fkey"
            columns: ["market_id"]
            isOneToOne: false
            referencedRelation: "markets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "market_quality_scores_oracle_run_id_fkey"
            columns: ["oracle_run_id"]
            isOneToOne: false
            referencedRelation: "oracle_runs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "market_quality_scores_suggestion_id_fkey"
            columns: ["suggestion_id"]
            isOneToOne: false
            referencedRelation: "market_suggestions"
            referencedColumns: ["id"]
          },
        ]
      }
      market_sources: {
        Row: {
          confidence: number | null
          created_at: string
          fetched_at: string | null
          id: string
          market_id: string
          snapshot_data: Json | null
          source_name: string
          source_type: string
          source_url: string | null
        }
        ComputedFields: never
        Insert: {
          confidence?: number | null
          created_at?: string
          fetched_at?: string | null
          id?: string
          market_id: string
          snapshot_data?: Json | null
          source_name: string
          source_type?: string
          source_url?: string | null
        }
        Update: {
          confidence?: number | null
          created_at?: string
          fetched_at?: string | null
          id?: string
          market_id?: string
          snapshot_data?: Json | null
          source_name?: string
          source_type?: string
          source_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "market_sources_market_id_fkey"
            columns: ["market_id"]
            isOneToOne: false
            referencedRelation: "markets"
            referencedColumns: ["id"]
          },
        ]
      }
      market_suggestions: {
        Row: {
          category: string | null
          confidence_score: number | null
          created_at: string
          created_market_id: string | null
          description: string | null
          domain: string | null
          id: string
          oracle_run_id: string | null
          quality_breakdown: Json | null
          quality_score: number | null
          reviewed_at: string | null
          reviewed_by: string | null
          risk_flags: Json | null
          source_data: Json | null
          source_evidence: Json | null
          source_id: string | null
          status: string
          subcategory: string | null
          suggested_outcomes: Json | null
          title: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          confidence_score?: number | null
          created_at?: string
          created_market_id?: string | null
          description?: string | null
          domain?: string | null
          id?: string
          oracle_run_id?: string | null
          quality_breakdown?: Json | null
          quality_score?: number | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          risk_flags?: Json | null
          source_data?: Json | null
          source_evidence?: Json | null
          source_id?: string | null
          status?: string
          subcategory?: string | null
          suggested_outcomes?: Json | null
          title: string
        }
        Update: {
          category?: string | null
          confidence_score?: number | null
          created_at?: string
          created_market_id?: string | null
          description?: string | null
          domain?: string | null
          id?: string
          oracle_run_id?: string | null
          quality_breakdown?: Json | null
          quality_score?: number | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          risk_flags?: Json | null
          source_data?: Json | null
          source_evidence?: Json | null
          source_id?: string | null
          status?: string
          subcategory?: string | null
          suggested_outcomes?: Json | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "market_suggestions_created_market_id_fkey"
            columns: ["created_market_id"]
            isOneToOne: false
            referencedRelation: "markets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "market_suggestions_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "source_registry"
            referencedColumns: ["id"]
          },
        ]
      }
      market_trends: {
        Row: {
          computed_at: string
          details: Json | null
          id: string
          market_id: string
          price_delta: number
          trade_count: number
          unique_traders: number
          volume_delta: number
          window: string
        }
        ComputedFields: never
        Insert: {
          computed_at?: string
          details?: Json | null
          id?: string
          market_id: string
          price_delta?: number
          trade_count?: number
          unique_traders?: number
          volume_delta?: number
          window: string
        }
        Update: {
          computed_at?: string
          details?: Json | null
          id?: string
          market_id?: string
          price_delta?: number
          trade_count?: number
          unique_traders?: number
          volume_delta?: number
          window?: string
        }
        Relationships: []
      }
      markets: {
        Row: {
          alt_text: string | null
          category: string
          closes_at: string | null
          confidence_score: number | null
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          image_source_type: string | null
          image_url: string | null
          liquidity_param: number
          match_id: string | null
          platform_match_id: string | null
          resolution_rule: string | null
          resolution_source: string | null
          resolved_at: string | null
          risk_level: string | null
          slug: string | null
          status: Database["public"]["Enums"]["market_status"]
          subcategory: string | null
          suggested_by: string | null
          tags: string[] | null
          title: string
          total_volume: number
          treasury_subsidy: number
        }
        ComputedFields: never
        Insert: {
          alt_text?: string | null
          category?: string
          closes_at?: string | null
          confidence_score?: number | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          image_source_type?: string | null
          image_url?: string | null
          liquidity_param?: number
          match_id?: string | null
          platform_match_id?: string | null
          resolution_rule?: string | null
          resolution_source?: string | null
          resolved_at?: string | null
          risk_level?: string | null
          slug?: string | null
          status?: Database["public"]["Enums"]["market_status"]
          subcategory?: string | null
          suggested_by?: string | null
          tags?: string[] | null
          title: string
          total_volume?: number
          treasury_subsidy?: number
        }
        Update: {
          alt_text?: string | null
          category?: string
          closes_at?: string | null
          confidence_score?: number | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          image_source_type?: string | null
          image_url?: string | null
          liquidity_param?: number
          match_id?: string | null
          platform_match_id?: string | null
          resolution_rule?: string | null
          resolution_source?: string | null
          resolved_at?: string | null
          risk_level?: string | null
          slug?: string | null
          status?: Database["public"]["Enums"]["market_status"]
          subcategory?: string | null
          suggested_by?: string | null
          tags?: string[] | null
          title?: string
          total_volume?: number
          treasury_subsidy?: number
        }
        Relationships: [
          {
            foreignKeyName: "markets_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "markets_platform_match_id_fkey"
            columns: ["platform_match_id"]
            isOneToOne: false
            referencedRelation: "match_h2h"
            referencedColumns: ["match_id"]
          },
          {
            foreignKeyName: "markets_platform_match_id_fkey"
            columns: ["platform_match_id"]
            isOneToOne: false
            referencedRelation: "platform_matches"
            referencedColumns: ["id"]
          },
        ]
      }
      match_bets: {
        Row: {
          created_at: string
          id: string
          idempotency_key: string | null
          line: number | null
          market: string
          match_id: string
          odds: number
          odds_snapshot: number | null
          payout: number
          potential_payout: number
          selection: string
          settled_at: string | null
          slip_id: string | null
          stake: number
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          idempotency_key?: string | null
          line?: number | null
          market: string
          match_id: string
          odds: number
          odds_snapshot?: number | null
          payout?: number
          potential_payout?: number
          selection: string
          settled_at?: string | null
          slip_id?: string | null
          stake: number
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          idempotency_key?: string | null
          line?: number | null
          market?: string
          match_id?: string
          odds?: number
          odds_snapshot?: number | null
          payout?: number
          potential_payout?: number
          selection?: string
          settled_at?: string | null
          slip_id?: string | null
          stake?: number
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "match_bets_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "match_h2h"
            referencedColumns: ["match_id"]
          },
          {
            foreignKeyName: "match_bets_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "platform_matches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "match_bets_slip_id_fkey"
            columns: ["slip_id"]
            isOneToOne: false
            referencedRelation: "bet_slips"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "match_bets_slip_id_fkey"
            columns: ["slip_id"]
            isOneToOne: false
            referencedRelation: "v_unsettled_slips"
            referencedColumns: ["slip_id"]
          },
        ]
      }
      match_comments: {
        Row: {
          body: string
          created_at: string
          id: string
          match_id: string
          parent_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          match_id: string
          parent_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          match_id?: string
          parent_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "match_comments_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "match_h2h"
            referencedColumns: ["match_id"]
          },
          {
            foreignKeyName: "match_comments_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "platform_matches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "match_comments_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "match_comments"
            referencedColumns: ["id"]
          },
        ]
      }
      match_events: {
        Row: {
          created_at: string
          detail: string | null
          event_type: string
          extra_minute: number | null
          id: string
          match_id: string
          minute: number | null
          player_name: string | null
          related_player_name: string | null
          sort_order: number
          team_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          detail?: string | null
          event_type: string
          extra_minute?: number | null
          id?: string
          match_id: string
          minute?: number | null
          player_name?: string | null
          related_player_name?: string | null
          sort_order?: number
          team_id?: string | null
        }
        Update: {
          created_at?: string
          detail?: string | null
          event_type?: string
          extra_minute?: number | null
          id?: string
          match_id?: string
          minute?: number | null
          player_name?: string | null
          related_player_name?: string | null
          sort_order?: number
          team_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "match_events_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "match_h2h"
            referencedColumns: ["match_id"]
          },
          {
            foreignKeyName: "match_events_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "platform_matches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "match_events_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      match_intelligence: {
        Row: {
          away_keys: NonNullable<Json>
          confidence: number | null
          created_at: string
          generated_at: string
          head_to_head_summary: string | null
          home_keys: NonNullable<Json>
          id: string
          match_id: string
          model_name: string
          predicted_outcome: string | null
          tactical_summary: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          away_keys?: NonNullable<Json>
          confidence?: number | null
          created_at?: string
          generated_at?: string
          head_to_head_summary?: string | null
          home_keys?: NonNullable<Json>
          id?: string
          match_id: string
          model_name: string
          predicted_outcome?: string | null
          tactical_summary: string
          updated_at?: string
        }
        Update: {
          away_keys?: NonNullable<Json>
          confidence?: number | null
          created_at?: string
          generated_at?: string
          head_to_head_summary?: string | null
          home_keys?: NonNullable<Json>
          id?: string
          match_id?: string
          model_name?: string
          predicted_outcome?: string | null
          tactical_summary?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "match_intelligence_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: true
            referencedRelation: "match_h2h"
            referencedColumns: ["match_id"]
          },
          {
            foreignKeyName: "match_intelligence_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: true
            referencedRelation: "platform_matches"
            referencedColumns: ["id"]
          },
        ]
      }
      match_odds: {
        Row: {
          created_at: string
          generated_odds: number
          id: string
          is_suspended: boolean
          line: number | null
          margin_bps: number
          market: string
          match_id: string
          overridden_at: string | null
          overridden_by: string | null
          override_odds: number | null
          probability: number | null
          selection: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          generated_odds: number
          id?: string
          is_suspended?: boolean
          line?: number | null
          margin_bps?: number
          market: string
          match_id: string
          overridden_at?: string | null
          overridden_by?: string | null
          override_odds?: number | null
          probability?: number | null
          selection: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          generated_odds?: number
          id?: string
          is_suspended?: boolean
          line?: number | null
          margin_bps?: number
          market?: string
          match_id?: string
          overridden_at?: string | null
          overridden_by?: string | null
          override_odds?: number | null
          probability?: number | null
          selection?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "match_odds_market_fkey"
            columns: ["market"]
            isOneToOne: false
            referencedRelation: "bet_markets"
            referencedColumns: ["key"]
          },
          {
            foreignKeyName: "match_odds_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "match_h2h"
            referencedColumns: ["match_id"]
          },
          {
            foreignKeyName: "match_odds_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "platform_matches"
            referencedColumns: ["id"]
          },
        ]
      }
      match_votes: {
        Row: {
          created_at: string
          id: string
          match_id: string
          pick: Database["public"]["Enums"]["match_pick"]
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          match_id: string
          pick: Database["public"]["Enums"]["match_pick"]
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          match_id?: string
          pick?: Database["public"]["Enums"]["match_pick"]
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "match_votes_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "match_h2h"
            referencedColumns: ["match_id"]
          },
          {
            foreignKeyName: "match_votes_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "platform_matches"
            referencedColumns: ["id"]
          },
        ]
      }
      matches: {
        Row: {
          away_score: number | null
          away_team: string
          created_at: string
          external_match_id: string | null
          home_score: number | null
          home_team: string
          id: string
          kickoff: string
          league: string
          status: Database["public"]["Enums"]["match_status"]
        }
        ComputedFields: never
        Insert: {
          away_score?: number | null
          away_team: string
          created_at?: string
          external_match_id?: string | null
          home_score?: number | null
          home_team: string
          id?: string
          kickoff: string
          league: string
          status?: Database["public"]["Enums"]["match_status"]
        }
        Update: {
          away_score?: number | null
          away_team?: string
          created_at?: string
          external_match_id?: string | null
          home_score?: number | null
          home_team?: string
          id?: string
          kickoff?: string
          league?: string
          status?: Database["public"]["Enums"]["match_status"]
        }
        Relationships: []
      }
      news_items: {
        Row: {
          created_at: string
          id: string
          image_url: string | null
          published_at: string
          source: string
          summary: string | null
          team_tags: string[]
          title: string
          url: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          image_url?: string | null
          published_at?: string
          source: string
          summary?: string | null
          team_tags?: string[]
          title: string
          url: string
        }
        Update: {
          created_at?: string
          id?: string
          image_url?: string | null
          published_at?: string
          source?: string
          summary?: string | null
          team_tags?: string[]
          title?: string
          url?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          created_at: string
          id: string
          is_read: boolean
          link: string | null
          message: string
          title: string
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_read?: boolean
          link?: string | null
          message?: string
          title: string
          type: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_read?: boolean
          link?: string | null
          message?: string
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      odds_history: {
        Row: {
          changed_by: string | null
          created_at: string
          id: string
          new_odds: number
          old_odds: number | null
          selection_id: string
          source: string
        }
        ComputedFields: never
        Insert: {
          changed_by?: string | null
          created_at?: string
          id?: string
          new_odds: number
          old_odds?: number | null
          selection_id: string
          source?: string
        }
        Update: {
          changed_by?: string | null
          created_at?: string
          id?: string
          new_odds?: number
          old_odds?: number | null
          selection_id?: string
          source?: string
        }
        Relationships: []
      }
      oracle_runs: {
        Row: {
          action: string
          cost_estimate: number | null
          created_at: string
          error: string | null
          id: string
          input: Json | null
          latency_ms: number | null
          model: string | null
          output: Json | null
          pipeline_stage: string
          status: string
          triggered_by: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          cost_estimate?: number | null
          created_at?: string
          error?: string | null
          id?: string
          input?: Json | null
          latency_ms?: number | null
          model?: string | null
          output?: Json | null
          pipeline_stage: string
          status?: string
          triggered_by?: string | null
        }
        Update: {
          action?: string
          cost_estimate?: number | null
          created_at?: string
          error?: string | null
          id?: string
          input?: Json | null
          latency_ms?: number | null
          model?: string | null
          output?: Json | null
          pipeline_stage?: string
          status?: string
          triggered_by?: string | null
        }
        Relationships: []
      }
      p2p_audit_log: {
        Row: {
          action: string
          challenge_id: string | null
          created_at: string
          details: Json | null
          id: string
          performed_by: string
        }
        ComputedFields: never
        Insert: {
          action: string
          challenge_id?: string | null
          created_at?: string
          details?: Json | null
          id?: string
          performed_by: string
        }
        Update: {
          action?: string
          challenge_id?: string | null
          created_at?: string
          details?: Json | null
          id?: string
          performed_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "p2p_audit_log_challenge_id_fkey"
            columns: ["challenge_id"]
            isOneToOne: false
            referencedRelation: "p2p_challenges"
            referencedColumns: ["id"]
          },
        ]
      }
      p2p_challenges: {
        Row: {
          admin_resolution: string | null
          challenger_id: string
          created_at: string
          escrow_locked: boolean
          id: string
          opponent_id: string | null
          outcome_source: string | null
          resolved_at: string | null
          resolved_by: string | null
          rules: string
          stake: number
          status: string
          updated_at: string
          winner_id: string | null
        }
        ComputedFields: never
        Insert: {
          admin_resolution?: string | null
          challenger_id: string
          created_at?: string
          escrow_locked?: boolean
          id?: string
          opponent_id?: string | null
          outcome_source?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          rules: string
          stake: number
          status?: string
          updated_at?: string
          winner_id?: string | null
        }
        Update: {
          admin_resolution?: string | null
          challenger_id?: string
          created_at?: string
          escrow_locked?: boolean
          id?: string
          opponent_id?: string | null
          outcome_source?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          rules?: string
          stake?: number
          status?: string
          updated_at?: string
          winner_id?: string | null
        }
        Relationships: []
      }
      payment_failures: {
        Row: {
          amount: number | null
          attempts: number
          created_at: string
          error_message: string | null
          id: string
          next_retry_at: string
          operation: string
          payload: Json | null
          provider: string
          reference: string | null
          resolved_at: string | null
          status: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount?: number | null
          attempts?: number
          created_at?: string
          error_message?: string | null
          id?: string
          next_retry_at?: string
          operation: string
          payload?: Json | null
          provider: string
          reference?: string | null
          resolved_at?: string | null
          status?: string
          user_id?: string | null
        }
        Update: {
          amount?: number | null
          attempts?: number
          created_at?: string
          error_message?: string | null
          id?: string
          next_retry_at?: string
          operation?: string
          payload?: Json | null
          provider?: string
          reference?: string | null
          resolved_at?: string | null
          status?: string
          user_id?: string | null
        }
        Relationships: []
      }
      platform_matches: {
        Row: {
          away_score: number | null
          away_team_id: string | null
          competition_id: string | null
          created_at: string
          home_score: number | null
          home_team_id: string | null
          id: string
          kickoff_at: string
          last_synced_at: string | null
          legacy_match_id: string | null
          minute: number | null
          round: string | null
          season_id: string | null
          status: Database["public"]["Enums"]["match_status"]
          updated_at: string
          venue: string | null
        }
        ComputedFields: never
        Insert: {
          away_score?: number | null
          away_team_id?: string | null
          competition_id?: string | null
          created_at?: string
          home_score?: number | null
          home_team_id?: string | null
          id?: string
          kickoff_at: string
          last_synced_at?: string | null
          legacy_match_id?: string | null
          minute?: number | null
          round?: string | null
          season_id?: string | null
          status?: Database["public"]["Enums"]["match_status"]
          updated_at?: string
          venue?: string | null
        }
        Update: {
          away_score?: number | null
          away_team_id?: string | null
          competition_id?: string | null
          created_at?: string
          home_score?: number | null
          home_team_id?: string | null
          id?: string
          kickoff_at?: string
          last_synced_at?: string | null
          legacy_match_id?: string | null
          minute?: number | null
          round?: string | null
          season_id?: string | null
          status?: Database["public"]["Enums"]["match_status"]
          updated_at?: string
          venue?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "platform_matches_away_team_id_fkey"
            columns: ["away_team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "platform_matches_competition_id_fkey"
            columns: ["competition_id"]
            isOneToOne: false
            referencedRelation: "competitions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "platform_matches_home_team_id_fkey"
            columns: ["home_team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "platform_matches_legacy_match_id_fkey"
            columns: ["legacy_match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "platform_matches_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "seasons"
            referencedColumns: ["id"]
          },
        ]
      }
      players: {
        Row: {
          created_at: string
          form_rating: number | null
          id: string
          jersey_number: number | null
          name: string
          nationality: string | null
          position: string | null
          slug: string
          team_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          form_rating?: number | null
          id?: string
          jersey_number?: number | null
          name: string
          nationality?: string | null
          position?: string | null
          slug: string
          team_id?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          form_rating?: number | null
          id?: string
          jersey_number?: number | null
          name?: string
          nationality?: string | null
          position?: string | null
          slug?: string
          team_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "players_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      positions: {
        Row: {
          avg_price: number
          created_at: string
          id: string
          market_id: string
          outcome_id: string
          shares: number
          total_cost: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          avg_price?: number
          created_at?: string
          id?: string
          market_id: string
          outcome_id: string
          shares?: number
          total_cost?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          avg_price?: number
          created_at?: string
          id?: string
          market_id?: string
          outcome_id?: string
          shares?: number
          total_cost?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "positions_market_id_fkey"
            columns: ["market_id"]
            isOneToOne: false
            referencedRelation: "markets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "positions_outcome_id_fkey"
            columns: ["outcome_id"]
            isOneToOne: false
            referencedRelation: "market_outcomes"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          accuracy_rate: number
          avatar_url: string | null
          best_streak: number
          bio: string | null
          created_at: string
          current_streak: number
          email: string | null
          email_verified: boolean
          followers_count: number
          id: string
          phone_number: string | null
          phone_verified: boolean
          reputation_score: number
          risk_score: number
          subscription_plan: Database["public"]["Enums"]["subscription_plan"]
          username: string | null
        }
        ComputedFields: never
        Insert: {
          accuracy_rate?: number
          avatar_url?: string | null
          best_streak?: number
          bio?: string | null
          created_at?: string
          current_streak?: number
          email?: string | null
          email_verified?: boolean
          followers_count?: number
          id: string
          phone_number?: string | null
          phone_verified?: boolean
          reputation_score?: number
          risk_score?: number
          subscription_plan?: Database["public"]["Enums"]["subscription_plan"]
          username?: string | null
        }
        Update: {
          accuracy_rate?: number
          avatar_url?: string | null
          best_streak?: number
          bio?: string | null
          created_at?: string
          current_streak?: number
          email?: string | null
          email_verified?: boolean
          followers_count?: number
          id?: string
          phone_number?: string | null
          phone_verified?: boolean
          reputation_score?: number
          risk_score?: number
          subscription_plan?: Database["public"]["Enums"]["subscription_plan"]
          username?: string | null
        }
        Relationships: []
      }
      provider_connections: {
        Row: {
          base_url: string
          config: NonNullable<Json>
          created_at: string
          display_name: string
          environment: string
          health_status: string
          id: string
          is_enabled: boolean
          last_checked_at: string | null
          last_error: string | null
          last_latency_ms: number | null
          priority: number
          provider: string
          rate_limit_per_min: number | null
          retry_policy: NonNullable<Json>
          secret_name: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          base_url: string
          config?: NonNullable<Json>
          created_at?: string
          display_name: string
          environment?: string
          health_status?: string
          id?: string
          is_enabled?: boolean
          last_checked_at?: string | null
          last_error?: string | null
          last_latency_ms?: number | null
          priority?: number
          provider: string
          rate_limit_per_min?: number | null
          retry_policy?: NonNullable<Json>
          secret_name?: string | null
          updated_at?: string
        }
        Update: {
          base_url?: string
          config?: NonNullable<Json>
          created_at?: string
          display_name?: string
          environment?: string
          health_status?: string
          id?: string
          is_enabled?: boolean
          last_checked_at?: string | null
          last_error?: string | null
          last_latency_ms?: number | null
          priority?: number
          provider?: string
          rate_limit_per_min?: number | null
          retry_policy?: NonNullable<Json>
          secret_name?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      provider_mappings: {
        Row: {
          canonical_id: string
          confidence: number
          created_at: string
          entity_type: string
          external_id: string
          id: string
          provider: string
          raw_label: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          canonical_id: string
          confidence?: number
          created_at?: string
          entity_type: string
          external_id: string
          id?: string
          provider: string
          raw_label?: string | null
          updated_at?: string
        }
        Update: {
          canonical_id?: string
          confidence?: number
          created_at?: string
          entity_type?: string
          external_id?: string
          id?: string
          provider?: string
          raw_label?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      reconciliation_runs: {
        Row: {
          created_at: string
          details: Json | null
          drift: number
          id: string
          ledger_balance: number
          run_at: string
          status: string
          user_id: string | null
          wallet_balance: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          details?: Json | null
          drift?: number
          id?: string
          ledger_balance?: number
          run_at?: string
          status?: string
          user_id?: string | null
          wallet_balance?: number
        }
        Update: {
          created_at?: string
          details?: Json | null
          drift?: number
          id?: string
          ledger_balance?: number
          run_at?: string
          status?: string
          user_id?: string | null
          wallet_balance?: number
        }
        Relationships: []
      }
      risk_signals: {
        Row: {
          action_taken: string | null
          created_at: string
          details: Json | null
          id: string
          metric_value: number | null
          severity: string
          signal_type: string
          threshold: number | null
          user_id: string
          window_end: string | null
          window_start: string
        }
        ComputedFields: never
        Insert: {
          action_taken?: string | null
          created_at?: string
          details?: Json | null
          id?: string
          metric_value?: number | null
          severity?: string
          signal_type: string
          threshold?: number | null
          user_id: string
          window_end?: string | null
          window_start?: string
        }
        Update: {
          action_taken?: string | null
          created_at?: string
          details?: Json | null
          id?: string
          metric_value?: number | null
          severity?: string
          signal_type?: string
          threshold?: number | null
          user_id?: string
          window_end?: string | null
          window_start?: string
        }
        Relationships: []
      }
      role_promotions: {
        Row: {
          approved_by: string | null
          created_at: string
          decided_at: string | null
          evidence: Json | null
          from_role: string | null
          id: string
          reason: string | null
          requested_by: string | null
          status: string
          to_role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          approved_by?: string | null
          created_at?: string
          decided_at?: string | null
          evidence?: Json | null
          from_role?: string | null
          id?: string
          reason?: string | null
          requested_by?: string | null
          status?: string
          to_role: string
          user_id: string
        }
        Update: {
          approved_by?: string | null
          created_at?: string
          decided_at?: string | null
          evidence?: Json | null
          from_role?: string | null
          id?: string
          reason?: string | null
          requested_by?: string | null
          status?: string
          to_role?: string
          user_id?: string
        }
        Relationships: []
      }
      roulette_spins: {
        Row: {
          bets: NonNullable<Json>
          client_seed: string
          created_at: string
          id: string
          idempotency_key: string | null
          payout: number
          result: number
          server_seed: string
          server_seed_hash: string
          total_stake: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          bets: NonNullable<Json>
          client_seed: string
          created_at?: string
          id?: string
          idempotency_key?: string | null
          payout?: number
          result: number
          server_seed: string
          server_seed_hash: string
          total_stake: number
          user_id: string
        }
        Update: {
          bets?: NonNullable<Json>
          client_seed?: string
          created_at?: string
          id?: string
          idempotency_key?: string | null
          payout?: number
          result?: number
          server_seed?: string
          server_seed_hash?: string
          total_stake?: number
          user_id?: string
        }
        Relationships: []
      }
      seasons: {
        Row: {
          competition_id: string
          created_at: string
          ends_on: string | null
          id: string
          is_current: boolean
          name: string
          starts_on: string | null
          updated_at: string
          year: number | null
        }
        ComputedFields: never
        Insert: {
          competition_id: string
          created_at?: string
          ends_on?: string | null
          id?: string
          is_current?: boolean
          name: string
          starts_on?: string | null
          updated_at?: string
          year?: number | null
        }
        Update: {
          competition_id?: string
          created_at?: string
          ends_on?: string | null
          id?: string
          is_current?: boolean
          name?: string
          starts_on?: string | null
          updated_at?: string
          year?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "seasons_competition_id_fkey"
            columns: ["competition_id"]
            isOneToOne: false
            referencedRelation: "competitions"
            referencedColumns: ["id"]
          },
        ]
      }
      source_registry: {
        Row: {
          base_url: string | null
          config: Json | null
          created_at: string
          id: string
          is_active: boolean | null
          last_error: string | null
          last_fetched_at: string | null
          name: string
          priority: number | null
          source_type: string
        }
        ComputedFields: never
        Insert: {
          base_url?: string | null
          config?: Json | null
          created_at?: string
          id?: string
          is_active?: boolean | null
          last_error?: string | null
          last_fetched_at?: string | null
          name: string
          priority?: number | null
          source_type?: string
        }
        Update: {
          base_url?: string | null
          config?: Json | null
          created_at?: string
          id?: string
          is_active?: boolean | null
          last_error?: string | null
          last_fetched_at?: string | null
          name?: string
          priority?: number | null
          source_type?: string
        }
        Relationships: []
      }
      support_tickets: {
        Row: {
          admin_response: string | null
          closed_at: string | null
          created_at: string
          id: string
          message: string
          responded_by: string | null
          status: string
          subject: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          admin_response?: string | null
          closed_at?: string | null
          created_at?: string
          id?: string
          message: string
          responded_by?: string | null
          status?: string
          subject: string
          updated_at?: string
          user_id: string
        }
        Update: {
          admin_response?: string | null
          closed_at?: string | null
          created_at?: string
          id?: string
          message?: string
          responded_by?: string | null
          status?: string
          subject?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      system_jobs: {
        Row: {
          attempts: number
          cancel_reason: string | null
          created_at: string
          dedupe_key: string | null
          duration_ms: number | null
          finished_at: string | null
          id: string
          job_type: string
          last_error: string | null
          locked_until: string | null
          max_attempts: number
          parent_job_id: string | null
          payload: NonNullable<Json>
          priority: number
          result: Json | null
          run_after: string
          scheduled_by: string
          started_at: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          cancel_reason?: string | null
          created_at?: string
          dedupe_key?: string | null
          duration_ms?: number | null
          finished_at?: string | null
          id?: string
          job_type: string
          last_error?: string | null
          locked_until?: string | null
          max_attempts?: number
          parent_job_id?: string | null
          payload?: NonNullable<Json>
          priority?: number
          result?: Json | null
          run_after?: string
          scheduled_by?: string
          started_at?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          attempts?: number
          cancel_reason?: string | null
          created_at?: string
          dedupe_key?: string | null
          duration_ms?: number | null
          finished_at?: string | null
          id?: string
          job_type?: string
          last_error?: string | null
          locked_until?: string | null
          max_attempts?: number
          parent_job_id?: string | null
          payload?: NonNullable<Json>
          priority?: number
          result?: Json | null
          run_after?: string
          scheduled_by?: string
          started_at?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "system_jobs_parent_job_id_fkey"
            columns: ["parent_job_id"]
            isOneToOne: false
            referencedRelation: "sync_jobs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "system_jobs_parent_job_id_fkey"
            columns: ["parent_job_id"]
            isOneToOne: false
            referencedRelation: "system_jobs"
            referencedColumns: ["id"]
          },
        ]
      }
      teams: {
        Row: {
          code: string | null
          country: string | null
          created_at: string
          founded: number | null
          id: string
          is_national: boolean
          logo_url: string | null
          name: string
          short_name: string | null
          slug: string
          updated_at: string
          venue_name: string | null
        }
        ComputedFields: never
        Insert: {
          code?: string | null
          country?: string | null
          created_at?: string
          founded?: number | null
          id?: string
          is_national?: boolean
          logo_url?: string | null
          name: string
          short_name?: string | null
          slug: string
          updated_at?: string
          venue_name?: string | null
        }
        Update: {
          code?: string | null
          country?: string | null
          created_at?: string
          founded?: number | null
          id?: string
          is_national?: boolean
          logo_url?: string | null
          name?: string
          short_name?: string | null
          slug?: string
          updated_at?: string
          venue_name?: string | null
        }
        Relationships: []
      }
      trades: {
        Row: {
          created_at: string
          id: string
          market_id: string
          outcome_id: string
          price_per_share: number
          shares: number
          side: string
          total_cost: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          market_id: string
          outcome_id: string
          price_per_share: number
          shares: number
          side: string
          total_cost: number
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          market_id?: string
          outcome_id?: string
          price_per_share?: number
          shares?: number
          side?: string
          total_cost?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "trades_market_id_fkey"
            columns: ["market_id"]
            isOneToOne: false
            referencedRelation: "markets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "trades_outcome_id_fkey"
            columns: ["outcome_id"]
            isOneToOne: false
            referencedRelation: "market_outcomes"
            referencedColumns: ["id"]
          },
        ]
      }
      transactions: {
        Row: {
          amount: number
          created_at: string
          description: string | null
          id: string
          metadata: Json | null
          mpesa_receipt: string | null
          pesapal_tracking_id: string | null
          phone_number: string | null
          reference: string | null
          status: Database["public"]["Enums"]["transaction_status"]
          type: Database["public"]["Enums"]["transaction_type"]
          updated_at: string
          user_id: string
          wallet_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          description?: string | null
          id?: string
          metadata?: Json | null
          mpesa_receipt?: string | null
          pesapal_tracking_id?: string | null
          phone_number?: string | null
          reference?: string | null
          status?: Database["public"]["Enums"]["transaction_status"]
          type: Database["public"]["Enums"]["transaction_type"]
          updated_at?: string
          user_id: string
          wallet_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          description?: string | null
          id?: string
          metadata?: Json | null
          mpesa_receipt?: string | null
          pesapal_tracking_id?: string | null
          phone_number?: string | null
          reference?: string | null
          status?: Database["public"]["Enums"]["transaction_status"]
          type?: Database["public"]["Enums"]["transaction_type"]
          updated_at?: string
          user_id?: string
          wallet_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "transactions_wallet_id_fkey"
            columns: ["wallet_id"]
            isOneToOne: false
            referencedRelation: "wallets"
            referencedColumns: ["id"]
          },
        ]
      }
      transfers: {
        Row: {
          created_at: string
          fee_amount: number | null
          fee_type: string
          from_team_id: string | null
          id: string
          player_id: string
          source_url: string | null
          to_team_id: string | null
          transfer_date: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          fee_amount?: number | null
          fee_type?: string
          from_team_id?: string | null
          id?: string
          player_id: string
          source_url?: string | null
          to_team_id?: string | null
          transfer_date: string
        }
        Update: {
          created_at?: string
          fee_amount?: number | null
          fee_type?: string
          from_team_id?: string | null
          id?: string
          player_id?: string
          source_url?: string | null
          to_team_id?: string | null
          transfer_date?: string
        }
        Relationships: [
          {
            foreignKeyName: "transfers_from_team_id_fkey"
            columns: ["from_team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transfers_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: false
            referencedRelation: "players"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transfers_to_team_id_fkey"
            columns: ["to_team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      treasury_accounts: {
        Row: {
          balance: number
          bucket: Database["public"]["Enums"]["treasury_bucket"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          balance?: number
          bucket: Database["public"]["Enums"]["treasury_bucket"]
          updated_at?: string
        }
        Update: {
          balance?: number
          bucket?: Database["public"]["Enums"]["treasury_bucket"]
          updated_at?: string
        }
        Relationships: []
      }
      user_badges: {
        Row: {
          badge_id: string
          id: string
          unlocked_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          badge_id: string
          id?: string
          unlocked_at?: string
          user_id: string
        }
        Update: {
          badge_id?: string
          id?: string
          unlocked_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_badges_badge_id_fkey"
            columns: ["badge_id"]
            isOneToOne: false
            referencedRelation: "badges"
            referencedColumns: ["id"]
          },
        ]
      }
      user_favorite_teams: {
        Row: {
          created_at: string
          team_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          team_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          team_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_favorite_teams_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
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
      wallets: {
        Row: {
          balance: number
          bonus_balance: number
          casino_credit_balance: number
          created_at: string
          currency: string
          daily_withdrawal_total: number
          escrow_balance: number
          fantasy_entry_balance: number
          id: string
          last_deposit_at: string | null
          last_withdrawal_at: string | null
          locked_balance: number
          locked_reason: string | null
          pending_balance: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          balance?: number
          bonus_balance?: number
          casino_credit_balance?: number
          created_at?: string
          currency?: string
          daily_withdrawal_total?: number
          escrow_balance?: number
          fantasy_entry_balance?: number
          id?: string
          last_deposit_at?: string | null
          last_withdrawal_at?: string | null
          locked_balance?: number
          locked_reason?: string | null
          pending_balance?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          balance?: number
          bonus_balance?: number
          casino_credit_balance?: number
          created_at?: string
          currency?: string
          daily_withdrawal_total?: number
          escrow_balance?: number
          fantasy_entry_balance?: number
          id?: string
          last_deposit_at?: string | null
          last_withdrawal_at?: string | null
          locked_balance?: number
          locked_reason?: string | null
          pending_balance?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      watchlist: {
        Row: {
          alert_price: number | null
          created_at: string
          id: string
          market_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          alert_price?: number | null
          created_at?: string
          id?: string
          market_id: string
          user_id: string
        }
        Update: {
          alert_price?: number | null
          created_at?: string
          id?: string
          market_id?: string
          user_id?: string
        }
        Relationships: []
      }
      withdrawal_requests: {
        Row: {
          amount: number
          auto_approved: boolean
          created_at: string
          failure_reason: string | null
          id: string
          paid_at: string | null
          payment_method: string
          payout_reference: string | null
          phone_number: string | null
          provider: string | null
          review_reason: string | null
          reviewed_at: string | null
          reviewer_id: string | null
          status: Database["public"]["Enums"]["withdrawal_status"]
          transaction_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          auto_approved?: boolean
          created_at?: string
          failure_reason?: string | null
          id?: string
          paid_at?: string | null
          payment_method?: string
          payout_reference?: string | null
          phone_number?: string | null
          provider?: string | null
          review_reason?: string | null
          reviewed_at?: string | null
          reviewer_id?: string | null
          status?: Database["public"]["Enums"]["withdrawal_status"]
          transaction_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          amount?: number
          auto_approved?: boolean
          created_at?: string
          failure_reason?: string | null
          id?: string
          paid_at?: string | null
          payment_method?: string
          payout_reference?: string | null
          phone_number?: string | null
          provider?: string | null
          review_reason?: string | null
          reviewed_at?: string | null
          reviewer_id?: string | null
          status?: Database["public"]["Enums"]["withdrawal_status"]
          transaction_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      external_wager_records: {
        Row: { id: string; user_id: string; bookmaker_name: string; stake: number; combined_odds: number; currency: string; slip_snapshot: Json; placed_at: string; external_reference: string | null; user_reported_result: string; reported_at: string | null; created_at: string }
        Insert: { id?: string; user_id: string; bookmaker_name: string; stake: number; combined_odds: number; currency?: string; slip_snapshot: Json; placed_at: string; external_reference?: string | null; user_reported_result?: string; reported_at?: string | null; created_at?: string }
        Update: { id?: string; user_id?: string; bookmaker_name?: string; stake?: number; combined_odds?: number; currency?: string; slip_snapshot?: Json; placed_at?: string; external_reference?: string | null; user_reported_result?: string; reported_at?: string | null; created_at?: string }
        Relationships: []
      }
      subscription_plans: {
        Row: { id: string; plan_key: string; display_name: string; description: string | null; amount: number | null; currency: string; billing_interval: string; features: Json; is_public: boolean; is_active: boolean; created_at: string; updated_at: string }
        Insert: { id?: string; plan_key: string; display_name: string; description?: string | null; amount?: number | null; currency?: string; billing_interval?: string; features?: Json; is_public?: boolean; is_active?: boolean; created_at?: string; updated_at?: string }
        Update: { id?: string; plan_key?: string; display_name?: string; description?: string | null; amount?: number | null; currency?: string; billing_interval?: string; features?: Json; is_public?: boolean; is_active?: boolean; created_at?: string; updated_at?: string }
        Relationships: []
      }
      user_subscriptions: {
        Row: { id: string; user_id: string; plan_id: string; status: string; starts_at: string; current_period_start: string | null; current_period_end: string | null; cancel_at_period_end: boolean; provider: string | null; provider_customer_ref: string | null; provider_subscription_ref: string | null; created_at: string; updated_at: string }
        Insert: { id?: string; user_id: string; plan_id: string; status: string; starts_at: string; current_period_start?: string | null; current_period_end?: string | null; cancel_at_period_end?: boolean; provider?: string | null; provider_customer_ref?: string | null; provider_subscription_ref?: string | null; created_at?: string; updated_at?: string }
        Update: { id?: string; user_id?: string; plan_id?: string; status?: string; starts_at?: string; current_period_start?: string | null; current_period_end?: string | null; cancel_at_period_end?: boolean; provider?: string | null; provider_customer_ref?: string | null; provider_subscription_ref?: string | null; created_at?: string; updated_at?: string }
        Relationships: [{ foreignKeyName: "user_subscriptions_plan_id_fkey"; columns: ["plan_id"]; isOneToOne: false; referencedRelation: "subscription_plans"; referencedColumns: ["id"] }]
      }
      subscription_payment_events: {
        Row: { id: string; user_subscription_id: string | null; provider: string; provider_event_id: string; event_type: string; amount: number | null; currency: string; verified_at: string | null; payload_hash: string; created_at: string }
        Insert: { id?: string; user_subscription_id?: string | null; provider: string; provider_event_id: string; event_type: string; amount?: number | null; currency?: string; verified_at?: string | null; payload_hash: string; created_at?: string }
        Update: { id?: string; user_subscription_id?: string | null; provider?: string; provider_event_id?: string; event_type?: string; amount?: number | null; currency?: string; verified_at?: string | null; payload_hash?: string; created_at?: string }
        Relationships: []
      }
      super_logik_models: {
        Row: { id: string; model_key: string; version: string; display_name: string; description: string | null; status: string; metadata: Json; created_at: string }
        Insert: { id?: string; model_key: string; version: string; display_name: string; description?: string | null; status?: string; metadata?: Json; created_at?: string }
        Update: { id?: string; model_key?: string; version?: string; display_name?: string; description?: string | null; status?: string; metadata?: Json; created_at?: string }
        Relationships: []
      }
      super_logik_evidence_snapshots: {
        Row: { id: string; fixture_id: string; source_manifest: Json; input_snapshot: Json; data_quality: Json; captured_at: string; content_hash: string; created_at: string }
        Insert: { id?: string; fixture_id: string; source_manifest?: Json; input_snapshot: Json; data_quality?: Json; captured_at?: string; content_hash: string; created_at?: string }
        Update: { id?: string; fixture_id?: string; source_manifest?: Json; input_snapshot?: Json; data_quality?: Json; captured_at?: string; content_hash?: string; created_at?: string }
        Relationships: []
      }
      super_logik_predictions: {
        Row: { id: string; fixture_id: string; market_key: string; model_id: string; evidence_snapshot_id: string; probabilities: Json; rationale: Json; uncertainty: Json; status: string; generated_at: string; published_at: string | null; created_at: string }
        Insert: { id?: string; fixture_id: string; market_key: string; model_id: string; evidence_snapshot_id: string; probabilities: Json; rationale?: Json; uncertainty?: Json; status?: string; generated_at?: string; published_at?: string | null; created_at?: string }
        Update: { id?: string; fixture_id?: string; market_key?: string; model_id?: string; evidence_snapshot_id?: string; probabilities?: Json; rationale?: Json; uncertainty?: Json; status?: string; generated_at?: string; published_at?: string | null; created_at?: string }
        Relationships: [
          { foreignKeyName: "super_logik_predictions_model_id_fkey"; columns: ["model_id"]; isOneToOne: false; referencedRelation: "super_logik_models"; referencedColumns: ["id"] },
          { foreignKeyName: "super_logik_predictions_evidence_snapshot_id_fkey"; columns: ["evidence_snapshot_id"]; isOneToOne: false; referencedRelation: "super_logik_evidence_snapshots"; referencedColumns: ["id"] }
        ]
      }
      super_logik_prediction_outcomes: {
        Row: { id: string; prediction_id: string; outcome_key: string; actual_result: Json; verification_source: Json; resolved_at: string; brier_score: number | null; log_loss: number | null; created_at: string }
        Insert: { id?: string; prediction_id: string; outcome_key: string; actual_result: Json; verification_source?: Json; resolved_at: string; brier_score?: number | null; log_loss?: number | null; created_at?: string }
        Update: { id?: string; prediction_id?: string; outcome_key?: string; actual_result?: Json; verification_source?: Json; resolved_at?: string; brier_score?: number | null; log_loss?: number | null; created_at?: string }
        Relationships: [{ foreignKeyName: "super_logik_prediction_outcomes_prediction_id_fkey"; columns: ["prediction_id"]; isOneToOne: true; referencedRelation: "super_logik_predictions"; referencedColumns: ["id"] }]
      }
    }
    Views: {
      match_h2h: {
        Row: {
          away_score: number | null
          away_team_id: string | null
          home_score: number | null
          home_team_id: string | null
          kickoff_at: string | null
          match_id: string | null
          team_a: string | null
          team_b: string | null
        }
        ComputedFields: never
        Insert: {
          away_score?: number | null
          away_team_id?: string | null
          home_score?: number | null
          home_team_id?: string | null
          kickoff_at?: string | null
          match_id?: string | null
          team_a?: never
          team_b?: never
        }
        Update: {
          away_score?: number | null
          away_team_id?: string | null
          home_score?: number | null
          home_team_id?: string | null
          kickoff_at?: string | null
          match_id?: string | null
          team_a?: never
          team_b?: never
        }
        Relationships: [
          {
            foreignKeyName: "platform_matches_away_team_id_fkey"
            columns: ["away_team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "platform_matches_home_team_id_fkey"
            columns: ["home_team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      public_profiles: {
        Row: {
          accuracy_rate: number | null
          avatar_url: string | null
          best_streak: number | null
          bio: string | null
          created_at: string | null
          current_streak: number | null
          followers_count: number | null
          id: string | null
          reputation_score: number | null
          subscription_plan:
            | Database["public"]["Enums"]["subscription_plan"]
            | null
          username: string | null
        }
        ComputedFields: never
        Insert: {
          accuracy_rate?: number | null
          avatar_url?: string | null
          best_streak?: number | null
          bio?: string | null
          created_at?: string | null
          current_streak?: number | null
          followers_count?: number | null
          id?: string | null
          reputation_score?: number | null
          subscription_plan?:
            | Database["public"]["Enums"]["subscription_plan"]
            | null
          username?: string | null
        }
        Update: {
          accuracy_rate?: number | null
          avatar_url?: string | null
          best_streak?: number | null
          bio?: string | null
          created_at?: string | null
          current_streak?: number | null
          followers_count?: number | null
          id?: string | null
          reputation_score?: number | null
          subscription_plan?:
            | Database["public"]["Enums"]["subscription_plan"]
            | null
          username?: string | null
        }
        Relationships: []
      }
      sync_jobs: {
        Row: {
          attempts: number | null
          cancel_reason: string | null
          created_at: string | null
          duration_ms: number | null
          finished_at: string | null
          id: string | null
          job_type: string | null
          last_error: string | null
          locked_until: string | null
          max_attempts: number | null
          parent_job_id: string | null
          payload: Json | null
          priority: number | null
          result: Json | null
          run_after: string | null
          scheduled_by: string | null
          started_at: string | null
          status: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          attempts?: number | null
          cancel_reason?: string | null
          created_at?: string | null
          duration_ms?: number | null
          finished_at?: string | null
          id?: string | null
          job_type?: string | null
          last_error?: string | null
          locked_until?: string | null
          max_attempts?: number | null
          parent_job_id?: string | null
          payload?: Json | null
          priority?: number | null
          result?: Json | null
          run_after?: string | null
          scheduled_by?: string | null
          started_at?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          attempts?: number | null
          cancel_reason?: string | null
          created_at?: string | null
          duration_ms?: number | null
          finished_at?: string | null
          id?: string | null
          job_type?: string | null
          last_error?: string | null
          locked_until?: string | null
          max_attempts?: number | null
          parent_job_id?: string | null
          payload?: Json | null
          priority?: number | null
          result?: Json | null
          run_after?: string | null
          scheduled_by?: string | null
          started_at?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "system_jobs_parent_job_id_fkey"
            columns: ["parent_job_id"]
            isOneToOne: false
            referencedRelation: "sync_jobs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "system_jobs_parent_job_id_fkey"
            columns: ["parent_job_id"]
            isOneToOne: false
            referencedRelation: "system_jobs"
            referencedColumns: ["id"]
          },
        ]
      }
      sync_logs: {
        Row: {
          created_at: string | null
          error_message: string | null
          id: string | null
          raw_data: Json | null
          records_fetched: number | null
          records_processed: number | null
          source_id: string | null
          source_name: string | null
          status: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          error_message?: string | null
          id?: string | null
          raw_data?: Json | null
          records_fetched?: number | null
          records_processed?: number | null
          source_id?: string | null
          source_name?: string | null
          status?: string | null
        }
        Update: {
          created_at?: string | null
          error_message?: string | null
          id?: string | null
          raw_data?: Json | null
          records_fetched?: number | null
          records_processed?: number | null
          source_id?: string | null
          source_name?: string | null
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ingestion_logs_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "source_registry"
            referencedColumns: ["id"]
          },
        ]
      }
      v_crash_rounds_public: {
        Row: {
          betting_ends_at: string | null
          crash_point: number | null
          crashed_at: string | null
          created_at: string | null
          game_key: string | null
          id: string | null
          round_no: number | null
          seed_hash: string | null
          server_seed: string | null
          settled_at: string | null
          started_at: string | null
          status: string | null
          total_paid: number | null
          total_staked: number | null
        }
        ComputedFields: never
        Insert: {
          betting_ends_at?: string | null
          crash_point?: never
          crashed_at?: string | null
          created_at?: string | null
          game_key?: string | null
          id?: string | null
          round_no?: number | null
          seed_hash?: string | null
          server_seed?: never
          settled_at?: string | null
          started_at?: string | null
          status?: string | null
          total_paid?: number | null
          total_staked?: number | null
        }
        Update: {
          betting_ends_at?: string | null
          crash_point?: never
          crashed_at?: string | null
          created_at?: string | null
          game_key?: string | null
          id?: string | null
          round_no?: number | null
          seed_hash?: string | null
          server_seed?: never
          settled_at?: string | null
          started_at?: string | null
          status?: string | null
          total_paid?: number | null
          total_staked?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "crash_rounds_game_key_fkey"
            columns: ["game_key"]
            isOneToOne: false
            referencedRelation: "casino_games"
            referencedColumns: ["key"]
          },
        ]
      }
      v_job_health: {
        Row: {
          avg_duration_ms: number | null
          cron_expression: string | null
          display_name: string | null
          enabled: boolean | null
          failure_24h: number | null
          job_type: string | null
          last_run: string | null
          next_run: string | null
          pending_count: number | null
          running_count: number | null
          success_24h: number | null
        }
        ComputedFields: never
        Insert: {
          avg_duration_ms?: never
          cron_expression?: string | null
          display_name?: string | null
          enabled?: boolean | null
          failure_24h?: never
          job_type?: string | null
          last_run?: never
          next_run?: never
          pending_count?: never
          running_count?: never
          success_24h?: never
        }
        Update: {
          avg_duration_ms?: never
          cron_expression?: string | null
          display_name?: string | null
          enabled?: boolean | null
          failure_24h?: never
          job_type?: string | null
          last_run?: never
          next_run?: never
          pending_count?: never
          running_count?: never
          success_24h?: never
        }
        Relationships: []
      }
      v_stuck_deposits: {
        Row: {
          amount: number | null
          created_at: string | null
          id: string | null
          minutes_pending: number | null
          pesapal_tracking_id: string | null
          reference: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount?: number | null
          created_at?: string | null
          id?: string | null
          minutes_pending?: never
          pesapal_tracking_id?: string | null
          reference?: string | null
          user_id?: string | null
        }
        Update: {
          amount?: number | null
          created_at?: string | null
          id?: string | null
          minutes_pending?: never
          pesapal_tracking_id?: string | null
          reference?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      v_treasury_balances: {
        Row: {
          bucket: Database["public"]["Enums"]["treasury_bucket"] | null
          cached_balance: number | null
          drift: number | null
          ledger_balance: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_unsettled_slips: {
        Row: {
          created_at: string | null
          last_kickoff: string | null
          potential_payout: number | null
          slip_id: string | null
          stake: number | null
          user_id: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_wallet_balance: {
        Row: {
          balance: number | null
          bucket: string | null
          last_movement_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Relationships: []
      }
    }
    Functions: {
      admin_list_profiles: {
        Args: Record<PropertyKey, never>
        Returns: {
          accuracy_rate: number
          avatar_url: string | null
          best_streak: number
          bio: string | null
          created_at: string
          current_streak: number
          email: string | null
          email_verified: boolean
          followers_count: number
          id: string
          phone_number: string | null
          phone_verified: boolean
          reputation_score: number
          risk_score: number
          subscription_plan: Database["public"]["Enums"]["subscription_plan"]
          username: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "profiles"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      claim_jobs: {
        Args: { p_limit?: number; p_worker?: string }
        Returns: {
          attempts: number
          cancel_reason: string | null
          created_at: string
          dedupe_key: string | null
          duration_ms: number | null
          finished_at: string | null
          id: string
          job_type: string
          last_error: string | null
          locked_until: string | null
          max_attempts: number
          parent_job_id: string | null
          payload: NonNullable<Json>
          priority: number
          result: Json | null
          run_after: string
          scheduled_by: string
          started_at: string | null
          status: string
          updated_at: string
        }[]
        SetofOptions: {
          from: "*"
          to: "system_jobs"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      credit_balance: {
        Args: { p_amount: number; p_balance_type?: string; p_user_id: string }
        Returns: boolean
      }
      deduct_balance: {
        Args: { p_amount: number; p_balance_type?: string; p_user_id: string }
        Returns: boolean
      }
      deduct_balance_idempotent: {
        Args: {
          p_amount: number
          p_balance_type?: string
          p_idempotency_key?: string
          p_user_id: string
        }
        Returns: boolean
      }
      derived_balance: { Args: { p_user_id: string }; Returns: number }
      fn_admin_claim_withdrawal: {
        Args: { p_admin_id: string; p_reason: string; p_request_id: string }
        Returns: Json
      }
      fn_admin_reject_withdrawal: {
        Args: { p_admin_id: string; p_reason: string; p_request_id: string }
        Returns: Json
      }
      fn_admin_settle_withdrawal: {
        Args: { p_admin_id: string; p_reference?: string; p_request_id: string }
        Returns: Json
      }
      fn_attribute_creator_payout: {
        Args: {
          p_basis_volume: number
          p_creator_id: string
          p_market_id: string
        }
        Returns: string
      }
      fn_crash_cashout: {
        Args: {
          p_bet_id: string
          p_idempotency_key: string
          p_multiplier: number
          p_user_id: string
        }
        Returns: Json
      }
      fn_crash_place_bet: {
        Args: {
          p_auto_cashout: number
          p_idempotency_key: string
          p_round_id: string
          p_stake: number
          p_user_id: string
        }
        Returns: Json
      }
      fn_crash_round_feed: {
        Args: { p_round_id: string }
        Returns: {
          bet_id: string
          cashout_multiplier: number
          payout: number
          stake: number
          status: string
          username: string
        }[]
      }
      fn_crash_settle_round: { Args: { p_round_id: string }; Returns: Json }
      fn_credit_deposit: {
        Args: {
          p_provider_reference: string
          p_receipt: string
          p_transaction_id: string
        }
        Returns: Json
      }
      fn_expire_stale_fixtures: {
        Args: { p_live_grace_hours?: number; p_upcoming_grace_hours?: number }
        Returns: Json
      }
      fn_fail_withdrawal_payout: {
        Args: { p_reason: string; p_request_id: string }
        Returns: Json
      }
      fn_generate_match_odds: { Args: { p_match_id: string }; Returns: number }
      fn_grade_match: { Args: { p_match_id: string }; Returns: Json }
      fn_grade_selection: {
        Args: {
          p_away: number
          p_home: number
          p_line: number
          p_market: string
          p_selection: string
        }
        Returns: string
      }
      fn_increment_creator_payout: {
        Args: { p_amount: number; p_user_id: string }
        Returns: undefined
      }
      fn_p2p_accept_challenge: {
        Args: {
          p_challenge_id: string
          p_idempotency_key: string
          p_opponent_id: string
        }
        Returns: Json
      }
      fn_p2p_cancel_challenge: {
        Args: {
          p_challenge_id: string
          p_idempotency_key: string
          p_user_id: string
        }
        Returns: Json
      }
      fn_p2p_create_challenge: {
        Args: {
          p_challenger_id: string
          p_idempotency_key: string
          p_outcome_source: string
          p_rules: string
          p_stake: number
        }
        Returns: Json
      }
      fn_p2p_resolve_challenge: {
        Args: {
          p_admin_id: string
          p_challenge_id: string
          p_idempotency_key: string
          p_reason: string
          p_winner_id: string
        }
        Returns: Json
      }
      fn_place_bet_slip: {
        Args: {
          p_idempotency_key: string
          p_selections: Json
          p_slip_type: string
          p_stake: number
          p_user_id: string
        }
        Returns: Json
      }
      fn_post_double_entry: {
        Args: {
          p_amount: number
          p_credit_bucket: Database["public"]["Enums"]["treasury_bucket"]
          p_credit_user: string
          p_debit_bucket: Database["public"]["Enums"]["treasury_bucket"]
          p_debit_user: string
          p_description: string
          p_entry_type: string
          p_event_id: string
          p_idempotency_key: string
          p_reference_id: string
        }
        Returns: Json
      }
      fn_purchase_intelligence_pro: {
        Args: { p_idempotency_key: string; p_plan_key: string }
        Returns: Json
      }
      fn_refund_market: {
        Args: { p_idempotency_key: string; p_market_id: string }
        Returns: Json
      }
      fn_request_withdrawal: {
        Args: { p_amount: number; p_phone?: string; p_user_id: string }
        Returns: Json
      }
      fn_roulette_spin: {
        Args: {
          p_bets: Json
          p_client_seed: string
          p_idempotency_key: string
          p_user_id: string
        }
        Returns: Json
      }
      fn_seed_platform_funds: {
        Args: {
          p_admin_id: string
          p_amount: number
          p_bucket: Database["public"]["Enums"]["treasury_bucket"]
          p_direction: string
          p_reason: string
        }
        Returns: Json
      }
      fn_settle_market_payout: {
        Args: {
          p_idempotency_key: string
          p_market_id: string
          p_winning_outcome_id: string
        }
        Returns: Json
      }
      fn_settle_match_bets: { Args: { p_match_id: string }; Returns: Json }
      fn_settle_pending_matches: { Args: { p_limit?: number }; Returns: Json }
      fn_settle_slip: { Args: { p_slip_id: string }; Returns: Json }
      fn_settle_trade: {
        Args: {
          p_amount: number
          p_idempotency_key: string
          p_market_id: string
          p_outcome_id: string
          p_price: number
          p_shares: number
          p_side?: string
          p_user_id: string
        }
        Returns: Json
      }
      fn_upsert_odds: {
        Args: {
          p_line: number
          p_margin_bps: number
          p_market: string
          p_match_id: string
          p_prob: number
          p_selection: string
        }
        Returns: undefined
      }
      get_guest_session: {
        Args: { p_guest_id: string }
        Returns: {
          converted_user_id: string | null
          created_at: string
          credits: number
          device_fingerprint: string | null
          expired: boolean
          guest_id: string
          id: string
          last_active_at: string
        }
        SetofOptions: {
          from: "*"
          to: "guest_sessions"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      get_market_recent_trades: {
        Args: { p_limit?: number; p_market_id: string }
        Returns: {
          created_at: string
          id: string
          market_id: string
          outcome_id: string
          price_per_share: number
          shares: number
          side: string
          total_cost: number
          username: string
        }[]
      }
      get_own_profile: {
        Args: Record<PropertyKey, never>
        Returns: {
          accuracy_rate: number
          avatar_url: string | null
          best_streak: number
          bio: string | null
          created_at: string
          current_streak: number
          email: string | null
          email_verified: boolean
          followers_count: number
          id: string
          phone_number: string | null
          phone_verified: boolean
          reputation_score: number
          risk_score: number
          subscription_plan: Database["public"]["Enums"]["subscription_plan"]
          username: string | null
        }
        SetofOptions: {
          from: "*"
          to: "profiles"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      has_any_role: {
        Args: {
          _roles: Database["public"]["Enums"]["app_role"][]
          _user_id: string
        }
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      lock_for_withdrawal: {
        Args: { p_amount: number; p_user_id: string }
        Returns: boolean
      }
      match_vote_tally: {
        Args: { p_match_ids: string[] }
        Returns: {
          away_votes: number
          draw_votes: number
          home_votes: number
          match_id: string
          total_votes: number
        }[]
      }
      reap_stale_jobs: { Args: Record<PropertyKey, never>; Returns: number }
      release_withdrawal_lock: {
        Args: { p_amount: number; p_user_id: string }
        Returns: boolean
      }
    }
      fn_has_subscription_entitlement: { Args: { p_feature: string }; Returns: boolean }
      fn_super_logik_performance: { Args: Record<PropertyKey, never>; Returns: { resolved_count: number; accuracy: number | null; mean_brier_score: number | null; mean_log_loss: number | null }[] }
    Enums: {
      app_role:
        | "admin"
        | "moderator"
        | "user"
        | "verified_user"
        | "risk_flagged"
        | "market_operator"
        | "super_admin"
        | "trusted_predictor"
        | "analyst"
        | "market_creator"
        | "verified_creator"
        | "market_manager"
        | "mini_admin"
      bet_status: "pending" | "accepted" | "declined" | "resolved" | "cancelled"
      creator_payout_status: "pending" | "approved" | "paid" | "rejected"
      creator_subscription_status: "active" | "cancelled" | "expired"
      creator_tier: "bronze" | "silver" | "gold" | "platinum"
      market_status:
        | "open"
        | "closed"
        | "resolved"
        | "cancelled"
        | "draft"
        | "review"
        | "published"
        | "active"
        | "frozen"
        | "settled"
        | "archived"
      match_pick: "home" | "draw" | "away"
      match_status: "upcoming" | "live" | "finished" | "postponed" | "cancelled"
      p2p_status:
        | "draft"
        | "open"
        | "matched"
        | "active"
        | "resolved"
        | "disputed"
        | "cancelled"
      prediction_status: "pending" | "correct" | "incorrect"
      subscription_plan: "free" | "weekly" | "monthly" | "quarterly"
      transaction_status: "pending" | "completed" | "failed" | "cancelled"
      transaction_type:
        | "deposit"
        | "withdrawal"
        | "bet_stake"
        | "bet_win"
        | "bet_refund"
        | "house_fee"
      treasury_bucket:
        | "user_funds"
        | "platform_revenue"
        | "liquidity_pool"
        | "settlement_reserve"
        | "operational_reserve"
      vote_type: "up" | "down"
      withdrawal_status:
        | "pending"
        | "approved"
        | "rejected"
        | "processing"
        | "paid"
        | "failed"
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
      app_role: [
        "admin",
        "moderator",
        "user",
        "verified_user",
        "risk_flagged",
        "market_operator",
        "super_admin",
        "trusted_predictor",
        "analyst",
        "market_creator",
        "verified_creator",
        "market_manager",
        "mini_admin",
      ],
      bet_status: ["pending", "accepted", "declined", "resolved", "cancelled"],
      creator_payout_status: ["pending", "approved", "paid", "rejected"],
      creator_subscription_status: ["active", "cancelled", "expired"],
      creator_tier: ["bronze", "silver", "gold", "platinum"],
      market_status: [
        "open",
        "closed",
        "resolved",
        "cancelled",
        "draft",
        "review",
        "published",
        "active",
        "frozen",
        "settled",
        "archived",
      ],
      match_pick: ["home", "draw", "away"],
      match_status: ["upcoming", "live", "finished", "postponed", "cancelled"],
      p2p_status: [
        "draft",
        "open",
        "matched",
        "active",
        "resolved",
        "disputed",
        "cancelled",
      ],
      prediction_status: ["pending", "correct", "incorrect"],
      subscription_plan: ["free", "weekly", "monthly", "quarterly"],
      transaction_status: ["pending", "completed", "failed", "cancelled"],
      transaction_type: [
        "deposit",
        "withdrawal",
        "bet_stake",
        "bet_win",
        "bet_refund",
        "house_fee",
      ],
      treasury_bucket: [
        "user_funds",
        "platform_revenue",
        "liquidity_pool",
        "settlement_reserve",
        "operational_reserve",
      ],
      vote_type: ["up", "down"],
      withdrawal_status: [
        "pending",
        "approved",
        "rejected",
        "processing",
        "paid",
        "failed",
      ],
    },
  },
} as const
