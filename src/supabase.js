import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

// เปลี่ยน 2 บรรทัดนี้เป็นค่าจากโปรเจกต์ Supabase ของคุณ (ในหน้า Project Settings -> API)
const supabaseUrl = 'https://vpozmjbsjqvpbjsfrdkg.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZwb3ptamJzanF2cGJqc2ZyZGtnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzYzNTE2NjksImV4cCI6MjA5MTkyNzY2OX0.77qRijKrVQc3vD2cW6FLmgAM5giHJ4HSC8Q1qXx3cjY';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});