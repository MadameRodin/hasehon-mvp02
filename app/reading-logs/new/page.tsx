'use client'

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

export const dynamic = 'force-dynamic'

export default function NewReadingLogPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const userBookId = searchParams.get('userBookId')

  const [readDate, setReadDate] = useState('')
  const [page, setPage] = useState('')
  const [cumulativePage, setCumulativePage] = useState('')
  const [readType, setReadType] = useState('通読')
  const [memo, setMemo] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const handleSubmit = async () => {
    setError(null)

    if (!userBookId) {
      setError('userBookId が指定されていません。')
      return
    }

    if (!readDate) {
      setError('読んだ日を入力してください。')
      return
    }

    setSaving(true)

    const { error: insertError } = await supabase.from('reading_logs').insert({
      user_book_id: userBookId,
      read_date: readDate,
      page: page ? Number(page) : null,
      cumulative_page: cumulativePage ? Number(cumulativePage) : null,
      read_type: readType,
      memo: memo.trim() || null,
    })

    setSaving(false)

    if (insertError) {
      console.error(insertError)
      setError('保存に失敗しました。')
      return
    }

    router.push('/')
  }

  return (
    <main className="max-w-xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">読書進捗を追加</h1>

      <div className="flex flex-col gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">読んだ日</label>
          <input
            type="date"
            value={readDate}
            onChange={(e) => setReadDate(e.target.value)}
            className="w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">読んだページ数</label>
          <input
            type="number"
            value={page}
            onChange={(e) => setPage(e.target.value)}
            className="w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
            placeholder="例：30"
            min={0}
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">累計ページ数</label>
          <input
            type="number"
            value={cumulativePage}
            onChange={(e) => setCumulativePage(e.target.value)}
            className="w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
            placeholder="例：120"
            min={0}
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">読み方</label>
          <select
            value={readType}
            onChange={(e) => setReadType(e.target.value)}
            className="w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
          >
            <option value="通読">通読</option>
            <option value="つまみ読み">つまみ読み</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">メモ</label>
          <textarea
            value={memo}
            onChange={(e) => setMemo(e.target.value)}
            className="w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
            rows={4}
            placeholder="気づきや感想など"
          />
        </div>

        {error && <p className="text-red-500 text-sm">{error}</p>}

        <div className="flex items-center gap-4 mt-2">
          <button
            onClick={handleSubmit}
            disabled={saving}
            className="bg-black text-white text-sm px-5 py-2 rounded hover:bg-gray-800 transition disabled:opacity-50"
          >
            {saving ? '保存中...' : '保存'}
          </button>
          <Link href="/" className="text-sm text-gray-500 hover:underline">
            一覧へ戻る
          </Link>
        </div>
      </div>
    </main>
  )
}