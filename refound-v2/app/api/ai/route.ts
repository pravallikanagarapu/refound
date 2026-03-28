import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'
import { createClient } from '@supabase/supabase-js'

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!)

export async function POST(req: NextRequest) {
  try {
    const { query, excludeId } = await req.json()
    if (!query?.trim()) return NextResponse.json({ error: 'Query required' }, { status: 400 })

    let q = db.from('items').select('id,type,title,description,category,location,date').eq('status','active').limit(40)
    if (excludeId) q = q.neq('id', excludeId)
    const { data: items } = await q

    const itemList = (items ?? []).map(i =>
      `ID:${i.id} | [${i.type.toUpperCase()}] ${i.title} | ${i.category} | ${i.location} | ${i.description?.slice(0,100)}`
    ).join('\n')

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      max_tokens: 700,
      temperature: 0.3,
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content: `You are a compassionate AI assistant for Refound, a lost & found platform.

Given a user's query, analyze the items database and identify up to 4 items that could be the same item.
Consider: item type, location proximity, date, physical description, category.

Respond ONLY with valid JSON in this exact format:
{
  "message": "A warm, helpful 2-3 sentence response. Be empathetic and specific.",
  "matchIds": ["id1","id2"],
  "reasons": {"id1":"Why this item might be a match","id2":"..."}
}

Current items:\n${itemList || 'No items yet.'}`
        },
        { role: 'user', content: query }
      ]
    })

    const raw = completion.choices[0].message.content ?? '{}'
    let parsed: any = {}
    try { parsed = JSON.parse(raw) } catch { parsed = { message: raw, matchIds: [], reasons: {} } }

    const matchedItems = (items ?? [])
      .filter(i => Array.isArray(parsed.matchIds) && parsed.matchIds.includes(i.id))
      .map(i => ({ ...i, reason: parsed.reasons?.[i.id] ?? null }))

    return NextResponse.json({
      message: parsed.message ?? 'I scanned all active listings for potential matches.',
      matches: matchedItems
    })
  } catch (e: any) {
    console.error('[AI route]', e.message)
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
