import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const apiSupabase = 'https://iogmrymqujjalflvhmge.supabase.co'
const chavePublicavel = 'sb_publishable_z8hReAGcBEbxLyTq8LG_Ww_lWeVUvht'

export const supabase = createClient( apiSupabase, chavePublicavel)