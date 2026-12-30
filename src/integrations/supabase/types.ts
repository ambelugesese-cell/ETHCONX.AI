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
    PostgrestVersion: "14.17"
  }
  public: {
    Tables: {
      approval_requests: {
        Row: {
          created_at: string
          currency: string
          current_stage: number
          decided_at: string | null
          description: string | null
          due_date: string | null
          entity_id: string | null
          entity_table: string | null
          id: string
          mode: string
          project_id: string
          request_type: string
          requested_by: string | null
          status: Database["public"]["Enums"]["workflow_status"]
          title: string
          updated_at: string
          value_amount: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          currency?: string
          current_stage?: number
          decided_at?: string | null
          description?: string | null
          due_date?: string | null
          entity_id?: string | null
          entity_table?: string | null
          id?: string
          mode?: string
          project_id: string
          request_type?: string
          requested_by?: string | null
          status?: Database["public"]["Enums"]["workflow_status"]
          title: string
          updated_at?: string
          value_amount?: number
        }
        Update: {
          created_at?: string
          currency?: string
          current_stage?: number
          decided_at?: string | null
          description?: string | null
          due_date?: string | null
          entity_id?: string | null
          entity_table?: string | null
          id?: string
          mode?: string
          project_id?: string
          request_type?: string
          requested_by?: string | null
          status?: Database["public"]["Enums"]["workflow_status"]
          title?: string
          updated_at?: string
          value_amount?: number
        }
        Relationships: [
          {
            foreignKeyName: "approval_requests_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      approval_steps: {
        Row: {
          approver_id: string | null
          approver_name: string
          approver_role: string | null
          comments: string | null
          created_at: string
          decided_at: string | null
          decision: string
          id: string
          project_id: string
          request_id: string
          stage: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          approver_id?: string | null
          approver_name: string
          approver_role?: string | null
          comments?: string | null
          created_at?: string
          decided_at?: string | null
          decision?: string
          id?: string
          project_id: string
          request_id: string
          stage?: number
          updated_at?: string
        }
        Update: {
          approver_id?: string | null
          approver_name?: string
          approver_role?: string | null
          comments?: string | null
          created_at?: string
          decided_at?: string | null
          decision?: string
          id?: string
          project_id?: string
          request_id?: string
          stage?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "approval_steps_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "approval_steps_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "approval_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      asset_audit: {
        Row: {
          action: string
          actor_id: string | null
          asset_id: string | null
          created_at: string
          entity: string
          id: string
          new_value: Json | null
          old_value: Json | null
          project_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          asset_id?: string | null
          created_at?: string
          entity: string
          id?: string
          new_value?: Json | null
          old_value?: Json | null
          project_id: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          asset_id?: string | null
          created_at?: string
          entity?: string
          id?: string
          new_value?: Json | null
          old_value?: Json | null
          project_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "asset_audit_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      asset_costs: {
        Row: {
          amount: number
          asset_id: string
          cost_date: string | null
          cost_type: string
          created_at: string
          created_by: string | null
          id: string
          is_estimate: boolean
          notes: string | null
          project_id: string
          updated_at: string
          work_order_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount?: number
          asset_id: string
          cost_date?: string | null
          cost_type?: string
          created_at?: string
          created_by?: string | null
          id?: string
          is_estimate?: boolean
          notes?: string | null
          project_id: string
          updated_at?: string
          work_order_id?: string | null
        }
        Update: {
          amount?: number
          asset_id?: string
          cost_date?: string | null
          cost_type?: string
          created_at?: string
          created_by?: string | null
          id?: string
          is_estimate?: boolean
          notes?: string | null
          project_id?: string
          updated_at?: string
          work_order_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "asset_costs_asset_id_fkey"
            columns: ["asset_id"]
            isOneToOne: false
            referencedRelation: "assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "asset_costs_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "asset_costs_work_order_id_fkey"
            columns: ["work_order_id"]
            isOneToOne: false
            referencedRelation: "asset_work_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      asset_facilities: {
        Row: {
          area_m2: number | null
          code: string | null
          created_at: string
          created_by: string | null
          id: string
          latitude: number | null
          level: string
          longitude: number | null
          name: string
          notes: string | null
          occupancy: number | null
          parent_id: string | null
          project_id: string
          systems: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          area_m2?: number | null
          code?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          latitude?: number | null
          level?: string
          longitude?: number | null
          name: string
          notes?: string | null
          occupancy?: number | null
          parent_id?: string | null
          project_id: string
          systems?: string | null
          updated_at?: string
        }
        Update: {
          area_m2?: number | null
          code?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          latitude?: number | null
          level?: string
          longitude?: number | null
          name?: string
          notes?: string | null
          occupancy?: number | null
          parent_id?: string | null
          project_id?: string
          systems?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "asset_facilities_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "asset_facilities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "asset_facilities_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      asset_health_history: {
        Row: {
          asset_id: string
          created_at: string
          factors: Json | null
          health_index: number
          health_state: string
          id: string
          project_id: string
        }
        ComputedFields: never
        Insert: {
          asset_id: string
          created_at?: string
          factors?: Json | null
          health_index: number
          health_state: string
          id?: string
          project_id: string
        }
        Update: {
          asset_id?: string
          created_at?: string
          factors?: Json | null
          health_index?: number
          health_state?: string
          id?: string
          project_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "asset_health_history_asset_id_fkey"
            columns: ["asset_id"]
            isOneToOne: false
            referencedRelation: "assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "asset_health_history_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      asset_iot_devices: {
        Row: {
          asset_id: string
          auto_work_order: boolean
          battery_pct: number | null
          created_at: string
          created_by: string | null
          id: string
          last_seen: string | null
          last_value: number | null
          max_threshold: number | null
          min_threshold: number | null
          name: string
          project_id: string
          sensor_type: string
          status: string
          unit: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          asset_id: string
          auto_work_order?: boolean
          battery_pct?: number | null
          created_at?: string
          created_by?: string | null
          id?: string
          last_seen?: string | null
          last_value?: number | null
          max_threshold?: number | null
          min_threshold?: number | null
          name: string
          project_id: string
          sensor_type?: string
          status?: string
          unit?: string | null
          updated_at?: string
        }
        Update: {
          asset_id?: string
          auto_work_order?: boolean
          battery_pct?: number | null
          created_at?: string
          created_by?: string | null
          id?: string
          last_seen?: string | null
          last_value?: number | null
          max_threshold?: number | null
          min_threshold?: number | null
          name?: string
          project_id?: string
          sensor_type?: string
          status?: string
          unit?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "asset_iot_devices_asset_id_fkey"
            columns: ["asset_id"]
            isOneToOne: false
            referencedRelation: "assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "asset_iot_devices_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      asset_iot_readings: {
        Row: {
          breach: boolean
          created_at: string
          device_id: string
          id: string
          project_id: string
          value: number
        }
        ComputedFields: never
        Insert: {
          breach?: boolean
          created_at?: string
          device_id: string
          id?: string
          project_id: string
          value: number
        }
        Update: {
          breach?: boolean
          created_at?: string
          device_id?: string
          id?: string
          project_id?: string
          value?: number
        }
        Relationships: [
          {
            foreignKeyName: "asset_iot_readings_device_id_fkey"
            columns: ["device_id"]
            isOneToOne: false
            referencedRelation: "asset_iot_devices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "asset_iot_readings_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      asset_maintenance_plans: {
        Row: {
          active: boolean
          asset_id: string
          assigned_to: string | null
          checklist: string | null
          created_at: string
          created_by: string | null
          est_cost: number | null
          est_hours: number | null
          frequency: string
          id: string
          interval_value: number | null
          last_done: string | null
          next_due: string | null
          plan_type: string
          project_id: string
          safety: string | null
          skill: string | null
          spare_parts: string | null
          title: string
          tools: string | null
          trigger_type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          asset_id: string
          assigned_to?: string | null
          checklist?: string | null
          created_at?: string
          created_by?: string | null
          est_cost?: number | null
          est_hours?: number | null
          frequency?: string
          id?: string
          interval_value?: number | null
          last_done?: string | null
          next_due?: string | null
          plan_type?: string
          project_id: string
          safety?: string | null
          skill?: string | null
          spare_parts?: string | null
          title: string
          tools?: string | null
          trigger_type?: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          asset_id?: string
          assigned_to?: string | null
          checklist?: string | null
          created_at?: string
          created_by?: string | null
          est_cost?: number | null
          est_hours?: number | null
          frequency?: string
          id?: string
          interval_value?: number | null
          last_done?: string | null
          next_due?: string | null
          plan_type?: string
          project_id?: string
          safety?: string | null
          skill?: string | null
          spare_parts?: string | null
          title?: string
          tools?: string | null
          trigger_type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "asset_maintenance_plans_asset_id_fkey"
            columns: ["asset_id"]
            isOneToOne: false
            referencedRelation: "assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "asset_maintenance_plans_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      asset_scans: {
        Row: {
          asset_id: string
          created_at: string
          id: string
          latitude: number | null
          longitude: number | null
          project_id: string
          scanned_by: string | null
          tag_code: string | null
        }
        ComputedFields: never
        Insert: {
          asset_id: string
          created_at?: string
          id?: string
          latitude?: number | null
          longitude?: number | null
          project_id: string
          scanned_by?: string | null
          tag_code?: string | null
        }
        Update: {
          asset_id?: string
          created_at?: string
          id?: string
          latitude?: number | null
          longitude?: number | null
          project_id?: string
          scanned_by?: string | null
          tag_code?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "asset_scans_asset_id_fkey"
            columns: ["asset_id"]
            isOneToOne: false
            referencedRelation: "assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "asset_scans_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      asset_service_requests: {
        Row: {
          asset_id: string | null
          category: string | null
          created_at: string
          created_by: string | null
          description: string | null
          facility_id: string | null
          id: string
          priority: string | null
          project_id: string
          requester: string | null
          status: string
          title: string
          updated_at: string
          work_order_id: string | null
        }
        ComputedFields: never
        Insert: {
          asset_id?: string | null
          category?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          facility_id?: string | null
          id?: string
          priority?: string | null
          project_id: string
          requester?: string | null
          status?: string
          title: string
          updated_at?: string
          work_order_id?: string | null
        }
        Update: {
          asset_id?: string | null
          category?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          facility_id?: string | null
          id?: string
          priority?: string | null
          project_id?: string
          requester?: string | null
          status?: string
          title?: string
          updated_at?: string
          work_order_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "asset_service_requests_asset_id_fkey"
            columns: ["asset_id"]
            isOneToOne: false
            referencedRelation: "assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "asset_service_requests_facility_id_fkey"
            columns: ["facility_id"]
            isOneToOne: false
            referencedRelation: "asset_facilities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "asset_service_requests_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "asset_service_requests_work_order_id_fkey"
            columns: ["work_order_id"]
            isOneToOne: false
            referencedRelation: "asset_work_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      asset_tags: {
        Row: {
          active: boolean
          asset_id: string
          barcode: string | null
          created_at: string
          created_by: string | null
          id: string
          nfc_id: string | null
          project_id: string
          replaced_reason: string | null
          tag_code: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          asset_id: string
          barcode?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          nfc_id?: string | null
          project_id: string
          replaced_reason?: string | null
          tag_code: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          asset_id?: string
          barcode?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          nfc_id?: string | null
          project_id?: string
          replaced_reason?: string | null
          tag_code?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "asset_tags_asset_id_fkey"
            columns: ["asset_id"]
            isOneToOne: false
            referencedRelation: "assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "asset_tags_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      asset_work_orders: {
        Row: {
          actual_end: string | null
          actual_start: string | null
          asset_id: string | null
          assigned_to: string | null
          completion_notes: string | null
          condition_after: number | null
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          labor_cost: number | null
          labor_hours: number | null
          material_cost: number | null
          materials: string | null
          plan_id: string | null
          planned_end: string | null
          planned_start: string | null
          priority: string
          project_id: string
          signed_off_by: string | null
          source: string
          status: string
          title: string
          updated_at: string
          wo_number: string
          work_type: string
        }
        ComputedFields: never
        Insert: {
          actual_end?: string | null
          actual_start?: string | null
          asset_id?: string | null
          assigned_to?: string | null
          completion_notes?: string | null
          condition_after?: number | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          labor_cost?: number | null
          labor_hours?: number | null
          material_cost?: number | null
          materials?: string | null
          plan_id?: string | null
          planned_end?: string | null
          planned_start?: string | null
          priority?: string
          project_id: string
          signed_off_by?: string | null
          source?: string
          status?: string
          title: string
          updated_at?: string
          wo_number?: string
          work_type?: string
        }
        Update: {
          actual_end?: string | null
          actual_start?: string | null
          asset_id?: string | null
          assigned_to?: string | null
          completion_notes?: string | null
          condition_after?: number | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          labor_cost?: number | null
          labor_hours?: number | null
          material_cost?: number | null
          materials?: string | null
          plan_id?: string | null
          planned_end?: string | null
          planned_start?: string | null
          priority?: string
          project_id?: string
          signed_off_by?: string | null
          source?: string
          status?: string
          title?: string
          updated_at?: string
          wo_number?: string
          work_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "asset_work_orders_asset_id_fkey"
            columns: ["asset_id"]
            isOneToOne: false
            referencedRelation: "assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "asset_work_orders_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "asset_maintenance_plans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "asset_work_orders_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      assets: {
        Row: {
          asset_code: string
          asset_type: string
          capital_cost: number | null
          category: string | null
          commissioned_on: string | null
          condition_score: number | null
          contractor: string | null
          created_at: string
          created_by: string | null
          currency: string | null
          facility_id: string | null
          health_index: number | null
          health_state: string | null
          id: string
          installed_on: string | null
          latitude: number | null
          longitude: number | null
          manufacturer: string | null
          model: string | null
          name: string
          notes: string | null
          operating_hours: number | null
          owner: string | null
          project_id: string
          replacement_value: number | null
          responsible: string | null
          serial_number: string | null
          status: string
          subcategory: string | null
          updated_at: string
          useful_life_years: number | null
          warranty_until: string | null
        }
        ComputedFields: never
        Insert: {
          asset_code?: string
          asset_type?: string
          capital_cost?: number | null
          category?: string | null
          commissioned_on?: string | null
          condition_score?: number | null
          contractor?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string | null
          facility_id?: string | null
          health_index?: number | null
          health_state?: string | null
          id?: string
          installed_on?: string | null
          latitude?: number | null
          longitude?: number | null
          manufacturer?: string | null
          model?: string | null
          name: string
          notes?: string | null
          operating_hours?: number | null
          owner?: string | null
          project_id: string
          replacement_value?: number | null
          responsible?: string | null
          serial_number?: string | null
          status?: string
          subcategory?: string | null
          updated_at?: string
          useful_life_years?: number | null
          warranty_until?: string | null
        }
        Update: {
          asset_code?: string
          asset_type?: string
          capital_cost?: number | null
          category?: string | null
          commissioned_on?: string | null
          condition_score?: number | null
          contractor?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string | null
          facility_id?: string | null
          health_index?: number | null
          health_state?: string | null
          id?: string
          installed_on?: string | null
          latitude?: number | null
          longitude?: number | null
          manufacturer?: string | null
          model?: string | null
          name?: string
          notes?: string | null
          operating_hours?: number | null
          owner?: string | null
          project_id?: string
          replacement_value?: number | null
          responsible?: string | null
          serial_number?: string | null
          status?: string
          subcategory?: string | null
          updated_at?: string
          useful_life_years?: number | null
          warranty_until?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "assets_facility_id_fkey"
            columns: ["facility_id"]
            isOneToOne: false
            referencedRelation: "asset_facilities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assets_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_logs: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          entity: string
          entity_id: string | null
          id: string
          metadata: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          entity: string
          entity_id?: string | null
          id?: string
          metadata?: NonNullable<Json>
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          entity?: string
          entity_id?: string | null
          id?: string
          metadata?: NonNullable<Json>
        }
        Relationships: []
      }
      bim_asset_maintenance: {
        Row: {
          asset_id: string
          completed_at: string | null
          cost: number | null
          created_at: string
          id: string
          notes: string | null
          performed_by: string | null
          project_id: string
          scheduled_for: string
          status: string
          task_type: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          asset_id: string
          completed_at?: string | null
          cost?: number | null
          created_at?: string
          id?: string
          notes?: string | null
          performed_by?: string | null
          project_id: string
          scheduled_for?: string
          status?: string
          task_type?: string | null
          updated_at?: string
        }
        Update: {
          asset_id?: string
          completed_at?: string | null
          cost?: number | null
          created_at?: string
          id?: string
          notes?: string | null
          performed_by?: string | null
          project_id?: string
          scheduled_for?: string
          status?: string
          task_type?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "bim_asset_maintenance_asset_id_fkey"
            columns: ["asset_id"]
            isOneToOne: false
            referencedRelation: "bim_assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bim_asset_maintenance_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      bim_assets: {
        Row: {
          asset_tag: string
          category: string | null
          cost_value: number | null
          created_at: string
          id: string
          install_date: string | null
          last_maintenance_at: string | null
          location: string | null
          maintenance_interval_days: number | null
          manufacturer: string | null
          model_number: string | null
          name: string
          next_maintenance_at: string | null
          notes: string | null
          project_id: string
          serial_number: string | null
          status: Database["public"]["Enums"]["bim_asset_status"]
          twin_id: string | null
          updated_at: string
          warranty_until: string | null
        }
        ComputedFields: never
        Insert: {
          asset_tag: string
          category?: string | null
          cost_value?: number | null
          created_at?: string
          id?: string
          install_date?: string | null
          last_maintenance_at?: string | null
          location?: string | null
          maintenance_interval_days?: number | null
          manufacturer?: string | null
          model_number?: string | null
          name: string
          next_maintenance_at?: string | null
          notes?: string | null
          project_id: string
          serial_number?: string | null
          status?: Database["public"]["Enums"]["bim_asset_status"]
          twin_id?: string | null
          updated_at?: string
          warranty_until?: string | null
        }
        Update: {
          asset_tag?: string
          category?: string | null
          cost_value?: number | null
          created_at?: string
          id?: string
          install_date?: string | null
          last_maintenance_at?: string | null
          location?: string | null
          maintenance_interval_days?: number | null
          manufacturer?: string | null
          model_number?: string | null
          name?: string
          next_maintenance_at?: string | null
          notes?: string | null
          project_id?: string
          serial_number?: string | null
          status?: Database["public"]["Enums"]["bim_asset_status"]
          twin_id?: string | null
          updated_at?: string
          warranty_until?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bim_assets_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bim_assets_twin_id_fkey"
            columns: ["twin_id"]
            isOneToOne: false
            referencedRelation: "bim_digital_twins"
            referencedColumns: ["id"]
          },
        ]
      }
      bim_clashes: {
        Row: {
          assigned_to: string | null
          clash_type: Database["public"]["Enums"]["bim_clash_type"]
          cost_impact: number | null
          created_at: string
          description: string | null
          discipline_a: Database["public"]["Enums"]["bim_discipline"] | null
          discipline_b: Database["public"]["Enums"]["bim_discipline"] | null
          element_a: string | null
          element_b: string | null
          id: string
          location: string | null
          model_id: string | null
          priority_score: number | null
          project_id: string
          resolution: string | null
          resolved_at: string | null
          schedule_impact_days: number | null
          severity: Database["public"]["Enums"]["bim_severity"]
          status: Database["public"]["Enums"]["bim_clash_status"]
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assigned_to?: string | null
          clash_type?: Database["public"]["Enums"]["bim_clash_type"]
          cost_impact?: number | null
          created_at?: string
          description?: string | null
          discipline_a?: Database["public"]["Enums"]["bim_discipline"] | null
          discipline_b?: Database["public"]["Enums"]["bim_discipline"] | null
          element_a?: string | null
          element_b?: string | null
          id?: string
          location?: string | null
          model_id?: string | null
          priority_score?: number | null
          project_id: string
          resolution?: string | null
          resolved_at?: string | null
          schedule_impact_days?: number | null
          severity?: Database["public"]["Enums"]["bim_severity"]
          status?: Database["public"]["Enums"]["bim_clash_status"]
          title: string
          updated_at?: string
        }
        Update: {
          assigned_to?: string | null
          clash_type?: Database["public"]["Enums"]["bim_clash_type"]
          cost_impact?: number | null
          created_at?: string
          description?: string | null
          discipline_a?: Database["public"]["Enums"]["bim_discipline"] | null
          discipline_b?: Database["public"]["Enums"]["bim_discipline"] | null
          element_a?: string | null
          element_b?: string | null
          id?: string
          location?: string | null
          model_id?: string | null
          priority_score?: number | null
          project_id?: string
          resolution?: string | null
          resolved_at?: string | null
          schedule_impact_days?: number | null
          severity?: Database["public"]["Enums"]["bim_severity"]
          status?: Database["public"]["Enums"]["bim_clash_status"]
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "bim_clashes_model_id_fkey"
            columns: ["model_id"]
            isOneToOne: false
            referencedRelation: "bim_models"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bim_clashes_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      bim_cost_links: {
        Row: {
          cost_item_id: string | null
          created_at: string
          element_id: string
          element_name: string | null
          id: string
          model_id: string
          project_id: string
          quantity: number | null
          total_cost: number | null
          unit_cost: number | null
          uom: string | null
        }
        ComputedFields: never
        Insert: {
          cost_item_id?: string | null
          created_at?: string
          element_id: string
          element_name?: string | null
          id?: string
          model_id: string
          project_id: string
          quantity?: number | null
          total_cost?: never
          unit_cost?: number | null
          uom?: string | null
        }
        Update: {
          cost_item_id?: string | null
          created_at?: string
          element_id?: string
          element_name?: string | null
          id?: string
          model_id?: string
          project_id?: string
          quantity?: number | null
          total_cost?: never
          unit_cost?: number | null
          uom?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bim_cost_links_cost_item_id_fkey"
            columns: ["cost_item_id"]
            isOneToOne: false
            referencedRelation: "cost_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bim_cost_links_model_id_fkey"
            columns: ["model_id"]
            isOneToOne: false
            referencedRelation: "bim_models"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bim_cost_links_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      bim_digital_twins: {
        Row: {
          created_at: string
          energy_kwh_24h: number | null
          health_score: number | null
          id: string
          iot_endpoint: string | null
          last_sync_at: string | null
          model_id: string | null
          name: string
          notes: string | null
          occupancy_pct: number | null
          project_id: string
          sensors_count: number | null
          status: Database["public"]["Enums"]["bim_twin_status"]
          twin_type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          energy_kwh_24h?: number | null
          health_score?: number | null
          id?: string
          iot_endpoint?: string | null
          last_sync_at?: string | null
          model_id?: string | null
          name: string
          notes?: string | null
          occupancy_pct?: number | null
          project_id: string
          sensors_count?: number | null
          status?: Database["public"]["Enums"]["bim_twin_status"]
          twin_type?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          energy_kwh_24h?: number | null
          health_score?: number | null
          id?: string
          iot_endpoint?: string | null
          last_sync_at?: string | null
          model_id?: string | null
          name?: string
          notes?: string | null
          occupancy_pct?: number | null
          project_id?: string
          sensors_count?: number | null
          status?: Database["public"]["Enums"]["bim_twin_status"]
          twin_type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "bim_digital_twins_model_id_fkey"
            columns: ["model_id"]
            isOneToOne: false
            referencedRelation: "bim_models"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bim_digital_twins_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      bim_documents: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          created_at: string
          discipline: Database["public"]["Enums"]["bim_discipline"] | null
          doc_type: string
          file_size_mb: number | null
          file_url: string | null
          id: string
          name: string
          notes: string | null
          project_id: string
          status: Database["public"]["Enums"]["bim_model_status"]
          updated_at: string
          uploaded_by: string | null
          version: string
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          discipline?: Database["public"]["Enums"]["bim_discipline"] | null
          doc_type?: string
          file_size_mb?: number | null
          file_url?: string | null
          id?: string
          name: string
          notes?: string | null
          project_id: string
          status?: Database["public"]["Enums"]["bim_model_status"]
          updated_at?: string
          uploaded_by?: string | null
          version?: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          discipline?: Database["public"]["Enums"]["bim_discipline"] | null
          doc_type?: string
          file_size_mb?: number | null
          file_url?: string | null
          id?: string
          name?: string
          notes?: string | null
          project_id?: string
          status?: Database["public"]["Enums"]["bim_model_status"]
          updated_at?: string
          uploaded_by?: string | null
          version?: string
        }
        Relationships: [
          {
            foreignKeyName: "bim_documents_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      bim_issues: {
        Row: {
          assigned_to: string | null
          created_at: string
          created_by: string | null
          description: string | null
          due_date: string | null
          element_id: string | null
          id: string
          location: string | null
          markup_url: string | null
          model_id: string | null
          project_id: string
          severity: Database["public"]["Enums"]["bim_severity"]
          status: Database["public"]["Enums"]["bim_clash_status"]
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assigned_to?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          due_date?: string | null
          element_id?: string | null
          id?: string
          location?: string | null
          markup_url?: string | null
          model_id?: string | null
          project_id: string
          severity?: Database["public"]["Enums"]["bim_severity"]
          status?: Database["public"]["Enums"]["bim_clash_status"]
          title: string
          updated_at?: string
        }
        Update: {
          assigned_to?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          due_date?: string | null
          element_id?: string | null
          id?: string
          location?: string | null
          markup_url?: string | null
          model_id?: string | null
          project_id?: string
          severity?: Database["public"]["Enums"]["bim_severity"]
          status?: Database["public"]["Enums"]["bim_clash_status"]
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "bim_issues_model_id_fkey"
            columns: ["model_id"]
            isOneToOne: false
            referencedRelation: "bim_models"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bim_issues_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      bim_models: {
        Row: {
          created_at: string
          discipline: Database["public"]["Enums"]["bim_discipline"]
          element_count: number | null
          file_format: string | null
          file_size_mb: number | null
          file_url: string | null
          id: string
          lod: string | null
          name: string
          notes: string | null
          project_id: string
          status: Database["public"]["Enums"]["bim_model_status"]
          updated_at: string
          uploaded_by: string | null
          version: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          discipline?: Database["public"]["Enums"]["bim_discipline"]
          element_count?: number | null
          file_format?: string | null
          file_size_mb?: number | null
          file_url?: string | null
          id?: string
          lod?: string | null
          name: string
          notes?: string | null
          project_id: string
          status?: Database["public"]["Enums"]["bim_model_status"]
          updated_at?: string
          uploaded_by?: string | null
          version?: string
        }
        Update: {
          created_at?: string
          discipline?: Database["public"]["Enums"]["bim_discipline"]
          element_count?: number | null
          file_format?: string | null
          file_size_mb?: number | null
          file_url?: string | null
          id?: string
          lod?: string | null
          name?: string
          notes?: string | null
          project_id?: string
          status?: Database["public"]["Enums"]["bim_model_status"]
          updated_at?: string
          uploaded_by?: string | null
          version?: string
        }
        Relationships: [
          {
            foreignKeyName: "bim_models_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      bim_reality_captures: {
        Row: {
          area_sqm: number | null
          capture_type: Database["public"]["Enums"]["bim_capture_type"]
          captured_at: string
          created_at: string
          deviation_mm: number | null
          file_url: string | null
          id: string
          location: string | null
          name: string
          notes: string | null
          point_count: number | null
          project_id: string
          status: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          area_sqm?: number | null
          capture_type?: Database["public"]["Enums"]["bim_capture_type"]
          captured_at?: string
          created_at?: string
          deviation_mm?: number | null
          file_url?: string | null
          id?: string
          location?: string | null
          name: string
          notes?: string | null
          point_count?: number | null
          project_id: string
          status?: string | null
          updated_at?: string
        }
        Update: {
          area_sqm?: number | null
          capture_type?: Database["public"]["Enums"]["bim_capture_type"]
          captured_at?: string
          created_at?: string
          deviation_mm?: number | null
          file_url?: string | null
          id?: string
          location?: string | null
          name?: string
          notes?: string | null
          point_count?: number | null
          project_id?: string
          status?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "bim_reality_captures_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      bim_schedule_links: {
        Row: {
          created_at: string
          element_id: string
          element_name: string | null
          id: string
          model_id: string
          project_id: string
          sequence: number | null
          task_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          element_id: string
          element_name?: string | null
          id?: string
          model_id: string
          project_id: string
          sequence?: number | null
          task_id?: string | null
        }
        Update: {
          created_at?: string
          element_id?: string
          element_name?: string | null
          id?: string
          model_id?: string
          project_id?: string
          sequence?: number | null
          task_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bim_schedule_links_model_id_fkey"
            columns: ["model_id"]
            isOneToOne: false
            referencedRelation: "bim_models"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bim_schedule_links_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bim_schedule_links_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "schedule_tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      bim_twin_telemetry: {
        Row: {
          id: string
          metric: string
          project_id: string
          recorded_at: string
          twin_id: string
          unit: string | null
          value: number
        }
        ComputedFields: never
        Insert: {
          id?: string
          metric: string
          project_id: string
          recorded_at?: string
          twin_id: string
          unit?: string | null
          value: number
        }
        Update: {
          id?: string
          metric?: string
          project_id?: string
          recorded_at?: string
          twin_id?: string
          unit?: string | null
          value?: number
        }
        Relationships: [
          {
            foreignKeyName: "bim_twin_telemetry_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bim_twin_telemetry_twin_id_fkey"
            columns: ["twin_id"]
            isOneToOne: false
            referencedRelation: "bim_digital_twins"
            referencedColumns: ["id"]
          },
        ]
      }
      change_orders: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          co_number: string | null
          cost_delta: number
          created_at: string
          created_by: string
          currency: string
          description: string | null
          id: string
          project_id: string
          reason: string | null
          schedule_delta_days: number
          status: Database["public"]["Enums"]["workflow_status"]
          submitted_at: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          co_number?: string | null
          cost_delta?: number
          created_at?: string
          created_by: string
          currency?: string
          description?: string | null
          id?: string
          project_id: string
          reason?: string | null
          schedule_delta_days?: number
          status?: Database["public"]["Enums"]["workflow_status"]
          submitted_at?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          co_number?: string | null
          cost_delta?: number
          created_at?: string
          created_by?: string
          currency?: string
          description?: string | null
          id?: string
          project_id?: string
          reason?: string | null
          schedule_delta_days?: number
          status?: Database["public"]["Enums"]["workflow_status"]
          submitted_at?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "change_orders_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      contract_arbitrations: {
        Row: {
          amount_awarded: number | null
          award_date: string | null
          case_reference: string | null
          claim_id: string | null
          contract_id: string | null
          created_at: string
          currency: string
          filed_date: string | null
          forum: string | null
          hearing_date: string | null
          id: string
          notes: string | null
          outcome: string | null
          project_id: string
          rules: string | null
          seat: string | null
          status: Database["public"]["Enums"]["workflow_status"]
          tribunal: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount_awarded?: number | null
          award_date?: string | null
          case_reference?: string | null
          claim_id?: string | null
          contract_id?: string | null
          created_at?: string
          currency?: string
          filed_date?: string | null
          forum?: string | null
          hearing_date?: string | null
          id?: string
          notes?: string | null
          outcome?: string | null
          project_id: string
          rules?: string | null
          seat?: string | null
          status?: Database["public"]["Enums"]["workflow_status"]
          tribunal?: string | null
          updated_at?: string
        }
        Update: {
          amount_awarded?: number | null
          award_date?: string | null
          case_reference?: string | null
          claim_id?: string | null
          contract_id?: string | null
          created_at?: string
          currency?: string
          filed_date?: string | null
          forum?: string | null
          hearing_date?: string | null
          id?: string
          notes?: string | null
          outcome?: string | null
          project_id?: string
          rules?: string | null
          seat?: string | null
          status?: Database["public"]["Enums"]["workflow_status"]
          tribunal?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "contract_arbitrations_claim_id_fkey"
            columns: ["claim_id"]
            isOneToOne: false
            referencedRelation: "contract_claims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contract_arbitrations_contract_id_fkey"
            columns: ["contract_id"]
            isOneToOne: false
            referencedRelation: "contracts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contract_arbitrations_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      contract_claims: {
        Row: {
          amount_claimed: number
          amount_settled: number | null
          claim_number: string | null
          claim_type: string | null
          claimant: string | null
          clause_ref: string | null
          contract_id: string | null
          created_at: string
          currency: string
          description: string | null
          entitlement_basis: string | null
          id: string
          notice_date: string | null
          project_id: string
          resolution: string | null
          respondent: string | null
          risk_level: Database["public"]["Enums"]["contract_risk"]
          status: Database["public"]["Enums"]["workflow_status"]
          submitted_date: string | null
          time_claimed_days: number
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount_claimed?: number
          amount_settled?: number | null
          claim_number?: string | null
          claim_type?: string | null
          claimant?: string | null
          clause_ref?: string | null
          contract_id?: string | null
          created_at?: string
          currency?: string
          description?: string | null
          entitlement_basis?: string | null
          id?: string
          notice_date?: string | null
          project_id: string
          resolution?: string | null
          respondent?: string | null
          risk_level?: Database["public"]["Enums"]["contract_risk"]
          status?: Database["public"]["Enums"]["workflow_status"]
          submitted_date?: string | null
          time_claimed_days?: number
          title: string
          updated_at?: string
        }
        Update: {
          amount_claimed?: number
          amount_settled?: number | null
          claim_number?: string | null
          claim_type?: string | null
          claimant?: string | null
          clause_ref?: string | null
          contract_id?: string | null
          created_at?: string
          currency?: string
          description?: string | null
          entitlement_basis?: string | null
          id?: string
          notice_date?: string | null
          project_id?: string
          resolution?: string | null
          respondent?: string | null
          risk_level?: Database["public"]["Enums"]["contract_risk"]
          status?: Database["public"]["Enums"]["workflow_status"]
          submitted_date?: string | null
          time_claimed_days?: number
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "contract_claims_contract_id_fkey"
            columns: ["contract_id"]
            isOneToOne: false
            referencedRelation: "contracts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contract_claims_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      contract_clauses: {
        Row: {
          category: string | null
          clause_ref: string | null
          contract_form: string | null
          contract_id: string | null
          created_at: string
          created_by: string | null
          fallback_text: string | null
          guidance: string | null
          id: string
          is_mandatory: boolean
          jurisdiction: string | null
          project_id: string
          risk_level: Database["public"]["Enums"]["contract_risk"]
          standard_text: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          clause_ref?: string | null
          contract_form?: string | null
          contract_id?: string | null
          created_at?: string
          created_by?: string | null
          fallback_text?: string | null
          guidance?: string | null
          id?: string
          is_mandatory?: boolean
          jurisdiction?: string | null
          project_id: string
          risk_level?: Database["public"]["Enums"]["contract_risk"]
          standard_text?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          category?: string | null
          clause_ref?: string | null
          contract_form?: string | null
          contract_id?: string | null
          created_at?: string
          created_by?: string | null
          fallback_text?: string | null
          guidance?: string | null
          id?: string
          is_mandatory?: boolean
          jurisdiction?: string | null
          project_id?: string
          risk_level?: Database["public"]["Enums"]["contract_risk"]
          standard_text?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "contract_clauses_contract_id_fkey"
            columns: ["contract_id"]
            isOneToOne: false
            referencedRelation: "contracts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contract_clauses_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      contract_compliance: {
        Row: {
          category: string | null
          clause_ref: string | null
          completed_at: string | null
          contract_id: string | null
          created_at: string
          due_date: string | null
          evidence_url: string | null
          frequency: string | null
          id: string
          notes: string | null
          obligation: string
          project_id: string
          responsible_party: string | null
          risk_level: Database["public"]["Enums"]["contract_risk"]
          status: Database["public"]["Enums"]["workflow_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          clause_ref?: string | null
          completed_at?: string | null
          contract_id?: string | null
          created_at?: string
          due_date?: string | null
          evidence_url?: string | null
          frequency?: string | null
          id?: string
          notes?: string | null
          obligation: string
          project_id: string
          responsible_party?: string | null
          risk_level?: Database["public"]["Enums"]["contract_risk"]
          status?: Database["public"]["Enums"]["workflow_status"]
          updated_at?: string
        }
        Update: {
          category?: string | null
          clause_ref?: string | null
          completed_at?: string | null
          contract_id?: string | null
          created_at?: string
          due_date?: string | null
          evidence_url?: string | null
          frequency?: string | null
          id?: string
          notes?: string | null
          obligation?: string
          project_id?: string
          responsible_party?: string | null
          risk_level?: Database["public"]["Enums"]["contract_risk"]
          status?: Database["public"]["Enums"]["workflow_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "contract_compliance_contract_id_fkey"
            columns: ["contract_id"]
            isOneToOne: false
            referencedRelation: "contracts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contract_compliance_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      contract_negotiations: {
        Row: {
          clause_ref: string | null
          contract_id: string | null
          counter_text: string | null
          created_at: string
          id: string
          outcome: string | null
          party: string | null
          position: string | null
          project_id: string
          proposed_text: string | null
          raised_by: string | null
          risk_level: Database["public"]["Enums"]["contract_risk"]
          round: number
          status: Database["public"]["Enums"]["workflow_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          clause_ref?: string | null
          contract_id?: string | null
          counter_text?: string | null
          created_at?: string
          id?: string
          outcome?: string | null
          party?: string | null
          position?: string | null
          project_id: string
          proposed_text?: string | null
          raised_by?: string | null
          risk_level?: Database["public"]["Enums"]["contract_risk"]
          round?: number
          status?: Database["public"]["Enums"]["workflow_status"]
          updated_at?: string
        }
        Update: {
          clause_ref?: string | null
          contract_id?: string | null
          counter_text?: string | null
          created_at?: string
          id?: string
          outcome?: string | null
          party?: string | null
          position?: string | null
          project_id?: string
          proposed_text?: string | null
          raised_by?: string | null
          risk_level?: Database["public"]["Enums"]["contract_risk"]
          round?: number
          status?: Database["public"]["Enums"]["workflow_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "contract_negotiations_contract_id_fkey"
            columns: ["contract_id"]
            isOneToOne: false
            referencedRelation: "contracts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contract_negotiations_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      contract_performance: {
        Row: {
          actual: number | null
          comments: string | null
          contract_id: string | null
          created_at: string
          id: string
          kpi: string
          period_date: string
          project_id: string
          score: number | null
          target: number | null
          trend: string | null
          updated_at: string
          weight: number | null
        }
        ComputedFields: never
        Insert: {
          actual?: number | null
          comments?: string | null
          contract_id?: string | null
          created_at?: string
          id?: string
          kpi: string
          period_date?: string
          project_id: string
          score?: number | null
          target?: number | null
          trend?: string | null
          updated_at?: string
          weight?: number | null
        }
        Update: {
          actual?: number | null
          comments?: string | null
          contract_id?: string | null
          created_at?: string
          id?: string
          kpi?: string
          period_date?: string
          project_id?: string
          score?: number | null
          target?: number | null
          trend?: string | null
          updated_at?: string
          weight?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "contract_performance_contract_id_fkey"
            columns: ["contract_id"]
            isOneToOne: false
            referencedRelation: "contracts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contract_performance_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      contract_signatures: {
        Row: {
          contract_id: string | null
          created_at: string
          email: string | null
          id: string
          ip_address: string | null
          method: string | null
          notes: string | null
          organization: string | null
          project_id: string
          signatory_name: string
          signatory_role: string | null
          signed_at: string | null
          status: Database["public"]["Enums"]["workflow_status"]
          updated_at: string
          verification_hash: string | null
        }
        ComputedFields: never
        Insert: {
          contract_id?: string | null
          created_at?: string
          email?: string | null
          id?: string
          ip_address?: string | null
          method?: string | null
          notes?: string | null
          organization?: string | null
          project_id: string
          signatory_name: string
          signatory_role?: string | null
          signed_at?: string | null
          status?: Database["public"]["Enums"]["workflow_status"]
          updated_at?: string
          verification_hash?: string | null
        }
        Update: {
          contract_id?: string | null
          created_at?: string
          email?: string | null
          id?: string
          ip_address?: string | null
          method?: string | null
          notes?: string | null
          organization?: string | null
          project_id?: string
          signatory_name?: string
          signatory_role?: string | null
          signed_at?: string | null
          status?: Database["public"]["Enums"]["workflow_status"]
          updated_at?: string
          verification_hash?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "contract_signatures_contract_id_fkey"
            columns: ["contract_id"]
            isOneToOne: false
            referencedRelation: "contracts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contract_signatures_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      contract_variations: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          clause_ref: string | null
          contract_id: string | null
          cost_impact: number
          created_at: string
          currency: string
          description: string | null
          id: string
          project_id: string
          status: Database["public"]["Enums"]["workflow_status"]
          time_impact_days: number
          title: string
          updated_at: string
          variation_number: string | null
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          clause_ref?: string | null
          contract_id?: string | null
          cost_impact?: number
          created_at?: string
          currency?: string
          description?: string | null
          id?: string
          project_id: string
          status?: Database["public"]["Enums"]["workflow_status"]
          time_impact_days?: number
          title: string
          updated_at?: string
          variation_number?: string | null
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          clause_ref?: string | null
          contract_id?: string | null
          cost_impact?: number
          created_at?: string
          currency?: string
          description?: string | null
          id?: string
          project_id?: string
          status?: Database["public"]["Enums"]["workflow_status"]
          time_impact_days?: number
          title?: string
          updated_at?: string
          variation_number?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "contract_variations_contract_id_fkey"
            columns: ["contract_id"]
            isOneToOne: false
            referencedRelation: "contracts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contract_variations_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      contracts: {
        Row: {
          body: string | null
          contract_form: string | null
          contract_number: string | null
          contract_type: string | null
          counterparty: string | null
          counterparty_country: string | null
          created_at: string
          created_by: string | null
          currency: string
          dispute_forum: string | null
          employer: string | null
          end_date: string | null
          governing_law: string | null
          id: string
          language: string | null
          liquidated_damages: string | null
          notes: string | null
          payment_terms: string | null
          project_id: string
          retention_percent: number | null
          risk_level: Database["public"]["Enums"]["contract_risk"]
          start_date: string | null
          status: Database["public"]["Enums"]["contract_status"]
          title: string
          updated_at: string
          value: number
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          contract_form?: string | null
          contract_number?: string | null
          contract_type?: string | null
          counterparty?: string | null
          counterparty_country?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          dispute_forum?: string | null
          employer?: string | null
          end_date?: string | null
          governing_law?: string | null
          id?: string
          language?: string | null
          liquidated_damages?: string | null
          notes?: string | null
          payment_terms?: string | null
          project_id: string
          retention_percent?: number | null
          risk_level?: Database["public"]["Enums"]["contract_risk"]
          start_date?: string | null
          status?: Database["public"]["Enums"]["contract_status"]
          title: string
          updated_at?: string
          value?: number
        }
        Update: {
          body?: string | null
          contract_form?: string | null
          contract_number?: string | null
          contract_type?: string | null
          counterparty?: string | null
          counterparty_country?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          dispute_forum?: string | null
          employer?: string | null
          end_date?: string | null
          governing_law?: string | null
          id?: string
          language?: string | null
          liquidated_damages?: string | null
          notes?: string | null
          payment_terms?: string | null
          project_id?: string
          retention_percent?: number | null
          risk_level?: Database["public"]["Enums"]["contract_risk"]
          start_date?: string | null
          status?: Database["public"]["Enums"]["contract_status"]
          title?: string
          updated_at?: string
          value?: number
        }
        Relationships: [
          {
            foreignKeyName: "contracts_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      cost_items: {
        Row: {
          actual: number
          budget: number
          category: string
          committed: number
          created_at: string
          created_by: string
          currency: string
          description: string
          earned_value: number
          forecast: number
          id: string
          period_date: string | null
          planned_value: number
          project_id: string
          source_id: string | null
          source_type: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          actual?: number
          budget?: number
          category?: string
          committed?: number
          created_at?: string
          created_by: string
          currency?: string
          description: string
          earned_value?: number
          forecast?: number
          id?: string
          period_date?: string | null
          planned_value?: number
          project_id: string
          source_id?: string | null
          source_type?: string | null
          updated_at?: string
        }
        Update: {
          actual?: number
          budget?: number
          category?: string
          committed?: number
          created_at?: string
          created_by?: string
          currency?: string
          description?: string
          earned_value?: number
          forecast?: number
          id?: string
          period_date?: string | null
          planned_value?: number
          project_id?: string
          source_id?: string | null
          source_type?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cost_items_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      daily_logs: {
        Row: {
          activities: string | null
          created_at: string
          created_by: string
          equipment_used: string | null
          id: string
          incidents: string | null
          log_date: string
          materials_delivered: string | null
          narrative: string | null
          photos: NonNullable<Json>
          progress_percent: number | null
          project_id: string
          temperature_c: number | null
          updated_at: string
          weather: string | null
          workforce_count: number | null
        }
        ComputedFields: never
        Insert: {
          activities?: string | null
          created_at?: string
          created_by: string
          equipment_used?: string | null
          id?: string
          incidents?: string | null
          log_date?: string
          materials_delivered?: string | null
          narrative?: string | null
          photos?: NonNullable<Json>
          progress_percent?: number | null
          project_id: string
          temperature_c?: number | null
          updated_at?: string
          weather?: string | null
          workforce_count?: number | null
        }
        Update: {
          activities?: string | null
          created_at?: string
          created_by?: string
          equipment_used?: string | null
          id?: string
          incidents?: string | null
          log_date?: string
          materials_delivered?: string | null
          narrative?: string | null
          photos?: NonNullable<Json>
          progress_percent?: number | null
          project_id?: string
          temperature_c?: number | null
          updated_at?: string
          weather?: string | null
          workforce_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "daily_logs_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      demo_request_throttle: {
        Row: {
          created_at: string
          email: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
        }
        Update: {
          created_at?: string
          email?: string
        }
        Relationships: []
      }
      demo_requests: {
        Row: {
          assigned_to: string | null
          contacted_at: string | null
          country: string | null
          created_at: string
          email: string
          employees_range: string | null
          full_name: string
          id: string
          interested_modules: string[] | null
          internal_notes: string | null
          job_title: string | null
          message: string | null
          organization_name: string
          organization_type: string | null
          phone: string | null
          preferred_demo_date: string | null
          status: Database["public"]["Enums"]["demo_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assigned_to?: string | null
          contacted_at?: string | null
          country?: string | null
          created_at?: string
          email: string
          employees_range?: string | null
          full_name: string
          id?: string
          interested_modules?: string[] | null
          internal_notes?: string | null
          job_title?: string | null
          message?: string | null
          organization_name: string
          organization_type?: string | null
          phone?: string | null
          preferred_demo_date?: string | null
          status?: Database["public"]["Enums"]["demo_status"]
          updated_at?: string
        }
        Update: {
          assigned_to?: string | null
          contacted_at?: string | null
          country?: string | null
          created_at?: string
          email?: string
          employees_range?: string | null
          full_name?: string
          id?: string
          interested_modules?: string[] | null
          internal_notes?: string | null
          job_title?: string | null
          message?: string | null
          organization_name?: string
          organization_type?: string | null
          phone?: string | null
          preferred_demo_date?: string | null
          status?: Database["public"]["Enums"]["demo_status"]
          updated_at?: string
        }
        Relationships: []
      }
      etx_settings: {
        Row: {
          active: boolean
          category: string
          created_at: string
          id: string
          key: string
          label: string | null
          sort_order: number
          updated_at: string
          updated_by: string | null
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          category: string
          created_at?: string
          id?: string
          key: string
          label?: string | null
          sort_order?: number
          updated_at?: string
          updated_by?: string | null
          value?: NonNullable<Json>
        }
        Update: {
          active?: boolean
          category?: string
          created_at?: string
          id?: string
          key?: string
          label?: string | null
          sort_order?: number
          updated_at?: string
          updated_by?: string | null
          value?: NonNullable<Json>
        }
        Relationships: []
      }
      fin_accounts: {
        Row: {
          account_type: string
          active: boolean
          category: string | null
          code: string
          cost_center: string | null
          cost_code: string | null
          created_at: string
          created_by: string | null
          id: string
          name: string
          project_id: string
          updated_at: string
          wbs: string | null
          work_package: string | null
        }
        ComputedFields: never
        Insert: {
          account_type?: string
          active?: boolean
          category?: string | null
          code: string
          cost_center?: string | null
          cost_code?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          name: string
          project_id: string
          updated_at?: string
          wbs?: string | null
          work_package?: string | null
        }
        Update: {
          account_type?: string
          active?: boolean
          category?: string | null
          code?: string
          cost_center?: string | null
          cost_code?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          name?: string
          project_id?: string
          updated_at?: string
          wbs?: string | null
          work_package?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fin_accounts_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      fin_audit: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          entity: string
          id: string
          new_value: Json | null
          old_value: Json | null
          project_id: string
          record_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          entity: string
          id?: string
          new_value?: Json | null
          old_value?: Json | null
          project_id: string
          record_id?: string | null
          updated_at?: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          entity?: string
          id?: string
          new_value?: Json | null
          old_value?: Json | null
          project_id?: string
          record_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fin_audit_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      fin_budget_transfers: {
        Row: {
          amount: number
          approved_at: string | null
          approved_by: string | null
          created_at: string
          created_by: string | null
          from_budget_id: string | null
          id: string
          project_id: string
          reason: string | null
          status: string
          to_budget_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount?: number
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          created_by?: string | null
          from_budget_id?: string | null
          id?: string
          project_id: string
          reason?: string | null
          status?: string
          to_budget_id?: string | null
          updated_at?: string
        }
        Update: {
          amount?: number
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          created_by?: string | null
          from_budget_id?: string | null
          id?: string
          project_id?: string
          reason?: string | null
          status?: string
          to_budget_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fin_budget_transfers_from_budget_id_fkey"
            columns: ["from_budget_id"]
            isOneToOne: false
            referencedRelation: "fin_budgets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fin_budget_transfers_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fin_budget_transfers_to_budget_id_fkey"
            columns: ["to_budget_id"]
            isOneToOne: false
            referencedRelation: "fin_budgets"
            referencedColumns: ["id"]
          },
        ]
      }
      fin_budgets: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          approved_changes: number
          category: string | null
          contingency: number
          cost_code: string
          created_at: string
          created_by: string | null
          currency: string
          id: string
          name: string
          notes: string | null
          original_budget: number
          project_id: string
          status: string
          transfers: number
          updated_at: string
          version: number
          wbs: string | null
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          approved_changes?: number
          category?: string | null
          contingency?: number
          cost_code: string
          created_at?: string
          created_by?: string | null
          currency?: string
          id?: string
          name: string
          notes?: string | null
          original_budget?: number
          project_id: string
          status?: string
          transfers?: number
          updated_at?: string
          version?: number
          wbs?: string | null
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          approved_changes?: number
          category?: string | null
          contingency?: number
          cost_code?: string
          created_at?: string
          created_by?: string | null
          currency?: string
          id?: string
          name?: string
          notes?: string | null
          original_budget?: number
          project_id?: string
          status?: string
          transfers?: number
          updated_at?: string
          version?: number
          wbs?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fin_budgets_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      fin_cashflow: {
        Row: {
          actual: number
          category: string | null
          created_at: string
          created_by: string | null
          currency: string
          flow_type: string
          forecast: number
          id: string
          notes: string | null
          period_month: string
          planned: number
          project_id: string
          source: string | null
          source_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          actual?: number
          category?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          flow_type?: string
          forecast?: number
          id?: string
          notes?: string | null
          period_month: string
          planned?: number
          project_id: string
          source?: string | null
          source_id?: string | null
          updated_at?: string
        }
        Update: {
          actual?: number
          category?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          flow_type?: string
          forecast?: number
          id?: string
          notes?: string | null
          period_month?: string
          planned?: number
          project_id?: string
          source?: string | null
          source_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fin_cashflow_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      fin_erp_connections: {
        Row: {
          created_at: string
          created_by: string | null
          direction: string | null
          endpoint: string | null
          entities: string | null
          id: string
          last_sync_at: string | null
          name: string
          project_id: string
          status: string
          system: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          direction?: string | null
          endpoint?: string | null
          entities?: string | null
          id?: string
          last_sync_at?: string | null
          name: string
          project_id: string
          status?: string
          system: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          direction?: string | null
          endpoint?: string | null
          entities?: string | null
          id?: string
          last_sync_at?: string | null
          name?: string
          project_id?: string
          status?: string
          system?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fin_erp_connections_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      fin_erp_sync_log: {
        Row: {
          connection_id: string | null
          created_at: string
          created_by: string | null
          entity: string | null
          id: string
          message: string | null
          payload: Json | null
          project_id: string
          records: number | null
          status: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          connection_id?: string | null
          created_at?: string
          created_by?: string | null
          entity?: string | null
          id?: string
          message?: string | null
          payload?: Json | null
          project_id: string
          records?: number | null
          status?: string | null
          updated_at?: string
        }
        Update: {
          connection_id?: string | null
          created_at?: string
          created_by?: string | null
          entity?: string | null
          id?: string
          message?: string | null
          payload?: Json | null
          project_id?: string
          records?: number | null
          status?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fin_erp_sync_log_connection_id_fkey"
            columns: ["connection_id"]
            isOneToOne: false
            referencedRelation: "fin_erp_connections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fin_erp_sync_log_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      fin_forecasts: {
        Row: {
          actual_to_date: number | null
          bac: number | null
          committed: number | null
          confidence: string | null
          cost_code: string | null
          created_at: string
          created_by: string | null
          eac: number | null
          etc: number | null
          forecast_date: string
          id: string
          method: string
          notes: string | null
          project_id: string
          status: string
          updated_at: string
          vac: number | null
        }
        ComputedFields: never
        Insert: {
          actual_to_date?: number | null
          bac?: number | null
          committed?: number | null
          confidence?: string | null
          cost_code?: string | null
          created_at?: string
          created_by?: string | null
          eac?: number | null
          etc?: number | null
          forecast_date?: string
          id?: string
          method?: string
          notes?: string | null
          project_id: string
          status?: string
          updated_at?: string
          vac?: number | null
        }
        Update: {
          actual_to_date?: number | null
          bac?: number | null
          committed?: number | null
          confidence?: string | null
          cost_code?: string | null
          created_at?: string
          created_by?: string | null
          eac?: number | null
          etc?: number | null
          forecast_date?: string
          id?: string
          method?: string
          notes?: string | null
          project_id?: string
          status?: string
          updated_at?: string
          vac?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "fin_forecasts_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      fin_fx_rates: {
        Row: {
          created_at: string
          created_by: string | null
          from_currency: string
          id: string
          project_id: string
          rate: number
          rate_date: string
          source: string | null
          to_currency: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          from_currency: string
          id?: string
          project_id: string
          rate: number
          rate_date?: string
          source?: string | null
          to_currency: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          from_currency?: string
          id?: string
          project_id?: string
          rate?: number
          rate_date?: string
          source?: string | null
          to_currency?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fin_fx_rates_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      fin_invoices: {
        Row: {
          account_code: string | null
          approved_at: string | null
          approved_by: string | null
          certificate_id: string | null
          contract_ref: string | null
          cost_code: string | null
          created_at: string
          created_by: string | null
          currency: string
          description: string | null
          direction: string
          due_date: string | null
          fx_rate: number
          id: string
          invoice_date: string
          invoice_no: string
          match_notes: string | null
          match_status: string | null
          net_amount: number
          paid_amount: number
          paid_at: string | null
          party: string
          po_number: string | null
          project_id: string
          retention: number
          status: string
          tax_amount: number
          tax_code: string | null
          total_amount: number
          updated_at: string
          withholding: number
        }
        ComputedFields: never
        Insert: {
          account_code?: string | null
          approved_at?: string | null
          approved_by?: string | null
          certificate_id?: string | null
          contract_ref?: string | null
          cost_code?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          description?: string | null
          direction?: string
          due_date?: string | null
          fx_rate?: number
          id?: string
          invoice_date?: string
          invoice_no: string
          match_notes?: string | null
          match_status?: string | null
          net_amount?: number
          paid_amount?: number
          paid_at?: string | null
          party: string
          po_number?: string | null
          project_id: string
          retention?: number
          status?: string
          tax_amount?: number
          tax_code?: string | null
          total_amount?: number
          updated_at?: string
          withholding?: number
        }
        Update: {
          account_code?: string | null
          approved_at?: string | null
          approved_by?: string | null
          certificate_id?: string | null
          contract_ref?: string | null
          cost_code?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          description?: string | null
          direction?: string
          due_date?: string | null
          fx_rate?: number
          id?: string
          invoice_date?: string
          invoice_no?: string
          match_notes?: string | null
          match_status?: string | null
          net_amount?: number
          paid_amount?: number
          paid_at?: string | null
          party?: string
          po_number?: string | null
          project_id?: string
          retention?: number
          status?: string
          tax_amount?: number
          tax_code?: string | null
          total_amount?: number
          updated_at?: string
          withholding?: number
        }
        Relationships: [
          {
            foreignKeyName: "fin_invoices_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      fin_journal_entries: {
        Row: {
          account_code: string
          approved_at: string | null
          approved_by: string | null
          base_amount: number
          contract_ref: string | null
          cost_code: string | null
          created_at: string
          created_by: string | null
          credit: number
          currency: string
          debit: number
          description: string | null
          fx_rate: number
          id: string
          ledger: string
          party: string | null
          period_id: string | null
          posted_at: string | null
          project_id: string
          reversal_of: string | null
          source: string | null
          source_id: string | null
          status: string
          tax: number
          txn_date: string
          txn_no: string | null
          txn_type: string
          updated_at: string
          wbs: string | null
        }
        ComputedFields: never
        Insert: {
          account_code: string
          approved_at?: string | null
          approved_by?: string | null
          base_amount?: number
          contract_ref?: string | null
          cost_code?: string | null
          created_at?: string
          created_by?: string | null
          credit?: number
          currency?: string
          debit?: number
          description?: string | null
          fx_rate?: number
          id?: string
          ledger?: string
          party?: string | null
          period_id?: string | null
          posted_at?: string | null
          project_id: string
          reversal_of?: string | null
          source?: string | null
          source_id?: string | null
          status?: string
          tax?: number
          txn_date?: string
          txn_no?: string | null
          txn_type?: string
          updated_at?: string
          wbs?: string | null
        }
        Update: {
          account_code?: string
          approved_at?: string | null
          approved_by?: string | null
          base_amount?: number
          contract_ref?: string | null
          cost_code?: string | null
          created_at?: string
          created_by?: string | null
          credit?: number
          currency?: string
          debit?: number
          description?: string | null
          fx_rate?: number
          id?: string
          ledger?: string
          party?: string | null
          period_id?: string | null
          posted_at?: string | null
          project_id?: string
          reversal_of?: string | null
          source?: string | null
          source_id?: string | null
          status?: string
          tax?: number
          txn_date?: string
          txn_no?: string | null
          txn_type?: string
          updated_at?: string
          wbs?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fin_journal_entries_period_id_fkey"
            columns: ["period_id"]
            isOneToOne: false
            referencedRelation: "fin_periods"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fin_journal_entries_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fin_journal_entries_reversal_of_fkey"
            columns: ["reversal_of"]
            isOneToOne: false
            referencedRelation: "fin_journal_entries"
            referencedColumns: ["id"]
          },
        ]
      }
      fin_payment_certificates: {
        Row: {
          advance_recovery: number
          approved_at: string | null
          approved_by: string | null
          cert_no: string | null
          certified_at: string | null
          certified_by: string | null
          contract_ref: string | null
          contractor: string
          created_at: string
          created_by: string | null
          currency: string
          gross_work_done: number
          id: string
          materials_on_site: number
          net_payable: number
          notes: string | null
          other_deductions: number
          period_end: string
          previously_certified: number
          project_id: string
          retention_amount: number
          retention_pct: number
          status: string
          tax_amount: number
          tax_pct: number
          updated_at: string
          variations: number
        }
        ComputedFields: never
        Insert: {
          advance_recovery?: number
          approved_at?: string | null
          approved_by?: string | null
          cert_no?: string | null
          certified_at?: string | null
          certified_by?: string | null
          contract_ref?: string | null
          contractor: string
          created_at?: string
          created_by?: string | null
          currency?: string
          gross_work_done?: number
          id?: string
          materials_on_site?: number
          net_payable?: number
          notes?: string | null
          other_deductions?: number
          period_end?: string
          previously_certified?: number
          project_id: string
          retention_amount?: number
          retention_pct?: number
          status?: string
          tax_amount?: number
          tax_pct?: number
          updated_at?: string
          variations?: number
        }
        Update: {
          advance_recovery?: number
          approved_at?: string | null
          approved_by?: string | null
          cert_no?: string | null
          certified_at?: string | null
          certified_by?: string | null
          contract_ref?: string | null
          contractor?: string
          created_at?: string
          created_by?: string | null
          currency?: string
          gross_work_done?: number
          id?: string
          materials_on_site?: number
          net_payable?: number
          notes?: string | null
          other_deductions?: number
          period_end?: string
          previously_certified?: number
          project_id?: string
          retention_amount?: number
          retention_pct?: number
          status?: string
          tax_amount?: number
          tax_pct?: number
          updated_at?: string
          variations?: number
        }
        Relationships: [
          {
            foreignKeyName: "fin_payment_certificates_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      fin_periods: {
        Row: {
          closed_at: string | null
          closed_by: string | null
          created_at: string
          created_by: string | null
          end_date: string
          fiscal_year: number | null
          id: string
          name: string
          project_id: string
          start_date: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          closed_at?: string | null
          closed_by?: string | null
          created_at?: string
          created_by?: string | null
          end_date: string
          fiscal_year?: number | null
          id?: string
          name: string
          project_id: string
          start_date: string
          status?: string
          updated_at?: string
        }
        Update: {
          closed_at?: string | null
          closed_by?: string | null
          created_at?: string
          created_by?: string | null
          end_date?: string
          fiscal_year?: number | null
          id?: string
          name?: string
          project_id?: string
          start_date?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fin_periods_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      fin_tax_codes: {
        Row: {
          active: boolean
          code: string
          created_at: string
          created_by: string | null
          id: string
          jurisdiction: string | null
          name: string
          project_id: string
          rate: number
          tax_type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          code: string
          created_at?: string
          created_by?: string | null
          id?: string
          jurisdiction?: string | null
          name: string
          project_id: string
          rate?: number
          tax_type?: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          code?: string
          created_at?: string
          created_by?: string | null
          id?: string
          jurisdiction?: string | null
          name?: string
          project_id?: string
          rate?: number
          tax_type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fin_tax_codes_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      fin_tax_filings: {
        Row: {
          created_at: string
          created_by: string | null
          due_date: string | null
          filed_at: string | null
          id: string
          input_tax: number
          jurisdiction: string | null
          net_payable: number
          output_tax: number
          period_end: string
          period_start: string
          project_id: string
          reference: string | null
          status: string
          updated_at: string
          withholding: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          due_date?: string | null
          filed_at?: string | null
          id?: string
          input_tax?: number
          jurisdiction?: string | null
          net_payable?: number
          output_tax?: number
          period_end: string
          period_start: string
          project_id: string
          reference?: string | null
          status?: string
          updated_at?: string
          withholding?: number
        }
        Update: {
          created_at?: string
          created_by?: string | null
          due_date?: string | null
          filed_at?: string | null
          id?: string
          input_tax?: number
          jurisdiction?: string | null
          net_payable?: number
          output_tax?: number
          period_end?: string
          period_start?: string
          project_id?: string
          reference?: string | null
          status?: string
          updated_at?: string
          withholding?: number
        }
        Relationships: [
          {
            foreignKeyName: "fin_tax_filings_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      inventory_items: {
        Row: {
          batch_no: string | null
          category: string | null
          condition: string | null
          created_at: string
          created_by: string | null
          id: string
          item_code: string
          location: string | null
          max_stock: number | null
          min_stock: number | null
          name: string
          project_id: string
          qr_code: string | null
          qty_available: number | null
          qty_damaged: number | null
          qty_issued: number | null
          qty_rejected: number | null
          qty_reserved: number | null
          reorder_level: number | null
          unit: string | null
          unit_cost: number | null
          updated_at: string
          warehouse: string | null
        }
        ComputedFields: never
        Insert: {
          batch_no?: string | null
          category?: string | null
          condition?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          item_code: string
          location?: string | null
          max_stock?: number | null
          min_stock?: number | null
          name: string
          project_id: string
          qr_code?: string | null
          qty_available?: number | null
          qty_damaged?: number | null
          qty_issued?: number | null
          qty_rejected?: number | null
          qty_reserved?: number | null
          reorder_level?: number | null
          unit?: string | null
          unit_cost?: number | null
          updated_at?: string
          warehouse?: string | null
        }
        Update: {
          batch_no?: string | null
          category?: string | null
          condition?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          item_code?: string
          location?: string | null
          max_stock?: number | null
          min_stock?: number | null
          name?: string
          project_id?: string
          qr_code?: string | null
          qty_available?: number | null
          qty_damaged?: number | null
          qty_issued?: number | null
          qty_rejected?: number | null
          qty_reserved?: number | null
          reorder_level?: number | null
          unit?: string | null
          unit_cost?: number | null
          updated_at?: string
          warehouse?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "inventory_items_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      inventory_transactions: {
        Row: {
          created_at: string
          created_by: string | null
          delivery_id: string | null
          from_location: string | null
          id: string
          item_id: string
          notes: string | null
          performed_by: string | null
          po_id: string | null
          project_id: string
          quantity: number
          reference: string | null
          to_location: string | null
          txn_type: Database["public"]["Enums"]["inventory_txn_type"]
          unit_cost: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          delivery_id?: string | null
          from_location?: string | null
          id?: string
          item_id: string
          notes?: string | null
          performed_by?: string | null
          po_id?: string | null
          project_id: string
          quantity?: number
          reference?: string | null
          to_location?: string | null
          txn_type: Database["public"]["Enums"]["inventory_txn_type"]
          unit_cost?: number | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          delivery_id?: string | null
          from_location?: string | null
          id?: string
          item_id?: string
          notes?: string | null
          performed_by?: string | null
          po_id?: string | null
          project_id?: string
          quantity?: number
          reference?: string | null
          to_location?: string | null
          txn_type?: Database["public"]["Enums"]["inventory_txn_type"]
          unit_cost?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "inventory_transactions_delivery_id_fkey"
            columns: ["delivery_id"]
            isOneToOne: false
            referencedRelation: "material_deliveries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_transactions_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "inventory_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_transactions_po_id_fkey"
            columns: ["po_id"]
            isOneToOne: false
            referencedRelation: "purchase_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_transactions_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      issues: {
        Row: {
          assignee_id: string | null
          created_at: string
          created_by: string
          description: string | null
          due_date: string | null
          id: string
          priority: Database["public"]["Enums"]["priority_level"]
          project_id: string
          resolved_at: string | null
          risk_id: string | null
          root_cause: string | null
          status: Database["public"]["Enums"]["workflow_status"]
          task_id: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assignee_id?: string | null
          created_at?: string
          created_by: string
          description?: string | null
          due_date?: string | null
          id?: string
          priority?: Database["public"]["Enums"]["priority_level"]
          project_id: string
          resolved_at?: string | null
          risk_id?: string | null
          root_cause?: string | null
          status?: Database["public"]["Enums"]["workflow_status"]
          task_id?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          assignee_id?: string | null
          created_at?: string
          created_by?: string
          description?: string | null
          due_date?: string | null
          id?: string
          priority?: Database["public"]["Enums"]["priority_level"]
          project_id?: string
          resolved_at?: string | null
          risk_id?: string | null
          root_cause?: string | null
          status?: Database["public"]["Enums"]["workflow_status"]
          task_id?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "issues_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "issues_risk_id_fkey"
            columns: ["risk_id"]
            isOneToOne: false
            referencedRelation: "risks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "issues_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "schedule_tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      marketplace_audit: {
        Row: {
          action: string
          actor_id: string
          created_at: string
          details: NonNullable<Json>
          entity: string
          entity_id: string
          id: string
          organization_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id: string
          created_at?: string
          details?: NonNullable<Json>
          entity: string
          entity_id: string
          id?: string
          organization_id: string
        }
        Update: {
          action?: string
          actor_id?: string
          created_at?: string
          details?: NonNullable<Json>
          entity?: string
          entity_id?: string
          id?: string
          organization_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "marketplace_audit_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      marketplace_bids: {
        Row: {
          amount: number
          created_at: string
          created_by: string
          evaluation_notes: string
          id: string
          organization_id: string
          score: number | null
          status: string
          technical_proposal: string
          tender_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          created_by?: string
          evaluation_notes?: string
          id?: string
          organization_id: string
          score?: number | null
          status?: string
          technical_proposal: string
          tender_id: string
          updated_at?: string
        }
        Update: {
          amount?: number
          created_at?: string
          created_by?: string
          evaluation_notes?: string
          id?: string
          organization_id?: string
          score?: number | null
          status?: string
          technical_proposal?: string
          tender_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "marketplace_bids_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "marketplace_bids_tender_id_fkey"
            columns: ["tender_id"]
            isOneToOne: false
            referencedRelation: "marketplace_tenders"
            referencedColumns: ["id"]
          },
        ]
      }
      marketplace_cart: {
        Row: {
          created_at: string
          id: string
          listing_id: string
          quantity: number
          saved: boolean
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          listing_id: string
          quantity?: number
          saved?: boolean
          user_id?: string
        }
        Update: {
          created_at?: string
          id?: string
          listing_id?: string
          quantity?: number
          saved?: boolean
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "marketplace_cart_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "marketplace_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      marketplace_documents: {
        Row: {
          created_at: string
          created_by: string
          entity_id: string
          entity_table: string
          id: string
          mime_type: string
          name: string
          size_bytes: number
          storage_path: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string
          entity_id: string
          entity_table: string
          id?: string
          mime_type: string
          name: string
          size_bytes: number
          storage_path: string
        }
        Update: {
          created_at?: string
          created_by?: string
          entity_id?: string
          entity_table?: string
          id?: string
          mime_type?: string
          name?: string
          size_bytes?: number
          storage_path?: string
        }
        Relationships: []
      }
      marketplace_engagements: {
        Row: {
          amount: number
          created_at: string
          created_by: string
          currency: string
          end_date: string
          id: string
          kind: string
          listing_id: string
          notes: string
          project_id: string | null
          provider_org_id: string
          quantity: number
          requester_org_id: string
          start_date: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount?: number
          created_at?: string
          created_by?: string
          currency: string
          end_date: string
          id?: string
          kind: string
          listing_id: string
          notes?: string
          project_id?: string | null
          provider_org_id: string
          quantity?: number
          requester_org_id: string
          start_date: string
          status?: string
          updated_at?: string
        }
        Update: {
          amount?: number
          created_at?: string
          created_by?: string
          currency?: string
          end_date?: string
          id?: string
          kind?: string
          listing_id?: string
          notes?: string
          project_id?: string | null
          provider_org_id?: string
          quantity?: number
          requester_org_id?: string
          start_date?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "marketplace_engagements_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "marketplace_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "marketplace_engagements_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "marketplace_engagements_provider_org_id_fkey"
            columns: ["provider_org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "marketplace_engagements_requester_org_id_fkey"
            columns: ["requester_org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      marketplace_listings: {
        Row: {
          brand: string
          category: string
          city: string
          country: string
          created_at: string
          created_by: string
          currency: string
          description: string
          id: string
          kind: string
          minimum_quantity: number
          organization_id: string
          price: number
          specifications: string
          status: string
          stock: number
          supplier_id: string | null
          title: string
          unit: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          brand?: string
          category: string
          city?: string
          country?: string
          created_at?: string
          created_by?: string
          currency?: string
          description?: string
          id?: string
          kind: string
          minimum_quantity?: number
          organization_id: string
          price?: number
          specifications?: string
          status?: string
          stock?: number
          supplier_id?: string | null
          title: string
          unit?: string
          updated_at?: string
        }
        Update: {
          brand?: string
          category?: string
          city?: string
          country?: string
          created_at?: string
          created_by?: string
          currency?: string
          description?: string
          id?: string
          kind?: string
          minimum_quantity?: number
          organization_id?: string
          price?: number
          specifications?: string
          status?: string
          stock?: number
          supplier_id?: string | null
          title?: string
          unit?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "marketplace_listings_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "marketplace_listings_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      marketplace_members: {
        Row: {
          created_at: string
          id: string
          organization_id: string
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          organization_id: string
          role?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          organization_id?: string
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "marketplace_members_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      marketplace_messages: {
        Row: {
          body: string
          created_at: string
          created_by: string
          id: string
          recipient_org_id: string
          sender_org_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          created_by?: string
          id?: string
          recipient_org_id: string
          sender_org_id: string
        }
        Update: {
          body?: string
          created_at?: string
          created_by?: string
          id?: string
          recipient_org_id?: string
          sender_org_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "marketplace_messages_recipient_org_id_fkey"
            columns: ["recipient_org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "marketplace_messages_sender_org_id_fkey"
            columns: ["sender_org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      marketplace_notifications: {
        Row: {
          created_at: string
          entity_id: string | null
          id: string
          organization_id: string
          read_at: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          entity_id?: string | null
          id?: string
          organization_id: string
          read_at?: string | null
          title: string
        }
        Update: {
          created_at?: string
          entity_id?: string | null
          id?: string
          organization_id?: string
          read_at?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "marketplace_notifications_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      marketplace_order_items: {
        Row: {
          created_at: string
          id: string
          line_total: number | null
          listing_id: string
          order_id: string
          quantity: number
          title: string
          unit_price: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          line_total?: never
          listing_id: string
          order_id: string
          quantity: number
          title: string
          unit_price: number
        }
        Update: {
          created_at?: string
          id?: string
          line_total?: never
          listing_id?: string
          order_id?: string
          quantity?: number
          title?: string
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "marketplace_order_items_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "marketplace_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "marketplace_order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "marketplace_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      marketplace_orders: {
        Row: {
          buyer_org_id: string
          created_at: string
          created_by: string
          currency: string
          delivery_address: string
          id: string
          project_id: string | null
          reference: string
          seller_org_id: string
          status: string
          subtotal: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          buyer_org_id: string
          created_at?: string
          created_by?: string
          currency: string
          delivery_address: string
          id?: string
          project_id?: string | null
          reference?: string
          seller_org_id: string
          status?: string
          subtotal: number
          updated_at?: string
        }
        Update: {
          buyer_org_id?: string
          created_at?: string
          created_by?: string
          currency?: string
          delivery_address?: string
          id?: string
          project_id?: string | null
          reference?: string
          seller_org_id?: string
          status?: string
          subtotal?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "marketplace_orders_buyer_org_id_fkey"
            columns: ["buyer_org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "marketplace_orders_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "marketplace_orders_seller_org_id_fkey"
            columns: ["seller_org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      marketplace_payments: {
        Row: {
          amount: number
          buyer_org_id: string
          created_at: string
          created_by: string
          currency: string
          engagement_id: string | null
          id: string
          milestone: string
          notes: string
          order_id: string | null
          provider: string
          provider_reference: string | null
          seller_org_id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          buyer_org_id: string
          created_at?: string
          created_by?: string
          currency: string
          engagement_id?: string | null
          id?: string
          milestone?: string
          notes?: string
          order_id?: string | null
          provider?: string
          provider_reference?: string | null
          seller_org_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          amount?: number
          buyer_org_id?: string
          created_at?: string
          created_by?: string
          currency?: string
          engagement_id?: string | null
          id?: string
          milestone?: string
          notes?: string
          order_id?: string | null
          provider?: string
          provider_reference?: string | null
          seller_org_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "marketplace_payments_buyer_org_id_fkey"
            columns: ["buyer_org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "marketplace_payments_engagement_id_fkey"
            columns: ["engagement_id"]
            isOneToOne: false
            referencedRelation: "marketplace_engagements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "marketplace_payments_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "marketplace_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "marketplace_payments_seller_org_id_fkey"
            columns: ["seller_org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      marketplace_shipments: {
        Row: {
          carrier_name: string
          carrier_org_id: string | null
          created_at: string
          created_by: string
          destination: string
          id: string
          order_id: string
          origin: string
          proof_of_delivery: string
          scheduled_date: string
          status: string
          updated_at: string
          vehicle: string
        }
        ComputedFields: never
        Insert: {
          carrier_name: string
          carrier_org_id?: string | null
          created_at?: string
          created_by?: string
          destination: string
          id?: string
          order_id: string
          origin: string
          proof_of_delivery?: string
          scheduled_date: string
          status?: string
          updated_at?: string
          vehicle?: string
        }
        Update: {
          carrier_name?: string
          carrier_org_id?: string | null
          created_at?: string
          created_by?: string
          destination?: string
          id?: string
          order_id?: string
          origin?: string
          proof_of_delivery?: string
          scheduled_date?: string
          status?: string
          updated_at?: string
          vehicle?: string
        }
        Relationships: [
          {
            foreignKeyName: "marketplace_shipments_carrier_org_id_fkey"
            columns: ["carrier_org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "marketplace_shipments_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "marketplace_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      marketplace_tenders: {
        Row: {
          budget: number
          country: string
          created_at: string
          created_by: string
          criteria: string
          currency: string
          deadline: string
          description: string
          id: string
          organization_id: string
          project_id: string | null
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          budget?: number
          country?: string
          created_at?: string
          created_by?: string
          criteria?: string
          currency?: string
          deadline: string
          description?: string
          id?: string
          organization_id: string
          project_id?: string | null
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          budget?: number
          country?: string
          created_at?: string
          created_by?: string
          criteria?: string
          currency?: string
          deadline?: string
          description?: string
          id?: string
          organization_id?: string
          project_id?: string | null
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "marketplace_tenders_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "marketplace_tenders_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      marketplace_verifications: {
        Row: {
          created_at: string
          created_by: string
          expiry_date: string
          id: string
          license_number: string
          notes: string
          organization_id: string
          review_notes: string
          reviewed_by: string | null
          status: string
          supplier_id: string
          tax_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string
          expiry_date: string
          id?: string
          license_number: string
          notes?: string
          organization_id: string
          review_notes?: string
          reviewed_by?: string | null
          status?: string
          supplier_id: string
          tax_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          expiry_date?: string
          id?: string
          license_number?: string
          notes?: string
          organization_id?: string
          review_notes?: string
          reviewed_by?: string | null
          status?: string
          supplier_id?: string
          tax_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "marketplace_verifications_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "marketplace_verifications_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      material_deliveries: {
        Row: {
          actual_date: string | null
          batch_no: string | null
          created_at: string
          created_by: string | null
          delivery_location: string | null
          description: string
          dispatch_date: string | null
          expected_date: string | null
          id: string
          inspection_notes: string | null
          inspection_status: string | null
          material_code: string | null
          origin: string | null
          po_id: string | null
          po_item_id: string | null
          project_id: string
          qr_code: string | null
          quantity_accepted: number | null
          quantity_damaged: number | null
          quantity_delivered: number | null
          quantity_ordered: number | null
          quantity_rejected: number | null
          received_by: string | null
          specification: string | null
          status: Database["public"]["Enums"]["delivery_status"]
          supplier_id: string | null
          unit: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          actual_date?: string | null
          batch_no?: string | null
          created_at?: string
          created_by?: string | null
          delivery_location?: string | null
          description: string
          dispatch_date?: string | null
          expected_date?: string | null
          id?: string
          inspection_notes?: string | null
          inspection_status?: string | null
          material_code?: string | null
          origin?: string | null
          po_id?: string | null
          po_item_id?: string | null
          project_id: string
          qr_code?: string | null
          quantity_accepted?: number | null
          quantity_damaged?: number | null
          quantity_delivered?: number | null
          quantity_ordered?: number | null
          quantity_rejected?: number | null
          received_by?: string | null
          specification?: string | null
          status?: Database["public"]["Enums"]["delivery_status"]
          supplier_id?: string | null
          unit?: string | null
          updated_at?: string
        }
        Update: {
          actual_date?: string | null
          batch_no?: string | null
          created_at?: string
          created_by?: string | null
          delivery_location?: string | null
          description?: string
          dispatch_date?: string | null
          expected_date?: string | null
          id?: string
          inspection_notes?: string | null
          inspection_status?: string | null
          material_code?: string | null
          origin?: string | null
          po_id?: string | null
          po_item_id?: string | null
          project_id?: string
          qr_code?: string | null
          quantity_accepted?: number | null
          quantity_damaged?: number | null
          quantity_delivered?: number | null
          quantity_ordered?: number | null
          quantity_rejected?: number | null
          received_by?: string | null
          specification?: string | null
          status?: Database["public"]["Enums"]["delivery_status"]
          supplier_id?: string | null
          unit?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "material_deliveries_po_id_fkey"
            columns: ["po_id"]
            isOneToOne: false
            referencedRelation: "purchase_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "material_deliveries_po_item_id_fkey"
            columns: ["po_item_id"]
            isOneToOne: false
            referencedRelation: "purchase_order_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "material_deliveries_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "material_deliveries_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      meeting_actions: {
        Row: {
          action: string
          assignee_id: string | null
          created_at: string
          created_by: string
          due_date: string | null
          id: string
          meeting_id: string
          project_id: string
          status: Database["public"]["Enums"]["workflow_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          action: string
          assignee_id?: string | null
          created_at?: string
          created_by: string
          due_date?: string | null
          id?: string
          meeting_id: string
          project_id: string
          status?: Database["public"]["Enums"]["workflow_status"]
          updated_at?: string
        }
        Update: {
          action?: string
          assignee_id?: string | null
          created_at?: string
          created_by?: string
          due_date?: string | null
          id?: string
          meeting_id?: string
          project_id?: string
          status?: Database["public"]["Enums"]["workflow_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "meeting_actions_meeting_id_fkey"
            columns: ["meeting_id"]
            isOneToOne: false
            referencedRelation: "meetings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "meeting_actions_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      meetings: {
        Row: {
          agenda: string | null
          attendees: string | null
          created_at: string
          created_by: string
          decisions: string | null
          id: string
          location: string | null
          meeting_date: string
          minutes: string | null
          project_id: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          agenda?: string | null
          attendees?: string | null
          created_at?: string
          created_by: string
          decisions?: string | null
          id?: string
          location?: string | null
          meeting_date?: string
          minutes?: string | null
          project_id: string
          title: string
          updated_at?: string
        }
        Update: {
          agenda?: string | null
          attendees?: string | null
          created_at?: string
          created_by?: string
          decisions?: string | null
          id?: string
          location?: string | null
          meeting_date?: string
          minutes?: string | null
          project_id?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "meetings_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      ncrs: {
        Row: {
          corrective_action: string | null
          created_at: string
          created_by: string
          description: string | null
          due_date: string | null
          id: string
          inspection_id: string | null
          project_id: string
          severity: Database["public"]["Enums"]["priority_level"]
          status: Database["public"]["Enums"]["workflow_status"]
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          corrective_action?: string | null
          created_at?: string
          created_by: string
          description?: string | null
          due_date?: string | null
          id?: string
          inspection_id?: string | null
          project_id: string
          severity?: Database["public"]["Enums"]["priority_level"]
          status?: Database["public"]["Enums"]["workflow_status"]
          title: string
          updated_at?: string
        }
        Update: {
          corrective_action?: string | null
          created_at?: string
          created_by?: string
          description?: string | null
          due_date?: string | null
          id?: string
          inspection_id?: string | null
          project_id?: string
          severity?: Database["public"]["Enums"]["priority_level"]
          status?: Database["public"]["Enums"]["workflow_status"]
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ncrs_inspection_id_fkey"
            columns: ["inspection_id"]
            isOneToOne: false
            referencedRelation: "quality_inspections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ncrs_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      organizations: {
        Row: {
          country: string | null
          created_at: string
          created_by: string | null
          id: string
          name: string
          size_range: string | null
          type: Database["public"]["Enums"]["org_type"] | null
          updated_at: string
          verified_at: string | null
          website: string | null
        }
        ComputedFields: never
        Insert: {
          country?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          name: string
          size_range?: string | null
          type?: Database["public"]["Enums"]["org_type"] | null
          updated_at?: string
          verified_at?: string | null
          website?: string | null
        }
        Update: {
          country?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          name?: string
          size_range?: string | null
          type?: Database["public"]["Enums"]["org_type"] | null
          updated_at?: string
          verified_at?: string | null
          website?: string | null
        }
        Relationships: []
      }
      portfolios: {
        Row: {
          capital_allocation: number | null
          created_at: string
          currency: string
          description: string | null
          esg_score: number | null
          id: string
          name: string
          owner_id: string
          region: string | null
          strategic_objective: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          capital_allocation?: number | null
          created_at?: string
          currency?: string
          description?: string | null
          esg_score?: number | null
          id?: string
          name: string
          owner_id: string
          region?: string | null
          strategic_objective?: string | null
          updated_at?: string
        }
        Update: {
          capital_allocation?: number | null
          created_at?: string
          currency?: string
          description?: string | null
          esg_score?: number | null
          id?: string
          name?: string
          owner_id?: string
          region?: string | null
          strategic_objective?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      procurement_attachments: {
        Row: {
          created_at: string
          doc_kind: string
          entity_id: string
          entity_type: string
          file_name: string
          file_path: string
          id: string
          mime_type: string | null
          notes: string | null
          project_id: string | null
          size_bytes: number | null
          uploaded_by: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          doc_kind?: string
          entity_id: string
          entity_type: string
          file_name: string
          file_path: string
          id?: string
          mime_type?: string | null
          notes?: string | null
          project_id?: string | null
          size_bytes?: number | null
          uploaded_by?: string
        }
        Update: {
          created_at?: string
          doc_kind?: string
          entity_id?: string
          entity_type?: string
          file_name?: string
          file_path?: string
          id?: string
          mime_type?: string | null
          notes?: string | null
          project_id?: string | null
          size_bytes?: number | null
          uploaded_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "procurement_attachments_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      procurement_contracts: {
        Row: {
          bond_expiry: string | null
          closeout_notes: string | null
          committed: number | null
          contract_id: string | null
          contract_number: string
          created_at: string
          created_by: string | null
          currency: string | null
          deliverables: string | null
          end_date: string | null
          id: string
          insurance_expiry: string | null
          milestones: string | null
          paid: number | null
          payment_terms: string | null
          project_id: string
          retention_pct: number | null
          rfq_id: string | null
          scope: string | null
          start_date: string | null
          status: string
          supplier_id: string
          tender_id: string | null
          title: string
          updated_at: string
          value: number | null
          warranty_end: string | null
        }
        ComputedFields: never
        Insert: {
          bond_expiry?: string | null
          closeout_notes?: string | null
          committed?: number | null
          contract_id?: string | null
          contract_number?: string
          created_at?: string
          created_by?: string | null
          currency?: string | null
          deliverables?: string | null
          end_date?: string | null
          id?: string
          insurance_expiry?: string | null
          milestones?: string | null
          paid?: number | null
          payment_terms?: string | null
          project_id: string
          retention_pct?: number | null
          rfq_id?: string | null
          scope?: string | null
          start_date?: string | null
          status?: string
          supplier_id: string
          tender_id?: string | null
          title: string
          updated_at?: string
          value?: number | null
          warranty_end?: string | null
        }
        Update: {
          bond_expiry?: string | null
          closeout_notes?: string | null
          committed?: number | null
          contract_id?: string | null
          contract_number?: string
          created_at?: string
          created_by?: string | null
          currency?: string | null
          deliverables?: string | null
          end_date?: string | null
          id?: string
          insurance_expiry?: string | null
          milestones?: string | null
          paid?: number | null
          payment_terms?: string | null
          project_id?: string
          retention_pct?: number | null
          rfq_id?: string | null
          scope?: string | null
          start_date?: string | null
          status?: string
          supplier_id?: string
          tender_id?: string | null
          title?: string
          updated_at?: string
          value?: number | null
          warranty_end?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "procurement_contracts_contract_id_fkey"
            columns: ["contract_id"]
            isOneToOne: false
            referencedRelation: "contracts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "procurement_contracts_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "procurement_contracts_rfq_id_fkey"
            columns: ["rfq_id"]
            isOneToOne: false
            referencedRelation: "rfqs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "procurement_contracts_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "procurement_contracts_tender_id_fkey"
            columns: ["tender_id"]
            isOneToOne: false
            referencedRelation: "tenders"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          country: string | null
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          job_title: string | null
          organization: string | null
          organization_id: string | null
          phone: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          country?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id: string
          job_title?: string | null
          organization?: string | null
          organization_id?: string | null
          phone?: string | null
          updated_at?: string
        }
        Update: {
          country?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          job_title?: string | null
          organization?: string | null
          organization_id?: string | null
          phone?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      programs: {
        Row: {
          benefits_realized: string | null
          benefits_target: string | null
          created_at: string
          description: string | null
          end_date: string | null
          governance_notes: string | null
          health: Database["public"]["Enums"]["project_health"]
          id: string
          name: string
          owner_id: string
          portfolio_id: string | null
          start_date: string | null
          status: Database["public"]["Enums"]["project_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          benefits_realized?: string | null
          benefits_target?: string | null
          created_at?: string
          description?: string | null
          end_date?: string | null
          governance_notes?: string | null
          health?: Database["public"]["Enums"]["project_health"]
          id?: string
          name: string
          owner_id: string
          portfolio_id?: string | null
          start_date?: string | null
          status?: Database["public"]["Enums"]["project_status"]
          updated_at?: string
        }
        Update: {
          benefits_realized?: string | null
          benefits_target?: string | null
          created_at?: string
          description?: string | null
          end_date?: string | null
          governance_notes?: string | null
          health?: Database["public"]["Enums"]["project_health"]
          id?: string
          name?: string
          owner_id?: string
          portfolio_id?: string | null
          start_date?: string | null
          status?: Database["public"]["Enums"]["project_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "programs_portfolio_id_fkey"
            columns: ["portfolio_id"]
            isOneToOne: false
            referencedRelation: "portfolios"
            referencedColumns: ["id"]
          },
        ]
      }
      project_audit_log: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          details: Json | null
          entity_id: string | null
          id: string
          module: string
          project_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          details?: Json | null
          entity_id?: string | null
          id?: string
          module: string
          project_id: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          details?: Json | null
          entity_id?: string | null
          id?: string
          module?: string
          project_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_audit_log_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      project_baselines: {
        Row: {
          approval_status: Database["public"]["Enums"]["workflow_status"]
          approved_at: string | null
          approved_by: string | null
          baseline_type: string
          created_at: string
          created_by: string | null
          description: string | null
          effective_date: string | null
          id: string
          locked: boolean
          name: string
          project_id: string
          snapshot: NonNullable<Json>
          totals: NonNullable<Json>
          updated_at: string
          version: number
        }
        ComputedFields: never
        Insert: {
          approval_status?: Database["public"]["Enums"]["workflow_status"]
          approved_at?: string | null
          approved_by?: string | null
          baseline_type?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          effective_date?: string | null
          id?: string
          locked?: boolean
          name: string
          project_id: string
          snapshot?: NonNullable<Json>
          totals?: NonNullable<Json>
          updated_at?: string
          version?: number
        }
        Update: {
          approval_status?: Database["public"]["Enums"]["workflow_status"]
          approved_at?: string | null
          approved_by?: string | null
          baseline_type?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          effective_date?: string | null
          id?: string
          locked?: boolean
          name?: string
          project_id?: string
          snapshot?: NonNullable<Json>
          totals?: NonNullable<Json>
          updated_at?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "project_baselines_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      project_calendars: {
        Row: {
          country: string | null
          created_at: string
          created_by: string
          holidays: NonNullable<Json>
          hours_per_day: number
          id: string
          is_default: boolean
          name: string
          project_id: string
          updated_at: string
          workdays: string
        }
        ComputedFields: never
        Insert: {
          country?: string | null
          created_at?: string
          created_by: string
          holidays?: NonNullable<Json>
          hours_per_day?: number
          id?: string
          is_default?: boolean
          name: string
          project_id: string
          updated_at?: string
          workdays?: string
        }
        Update: {
          country?: string | null
          created_at?: string
          created_by?: string
          holidays?: NonNullable<Json>
          hours_per_day?: number
          id?: string
          is_default?: boolean
          name?: string
          project_id?: string
          updated_at?: string
          workdays?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_calendars_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      project_dependencies: {
        Row: {
          created_at: string
          created_by: string | null
          description: string | null
          due_date: string | null
          id: string
          impact: string
          lag_days: number
          name: string
          owner_name: string | null
          priority: Database["public"]["Enums"]["priority_level"]
          project_id: string
          relation_type: string
          risk_notes: string | null
          source_ref: string | null
          source_task_id: string | null
          source_type: string
          status: Database["public"]["Enums"]["workflow_status"]
          target_ref: string | null
          target_task_id: string | null
          target_type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          due_date?: string | null
          id?: string
          impact?: string
          lag_days?: number
          name: string
          owner_name?: string | null
          priority?: Database["public"]["Enums"]["priority_level"]
          project_id: string
          relation_type?: string
          risk_notes?: string | null
          source_ref?: string | null
          source_task_id?: string | null
          source_type?: string
          status?: Database["public"]["Enums"]["workflow_status"]
          target_ref?: string | null
          target_task_id?: string | null
          target_type?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          due_date?: string | null
          id?: string
          impact?: string
          lag_days?: number
          name?: string
          owner_name?: string | null
          priority?: Database["public"]["Enums"]["priority_level"]
          project_id?: string
          relation_type?: string
          risk_notes?: string | null
          source_ref?: string | null
          source_task_id?: string | null
          source_type?: string
          status?: Database["public"]["Enums"]["workflow_status"]
          target_ref?: string | null
          target_task_id?: string | null
          target_type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_dependencies_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_dependencies_source_task_id_fkey"
            columns: ["source_task_id"]
            isOneToOne: false
            referencedRelation: "schedule_tasks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_dependencies_target_task_id_fkey"
            columns: ["target_task_id"]
            isOneToOne: false
            referencedRelation: "schedule_tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      project_documents: {
        Row: {
          approval_status: Database["public"]["Enums"]["workflow_status"]
          category: string | null
          created_at: string
          created_by: string
          document_code: string | null
          id: string
          iso19650_status: string | null
          notes: string | null
          project_id: string
          title: string
          updated_at: string
          url: string | null
          version: string | null
        }
        ComputedFields: never
        Insert: {
          approval_status?: Database["public"]["Enums"]["workflow_status"]
          category?: string | null
          created_at?: string
          created_by: string
          document_code?: string | null
          id?: string
          iso19650_status?: string | null
          notes?: string | null
          project_id: string
          title: string
          updated_at?: string
          url?: string | null
          version?: string | null
        }
        Update: {
          approval_status?: Database["public"]["Enums"]["workflow_status"]
          category?: string | null
          created_at?: string
          created_by?: string
          document_code?: string | null
          id?: string
          iso19650_status?: string | null
          notes?: string | null
          project_id?: string
          title?: string
          updated_at?: string
          url?: string | null
          version?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "project_documents_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      project_health_snapshots: {
        Row: {
          captured_at: string
          commentary: string | null
          corrective_actions: string | null
          created_at: string
          created_by: string | null
          dimensions: NonNullable<Json>
          id: string
          overall_rag: Database["public"]["Enums"]["project_health"]
          overall_score: number
          project_id: string
        }
        ComputedFields: never
        Insert: {
          captured_at?: string
          commentary?: string | null
          corrective_actions?: string | null
          created_at?: string
          created_by?: string | null
          dimensions?: NonNullable<Json>
          id?: string
          overall_rag?: Database["public"]["Enums"]["project_health"]
          overall_score?: number
          project_id: string
        }
        Update: {
          captured_at?: string
          commentary?: string | null
          corrective_actions?: string | null
          created_at?: string
          created_by?: string | null
          dimensions?: NonNullable<Json>
          id?: string
          overall_rag?: Database["public"]["Enums"]["project_health"]
          overall_score?: number
          project_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_health_snapshots_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      project_kpis: {
        Row: {
          category: string
          created_at: string
          created_by: string | null
          current_value: number | null
          data_source: string | null
          formula: string | null
          frequency: string
          history: NonNullable<Json>
          id: string
          last_calculated_at: string | null
          name: string
          owner_name: string | null
          project_id: string
          status: Database["public"]["Enums"]["workflow_status"]
          target_value: number | null
          threshold_amber: number | null
          threshold_red: number | null
          unit: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          created_by?: string | null
          current_value?: number | null
          data_source?: string | null
          formula?: string | null
          frequency?: string
          history?: NonNullable<Json>
          id?: string
          last_calculated_at?: string | null
          name: string
          owner_name?: string | null
          project_id: string
          status?: Database["public"]["Enums"]["workflow_status"]
          target_value?: number | null
          threshold_amber?: number | null
          threshold_red?: number | null
          unit?: string | null
          updated_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          created_by?: string | null
          current_value?: number | null
          data_source?: string | null
          formula?: string | null
          frequency?: string
          history?: NonNullable<Json>
          id?: string
          last_calculated_at?: string | null
          name?: string
          owner_name?: string | null
          project_id?: string
          status?: Database["public"]["Enums"]["workflow_status"]
          target_value?: number | null
          threshold_amber?: number | null
          threshold_red?: number | null
          unit?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_kpis_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      project_members: {
        Row: {
          created_at: string
          id: string
          project_id: string
          role: Database["public"]["Enums"]["project_member_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          project_id: string
          role?: Database["public"]["Enums"]["project_member_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          project_id?: string
          role?: Database["public"]["Enums"]["project_member_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_members_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      project_milestones: {
        Row: {
          actual_date: string | null
          baseline_date: string | null
          code: string | null
          contract_reference: string | null
          created_at: string
          created_by: string | null
          description: string | null
          forecast_date: string | null
          id: string
          is_critical: boolean
          milestone_type: string
          name: string
          owner_name: string | null
          planned_date: string | null
          project_id: string
          status: Database["public"]["Enums"]["workflow_status"]
          task_id: string | null
          updated_at: string
          wbs_code: string | null
        }
        ComputedFields: never
        Insert: {
          actual_date?: string | null
          baseline_date?: string | null
          code?: string | null
          contract_reference?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          forecast_date?: string | null
          id?: string
          is_critical?: boolean
          milestone_type?: string
          name: string
          owner_name?: string | null
          planned_date?: string | null
          project_id: string
          status?: Database["public"]["Enums"]["workflow_status"]
          task_id?: string | null
          updated_at?: string
          wbs_code?: string | null
        }
        Update: {
          actual_date?: string | null
          baseline_date?: string | null
          code?: string | null
          contract_reference?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          forecast_date?: string | null
          id?: string
          is_critical?: boolean
          milestone_type?: string
          name?: string
          owner_name?: string | null
          planned_date?: string | null
          project_id?: string
          status?: Database["public"]["Enums"]["workflow_status"]
          task_id?: string | null
          updated_at?: string
          wbs_code?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "project_milestones_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_milestones_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "schedule_tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      projects: {
        Row: {
          budget: number | null
          city: string | null
          client_name: string | null
          code: string | null
          contingency: number | null
          contract_type: string | null
          contractor_name: string | null
          country: string
          created_at: string
          currency: string
          delivery_method: Database["public"]["Enums"]["delivery_method"]
          description: string | null
          end_date: string | null
          esg_score: number | null
          health: Database["public"]["Enums"]["project_health"]
          id: string
          latitude: number | null
          longitude: number | null
          name: string
          owner_id: string
          portfolio_id: string | null
          program_id: string | null
          progress_percent: number
          region: string | null
          start_date: string | null
          status: Database["public"]["Enums"]["project_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          budget?: number | null
          city?: string | null
          client_name?: string | null
          code?: string | null
          contingency?: number | null
          contract_type?: string | null
          contractor_name?: string | null
          country?: string
          created_at?: string
          currency?: string
          delivery_method?: Database["public"]["Enums"]["delivery_method"]
          description?: string | null
          end_date?: string | null
          esg_score?: number | null
          health?: Database["public"]["Enums"]["project_health"]
          id?: string
          latitude?: number | null
          longitude?: number | null
          name: string
          owner_id: string
          portfolio_id?: string | null
          program_id?: string | null
          progress_percent?: number
          region?: string | null
          start_date?: string | null
          status?: Database["public"]["Enums"]["project_status"]
          updated_at?: string
        }
        Update: {
          budget?: number | null
          city?: string | null
          client_name?: string | null
          code?: string | null
          contingency?: number | null
          contract_type?: string | null
          contractor_name?: string | null
          country?: string
          created_at?: string
          currency?: string
          delivery_method?: Database["public"]["Enums"]["delivery_method"]
          description?: string | null
          end_date?: string | null
          esg_score?: number | null
          health?: Database["public"]["Enums"]["project_health"]
          id?: string
          latitude?: number | null
          longitude?: number | null
          name?: string
          owner_id?: string
          portfolio_id?: string | null
          program_id?: string | null
          progress_percent?: number
          region?: string | null
          start_date?: string | null
          status?: Database["public"]["Enums"]["project_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "projects_portfolio_id_fkey"
            columns: ["portfolio_id"]
            isOneToOne: false
            referencedRelation: "portfolios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projects_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "programs"
            referencedColumns: ["id"]
          },
        ]
      }
      purchase_order_items: {
        Row: {
          created_at: string
          created_by: string | null
          description: string
          id: string
          line_total: number | null
          po_id: string
          project_id: string
          quantity: number
          received_qty: number | null
          specification: string | null
          tax_pct: number | null
          unit: string | null
          unit_price: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          description: string
          id?: string
          line_total?: number | null
          po_id: string
          project_id: string
          quantity?: number
          received_qty?: number | null
          specification?: string | null
          tax_pct?: number | null
          unit?: string | null
          unit_price?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string
          id?: string
          line_total?: number | null
          po_id?: string
          project_id?: string
          quantity?: number
          received_qty?: number | null
          specification?: string | null
          tax_pct?: number | null
          unit?: string | null
          unit_price?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "purchase_order_items_po_id_fkey"
            columns: ["po_id"]
            isOneToOne: false
            referencedRelation: "purchase_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_order_items_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      purchase_orders: {
        Row: {
          acknowledged_at: string | null
          approval_level: number | null
          approved_at: string | null
          approved_by: string | null
          conditions: string | null
          cost_code: string | null
          created_at: string
          created_by: string | null
          currency: string | null
          delivery_location: string | null
          discount_amount: number | null
          id: string
          payment_terms: string | null
          po_number: string
          procurement_contract_id: string | null
          project_id: string
          quotation_id: string | null
          received_pct: number | null
          required_date: string | null
          rfq_id: string | null
          status: Database["public"]["Enums"]["po_status"]
          subtotal: number | null
          supplier_commitment_date: string | null
          supplier_id: string
          tax_amount: number | null
          tender_id: string | null
          title: string
          total_amount: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          acknowledged_at?: string | null
          approval_level?: number | null
          approved_at?: string | null
          approved_by?: string | null
          conditions?: string | null
          cost_code?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string | null
          delivery_location?: string | null
          discount_amount?: number | null
          id?: string
          payment_terms?: string | null
          po_number?: string
          procurement_contract_id?: string | null
          project_id: string
          quotation_id?: string | null
          received_pct?: number | null
          required_date?: string | null
          rfq_id?: string | null
          status?: Database["public"]["Enums"]["po_status"]
          subtotal?: number | null
          supplier_commitment_date?: string | null
          supplier_id: string
          tax_amount?: number | null
          tender_id?: string | null
          title: string
          total_amount?: number | null
          updated_at?: string
        }
        Update: {
          acknowledged_at?: string | null
          approval_level?: number | null
          approved_at?: string | null
          approved_by?: string | null
          conditions?: string | null
          cost_code?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string | null
          delivery_location?: string | null
          discount_amount?: number | null
          id?: string
          payment_terms?: string | null
          po_number?: string
          procurement_contract_id?: string | null
          project_id?: string
          quotation_id?: string | null
          received_pct?: number | null
          required_date?: string | null
          rfq_id?: string | null
          status?: Database["public"]["Enums"]["po_status"]
          subtotal?: number | null
          supplier_commitment_date?: string | null
          supplier_id?: string
          tax_amount?: number | null
          tender_id?: string | null
          title?: string
          total_amount?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "purchase_orders_procurement_contract_fk"
            columns: ["procurement_contract_id"]
            isOneToOne: false
            referencedRelation: "procurement_contracts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_orders_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_orders_quotation_id_fkey"
            columns: ["quotation_id"]
            isOneToOne: false
            referencedRelation: "quotations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_orders_rfq_id_fkey"
            columns: ["rfq_id"]
            isOneToOne: false
            referencedRelation: "rfqs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_orders_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_orders_tender_id_fkey"
            columns: ["tender_id"]
            isOneToOne: false
            referencedRelation: "tenders"
            referencedColumns: ["id"]
          },
        ]
      }
      quality_inspections: {
        Row: {
          area: string | null
          checklist: string | null
          created_at: string
          created_by: string
          id: string
          inspection_date: string
          inspector: string | null
          notes: string | null
          project_id: string
          result: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          area?: string | null
          checklist?: string | null
          created_at?: string
          created_by: string
          id?: string
          inspection_date?: string
          inspector?: string | null
          notes?: string | null
          project_id: string
          result?: string | null
          updated_at?: string
        }
        Update: {
          area?: string | null
          checklist?: string | null
          created_at?: string
          created_by?: string
          id?: string
          inspection_date?: string
          inspector?: string | null
          notes?: string | null
          project_id?: string
          result?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "quality_inspections_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      quotation_items: {
        Row: {
          created_at: string
          created_by: string | null
          description: string
          id: string
          lead_time_days: number | null
          line_total: number | null
          project_id: string
          quantity: number | null
          quotation_id: string
          rfq_item_id: string | null
          unit: string | null
          unit_price: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          description: string
          id?: string
          lead_time_days?: number | null
          line_total?: number | null
          project_id: string
          quantity?: number | null
          quotation_id: string
          rfq_item_id?: string | null
          unit?: string | null
          unit_price?: number | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string
          id?: string
          lead_time_days?: number | null
          line_total?: number | null
          project_id?: string
          quantity?: number | null
          quotation_id?: string
          rfq_item_id?: string | null
          unit?: string | null
          unit_price?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "quotation_items_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quotation_items_quotation_id_fkey"
            columns: ["quotation_id"]
            isOneToOne: false
            referencedRelation: "quotations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quotation_items_rfq_item_id_fkey"
            columns: ["rfq_item_id"]
            isOneToOne: false
            referencedRelation: "rfq_items"
            referencedColumns: ["id"]
          },
        ]
      }
      quotations: {
        Row: {
          created_at: string
          created_by: string | null
          currency: string | null
          delivery_days: number | null
          financial_score: number | null
          id: string
          notes: string | null
          payment_terms: string | null
          project_id: string
          quote_number: string | null
          rank: number | null
          rfq_id: string | null
          status: string | null
          submitted_at: string | null
          supplier_id: string
          technical_score: number | null
          tender_id: string | null
          total_amount: number | null
          total_score: number | null
          updated_at: string
          validity_days: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          currency?: string | null
          delivery_days?: number | null
          financial_score?: number | null
          id?: string
          notes?: string | null
          payment_terms?: string | null
          project_id: string
          quote_number?: string | null
          rank?: number | null
          rfq_id?: string | null
          status?: string | null
          submitted_at?: string | null
          supplier_id: string
          technical_score?: number | null
          tender_id?: string | null
          total_amount?: number | null
          total_score?: number | null
          updated_at?: string
          validity_days?: number | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          currency?: string | null
          delivery_days?: number | null
          financial_score?: number | null
          id?: string
          notes?: string | null
          payment_terms?: string | null
          project_id?: string
          quote_number?: string | null
          rank?: number | null
          rfq_id?: string | null
          status?: string | null
          submitted_at?: string | null
          supplier_id?: string
          technical_score?: number | null
          tender_id?: string | null
          total_amount?: number | null
          total_score?: number | null
          updated_at?: string
          validity_days?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "quotations_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quotations_rfq_id_fkey"
            columns: ["rfq_id"]
            isOneToOne: false
            referencedRelation: "rfqs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quotations_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quotations_tender_fk"
            columns: ["tender_id"]
            isOneToOne: false
            referencedRelation: "tenders"
            referencedColumns: ["id"]
          },
        ]
      }
      resource_assignments: {
        Row: {
          created_at: string
          created_by: string
          end_date: string
          hours_per_day: number
          id: string
          notes: string | null
          project_id: string
          resource_id: string
          start_date: string
          task_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          end_date: string
          hours_per_day?: number
          id?: string
          notes?: string | null
          project_id: string
          resource_id: string
          start_date: string
          task_id?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          end_date?: string
          hours_per_day?: number
          id?: string
          notes?: string | null
          project_id?: string
          resource_id?: string
          start_date?: string
          task_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "resource_assignments_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "resource_assignments_resource_id_fkey"
            columns: ["resource_id"]
            isOneToOne: false
            referencedRelation: "resources"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "resource_assignments_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "schedule_tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      resources: {
        Row: {
          availability: number | null
          created_at: string
          created_by: string
          currency: string
          id: string
          name: string
          project_id: string
          rate: number | null
          resource_type: string
          skills: string | null
          unit: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          availability?: number | null
          created_at?: string
          created_by: string
          currency?: string
          id?: string
          name: string
          project_id: string
          rate?: number | null
          resource_type?: string
          skills?: string | null
          unit?: string | null
          updated_at?: string
        }
        Update: {
          availability?: number | null
          created_at?: string
          created_by?: string
          currency?: string
          id?: string
          name?: string
          project_id?: string
          rate?: number | null
          resource_type?: string
          skills?: string | null
          unit?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "resources_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      rfis: {
        Row: {
          cost_impact: number | null
          created_at: string
          created_by: string
          currency: string
          due_date: string | null
          id: string
          project_id: string
          question: string
          requested_by: string | null
          responded_at: string | null
          responded_by: string | null
          response: string | null
          rfi_number: string | null
          schedule_impact_days: number | null
          status: Database["public"]["Enums"]["workflow_status"]
          subject: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cost_impact?: number | null
          created_at?: string
          created_by: string
          currency?: string
          due_date?: string | null
          id?: string
          project_id: string
          question: string
          requested_by?: string | null
          responded_at?: string | null
          responded_by?: string | null
          response?: string | null
          rfi_number?: string | null
          schedule_impact_days?: number | null
          status?: Database["public"]["Enums"]["workflow_status"]
          subject: string
          updated_at?: string
        }
        Update: {
          cost_impact?: number | null
          created_at?: string
          created_by?: string
          currency?: string
          due_date?: string | null
          id?: string
          project_id?: string
          question?: string
          requested_by?: string | null
          responded_at?: string | null
          responded_by?: string | null
          response?: string | null
          rfi_number?: string | null
          schedule_impact_days?: number | null
          status?: Database["public"]["Enums"]["workflow_status"]
          subject?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "rfis_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      rfq_invitations: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          invited_at: string | null
          notes: string | null
          project_id: string
          responded_at: string | null
          rfq_id: string
          status: string | null
          supplier_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          invited_at?: string | null
          notes?: string | null
          project_id: string
          responded_at?: string | null
          rfq_id: string
          status?: string | null
          supplier_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          invited_at?: string | null
          notes?: string | null
          project_id?: string
          responded_at?: string | null
          rfq_id?: string
          status?: string | null
          supplier_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "rfq_invitations_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rfq_invitations_rfq_id_fkey"
            columns: ["rfq_id"]
            isOneToOne: false
            referencedRelation: "rfqs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rfq_invitations_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      rfq_items: {
        Row: {
          created_at: string
          created_by: string | null
          description: string
          estimated_unit_price: number | null
          id: string
          line_no: number | null
          project_id: string
          quantity: number
          required_date: string | null
          rfq_id: string
          specification: string | null
          unit: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          description: string
          estimated_unit_price?: number | null
          id?: string
          line_no?: number | null
          project_id: string
          quantity?: number
          required_date?: string | null
          rfq_id: string
          specification?: string | null
          unit?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string
          estimated_unit_price?: number | null
          id?: string
          line_no?: number | null
          project_id?: string
          quantity?: number
          required_date?: string | null
          rfq_id?: string
          specification?: string | null
          unit?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "rfq_items_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rfq_items_rfq_id_fkey"
            columns: ["rfq_id"]
            isOneToOne: false
            referencedRelation: "rfqs"
            referencedColumns: ["id"]
          },
        ]
      }
      rfqs: {
        Row: {
          award_notes: string | null
          awarded_supplier_id: string | null
          budget_amount: number | null
          category: string | null
          commercial_requirements: string | null
          cost_code: string | null
          created_at: string
          created_by: string | null
          currency: string | null
          delivery_location: string | null
          description: string | null
          due_date: string | null
          id: string
          issue_date: string | null
          project_id: string
          rfq_number: string
          status: Database["public"]["Enums"]["rfq_status"]
          technical_requirements: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          award_notes?: string | null
          awarded_supplier_id?: string | null
          budget_amount?: number | null
          category?: string | null
          commercial_requirements?: string | null
          cost_code?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string | null
          delivery_location?: string | null
          description?: string | null
          due_date?: string | null
          id?: string
          issue_date?: string | null
          project_id: string
          rfq_number?: string
          status?: Database["public"]["Enums"]["rfq_status"]
          technical_requirements?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          award_notes?: string | null
          awarded_supplier_id?: string | null
          budget_amount?: number | null
          category?: string | null
          commercial_requirements?: string | null
          cost_code?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string | null
          delivery_location?: string | null
          description?: string | null
          due_date?: string | null
          id?: string
          issue_date?: string | null
          project_id?: string
          rfq_number?: string
          status?: Database["public"]["Enums"]["rfq_status"]
          technical_requirements?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "rfqs_awarded_supplier_id_fkey"
            columns: ["awarded_supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rfqs_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      risk_simulations: {
        Row: {
          created_at: string
          distribution: Json | null
          id: string
          iterations: number
          mean_cost: number | null
          mean_days: number | null
          notes: string | null
          p10_cost: number | null
          p10_days: number | null
          p50_cost: number | null
          p50_days: number | null
          p80_cost: number | null
          p80_days: number | null
          p90_cost: number | null
          p90_days: number | null
          project_id: string
          run_by: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          distribution?: Json | null
          id?: string
          iterations?: number
          mean_cost?: number | null
          mean_days?: number | null
          notes?: string | null
          p10_cost?: number | null
          p10_days?: number | null
          p50_cost?: number | null
          p50_days?: number | null
          p80_cost?: number | null
          p80_days?: number | null
          p90_cost?: number | null
          p90_days?: number | null
          project_id: string
          run_by?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          distribution?: Json | null
          id?: string
          iterations?: number
          mean_cost?: number | null
          mean_days?: number | null
          notes?: string | null
          p10_cost?: number | null
          p10_days?: number | null
          p50_cost?: number | null
          p50_days?: number | null
          p80_cost?: number | null
          p80_days?: number | null
          p90_cost?: number | null
          p90_days?: number | null
          project_id?: string
          run_by?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "risk_simulations_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      risks: {
        Row: {
          category: string | null
          created_at: string
          created_by: string
          description: string | null
          due_date: string | null
          id: string
          impact: number
          mitigation: string | null
          owner_id: string | null
          probability: number
          project_id: string
          score: number | null
          status: Database["public"]["Enums"]["workflow_status"]
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string
          created_by: string
          description?: string | null
          due_date?: string | null
          id?: string
          impact?: number
          mitigation?: string | null
          owner_id?: string | null
          probability?: number
          project_id: string
          score?: never
          status?: Database["public"]["Enums"]["workflow_status"]
          title: string
          updated_at?: string
        }
        Update: {
          category?: string | null
          created_at?: string
          created_by?: string
          description?: string | null
          due_date?: string | null
          id?: string
          impact?: number
          mitigation?: string | null
          owner_id?: string | null
          probability?: number
          project_id?: string
          score?: never
          status?: Database["public"]["Enums"]["workflow_status"]
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "risks_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      safety_incidents: {
        Row: {
          corrective_action: string | null
          created_at: string
          created_by: string
          description: string | null
          id: string
          incident_date: string
          incident_type: string
          injured_persons: number | null
          location: string | null
          project_id: string
          severity: Database["public"]["Enums"]["priority_level"]
          status: Database["public"]["Enums"]["workflow_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          corrective_action?: string | null
          created_at?: string
          created_by: string
          description?: string | null
          id?: string
          incident_date?: string
          incident_type?: string
          injured_persons?: number | null
          location?: string | null
          project_id: string
          severity?: Database["public"]["Enums"]["priority_level"]
          status?: Database["public"]["Enums"]["workflow_status"]
          updated_at?: string
        }
        Update: {
          corrective_action?: string | null
          created_at?: string
          created_by?: string
          description?: string | null
          id?: string
          incident_date?: string
          incident_type?: string
          injured_persons?: number | null
          location?: string | null
          project_id?: string
          severity?: Database["public"]["Enums"]["priority_level"]
          status?: Database["public"]["Enums"]["workflow_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "safety_incidents_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      safety_observations: {
        Row: {
          action_taken: string | null
          category: string | null
          created_at: string
          created_by: string
          description: string
          id: string
          observation_date: string
          project_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          action_taken?: string | null
          category?: string | null
          created_at?: string
          created_by: string
          description: string
          id?: string
          observation_date?: string
          project_id: string
          updated_at?: string
        }
        Update: {
          action_taken?: string | null
          category?: string | null
          created_at?: string
          created_by?: string
          description?: string
          id?: string
          observation_date?: string
          project_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "safety_observations_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      saved_reports: {
        Row: {
          created_at: string
          created_by: string
          definition: NonNullable<Json>
          id: string
          name: string
          project_id: string | null
          report_type: string
          schedule_frequency: string | null
          shared: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          definition?: NonNullable<Json>
          id?: string
          name: string
          project_id?: string | null
          report_type?: string
          schedule_frequency?: string | null
          shared?: boolean
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          definition?: NonNullable<Json>
          id?: string
          name?: string
          project_id?: string | null
          report_type?: string
          schedule_frequency?: string | null
          shared?: boolean
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "saved_reports_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      schedule_tasks: {
        Row: {
          assignee_id: string | null
          baseline_end: string | null
          baseline_start: string | null
          calendar_id: string | null
          created_at: string
          created_by: string
          dependency_type: string
          description: string | null
          duration_days: number | null
          early_finish: string | null
          early_start: string | null
          end_date: string | null
          external_id: string | null
          float_days: number | null
          id: string
          is_critical: boolean
          lag_days: number
          late_finish: string | null
          late_start: string | null
          name: string
          percent_complete: number
          predecessors: string | null
          project_id: string
          start_date: string | null
          updated_at: string
          version_id: string | null
          wbs: string | null
          weather_impact_days: number
        }
        ComputedFields: never
        Insert: {
          assignee_id?: string | null
          baseline_end?: string | null
          baseline_start?: string | null
          calendar_id?: string | null
          created_at?: string
          created_by: string
          dependency_type?: string
          description?: string | null
          duration_days?: number | null
          early_finish?: string | null
          early_start?: string | null
          end_date?: string | null
          external_id?: string | null
          float_days?: number | null
          id?: string
          is_critical?: boolean
          lag_days?: number
          late_finish?: string | null
          late_start?: string | null
          name: string
          percent_complete?: number
          predecessors?: string | null
          project_id: string
          start_date?: string | null
          updated_at?: string
          version_id?: string | null
          wbs?: string | null
          weather_impact_days?: number
        }
        Update: {
          assignee_id?: string | null
          baseline_end?: string | null
          baseline_start?: string | null
          calendar_id?: string | null
          created_at?: string
          created_by?: string
          dependency_type?: string
          description?: string | null
          duration_days?: number | null
          early_finish?: string | null
          early_start?: string | null
          end_date?: string | null
          external_id?: string | null
          float_days?: number | null
          id?: string
          is_critical?: boolean
          lag_days?: number
          late_finish?: string | null
          late_start?: string | null
          name?: string
          percent_complete?: number
          predecessors?: string | null
          project_id?: string
          start_date?: string | null
          updated_at?: string
          version_id?: string | null
          wbs?: string | null
          weather_impact_days?: number
        }
        Relationships: [
          {
            foreignKeyName: "schedule_tasks_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "schedule_tasks_version_id_fkey"
            columns: ["version_id"]
            isOneToOne: false
            referencedRelation: "schedule_versions"
            referencedColumns: ["id"]
          },
        ]
      }
      schedule_versions: {
        Row: {
          calendar_id: string | null
          created_at: string
          created_by: string | null
          id: string
          is_current: boolean
          name: string
          notes: string | null
          project_id: string
          source: string
          task_count: number
          updated_at: string
          version_no: number
        }
        ComputedFields: never
        Insert: {
          calendar_id?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          is_current?: boolean
          name: string
          notes?: string | null
          project_id: string
          source: string
          task_count?: number
          updated_at?: string
          version_no: number
        }
        Update: {
          calendar_id?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          is_current?: boolean
          name?: string
          notes?: string | null
          project_id?: string
          source?: string
          task_count?: number
          updated_at?: string
          version_no?: number
        }
        Relationships: [
          {
            foreignKeyName: "schedule_versions_calendar_id_fkey"
            columns: ["calendar_id"]
            isOneToOne: false
            referencedRelation: "project_calendars"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "schedule_versions_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      shipments: {
        Row: {
          actual_arrival: string | null
          carrier: string | null
          created_at: string
          created_by: string | null
          current_lat: number | null
          current_lng: number | null
          delay_reason: string | null
          delivery_id: string | null
          destination: string | null
          dispatch_time: string | null
          documents: string | null
          driver_name: string | null
          driver_phone: string | null
          eta: string | null
          id: string
          material: string | null
          origin: string | null
          po_id: string | null
          project_id: string
          proof_of_delivery: string | null
          quantity: number | null
          route_progress: number | null
          shipment_ref: string | null
          status: Database["public"]["Enums"]["delivery_status"]
          supplier_id: string | null
          unit: string | null
          updated_at: string
          vehicle_no: string | null
        }
        ComputedFields: never
        Insert: {
          actual_arrival?: string | null
          carrier?: string | null
          created_at?: string
          created_by?: string | null
          current_lat?: number | null
          current_lng?: number | null
          delay_reason?: string | null
          delivery_id?: string | null
          destination?: string | null
          dispatch_time?: string | null
          documents?: string | null
          driver_name?: string | null
          driver_phone?: string | null
          eta?: string | null
          id?: string
          material?: string | null
          origin?: string | null
          po_id?: string | null
          project_id: string
          proof_of_delivery?: string | null
          quantity?: number | null
          route_progress?: number | null
          shipment_ref?: string | null
          status?: Database["public"]["Enums"]["delivery_status"]
          supplier_id?: string | null
          unit?: string | null
          updated_at?: string
          vehicle_no?: string | null
        }
        Update: {
          actual_arrival?: string | null
          carrier?: string | null
          created_at?: string
          created_by?: string | null
          current_lat?: number | null
          current_lng?: number | null
          delay_reason?: string | null
          delivery_id?: string | null
          destination?: string | null
          dispatch_time?: string | null
          documents?: string | null
          driver_name?: string | null
          driver_phone?: string | null
          eta?: string | null
          id?: string
          material?: string | null
          origin?: string | null
          po_id?: string | null
          project_id?: string
          proof_of_delivery?: string | null
          quantity?: number | null
          route_progress?: number | null
          shipment_ref?: string | null
          status?: Database["public"]["Enums"]["delivery_status"]
          supplier_id?: string | null
          unit?: string | null
          updated_at?: string
          vehicle_no?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "shipments_delivery_id_fkey"
            columns: ["delivery_id"]
            isOneToOne: false
            referencedRelation: "material_deliveries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shipments_po_id_fkey"
            columns: ["po_id"]
            isOneToOne: false
            referencedRelation: "purchase_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shipments_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shipments_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      site_attendance: {
        Row: {
          absence_reason: string | null
          absent: boolean
          activity: string | null
          approved_by: string | null
          attendance_date: string
          captured_offline: boolean
          check_in: string | null
          check_out: string | null
          client_uuid: string | null
          created_at: string
          created_by: string | null
          hours_worked: number | null
          id: string
          in_latitude: number | null
          in_longitude: number | null
          inside_geofence: boolean | null
          out_latitude: number | null
          out_longitude: number | null
          overtime_hours: number | null
          productivity_score: number | null
          project_id: string
          shift: string | null
          updated_at: string
          work_zone: string | null
          worker_id: string | null
        }
        ComputedFields: never
        Insert: {
          absence_reason?: string | null
          absent?: boolean
          activity?: string | null
          approved_by?: string | null
          attendance_date?: string
          captured_offline?: boolean
          check_in?: string | null
          check_out?: string | null
          client_uuid?: string | null
          created_at?: string
          created_by?: string | null
          hours_worked?: number | null
          id?: string
          in_latitude?: number | null
          in_longitude?: number | null
          inside_geofence?: boolean | null
          out_latitude?: number | null
          out_longitude?: number | null
          overtime_hours?: number | null
          productivity_score?: number | null
          project_id: string
          shift?: string | null
          updated_at?: string
          work_zone?: string | null
          worker_id?: string | null
        }
        Update: {
          absence_reason?: string | null
          absent?: boolean
          activity?: string | null
          approved_by?: string | null
          attendance_date?: string
          captured_offline?: boolean
          check_in?: string | null
          check_out?: string | null
          client_uuid?: string | null
          created_at?: string
          created_by?: string | null
          hours_worked?: number | null
          id?: string
          in_latitude?: number | null
          in_longitude?: number | null
          inside_geofence?: boolean | null
          out_latitude?: number | null
          out_longitude?: number | null
          overtime_hours?: number | null
          productivity_score?: number | null
          project_id?: string
          shift?: string | null
          updated_at?: string
          work_zone?: string | null
          worker_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "site_attendance_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "site_attendance_worker_id_fkey"
            columns: ["worker_id"]
            isOneToOne: false
            referencedRelation: "site_workers"
            referencedColumns: ["id"]
          },
        ]
      }
      site_diaries: {
        Row: {
          activities: string | null
          approved_at: string | null
          approved_by: string | null
          captured_offline: boolean
          client_uuid: string | null
          constraints: string | null
          created_at: string
          created_by: string | null
          delays: string | null
          entry_date: string
          equipment_used: string | null
          id: string
          instructions: string | null
          latitude: number | null
          location: string | null
          longitude: number | null
          materials_delivered: string | null
          photo_urls: string[] | null
          project_id: string
          quantities: string | null
          rejection_reason: string | null
          signature_name: string | null
          signed_at: string | null
          status: Database["public"]["Enums"]["site_entry_status"]
          subcontractor_activities: string | null
          temperature_c: number | null
          updated_at: string
          video_urls: string[] | null
          visitors: string | null
          weather: string | null
          work_end: string | null
          work_start: string | null
          workforce_count: number | null
        }
        ComputedFields: never
        Insert: {
          activities?: string | null
          approved_at?: string | null
          approved_by?: string | null
          captured_offline?: boolean
          client_uuid?: string | null
          constraints?: string | null
          created_at?: string
          created_by?: string | null
          delays?: string | null
          entry_date?: string
          equipment_used?: string | null
          id?: string
          instructions?: string | null
          latitude?: number | null
          location?: string | null
          longitude?: number | null
          materials_delivered?: string | null
          photo_urls?: string[] | null
          project_id: string
          quantities?: string | null
          rejection_reason?: string | null
          signature_name?: string | null
          signed_at?: string | null
          status?: Database["public"]["Enums"]["site_entry_status"]
          subcontractor_activities?: string | null
          temperature_c?: number | null
          updated_at?: string
          video_urls?: string[] | null
          visitors?: string | null
          weather?: string | null
          work_end?: string | null
          work_start?: string | null
          workforce_count?: number | null
        }
        Update: {
          activities?: string | null
          approved_at?: string | null
          approved_by?: string | null
          captured_offline?: boolean
          client_uuid?: string | null
          constraints?: string | null
          created_at?: string
          created_by?: string | null
          delays?: string | null
          entry_date?: string
          equipment_used?: string | null
          id?: string
          instructions?: string | null
          latitude?: number | null
          location?: string | null
          longitude?: number | null
          materials_delivered?: string | null
          photo_urls?: string[] | null
          project_id?: string
          quantities?: string | null
          rejection_reason?: string | null
          signature_name?: string | null
          signed_at?: string | null
          status?: Database["public"]["Enums"]["site_entry_status"]
          subcontractor_activities?: string | null
          temperature_c?: number | null
          updated_at?: string
          video_urls?: string[] | null
          visitors?: string | null
          weather?: string | null
          work_end?: string | null
          work_start?: string | null
          workforce_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "site_diaries_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      site_equipment: {
        Row: {
          capacity: string | null
          created_at: string
          created_by: string | null
          currency: string | null
          equipment_no: string | null
          equipment_type: string | null
          fuel_type: string | null
          hourly_rate: number | null
          id: string
          insurance_expiry: string | null
          last_inspection: string | null
          last_maintenance: string | null
          latitude: number | null
          location: string | null
          longitude: number | null
          name: string
          next_maintenance: string | null
          notes: string | null
          operating_status: string | null
          operator: string | null
          owner: string | null
          project_id: string
          registration_expiry: string | null
          updated_at: string
          utilization_target_pct: number | null
        }
        ComputedFields: never
        Insert: {
          capacity?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string | null
          equipment_no?: string | null
          equipment_type?: string | null
          fuel_type?: string | null
          hourly_rate?: number | null
          id?: string
          insurance_expiry?: string | null
          last_inspection?: string | null
          last_maintenance?: string | null
          latitude?: number | null
          location?: string | null
          longitude?: number | null
          name: string
          next_maintenance?: string | null
          notes?: string | null
          operating_status?: string | null
          operator?: string | null
          owner?: string | null
          project_id: string
          registration_expiry?: string | null
          updated_at?: string
          utilization_target_pct?: number | null
        }
        Update: {
          capacity?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string | null
          equipment_no?: string | null
          equipment_type?: string | null
          fuel_type?: string | null
          hourly_rate?: number | null
          id?: string
          insurance_expiry?: string | null
          last_inspection?: string | null
          last_maintenance?: string | null
          latitude?: number | null
          location?: string | null
          longitude?: number | null
          name?: string
          next_maintenance?: string | null
          notes?: string | null
          operating_status?: string | null
          operator?: string | null
          owner?: string | null
          project_id?: string
          registration_expiry?: string | null
          updated_at?: string
          utilization_target_pct?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "site_equipment_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      site_equipment_logs: {
        Row: {
          breakdown: string | null
          captured_offline: boolean
          client_uuid: string | null
          created_at: string
          created_by: string | null
          downtime_hours: number | null
          equipment_id: string | null
          fuel_litres: number | null
          id: string
          idle_hours: number | null
          latitude: number | null
          log_date: string
          longitude: number | null
          maintenance_required: string | null
          operating_hours: number | null
          operator: string | null
          project_id: string
          remarks: string | null
          transferred_to: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          breakdown?: string | null
          captured_offline?: boolean
          client_uuid?: string | null
          created_at?: string
          created_by?: string | null
          downtime_hours?: number | null
          equipment_id?: string | null
          fuel_litres?: number | null
          id?: string
          idle_hours?: number | null
          latitude?: number | null
          log_date?: string
          longitude?: number | null
          maintenance_required?: string | null
          operating_hours?: number | null
          operator?: string | null
          project_id: string
          remarks?: string | null
          transferred_to?: string | null
          updated_at?: string
        }
        Update: {
          breakdown?: string | null
          captured_offline?: boolean
          client_uuid?: string | null
          created_at?: string
          created_by?: string | null
          downtime_hours?: number | null
          equipment_id?: string | null
          fuel_litres?: number | null
          id?: string
          idle_hours?: number | null
          latitude?: number | null
          log_date?: string
          longitude?: number | null
          maintenance_required?: string | null
          operating_hours?: number | null
          operator?: string | null
          project_id?: string
          remarks?: string | null
          transferred_to?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "site_equipment_logs_equipment_id_fkey"
            columns: ["equipment_id"]
            isOneToOne: false
            referencedRelation: "site_equipment"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "site_equipment_logs_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      site_incidents: {
        Row: {
          activity: string | null
          captured_offline: boolean
          client_uuid: string | null
          closed_at: string | null
          corrective_action: string | null
          created_at: string
          created_by: string | null
          description: string | null
          due_date: string | null
          id: string
          immediate_action: string | null
          incident_no: string | null
          incident_type: Database["public"]["Enums"]["site_incident_type"]
          investigation_notes: string | null
          latitude: number | null
          location: string | null
          longitude: number | null
          lost_time_hours: number | null
          medical_response: string | null
          occurred_at: string
          people_involved: string | null
          photo_urls: string[] | null
          preventive_action: string | null
          project_id: string
          reportable: boolean
          responsible_org: string | null
          responsible_person: string | null
          root_cause: string | null
          severity: Database["public"]["Enums"]["priority_level"]
          status: Database["public"]["Enums"]["workflow_status"]
          updated_at: string
          verified_by: string | null
          witnesses: string | null
        }
        ComputedFields: never
        Insert: {
          activity?: string | null
          captured_offline?: boolean
          client_uuid?: string | null
          closed_at?: string | null
          corrective_action?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          due_date?: string | null
          id?: string
          immediate_action?: string | null
          incident_no?: string | null
          incident_type?: Database["public"]["Enums"]["site_incident_type"]
          investigation_notes?: string | null
          latitude?: number | null
          location?: string | null
          longitude?: number | null
          lost_time_hours?: number | null
          medical_response?: string | null
          occurred_at?: string
          people_involved?: string | null
          photo_urls?: string[] | null
          preventive_action?: string | null
          project_id: string
          reportable?: boolean
          responsible_org?: string | null
          responsible_person?: string | null
          root_cause?: string | null
          severity?: Database["public"]["Enums"]["priority_level"]
          status?: Database["public"]["Enums"]["workflow_status"]
          updated_at?: string
          verified_by?: string | null
          witnesses?: string | null
        }
        Update: {
          activity?: string | null
          captured_offline?: boolean
          client_uuid?: string | null
          closed_at?: string | null
          corrective_action?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          due_date?: string | null
          id?: string
          immediate_action?: string | null
          incident_no?: string | null
          incident_type?: Database["public"]["Enums"]["site_incident_type"]
          investigation_notes?: string | null
          latitude?: number | null
          location?: string | null
          longitude?: number | null
          lost_time_hours?: number | null
          medical_response?: string | null
          occurred_at?: string
          people_involved?: string | null
          photo_urls?: string[] | null
          preventive_action?: string | null
          project_id?: string
          reportable?: boolean
          responsible_org?: string | null
          responsible_person?: string | null
          root_cause?: string | null
          severity?: Database["public"]["Enums"]["priority_level"]
          status?: Database["public"]["Enums"]["workflow_status"]
          updated_at?: string
          verified_by?: string | null
          witnesses?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "site_incidents_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      site_progress_reports: {
        Row: {
          activity: string
          actual_qty: number | null
          approved_at: string | null
          approved_by: string | null
          captured_offline: boolean
          client_uuid: string | null
          created_at: string
          created_by: string | null
          cumulative_percent: number | null
          delay_hours: number | null
          delays: string | null
          diary_id: string | null
          equipment_count: number | null
          id: string
          labor_count: number | null
          labor_hours: number | null
          materials: string | null
          percent_complete: number | null
          photo_urls: string[] | null
          planned_qty: number | null
          project_id: string
          quality_issues: string | null
          remarks: string | null
          report_date: string
          responsible_party: string | null
          safety_issues: string | null
          status: Database["public"]["Enums"]["site_entry_status"]
          task_id: string | null
          unit: string | null
          updated_at: string
          weather: string | null
        }
        ComputedFields: never
        Insert: {
          activity: string
          actual_qty?: number | null
          approved_at?: string | null
          approved_by?: string | null
          captured_offline?: boolean
          client_uuid?: string | null
          created_at?: string
          created_by?: string | null
          cumulative_percent?: number | null
          delay_hours?: number | null
          delays?: string | null
          diary_id?: string | null
          equipment_count?: number | null
          id?: string
          labor_count?: number | null
          labor_hours?: number | null
          materials?: string | null
          percent_complete?: number | null
          photo_urls?: string[] | null
          planned_qty?: number | null
          project_id: string
          quality_issues?: string | null
          remarks?: string | null
          report_date?: string
          responsible_party?: string | null
          safety_issues?: string | null
          status?: Database["public"]["Enums"]["site_entry_status"]
          task_id?: string | null
          unit?: string | null
          updated_at?: string
          weather?: string | null
        }
        Update: {
          activity?: string
          actual_qty?: number | null
          approved_at?: string | null
          approved_by?: string | null
          captured_offline?: boolean
          client_uuid?: string | null
          created_at?: string
          created_by?: string | null
          cumulative_percent?: number | null
          delay_hours?: number | null
          delays?: string | null
          diary_id?: string | null
          equipment_count?: number | null
          id?: string
          labor_count?: number | null
          labor_hours?: number | null
          materials?: string | null
          percent_complete?: number | null
          photo_urls?: string[] | null
          planned_qty?: number | null
          project_id?: string
          quality_issues?: string | null
          remarks?: string | null
          report_date?: string
          responsible_party?: string | null
          safety_issues?: string | null
          status?: Database["public"]["Enums"]["site_entry_status"]
          task_id?: string | null
          unit?: string | null
          updated_at?: string
          weather?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "site_progress_reports_diary_id_fkey"
            columns: ["diary_id"]
            isOneToOne: false
            referencedRelation: "site_diaries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "site_progress_reports_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "site_progress_reports_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "schedule_tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      site_punch_items: {
        Row: {
          after_photo_urls: string[] | null
          before_photo_urls: string[] | null
          captured_offline: boolean
          client_uuid: string | null
          closed_at: string | null
          created_at: string
          created_by: string | null
          description: string | null
          discipline: string | null
          drawing_ref: string | null
          due_date: string | null
          id: string
          latitude: number | null
          location: string | null
          longitude: number | null
          priority: Database["public"]["Enums"]["priority_level"]
          project_id: string
          punch_no: string | null
          quality_inspection_id: string | null
          responsible_contractor: string | null
          responsible_person: string | null
          status: Database["public"]["Enums"]["punch_status"]
          title: string
          updated_at: string
          verified_at: string | null
          verified_by: string | null
        }
        ComputedFields: never
        Insert: {
          after_photo_urls?: string[] | null
          before_photo_urls?: string[] | null
          captured_offline?: boolean
          client_uuid?: string | null
          closed_at?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          discipline?: string | null
          drawing_ref?: string | null
          due_date?: string | null
          id?: string
          latitude?: number | null
          location?: string | null
          longitude?: number | null
          priority?: Database["public"]["Enums"]["priority_level"]
          project_id: string
          punch_no?: string | null
          quality_inspection_id?: string | null
          responsible_contractor?: string | null
          responsible_person?: string | null
          status?: Database["public"]["Enums"]["punch_status"]
          title: string
          updated_at?: string
          verified_at?: string | null
          verified_by?: string | null
        }
        Update: {
          after_photo_urls?: string[] | null
          before_photo_urls?: string[] | null
          captured_offline?: boolean
          client_uuid?: string | null
          closed_at?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          discipline?: string | null
          drawing_ref?: string | null
          due_date?: string | null
          id?: string
          latitude?: number | null
          location?: string | null
          longitude?: number | null
          priority?: Database["public"]["Enums"]["priority_level"]
          project_id?: string
          punch_no?: string | null
          quality_inspection_id?: string | null
          responsible_contractor?: string | null
          responsible_person?: string | null
          status?: Database["public"]["Enums"]["punch_status"]
          title?: string
          updated_at?: string
          verified_at?: string | null
          verified_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "site_punch_items_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "site_punch_items_quality_inspection_id_fkey"
            columns: ["quality_inspection_id"]
            isOneToOne: false
            referencedRelation: "site_quality_inspections"
            referencedColumns: ["id"]
          },
        ]
      }
      site_quality_inspections: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          captured_offline: boolean
          client_uuid: string | null
          contractor: string | null
          corrective_action: string | null
          created_at: string
          created_by: string | null
          criteria: string | null
          discipline: string | null
          drawing_ref: string | null
          id: string
          inspection_date: string
          inspection_type: string | null
          inspector: string | null
          latitude: number | null
          location: string | null
          longitude: number | null
          measurement: number | null
          photo_urls: string[] | null
          project_id: string
          request_no: string | null
          result: string | null
          signature_name: string | null
          specification_ref: string | null
          status: Database["public"]["Enums"]["site_entry_status"]
          test_results: string | null
          title: string
          tolerance: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          captured_offline?: boolean
          client_uuid?: string | null
          contractor?: string | null
          corrective_action?: string | null
          created_at?: string
          created_by?: string | null
          criteria?: string | null
          discipline?: string | null
          drawing_ref?: string | null
          id?: string
          inspection_date?: string
          inspection_type?: string | null
          inspector?: string | null
          latitude?: number | null
          location?: string | null
          longitude?: number | null
          measurement?: number | null
          photo_urls?: string[] | null
          project_id: string
          request_no?: string | null
          result?: string | null
          signature_name?: string | null
          specification_ref?: string | null
          status?: Database["public"]["Enums"]["site_entry_status"]
          test_results?: string | null
          title: string
          tolerance?: string | null
          updated_at?: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          captured_offline?: boolean
          client_uuid?: string | null
          contractor?: string | null
          corrective_action?: string | null
          created_at?: string
          created_by?: string | null
          criteria?: string | null
          discipline?: string | null
          drawing_ref?: string | null
          id?: string
          inspection_date?: string
          inspection_type?: string | null
          inspector?: string | null
          latitude?: number | null
          location?: string | null
          longitude?: number | null
          measurement?: number | null
          photo_urls?: string[] | null
          project_id?: string
          request_no?: string | null
          result?: string | null
          signature_name?: string | null
          specification_ref?: string | null
          status?: Database["public"]["Enums"]["site_entry_status"]
          test_results?: string | null
          title?: string
          tolerance?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "site_quality_inspections_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      site_safety_findings: {
        Row: {
          category: string | null
          closed_at: string | null
          corrective_action: string | null
          created_at: string
          created_by: string | null
          due_date: string | null
          finding: string
          id: string
          inspection_id: string | null
          photo_urls: string[] | null
          project_id: string
          responsible_person: string | null
          severity: Database["public"]["Enums"]["priority_level"]
          status: Database["public"]["Enums"]["workflow_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          closed_at?: string | null
          corrective_action?: string | null
          created_at?: string
          created_by?: string | null
          due_date?: string | null
          finding: string
          id?: string
          inspection_id?: string | null
          photo_urls?: string[] | null
          project_id: string
          responsible_person?: string | null
          severity?: Database["public"]["Enums"]["priority_level"]
          status?: Database["public"]["Enums"]["workflow_status"]
          updated_at?: string
        }
        Update: {
          category?: string | null
          closed_at?: string | null
          corrective_action?: string | null
          created_at?: string
          created_by?: string | null
          due_date?: string | null
          finding?: string
          id?: string
          inspection_id?: string | null
          photo_urls?: string[] | null
          project_id?: string
          responsible_person?: string | null
          severity?: Database["public"]["Enums"]["priority_level"]
          status?: Database["public"]["Enums"]["workflow_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "site_safety_findings_inspection_id_fkey"
            columns: ["inspection_id"]
            isOneToOne: false
            referencedRelation: "site_safety_inspections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "site_safety_findings_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      site_safety_inspections: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          captured_offline: boolean
          checklist_type: string | null
          client_uuid: string | null
          contractor: string | null
          created_at: string
          created_by: string | null
          id: string
          inspection_date: string
          inspector: string | null
          items_compliant: number | null
          items_total: number | null
          latitude: number | null
          location: string | null
          longitude: number | null
          observations: string | null
          photo_urls: string[] | null
          project_id: string
          score_pct: number | null
          signature_name: string | null
          status: Database["public"]["Enums"]["site_entry_status"]
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          captured_offline?: boolean
          checklist_type?: string | null
          client_uuid?: string | null
          contractor?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          inspection_date?: string
          inspector?: string | null
          items_compliant?: number | null
          items_total?: number | null
          latitude?: number | null
          location?: string | null
          longitude?: number | null
          observations?: string | null
          photo_urls?: string[] | null
          project_id: string
          score_pct?: number | null
          signature_name?: string | null
          status?: Database["public"]["Enums"]["site_entry_status"]
          title: string
          updated_at?: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          captured_offline?: boolean
          checklist_type?: string | null
          client_uuid?: string | null
          contractor?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          inspection_date?: string
          inspector?: string | null
          items_compliant?: number | null
          items_total?: number | null
          latitude?: number | null
          location?: string | null
          longitude?: number | null
          observations?: string | null
          photo_urls?: string[] | null
          project_id?: string
          score_pct?: number | null
          signature_name?: string | null
          status?: Database["public"]["Enums"]["site_entry_status"]
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "site_safety_inspections_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      site_sync_log: {
        Row: {
          attempts: number
          captured_at: string | null
          client_uuid: string
          created_at: string
          entity: string
          id: string
          message: string | null
          project_id: string | null
          record_id: string | null
          state: Database["public"]["Enums"]["site_sync_state"]
          synced_at: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          captured_at?: string | null
          client_uuid: string
          created_at?: string
          entity: string
          id?: string
          message?: string | null
          project_id?: string | null
          record_id?: string | null
          state?: Database["public"]["Enums"]["site_sync_state"]
          synced_at?: string | null
          updated_at?: string
          user_id?: string
        }
        Update: {
          attempts?: number
          captured_at?: string | null
          client_uuid?: string
          created_at?: string
          entity?: string
          id?: string
          message?: string | null
          project_id?: string | null
          record_id?: string | null
          state?: Database["public"]["Enums"]["site_sync_state"]
          synced_at?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "site_sync_log_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      site_workers: {
        Row: {
          certification_expiry: string | null
          certifications: string | null
          created_at: string
          created_by: string | null
          currency: string | null
          daily_rate: number | null
          emergency_contact: string | null
          employee_no: string | null
          employer: string | null
          employment_status: string | null
          full_name: string
          id: string
          notes: string | null
          phone: string | null
          project_id: string
          skill_level: string | null
          trade: string | null
          updated_at: string
          work_zone: string | null
        }
        ComputedFields: never
        Insert: {
          certification_expiry?: string | null
          certifications?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string | null
          daily_rate?: number | null
          emergency_contact?: string | null
          employee_no?: string | null
          employer?: string | null
          employment_status?: string | null
          full_name: string
          id?: string
          notes?: string | null
          phone?: string | null
          project_id: string
          skill_level?: string | null
          trade?: string | null
          updated_at?: string
          work_zone?: string | null
        }
        Update: {
          certification_expiry?: string | null
          certifications?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string | null
          daily_rate?: number | null
          emergency_contact?: string | null
          employee_no?: string | null
          employer?: string | null
          employment_status?: string | null
          full_name?: string
          id?: string
          notes?: string | null
          phone?: string | null
          project_id?: string
          skill_level?: string | null
          trade?: string | null
          updated_at?: string
          work_zone?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "site_workers_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      supplier_contacts: {
        Row: {
          created_at: string
          created_by: string | null
          email: string | null
          id: string
          is_primary: boolean | null
          job_title: string | null
          name: string
          phone: string | null
          supplier_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          email?: string | null
          id?: string
          is_primary?: boolean | null
          job_title?: string | null
          name: string
          phone?: string | null
          supplier_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          email?: string | null
          id?: string
          is_primary?: boolean | null
          job_title?: string | null
          name?: string
          phone?: string | null
          supplier_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "supplier_contacts_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      supplier_documents: {
        Row: {
          created_at: string
          created_by: string | null
          doc_type: string
          expiry_date: string | null
          file_path: string | null
          id: string
          issue_date: string | null
          notes: string | null
          reference: string | null
          supplier_id: string
          title: string
          updated_at: string
          verified: boolean | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          doc_type: string
          expiry_date?: string | null
          file_path?: string | null
          id?: string
          issue_date?: string | null
          notes?: string | null
          reference?: string | null
          supplier_id: string
          title: string
          updated_at?: string
          verified?: boolean | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          doc_type?: string
          expiry_date?: string | null
          file_path?: string | null
          id?: string
          issue_date?: string | null
          notes?: string | null
          reference?: string | null
          supplier_id?: string
          title?: string
          updated_at?: string
          verified?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "supplier_documents_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      supplier_kpis: {
        Row: {
          active: boolean | null
          created_at: string
          id: string
          kpi_key: string
          label: string
          target: number | null
          threshold: number | null
          updated_at: string
          weight: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean | null
          created_at?: string
          id?: string
          kpi_key: string
          label: string
          target?: number | null
          threshold?: number | null
          updated_at?: string
          weight?: number
        }
        Update: {
          active?: boolean | null
          created_at?: string
          id?: string
          kpi_key?: string
          label?: string
          target?: number | null
          threshold?: number | null
          updated_at?: string
          weight?: number
        }
        Relationships: []
      }
      supplier_performance_records: {
        Row: {
          action_notes: string | null
          action_type: string | null
          compliance_score: number | null
          cost_performance: number | null
          created_at: string
          created_by: string | null
          defect_rate: number | null
          id: string
          on_time_delivery: number | null
          overall_score: number | null
          period: string | null
          project_id: string | null
          quality_acceptance: number | null
          rating: string | null
          response_time_hours: number | null
          safety_score: number | null
          supplier_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          action_notes?: string | null
          action_type?: string | null
          compliance_score?: number | null
          cost_performance?: number | null
          created_at?: string
          created_by?: string | null
          defect_rate?: number | null
          id?: string
          on_time_delivery?: number | null
          overall_score?: number | null
          period?: string | null
          project_id?: string | null
          quality_acceptance?: number | null
          rating?: string | null
          response_time_hours?: number | null
          safety_score?: number | null
          supplier_id: string
          updated_at?: string
        }
        Update: {
          action_notes?: string | null
          action_type?: string | null
          compliance_score?: number | null
          cost_performance?: number | null
          created_at?: string
          created_by?: string | null
          defect_rate?: number | null
          id?: string
          on_time_delivery?: number | null
          overall_score?: number | null
          period?: string | null
          project_id?: string | null
          quality_acceptance?: number | null
          rating?: string | null
          response_time_hours?: number | null
          safety_score?: number | null
          supplier_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "supplier_performance_records_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_performance_records_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      supplier_scores: {
        Row: {
          comment: string | null
          created_at: string
          created_by: string | null
          id: string
          kpi_key: string
          period: string | null
          project_id: string | null
          score: number
          supplier_id: string
          updated_at: string
          weight: number
        }
        ComputedFields: never
        Insert: {
          comment?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          kpi_key: string
          period?: string | null
          project_id?: string | null
          score?: number
          supplier_id: string
          updated_at?: string
          weight?: number
        }
        Update: {
          comment?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          kpi_key?: string
          period?: string | null
          project_id?: string | null
          score?: number
          supplier_id?: string
          updated_at?: string
          weight?: number
        }
        Relationships: [
          {
            foreignKeyName: "supplier_scores_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_scores_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      suppliers: {
        Row: {
          address: string | null
          annual_turnover: number | null
          approved_at: string | null
          approved_by: string | null
          bank_account: string | null
          bank_name: string | null
          bank_swift: string | null
          capabilities: string | null
          categories: string[] | null
          certifications: string | null
          city: string | null
          compliance_notes: string | null
          country: string | null
          created_at: string
          created_by: string | null
          currency: string | null
          email: string | null
          employees: number | null
          experience: string | null
          id: string
          legal_name: string | null
          license_expiry: string | null
          license_number: string | null
          name: string
          performance_score: number | null
          phone: string | null
          qualification_score: number | null
          registration_number: string | null
          rejection_reason: string | null
          risk_level: string | null
          self_registered: boolean | null
          status: Database["public"]["Enums"]["supplier_status"]
          supplier_code: string
          supplier_type: string | null
          tax_id: string | null
          updated_at: string
          vat_number: string | null
          website: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          annual_turnover?: number | null
          approved_at?: string | null
          approved_by?: string | null
          bank_account?: string | null
          bank_name?: string | null
          bank_swift?: string | null
          capabilities?: string | null
          categories?: string[] | null
          certifications?: string | null
          city?: string | null
          compliance_notes?: string | null
          country?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string | null
          email?: string | null
          employees?: number | null
          experience?: string | null
          id?: string
          legal_name?: string | null
          license_expiry?: string | null
          license_number?: string | null
          name: string
          performance_score?: number | null
          phone?: string | null
          qualification_score?: number | null
          registration_number?: string | null
          rejection_reason?: string | null
          risk_level?: string | null
          self_registered?: boolean | null
          status?: Database["public"]["Enums"]["supplier_status"]
          supplier_code?: string
          supplier_type?: string | null
          tax_id?: string | null
          updated_at?: string
          vat_number?: string | null
          website?: string | null
        }
        Update: {
          address?: string | null
          annual_turnover?: number | null
          approved_at?: string | null
          approved_by?: string | null
          bank_account?: string | null
          bank_name?: string | null
          bank_swift?: string | null
          capabilities?: string | null
          categories?: string[] | null
          certifications?: string | null
          city?: string | null
          compliance_notes?: string | null
          country?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string | null
          email?: string | null
          employees?: number | null
          experience?: string | null
          id?: string
          legal_name?: string | null
          license_expiry?: string | null
          license_number?: string | null
          name?: string
          performance_score?: number | null
          phone?: string | null
          qualification_score?: number | null
          registration_number?: string | null
          rejection_reason?: string | null
          risk_level?: string | null
          self_registered?: boolean | null
          status?: Database["public"]["Enums"]["supplier_status"]
          supplier_code?: string
          supplier_type?: string | null
          tax_id?: string | null
          updated_at?: string
          vat_number?: string | null
          website?: string | null
        }
        Relationships: []
      }
      tender_bids: {
        Row: {
          bid_amount: number | null
          bid_reference: string | null
          combined_score: number | null
          created_at: string
          created_by: string | null
          currency: string | null
          financial_score: number | null
          id: string
          late_submission: boolean | null
          notes: string | null
          project_id: string
          rank: number | null
          status: string | null
          submitted_at: string | null
          supplier_id: string
          technical_pass: boolean | null
          technical_score: number | null
          tender_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          bid_amount?: number | null
          bid_reference?: string | null
          combined_score?: number | null
          created_at?: string
          created_by?: string | null
          currency?: string | null
          financial_score?: number | null
          id?: string
          late_submission?: boolean | null
          notes?: string | null
          project_id: string
          rank?: number | null
          status?: string | null
          submitted_at?: string | null
          supplier_id: string
          technical_pass?: boolean | null
          technical_score?: number | null
          tender_id: string
          updated_at?: string
        }
        Update: {
          bid_amount?: number | null
          bid_reference?: string | null
          combined_score?: number | null
          created_at?: string
          created_by?: string | null
          currency?: string | null
          financial_score?: number | null
          id?: string
          late_submission?: boolean | null
          notes?: string | null
          project_id?: string
          rank?: number | null
          status?: string | null
          submitted_at?: string | null
          supplier_id?: string
          technical_pass?: boolean | null
          technical_score?: number | null
          tender_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tender_bids_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tender_bids_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tender_bids_tender_id_fkey"
            columns: ["tender_id"]
            isOneToOne: false
            referencedRelation: "tenders"
            referencedColumns: ["id"]
          },
        ]
      }
      tender_clarifications: {
        Row: {
          answer: string | null
          created_at: string
          created_by: string | null
          id: string
          issued_at: string | null
          kind: string | null
          project_id: string
          question: string | null
          supplier_id: string | null
          tender_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          answer?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          issued_at?: string | null
          kind?: string | null
          project_id: string
          question?: string | null
          supplier_id?: string | null
          tender_id: string
          updated_at?: string
        }
        Update: {
          answer?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          issued_at?: string | null
          kind?: string | null
          project_id?: string
          question?: string | null
          supplier_id?: string | null
          tender_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tender_clarifications_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tender_clarifications_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tender_clarifications_tender_id_fkey"
            columns: ["tender_id"]
            isOneToOne: false
            referencedRelation: "tenders"
            referencedColumns: ["id"]
          },
        ]
      }
      tenders: {
        Row: {
          award_notes: string | null
          award_value: number | null
          awarded_supplier_id: string | null
          category: string | null
          clarification_deadline: string | null
          contract_conditions: string | null
          created_at: string
          created_by: string | null
          currency: string | null
          eligibility_criteria: string | null
          estimated_value: number | null
          evaluation_criteria: string | null
          financial_unlocked: boolean
          id: string
          method: Database["public"]["Enums"]["tender_method"]
          opening_date: string | null
          project_id: string
          publish_date: string | null
          scope: string | null
          stage: Database["public"]["Enums"]["tender_stage"]
          submission_deadline: string | null
          submission_requirements: string | null
          tender_number: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          award_notes?: string | null
          award_value?: number | null
          awarded_supplier_id?: string | null
          category?: string | null
          clarification_deadline?: string | null
          contract_conditions?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string | null
          eligibility_criteria?: string | null
          estimated_value?: number | null
          evaluation_criteria?: string | null
          financial_unlocked?: boolean
          id?: string
          method?: Database["public"]["Enums"]["tender_method"]
          opening_date?: string | null
          project_id: string
          publish_date?: string | null
          scope?: string | null
          stage?: Database["public"]["Enums"]["tender_stage"]
          submission_deadline?: string | null
          submission_requirements?: string | null
          tender_number?: string
          title: string
          updated_at?: string
        }
        Update: {
          award_notes?: string | null
          award_value?: number | null
          awarded_supplier_id?: string | null
          category?: string | null
          clarification_deadline?: string | null
          contract_conditions?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string | null
          eligibility_criteria?: string | null
          estimated_value?: number | null
          evaluation_criteria?: string | null
          financial_unlocked?: boolean
          id?: string
          method?: Database["public"]["Enums"]["tender_method"]
          opening_date?: string | null
          project_id?: string
          publish_date?: string | null
          scope?: string | null
          stage?: Database["public"]["Enums"]["tender_stage"]
          submission_deadline?: string | null
          submission_requirements?: string | null
          tender_number?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tenders_awarded_supplier_id_fkey"
            columns: ["awarded_supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tenders_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      user_permissions: {
        Row: {
          created_at: string
          granted_by: string | null
          id: string
          permission: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          granted_by?: string | null
          id?: string
          permission: string
          user_id: string
        }
        Update: {
          created_at?: string
          granted_by?: string | null
          id?: string
          permission?: string
          user_id?: string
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
      vendor_evaluations: {
        Row: {
          capacity: number | null
          comments: string | null
          compliance: number | null
          conflict_declared: boolean
          conflict_notes: string | null
          created_at: string
          created_by: string | null
          delivery: number | null
          esg: number | null
          evaluator_id: string | null
          evaluator_name: string | null
          experience: number | null
          financial: number | null
          hse: number | null
          id: string
          project_id: string
          quality: number | null
          rfq_id: string | null
          submitted: boolean
          submitted_at: string | null
          supplier_id: string
          technical: number | null
          technical_pass: boolean | null
          tender_id: string | null
          updated_at: string
          weighted_score: number | null
        }
        ComputedFields: never
        Insert: {
          capacity?: number | null
          comments?: string | null
          compliance?: number | null
          conflict_declared?: boolean
          conflict_notes?: string | null
          created_at?: string
          created_by?: string | null
          delivery?: number | null
          esg?: number | null
          evaluator_id?: string | null
          evaluator_name?: string | null
          experience?: number | null
          financial?: number | null
          hse?: number | null
          id?: string
          project_id: string
          quality?: number | null
          rfq_id?: string | null
          submitted?: boolean
          submitted_at?: string | null
          supplier_id: string
          technical?: number | null
          technical_pass?: boolean | null
          tender_id?: string | null
          updated_at?: string
          weighted_score?: number | null
        }
        Update: {
          capacity?: number | null
          comments?: string | null
          compliance?: number | null
          conflict_declared?: boolean
          conflict_notes?: string | null
          created_at?: string
          created_by?: string | null
          delivery?: number | null
          esg?: number | null
          evaluator_id?: string | null
          evaluator_name?: string | null
          experience?: number | null
          financial?: number | null
          hse?: number | null
          id?: string
          project_id?: string
          quality?: number | null
          rfq_id?: string | null
          submitted?: boolean
          submitted_at?: string | null
          supplier_id?: string
          technical?: number | null
          technical_pass?: boolean | null
          tender_id?: string | null
          updated_at?: string
          weighted_score?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "vendor_evaluations_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vendor_evaluations_rfq_id_fkey"
            columns: ["rfq_id"]
            isOneToOne: false
            referencedRelation: "rfqs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vendor_evaluations_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vendor_evaluations_tender_id_fkey"
            columns: ["tender_id"]
            isOneToOne: false
            referencedRelation: "tenders"
            referencedColumns: ["id"]
          },
        ]
      }
      weather_events: {
        Row: {
          affected_task_ids: NonNullable<Json>
          condition: string
          created_at: string
          created_by: string
          event_date: string
          id: string
          impact_days: number
          notes: string | null
          project_id: string
          severity: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          affected_task_ids?: NonNullable<Json>
          condition: string
          created_at?: string
          created_by: string
          event_date: string
          id?: string
          impact_days?: number
          notes?: string | null
          project_id: string
          severity?: string
          updated_at?: string
        }
        Update: {
          affected_task_ids?: NonNullable<Json>
          condition?: string
          created_at?: string
          created_by?: string
          event_date?: string
          id?: string
          impact_days?: number
          notes?: string | null
          project_id?: string
          severity?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "weather_events_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      bim_project_summary: {
        Args: { _project_id: string }
        Returns: {
          assets_maintenance: number
          assets_total: number
          clashes_critical: number
          clashes_open: number
          documents_published: number
          issues_open: number
          models_count: number
          twins_active: number
        }[]
      }
      calculate_evm: {
        Args: { _project_id: string }
        Returns: {
          ac: number
          bac: number
          cpi: number
          eac: number
          etc: number
          ev: number
          pv: number
          spi: number
        }[]
      }
      calculate_project_health: {
        Args: { _project_id: string }
        Returns: Database["public"]["Enums"]["project_health"]
      }
      contracts_project_summary: {
        Args: { _project_id: string }
        Returns: {
          arbitrations_open: number
          avg_performance: number
          claims_open: number
          claims_value: number
          clauses_count: number
          compliance_overdue: number
          contract_value: number
          contracts_executed: number
          contracts_total: number
          negotiations_open: number
          signatures_pending: number
          variation_cost: number
          variations_pending: number
        }[]
      }
      get_primary_role: {
        Args: { _user_id: string }
        Returns: Database["public"]["Enums"]["app_role"]
      }
      has_permission: {
        Args: { _permission: string; _user_id: string }
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_project_member: {
        Args: { _project_id: string; _user_id: string }
        Returns: boolean
      }
      marketplace_access: {
        Args: { _org: string; _roles?: string[] }
        Returns: boolean
      }
      marketplace_checkout: {
        Args: { _address: string; _buyer: string; _project?: string }
        Returns: string
      }
      marketplace_document_access: {
        Args: { _id: string; _table: string; _write?: boolean }
        Returns: boolean
      }
      marketplace_document_write_window: {
        Args: { _id: string; _table: string }
        Returns: boolean
      }
      marketplace_summary: { Args: { _org: string }; Returns: Json }
      procurement_project_summary: {
        Args: { _project_id: string }
        Returns: {
          avg_supplier_score: number
          bids_received: number
          contracts_active: number
          contracts_expiring: number
          deliveries_late: number
          docs_expiring: number
          evaluations_pending: number
          inventory_items_count: number
          inventory_value: number
          low_stock: number
          po_value: number
          pos_pending_approval: number
          pos_total: number
          quotations_received: number
          rfqs_open: number
          shipments_in_transit: number
          suppliers_approved: number
          suppliers_pending: number
          suppliers_total: number
          tenders_open: number
        }[]
      }
      project_health_dimensions: {
        Args: { _project_id: string }
        Returns: {
          detail: string
          dimension: string
          rag: string
          score: number
        }[]
      }
      recalc_cpm: {
        Args: { _project_id: string }
        Returns: {
          critical_count: number
          project_finish: string
          tasks_updated: number
        }[]
      }
      resource_utilization: {
        Args: { _project_id: string }
        Returns: {
          assigned_hours: number
          capacity_hours: number
          overallocated: boolean
          resource_id: string
          resource_name: string
          resource_type: string
          utilization_pct: number
        }[]
      }
      site_project_summary: {
        Args: { _project_id: string }
        Returns: {
          diaries_pending: number
          diaries_total: number
          equipment_active: number
          equipment_total: number
          incidents_30d: number
          incidents_open: number
          present_today: number
          progress_today: number
          punch_open: number
          punch_overdue: number
          quality_failed: number
          safety_findings_open: number
          safety_findings_overdue: number
          utilization_pct: number
          workers_total: number
        }[]
      }
    }
    Enums: {
      app_role:
        | "super_admin"
        | "government_agency"
        | "contractor"
        | "consultant"
        | "client"
        | "researcher"
        | "student"
      bim_asset_status: "operational" | "maintenance" | "faulty" | "retired"
      bim_capture_type:
        | "lidar"
        | "laser_scan"
        | "drone"
        | "photogrammetry"
        | "satellite"
        | "iot"
      bim_clash_status:
        | "open"
        | "in_review"
        | "resolved"
        | "approved"
        | "closed"
      bim_clash_type: "hard" | "soft" | "clearance" | "workflow"
      bim_discipline:
        | "architectural"
        | "structural"
        | "mep"
        | "civil"
        | "landscape"
        | "infrastructure"
        | "other"
      bim_model_status: "wip" | "shared" | "published" | "archived"
      bim_severity: "low" | "medium" | "high" | "critical"
      bim_twin_status: "active" | "degraded" | "offline" | "decommissioned"
      contract_risk: "low" | "medium" | "high" | "critical"
      contract_status:
        | "draft"
        | "under_negotiation"
        | "pending_signature"
        | "executed"
        | "suspended"
        | "terminated"
        | "closed"
      delivery_method:
        | "design_bid_build"
        | "design_build"
        | "epc"
        | "ppp"
        | "ipd"
        | "construction_management"
        | "other"
      delivery_status:
        | "planned"
        | "dispatched"
        | "in_transit"
        | "delayed"
        | "delivered"
        | "partially_delivered"
        | "rejected"
        | "returned"
      demo_status: "new" | "contacted" | "scheduled" | "completed"
      inventory_txn_type:
        | "receive"
        | "inspect"
        | "accept"
        | "store"
        | "transfer"
        | "issue"
        | "return"
        | "adjust"
        | "reserve"
        | "dispose"
      org_type:
        | "government"
        | "contractor"
        | "consultant"
        | "developer"
        | "supplier"
        | "academic"
        | "ngo"
        | "other"
      po_status:
        | "draft"
        | "pending_approval"
        | "approved"
        | "issued"
        | "acknowledged"
        | "partially_received"
        | "completed"
        | "cancelled"
        | "closed"
      priority_level: "low" | "medium" | "high" | "critical"
      project_health: "green" | "amber" | "red" | "unknown"
      project_member_role:
        | "owner"
        | "pm"
        | "engineer"
        | "contractor"
        | "consultant"
        | "client"
        | "viewer"
      project_status:
        | "planning"
        | "active"
        | "on_hold"
        | "completed"
        | "cancelled"
      punch_status:
        | "open"
        | "assigned"
        | "in_progress"
        | "ready_for_inspection"
        | "rejected"
        | "completed"
        | "closed"
      rfq_status:
        | "draft"
        | "in_review"
        | "approved"
        | "issued"
        | "clarification"
        | "closed"
        | "cancelled"
        | "awarded"
      site_entry_status: "draft" | "submitted" | "approved" | "rejected"
      site_incident_type:
        | "accident"
        | "near_miss"
        | "property_damage"
        | "environmental"
        | "unsafe_act"
        | "unsafe_condition"
        | "fatality"
      site_sync_state: "pending" | "synced" | "conflict" | "failed"
      supplier_status:
        | "draft"
        | "pending_review"
        | "approved"
        | "rejected"
        | "suspended"
        | "blacklisted"
      tender_method: "open" | "restricted" | "invited" | "prequalified"
      tender_stage:
        | "draft"
        | "published"
        | "clarification"
        | "submission_closed"
        | "opening"
        | "technical_evaluation"
        | "financial_evaluation"
        | "negotiation"
        | "award_recommended"
        | "awarded"
        | "cancelled"
      workflow_status:
        | "draft"
        | "open"
        | "in_review"
        | "approved"
        | "rejected"
        | "closed"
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
        "super_admin",
        "government_agency",
        "contractor",
        "consultant",
        "client",
        "researcher",
        "student",
      ],
      bim_asset_status: ["operational", "maintenance", "faulty", "retired"],
      bim_capture_type: [
        "lidar",
        "laser_scan",
        "drone",
        "photogrammetry",
        "satellite",
        "iot",
      ],
      bim_clash_status: ["open", "in_review", "resolved", "approved", "closed"],
      bim_clash_type: ["hard", "soft", "clearance", "workflow"],
      bim_discipline: [
        "architectural",
        "structural",
        "mep",
        "civil",
        "landscape",
        "infrastructure",
        "other",
      ],
      bim_model_status: ["wip", "shared", "published", "archived"],
      bim_severity: ["low", "medium", "high", "critical"],
      bim_twin_status: ["active", "degraded", "offline", "decommissioned"],
      contract_risk: ["low", "medium", "high", "critical"],
      contract_status: [
        "draft",
        "under_negotiation",
        "pending_signature",
        "executed",
        "suspended",
        "terminated",
        "closed",
      ],
      delivery_method: [
        "design_bid_build",
        "design_build",
        "epc",
        "ppp",
        "ipd",
        "construction_management",
        "other",
      ],
      delivery_status: [
        "planned",
        "dispatched",
        "in_transit",
        "delayed",
        "delivered",
        "partially_delivered",
        "rejected",
        "returned",
      ],
      demo_status: ["new", "contacted", "scheduled", "completed"],
      inventory_txn_type: [
        "receive",
        "inspect",
        "accept",
        "store",
        "transfer",
        "issue",
        "return",
        "adjust",
        "reserve",
        "dispose",
      ],
      org_type: [
        "government",
        "contractor",
        "consultant",
        "developer",
        "supplier",
        "academic",
        "ngo",
        "other",
      ],
      po_status: [
        "draft",
        "pending_approval",
        "approved",
        "issued",
        "acknowledged",
        "partially_received",
        "completed",
        "cancelled",
        "closed",
      ],
      priority_level: ["low", "medium", "high", "critical"],
      project_health: ["green", "amber", "red", "unknown"],
      project_member_role: [
        "owner",
        "pm",
        "engineer",
        "contractor",
        "consultant",
        "client",
        "viewer",
      ],
      project_status: [
        "planning",
        "active",
        "on_hold",
        "completed",
        "cancelled",
      ],
      punch_status: [
        "open",
        "assigned",
        "in_progress",
        "ready_for_inspection",
        "rejected",
        "completed",
        "closed",
      ],
      rfq_status: [
        "draft",
        "in_review",
        "approved",
        "issued",
        "clarification",
        "closed",
        "cancelled",
        "awarded",
      ],
      site_entry_status: ["draft", "submitted", "approved", "rejected"],
      site_incident_type: [
        "accident",
        "near_miss",
        "property_damage",
        "environmental",
        "unsafe_act",
        "unsafe_condition",
        "fatality",
      ],
      site_sync_state: ["pending", "synced", "conflict", "failed"],
      supplier_status: [
        "draft",
        "pending_review",
        "approved",
        "rejected",
        "suspended",
        "blacklisted",
      ],
      tender_method: ["open", "restricted", "invited", "prequalified"],
      tender_stage: [
        "draft",
        "published",
        "clarification",
        "submission_closed",
        "opening",
        "technical_evaluation",
        "financial_evaluation",
        "negotiation",
        "award_recommended",
        "awarded",
        "cancelled",
      ],
      workflow_status: [
        "draft",
        "open",
        "in_review",
        "approved",
        "rejected",
        "closed",
      ],
    },
  },
} as const
