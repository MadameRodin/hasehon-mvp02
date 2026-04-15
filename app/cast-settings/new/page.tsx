'use client'

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

export default function NewCastSettingPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const userBookId = searchParams.get('userBookId')

  const [mediaType, setMediaType] = useState('映画')
  const [concept, setConcept] = useState('')
  const [subtitle, setSubtitle] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const handleSubmit = async () => {
    setError(null)

    if (!userBookId) {
      setError('userBookId が指定されていません。')
      return
    }

    setSaving(true)

    // まず既存設定を探す
    const { data: existingSetting, error: existingError } = await supabase
      .from('cast_settings')
      .select('id')
      .eq('user_book_id', userBookId)
      .maybeSingle()

    if (existingError) {
      setSaving(false)
      setError(existingError.message)
      return
    }

    // 既存があればそれを使って次へ
    if (existingSetting?.id) {
      setSaving(false)
      router.replace(`/cast-items/new?castSettingId=${existingSetting.id}`)
      router.refresh()
      return
    }

    // なければ新規作成
    const { data: insertedSetting, error: insertError } = await supabase
      .from('cast_settings')
      .insert({
        user_book_id: userBookId,
        media_type: mediaType,
        concept: concept.trim() || null,
        subtitle: subtitle.trim() || null,
      })
      .select('id')
      .single()

    setSaving(false)

    if (insertError) {
      setError(insertError.message)
      return
    }

    if (!insertedSetting?.id) {
      setError('設定の作成後にIDを取得できませんでした。')
      return
    }

    router.replace(`/cast-items/new?castSettingId=${insertedSetting.id}`)
    router.refresh()
  }

  return (
    <main className="max-w-xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">本キャスごっこ＋ 設定を作る</h1>

      <div className="flex flex-col gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">メディア分類</label>
          <select
            value={mediaType}
            onChange={(e) => setMediaType(e.target.value)}
            className="w-full border rounded px-3 py-2 text-sm"
          >
            <option>映画</option>
            <option>ドラマ</option>
            <option>朝ドラ</option>
            <option>舞台</option>
            <option>ミュージカル</option>
            <option>朗読劇</option>
            <option>アニメ</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">オーナー意図</label>
          <textarea
            value={concept}
            onChange={(e) => setConcept(e.target.value)}
            rows={4}
            className="w-full border rounded px-3 py-2 text-sm"
            placeholder="例：静かな熱を持つ青春ドラマにしたい"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">サブタイトル</label>
          <input
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
            className="w-full border rounded px-3 py-2 text-sm"
            placeholder="例：さわやかな風"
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