'use client'

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

export default function NewObiMemoPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const userBookId = searchParams.get('userBookId')

  const [target, setTarget] = useState('')
  const [position, setPosition] = useState('')
  const [obiText, setObiText] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const handleSubmit = async () => {
    setError(null)

    if (!userBookId) {
      setError('userBookId が指定されていません。')
      return
    }

    if (!obiText.trim()) {
      setError('帯の言葉は必須です。')
      return
    }

    setSaving(true)

    const { error: insertError } = await supabase.from('obi_memos').insert({
      user_book_id: userBookId,
      target: target.trim() || null,
      position: position.trim() || null,
      obi_text: obiText.trim(),
    })

    setSaving(false)

    if (insertError) {
      setError(`${insertError.message}`)
      return
    }

    router.replace('/')
    router.refresh()
  }

  return (
    <main className="max-w-xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">帯（届ける）を作る</h1>

      <div className="flex flex-col gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">誰に届ける？</label>
          <input
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            className="w-full border rounded px-3 py-2 text-sm"
            placeholder="例：読書好きな友人"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">あなたの立場</label>
          <input
            value={position}
            onChange={(e) => setPosition(e.target.value)}
            className="w-full border rounded px-3 py-2 text-sm"
            placeholder="例：紹介者 / 先に読んだ人"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">帯の言葉（必須）</label>
          <textarea
            value={obiText}
            onChange={(e) => setObiText(e.target.value)}
            className="w-full border rounded px-3 py-2 text-sm"
            rows={4}
            placeholder="例：人生を変える一歩を描いた物語"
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