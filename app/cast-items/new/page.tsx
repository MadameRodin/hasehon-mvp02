'use client'

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

export default function NewCastItemPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const castSettingId = searchParams.get('castSettingId')

  const [roleType, setRoleType] = useState('主役')
  const [characterName, setCharacterName] = useState('')
  const [characterSubName, setCharacterSubName] = useState('')
  const [actorName, setActorName] = useState('')
  const [ageTag, setAgeTag] = useState('')
  const [priority, setPriority] = useState('◎本命')
  const [reason, setReason] = useState('')
  const [memo, setMemo] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const handleSubmit = async () => {
    setError(null)

    if (!castSettingId) {
      setError('castSettingId が指定されていません。')
      return
    }

    if (!characterName.trim()) {
      setError('作中名は必須です。')
      return
    }

    if (!actorName.trim()) {
      setError('キャスティング名は必須です。')
      return
    }

    setSaving(true)

    const { error: insertError } = await supabase.from('cast_items').insert({
      cast_setting_id: castSettingId,
      role_type: roleType,
      character_name: characterName.trim(),
      character_sub_name: characterSubName.trim() || null,
      actor_name: actorName.trim(),
      age_tag: ageTag.trim() || null,
      priority,
      reason: reason.trim() || null,
      memo: memo.trim() || null,
    })

    setSaving(false)

    if (insertError) {
      setError(insertError.message)
      return
    }

    router.replace('/')
    router.refresh()
  }

  return (
    <main className="max-w-xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">本キャスごっこ＋ キャストを追加</h1>

      <div className="flex flex-col gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">役割</label>
          <select
            value={roleType}
            onChange={(e) => setRoleType(e.target.value)}
            className="w-full border rounded px-3 py-2 text-sm"
          >
            <option>主役</option>
            <option>準主役</option>
            <option>登場人物</option>
            <option>脚本</option>
            <option>美術</option>
            <option>監督</option>
            <option>音楽</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">作中名（必須）</label>
          <input
            value={characterName}
            onChange={(e) => setCharacterName(e.target.value)}
            className="w-full border rounded px-3 py-2 text-sm"
            placeholder="例：伊原まじむ"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">名前サブ</label>
          <input
            value={characterSubName}
            onChange={(e) => setCharacterSubName(e.target.value)}
            className="w-full border rounded px-3 py-2 text-sm"
            placeholder="例：主人公 / 友人 / 母"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">キャスティング名（必須）</label>
          <input
            value={actorName}
            onChange={(e) => setActorName(e.target.value)}
            className="w-full border rounded px-3 py-2 text-sm"
            placeholder="例：広瀬すず"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">年齢タグ</label>
          <input
            value={ageTag}
            onChange={(e) => setAgeTag(e.target.value)}
            className="w-full border rounded px-3 py-2 text-sm"
            placeholder="例：青年期"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">温度感</label>
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="w-full border rounded px-3 py-2 text-sm"
          >
            <option>◎本命</option>
            <option>○候補</option>
            <option>☆意外性</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">推薦理由</label>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={3}
            className="w-full border rounded px-3 py-2 text-sm"
            placeholder="例：繊細さと強さが合う"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">メモ</label>
          <textarea
            value={memo}
            onChange={(e) => setMemo(e.target.value)}
            rows={3}
            className="w-full border rounded px-3 py-2 text-sm"
            placeholder="補足があれば"
          />
        </div>

        {error && <p className="text-red-500 text-sm">{error}</p>}

        <div className="flex items-center gap-4 mt-2">
          <button
            onClick={handleSubmit}
            disabled={saving}
            className="bg-black text-white text-sm px-5 py-2 rounded"
          >
            {saving ? '保存中...' : '保存'}
          </button>

          <Link href="/" className="text-sm text-gray-500 hover:underline">
            戻る
          </Link>
        </div>
      </div>
    </main>
  )
}