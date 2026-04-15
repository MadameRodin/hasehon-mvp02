'use client'

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

export default function NewGuttoMemoPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const bookId = searchParams.get('bookId')

  const [pageStart, setPageStart] = useState('')
  const [pageEnd, setPageEnd] = useState('')
  const [category, setCategory] = useState('ハッとした')
  const [quote, setQuote] = useState('')
  const [memo, setMemo] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const handleSubmit = async () => {
    setError(null)

    if (!bookId) {
      setError('bookId が指定されていません。')
      return
    }

    if (!quote.trim()) {
      setError('引用は必須です。')
      return
    }

    setSaving(true)

    const { error: insertError } = await supabase.from('gutto_memos').insert({
      book_id: bookId,
      page_start: pageStart ? Number(pageStart) : null,
      page_end: pageEnd ? Number(pageEnd) : null,
      category,
      quote: quote.trim(),
      memo: memo.trim() || null,
    })

    setSaving(false)

    if (insertError) {
      console.error(insertError)
      setError('保存に失敗しました。')
      return
    }

    router.push(`/books/${bookId}`)
  }

  return (
    <main className="max-w-xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">ぐっとはっとを追加</h1>

      <div className="flex flex-col gap-4">

        <div className="flex gap-2">
          <input
            type="number"
            placeholder="開始ページ"
            value={pageStart}
            onChange={(e) => setPageStart(e.target.value)}
            className="w-1/2 border rounded px-3 py-2 text-sm"
          />
          <input
            type="number"
            placeholder="終了ページ"
            value={pageEnd}
            onChange={(e) => setPageEnd(e.target.value)}
            className="w-1/2 border rounded px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="text-sm block mb-1">カテゴリー</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full border rounded px-3 py-2 text-sm"
          >
            <option>ハッとした</option>
            <option>泣いた</option>
            <option>学び</option>
            <option>共感</option>
            <option>好き</option>
          </select>
        </div>

        <div>
          <label className="text-sm block mb-1">引用（必須）</label>
          <textarea
            value={quote}
            onChange={(e) => setQuote(e.target.value)}
            className="w-full border rounded px-3 py-2 text-sm"
            rows={3}
            placeholder="その一歩が未来を変える"
          />
        </div>

        <div>
          <label className="text-sm block mb-1">メモ</label>
          <textarea
            value={memo}
            onChange={(e) => setMemo(e.target.value)}
            className="w-full border rounded px-3 py-2 text-sm"
            rows={3}
            placeholder="自分の状況と重なった"
          />
        </div>

        {error && <p className="text-red-500 text-sm">{error}</p>}

        <div className="flex gap-4 mt-2">
          <button
            onClick={handleSubmit}
            disabled={saving}
            className="bg-black text-white text-sm px-5 py-2 rounded"
          >
            {saving ? '保存中...' : '保存'}
          </button>

          <Link
            href={`/books/${bookId}`}
            className="text-sm text-gray-500 hover:underline"
          >
            戻る
          </Link>
        </div>

      </div>
    </main>
  )
}