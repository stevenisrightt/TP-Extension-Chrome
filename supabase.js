import { createClient } from '@supabase/supabase-js'
const url = 'https://ysjsivqmtvfpqaneyqny.supabase.co';
const key = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlzanNpdnFtdHZmcHFhbmV5cW55Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTgwOTMwMTgsImV4cCI6MjA3MzY2OTAxOH0.nQ3neTEnmltvEkFS__ITt7Vq5ZXE7WT5d8QRG9VDWmg';
// Create a single supabase client for interacting with your database
const supabaseClient = createClient(url, key);

export default supabaseClient;