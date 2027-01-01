import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const apiSupabase = 'https://iogmrymqujjalflvhmge.supabase.co'
const chavePublicavel = 'sb_publishable_z8hReAGcBEbxLyTq8LG_Ww_lWeVUvht'

export const supabase = createClient(apiSupabase, chavePublicavel)

export async function usuarioAtual() {
    const { data, error } = await supabase.auth.getUser()

    if (error || !data.user) {
        window.location.href = "index.html"
        return null
    }

    return data.user
}