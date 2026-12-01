import { createClient } from '@supabase/supabase-js'

// Publishable key: safe in the browser. Row level security in schema.sql protects the data.
export const supabase = createClient(
  'https://ohxdhzvcjpbvioxyvoei.supabase.co',
  'sb_publishable_xkuIsBwPBO59W6MS7uvzrw_TPednNFK',
)
