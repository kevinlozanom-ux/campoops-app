import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://vyrekaibwhqgvtutbjpb.supabase.co'
const supabaseKey = 'sb_publishable_zlu5Tz66ySUYjsY46lQ9hQ_PHDWdNcS'

export const supabase = createClient(supabaseUrl, supabaseKey)
