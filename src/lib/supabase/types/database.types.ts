
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "graphql_public": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "graphql":
{ Args: { "extensions"?: Json,"operationName"?: string,"query"?: string,"variables"?: Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"public": {
          Tables: {
            "bestiary_copies": {
                  Row: {
                    "copied_by": string,"created_at": string,"entry_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "copied_by"?: string,"created_at"?: string,"entry_id": string
                  }
                  Update: {
                    "copied_by"?: string,"created_at"?: string,"entry_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "bestiary_copies_copied_by_fkey"
      columns: ["copied_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "bestiary_copies_entry_id_fkey"
      columns: ["entry_id"]
isOneToOne: false
      referencedRelation: "bestiary_entries"
      referencedColumns: ["id"]
    }
                  ]
                },"bestiary_entries": {
                  Row: {
                    "created_at": string,"data": NonNullable<Json>,"id": string,"kind": string | null,"level": number | null,"name": string | null,"name_key": string | null,"shared_by": string | null,"tier": string | null,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"data": NonNullable<Json>,"id"?: string,"kind"?: never,"level"?: never,"name"?: never,"name_key"?: never,"shared_by"?: string | null,"tier"?: never,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"data"?: NonNullable<Json>,"id"?: string,"kind"?: never,"level"?: never,"name"?: never,"name_key"?: never,"shared_by"?: string | null,"tier"?: never,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "bestiary_entries_shared_by_fkey"
      columns: ["shared_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"campaign_npcs": {
                  Row: {
                    "campaign_id": string,"category_id": string | null,"created_at": string,"essential": boolean,"npc_id": string,"reaction": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "campaign_id": string,"category_id"?: string | null,"created_at"?: string,"essential"?: boolean,"npc_id": string,"reaction"?: string | null
                  }
                  Update: {
                    "campaign_id"?: string,"category_id"?: string | null,"created_at"?: string,"essential"?: boolean,"npc_id"?: string,"reaction"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "campaign_npcs_campaign_id_category_id_fkey"
      columns: ["campaign_id","category_id"]
isOneToOne: false
      referencedRelation: "npc_categories"
      referencedColumns: ["campaign_id","id"]
    },{
      foreignKeyName: "campaign_npcs_campaign_id_fkey"
      columns: ["campaign_id"]
isOneToOne: false
      referencedRelation: "campaigns"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "campaign_npcs_npc_id_fkey"
      columns: ["npc_id"]
isOneToOne: false
      referencedRelation: "npcs"
      referencedColumns: ["id"]
    }
                  ]
                },"campaigns": {
                  Row: {
                    "created_at": string,"gm_id": string,"id": string,"invite_code": string,"name": string,"synopsis": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"gm_id"?: string,"id"?: string,"invite_code"?: string,"name": string,"synopsis"?: string
                  }
                  Update: {
                    "created_at"?: string,"gm_id"?: string,"id"?: string,"invite_code"?: string,"name"?: string,"synopsis"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "campaigns_gm_id_fkey"
      columns: ["gm_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"catalog_entries": {
                  Row: {
                    "created_at": string,"created_by": string,"data": NonNullable<Json>,"id": string,"kind": string,"name": string,"name_key": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"created_by"?: string,"data": NonNullable<Json>,"id"?: string,"kind": string,"name": string,"name_key"?: never
                  }
                  Update: {
                    "created_at"?: string,"created_by"?: string,"data"?: NonNullable<Json>,"id"?: string,"kind"?: string,"name"?: string,"name_key"?: never
                  }
                  Relationships: [
                    {
      foreignKeyName: "catalog_entries_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"character_events": {
                  Row: {
                    "actor_id": string | null,"character_id": string,"created_at": string,"id": string,"new_value": Json | null,"old_value": Json | null,"path": string,"type": string
                  }
                  ComputedFields: never
                  Insert: {
                    "actor_id"?: string | null,"character_id": string,"created_at"?: string,"id"?: string,"new_value"?: Json | null,"old_value"?: Json | null,"path": string,"type": string
                  }
                  Update: {
                    "actor_id"?: string | null,"character_id"?: string,"created_at"?: string,"id"?: string,"new_value"?: Json | null,"old_value"?: Json | null,"path"?: string,"type"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "character_events_actor_id_fkey"
      columns: ["actor_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "character_events_character_id_fkey"
      columns: ["character_id"]
isOneToOne: false
      referencedRelation: "characters"
      referencedColumns: ["id"]
    }
                  ]
                },"characters": {
                  Row: {
                    "campaign_id": string | null,"created_at": string,"creation_complete": boolean,"creation_step": number,"id": string,"level": number,"name": string,"origin": string | null,"owner_id": string,"revision": number,"sheet": NonNullable<Json>,"updated_at": string,"xp": number
                  }
                  ComputedFields: never
                  Insert: {
                    "campaign_id"?: string | null,"created_at"?: string,"creation_complete"?: boolean,"creation_step"?: number,"id"?: string,"level"?: number,"name": string,"origin"?: string | null,"owner_id": string,"revision"?: number,"sheet"?: NonNullable<Json>,"updated_at"?: string,"xp"?: number
                  }
                  Update: {
                    "campaign_id"?: string | null,"created_at"?: string,"creation_complete"?: boolean,"creation_step"?: number,"id"?: string,"level"?: number,"name"?: string,"origin"?: string | null,"owner_id"?: string,"revision"?: number,"sheet"?: NonNullable<Json>,"updated_at"?: string,"xp"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "characters_campaign_id_fkey"
      columns: ["campaign_id"]
isOneToOne: false
      referencedRelation: "campaigns"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "characters_owner_id_fkey"
      columns: ["owner_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"npc_categories": {
                  Row: {
                    "campaign_id": string,"created_at": string,"id": string,"name": string,"name_key": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "campaign_id": string,"created_at"?: string,"id"?: string,"name": string,"name_key"?: never
                  }
                  Update: {
                    "campaign_id"?: string,"created_at"?: string,"id"?: string,"name"?: string,"name_key"?: never
                  }
                  Relationships: [
                    {
      foreignKeyName: "npc_categories_campaign_id_fkey"
      columns: ["campaign_id"]
isOneToOne: false
      referencedRelation: "campaigns"
      referencedColumns: ["id"]
    }
                  ]
                },"npcs": {
                  Row: {
                    "created_at": string,"data": NonNullable<Json>,"gm_id": string,"id": string,"kind": string | null,"level": number | null,"name": string | null,"tier": string | null,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"data": NonNullable<Json>,"gm_id"?: string,"id"?: string,"kind"?: never,"level"?: never,"name"?: never,"tier"?: never,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"data"?: NonNullable<Json>,"gm_id"?: string,"id"?: string,"kind"?: never,"level"?: never,"name"?: never,"tier"?: never,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "npcs_gm_id_fkey"
      columns: ["gm_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"profiles": {
                  Row: {
                    "avatar_url": string | null,"created_at": string,"display_name": string | null,"id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "avatar_url"?: string | null,"created_at"?: string,"display_name"?: string | null,"id": string
                  }
                  Update: {
                    "avatar_url"?: string | null,"created_at"?: string,"display_name"?: string | null,"id"?: string
                  }
                  Relationships: [
                    
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "apply_character_edit":
{ Args: { "p_character_id": string,"p_event_path": string,"p_event_type": string,"p_expected_revision": number,"p_level": number,"p_new_value": Json,"p_old_value": Json,"p_sheet": Json,"p_xp": number }; Returns: {
              "campaign_id": string | null,
"created_at": string,
"creation_complete": boolean,
"creation_step": number,
"id": string,
"level": number,
"name": string,
"origin": string | null,
"owner_id": string,
"revision": number,
"sheet": NonNullable<Json>,
"updated_at": string,
"xp": number
            }[]
                          SetofOptions: {
        from: "*"
        to: "characters"
        isOneToOne: false
        isSetofReturn: true
      } },
"campaign_by_invite":
{ Args: { "p_code": string }; Returns: {
              "gm_name": string,"id": string,"name": string
            }[]
                           },
"campaign_roster":
{ Args: { "p_campaign_id": string }; Returns: {
              "character_id": string,"character_name": string,"level": number,"origin": string,"owner_id": string,"player_name": string
            }[]
                           },
"is_campaign_gm":
{ Args: { "p_campaign_id": string }; Returns: boolean
                           },
"is_campaign_member":
{ Args: { "p_campaign_id": string }; Returns: boolean
                           },
"join_campaign":
{ Args: { "p_character_id": string,"p_code": string }; Returns: string
                           },
"remove_from_campaign":
{ Args: { "p_character_id": string }; Returns: undefined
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

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "graphql_public": {
          Enums: {
            
          }
        },"public": {
          Enums: {
            
          }
        }
} as const
