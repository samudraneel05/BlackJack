import { createClient } from '@supabase/supabase-js';

// Access environment variables using import.meta.env with the correct prefix
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Make Supabase optional - only create client if credentials are provided
let supabaseClient = null;

if (supabaseUrl && supabaseAnonKey && supabaseUrl !== 'your_supabase_url_here') {
  try {
    supabaseClient = createClient(supabaseUrl, supabaseAnonKey);
    console.log('✅ Supabase client initialized');
  } catch (error) {
    console.warn('⚠️ Supabase initialization failed:', error);
  }
} else {
  console.warn('⚠️ Supabase not configured - subscription features disabled');
}

export const supabase = supabaseClient;
export const isSupabaseEnabled = supabaseClient !== null;

export interface Subscription {
  id: string;
  wallet_address: string;
  tier: string;
  amount_paid: number;
  transaction_hash: string;
  start_date: string;
  end_date: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Bot {
  id: string;
  address: string;
  bot_type: string;
  category: string;
  score: number;
  risk_level?: string;
  liquidity_provided: number;
  signals: any[];
  is_flagged: boolean;
  detected_at: string;
  created_at: string;
  updated_at: string;
}

export interface UserTrade {
  id: string;
  user_address: string;
  amount: number;
  block_number: number;
  timestamp: string;
  created_at: string;
}

export interface MarketPrice {
  id: string;
  asset: string;
  price: number;
  timestamp: string;
  created_at: string;
}