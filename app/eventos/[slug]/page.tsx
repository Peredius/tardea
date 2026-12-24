import { createClient } from '@supabase/supabase-js'
import EventDetailClient from './EventDetailClient'

export const dynamic = 'force-dynamic'

export default async function EventDetailPage({
  params,
}: {
  params: { slug: string }
}) {
  // Public event detail must reflect the current database row on first render.
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL ?? 'https://placeholder.supabase.co',
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? 'missing-anon-key',
    {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      global: {
        fetch: (input, init) => {
          const headers = new Headers(init?.headers)
          headers.set('Cache-Control', 'no-cache')
          return fetch(input, { ...init, headers, cache: 'no-store' })
        },
      },
    },
  )

  const { data: event } = await supabase
    .from('events')
    .select('*')
    .eq('slug', params.slug)
    .eq('published', true)
    .eq('status', 'approved')
    .maybeSingle()

  return <EventDetailClient initialEvent={event} />
}
