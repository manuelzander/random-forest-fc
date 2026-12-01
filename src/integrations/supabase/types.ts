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
    PostgrestVersion: "12.2.12"
  }
  public: {
    Tables: {
      archived_games: {
        Row: {
          bibs_player: string | null
          created_at: string
          game_schedule_id: string | null
          id: string
          mvp_player: string | null
          mvp_players: string[]
          season_id: string
          team1_captain: string | null
          team1_goals: number
          team1_players: string[]
          team2_captain: string | null
          team2_goals: number
          team2_players: string[]
          updated_at: string
          youtube_url: string | null
        }
        ComputedFields: never
        Insert: {
          bibs_player?: string | null
          created_at: string
          game_schedule_id?: string | null
          id: string
          mvp_player?: string | null
          mvp_players?: string[]
          season_id: string
          team1_captain?: string | null
          team1_goals: number
          team1_players: string[]
          team2_captain?: string | null
          team2_goals: number
          team2_players: string[]
          updated_at: string
          youtube_url?: string | null
        }
        Update: {
          bibs_player?: string | null
          created_at?: string
          game_schedule_id?: string | null
          id?: string
          mvp_player?: string | null
          mvp_players?: string[]
          season_id?: string
          team1_captain?: string | null
          team1_goals?: number
          team1_players?: string[]
          team2_captain?: string | null
          team2_goals?: number
          team2_players?: string[]
          updated_at?: string
          youtube_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "archived_games_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "seasons"
            referencedColumns: ["id"]
          },
        ]
      }
      archived_games_schedule: {
        Row: {
          created_at: string
          created_by: string
          id: string
          mvp_vote_winner: string | null
          mvp_vote_winners: string[]
          mvp_votes_finalized_at: string | null
          pitch_size: string | null
          scheduled_at: string
          season_id: string
          total_cost: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at: string
          created_by: string
          id: string
          mvp_vote_winner?: string | null
          mvp_vote_winners?: string[]
          mvp_votes_finalized_at?: string | null
          pitch_size?: string | null
          scheduled_at: string
          season_id: string
          total_cost?: number
          updated_at: string
        }
        Update: {
          created_at?: string
          created_by?: string
          id?: string
          mvp_vote_winner?: string | null
          mvp_vote_winners?: string[]
          mvp_votes_finalized_at?: string | null
          pitch_size?: string | null
          scheduled_at?: string
          season_id?: string
          total_cost?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "archived_games_schedule_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "seasons"
            referencedColumns: ["id"]
          },
        ]
      }
      archived_games_schedule_signups: {
        Row: {
          created_at: string
          created_by_user_id: string | null
          game_schedule_id: string
          guest_id: string | null
          guest_name: string | null
          id: string
          is_guest: boolean | null
          last_minute_dropout: boolean | null
          player_id: string | null
          season_id: string
          signed_up_at: string
        }
        ComputedFields: never
        Insert: {
          created_at: string
          created_by_user_id?: string | null
          game_schedule_id: string
          guest_id?: string | null
          guest_name?: string | null
          id: string
          is_guest?: boolean | null
          last_minute_dropout?: boolean | null
          player_id?: string | null
          season_id: string
          signed_up_at: string
        }
        Update: {
          created_at?: string
          created_by_user_id?: string | null
          game_schedule_id?: string
          guest_id?: string | null
          guest_name?: string | null
          id?: string
          is_guest?: boolean | null
          last_minute_dropout?: boolean | null
          player_id?: string | null
          season_id?: string
          signed_up_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "archived_games_schedule_signups_game_schedule_id_fkey"
            columns: ["game_schedule_id"]
            isOneToOne: false
            referencedRelation: "archived_games_schedule"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "archived_games_schedule_signups_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "seasons"
            referencedColumns: ["id"]
          },
        ]
      }
      archived_mvp_votes: {
        Row: {
          created_at: string
          game_schedule_id: string
          id: string
          season_id: string
          voted_player_id: string | null
          voter_player_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          game_schedule_id: string
          id?: string
          season_id: string
          voted_player_id?: string | null
          voter_player_id?: string | null
        }
        Update: {
          created_at?: string
          game_schedule_id?: string
          id?: string
          season_id?: string
          voted_player_id?: string | null
          voter_player_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "archived_mvp_votes_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "seasons"
            referencedColumns: ["id"]
          },
        ]
      }
      games: {
        Row: {
          bibs_player: string | null
          created_at: string
          game_schedule_id: string | null
          id: string
          mvp_player: string | null
          mvp_players: string[]
          team1_captain: string | null
          team1_goals: number
          team1_players: string[]
          team2_captain: string | null
          team2_goals: number
          team2_players: string[]
          updated_at: string
          youtube_url: string | null
        }
        ComputedFields: never
        Insert: {
          bibs_player?: string | null
          created_at?: string
          game_schedule_id?: string | null
          id?: string
          mvp_player?: string | null
          mvp_players?: string[]
          team1_captain?: string | null
          team1_goals: number
          team1_players: string[]
          team2_captain?: string | null
          team2_goals: number
          team2_players: string[]
          updated_at?: string
          youtube_url?: string | null
        }
        Update: {
          bibs_player?: string | null
          created_at?: string
          game_schedule_id?: string | null
          id?: string
          mvp_player?: string | null
          mvp_players?: string[]
          team1_captain?: string | null
          team1_goals?: number
          team1_players?: string[]
          team2_captain?: string | null
          team2_goals?: number
          team2_players?: string[]
          updated_at?: string
          youtube_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "games_bibs_player_fkey"
            columns: ["bibs_player"]
            isOneToOne: false
            referencedRelation: "players"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "games_game_schedule_id_fkey"
            columns: ["game_schedule_id"]
            isOneToOne: false
            referencedRelation: "games_schedule"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "games_mvp_player_fkey"
            columns: ["mvp_player"]
            isOneToOne: false
            referencedRelation: "players"
            referencedColumns: ["id"]
          },
        ]
      }
      games_schedule: {
        Row: {
          created_at: string
          created_by: string
          id: string
          mvp_vote_winner: string | null
          mvp_vote_winners: string[]
          mvp_votes_finalized_at: string | null
          pitch_size: string | null
          scheduled_at: string
          total_cost: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          id?: string
          mvp_vote_winner?: string | null
          mvp_vote_winners?: string[]
          mvp_votes_finalized_at?: string | null
          pitch_size?: string | null
          scheduled_at: string
          total_cost?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          id?: string
          mvp_vote_winner?: string | null
          mvp_vote_winners?: string[]
          mvp_votes_finalized_at?: string | null
          pitch_size?: string | null
          scheduled_at?: string
          total_cost?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "games_schedule_mvp_vote_winner_fkey"
            columns: ["mvp_vote_winner"]
            isOneToOne: false
            referencedRelation: "players"
            referencedColumns: ["id"]
          },
        ]
      }
      games_schedule_signups: {
        Row: {
          created_at: string
          created_by_user_id: string | null
          game_schedule_id: string
          guest_id: string | null
          guest_name: string | null
          id: string
          is_guest: boolean | null
          last_minute_dropout: boolean | null
          player_id: string | null
          signed_up_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by_user_id?: string | null
          game_schedule_id: string
          guest_id?: string | null
          guest_name?: string | null
          id?: string
          is_guest?: boolean | null
          last_minute_dropout?: boolean | null
          player_id?: string | null
          signed_up_at?: string
        }
        Update: {
          created_at?: string
          created_by_user_id?: string | null
          game_schedule_id?: string
          guest_id?: string | null
          guest_name?: string | null
          id?: string
          is_guest?: boolean | null
          last_minute_dropout?: boolean | null
          player_id?: string | null
          signed_up_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "games_schedule_signups_game_schedule_id_fkey"
            columns: ["game_schedule_id"]
            isOneToOne: false
            referencedRelation: "games_schedule"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "games_schedule_signups_guest_id_fkey"
            columns: ["guest_id"]
            isOneToOne: false
            referencedRelation: "guests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "games_schedule_signups_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: false
            referencedRelation: "players"
            referencedColumns: ["id"]
          },
        ]
      }
      guests: {
        Row: {
          claimed_by: string | null
          created_at: string
          credit: number
          id: string
          name: string
          notes: string | null
          phone: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          claimed_by?: string | null
          created_at?: string
          credit?: number
          id?: string
          name: string
          notes?: string | null
          phone?: string | null
          updated_at?: string
        }
        Update: {
          claimed_by?: string | null
          created_at?: string
          credit?: number
          id?: string
          name?: string
          notes?: string | null
          phone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      mvp_votes: {
        Row: {
          created_at: string
          game_schedule_id: string
          id: string
          updated_at: string
          voted_player_id: string
          voter_player_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          game_schedule_id: string
          id?: string
          updated_at?: string
          voted_player_id: string
          voter_player_id: string
        }
        Update: {
          created_at?: string
          game_schedule_id?: string
          id?: string
          updated_at?: string
          voted_player_id?: string
          voter_player_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "mvp_votes_game_schedule_id_fkey"
            columns: ["game_schedule_id"]
            isOneToOne: false
            referencedRelation: "games_schedule"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mvp_votes_voted_player_id_fkey"
            columns: ["voted_player_id"]
            isOneToOne: false
            referencedRelation: "players"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mvp_votes_voter_player_id_fkey"
            columns: ["voter_player_id"]
            isOneToOne: false
            referencedRelation: "players"
            referencedColumns: ["id"]
          },
        ]
      }
      news: {
        Row: {
          author_id: string
          content: string | null
          created_at: string
          id: string
          published: boolean
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author_id: string
          content?: string | null
          created_at?: string
          id?: string
          published?: boolean
          title: string
          updated_at?: string
        }
        Update: {
          author_id?: string
          content?: string | null
          created_at?: string
          id?: string
          published?: boolean
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      players: {
        Row: {
          avatar_url: string | null
          badges: Json | null
          created_at: string
          created_by: string | null
          id: string
          name: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          badges?: Json | null
          created_at?: string
          created_by?: string | null
          id?: string
          name: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          avatar_url?: string | null
          badges?: Json | null
          created_at?: string
          created_by?: string | null
          id?: string
          name?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          bio: string | null
          created_at: string
          credit: number
          display_name: string | null
          email: string
          favorite_club: string | null
          favorite_position: string | null
          football_skills: Json | null
          id: string
          skill_ratings: Json | null
          updated_at: string
          user_id: string
          years_playing: number | null
        }
        ComputedFields: never
        Insert: {
          bio?: string | null
          created_at?: string
          credit?: number
          display_name?: string | null
          email: string
          favorite_club?: string | null
          favorite_position?: string | null
          football_skills?: Json | null
          id?: string
          skill_ratings?: Json | null
          updated_at?: string
          user_id: string
          years_playing?: number | null
        }
        Update: {
          bio?: string | null
          created_at?: string
          credit?: number
          display_name?: string | null
          email?: string
          favorite_club?: string | null
          favorite_position?: string | null
          football_skills?: Json | null
          id?: string
          skill_ratings?: Json | null
          updated_at?: string
          user_id?: string
          years_playing?: number | null
        }
        Relationships: []
      }
      seasons: {
        Row: {
          created_at: string
          ended_on: string | null
          id: string
          is_current: boolean
          name: string
          started_on: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          ended_on?: string | null
          id?: string
          is_current?: boolean
          name: string
          started_on?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          ended_on?: string | null
          id?: string
          is_current?: boolean
          name?: string
          started_on?: string | null
          updated_at?: string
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
          role?: Database["public"]["Enums"]["app_role"]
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
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      can_vote_mvp: {
        Args: {
          _game_schedule_id: string
          _voted_player_id: string
          _voter_player_id: string
        }
        Returns: boolean
      }
      finalize_mvp_vote: {
        Args: { _game_schedule_id: string }
        Returns: string
      }
      find_or_create_guest: { Args: { p_name: string }; Returns: string }
      get_archived_player_achievements: {
        Args: { p_season_id: string }
        Returns: {
          avatar_url: string
          draws: number
          football_skills: Json
          games_played: number
          goal_difference: number
          id: string
          losses: number
          mvp_awards: number
          name: string
          points: number
          skill_ratings: Json
          user_id: string
          wins: number
        }[]
      }
      get_current_user_role: {
        Args: Record<PropertyKey, never>
        Returns: Database["public"]["Enums"]["app_role"]
      }
      get_mvp_vote_state: { Args: { _game_schedule_id: string }; Returns: Json }
      get_player_achievements: {
        Args: Record<PropertyKey, never>
        Returns: {
          avatar_url: string
          draws: number
          football_skills: Json
          games_played: number
          goal_difference: number
          id: string
          losses: number
          mvp_awards: number
          name: string
          points: number
          skill_ratings: Json
          user_id: string
          wins: number
        }[]
      }
      get_player_stats: {
        Args: Record<PropertyKey, never>
        Returns: {
          avatar_url: string
          draws: number
          games_played: number
          goal_difference: number
          id: string
          losses: number
          mvp_awards: number
          name: string
          points: number
          user_id: string
          wins: number
        }[]
      }
      get_public_profile: {
        Args: { p_user_id: string }
        Returns: {
          bio: string
          display_name: string
          favorite_club: string
          favorite_position: string
          football_skills: Json
          skill_ratings: Json
          user_id: string
          years_playing: number
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_on_playing_roster: {
        Args: { _game_schedule_id: string; _player_id: string }
        Returns: boolean
      }
      merge_guest_to_player: {
        Args: { p_guest_id: string; p_player_id: string }
        Returns: Json
      }
      mvp_voting_closed: {
        Args: { _game_schedule_id: string }
        Returns: boolean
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
