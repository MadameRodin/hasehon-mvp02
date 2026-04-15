'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

type IsbnApiResponse = {
  title?: string
  author?: string
  total_pages?: number | null
  isbn?: string
  error?: string
}

export default function NewBookPage() {
  const router = useRouter()

  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [totalPages, setTotalPages] = useState('')
  const [isbn, setIsbn] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [searching, setSearching] = useState(false)
  const [searchMessage, setSearchMessage] = useState<string | null>(null)

  const handleSearchIsbn = async () => {
    setError(null)
    setSearchMessage(null)

    const normalizedIsbn = isbn.trim().replace(/-/g, '')

    if (!normalizedIsbn) {
      setError('ISBNを入力してください。')
      return
    }

    setSearching(true)

    try {
      const res = await fetch(`/api/books/isbn?isbn=${normalizedIsbn}`, {
        cache: 'no-store',
      })

      const data: IsbnApiResponse = await res.json()

      if (!res.ok) {
        setSearchMessage(data.error ?? 'ISBNで本情報を取得できませんでした。手入力してください。')
        setSearching(false)
        return
      }

      setTitle(data.title ?? '')
      setAuthor(data.author ?? '')
      setTotalPages(
        data.total_pages != null ? String(data.total_pages) : ''
      )
      setSearchMessage('ISBNから本情報を取得しました。')
    } catch (e) {
      setError('ISBN検索に失敗しました。')
    } finally {
      setSearching(false)
    }
  }

  const handleSubmit = async () => {
    setError(null)

    if (!title.trim()) {
      setError('タイトルは必須です。')
      return
    }

    setSaving(true)

    const { error: insertError } = await supabase.from('books').insert({
      title: title.trim(),
      author: author.trim() || null,
      total_pages: totalPages ? Number(totalPages) : null,
      isbn: isbn.trim() || null,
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
      <h1 className="text-2xl font-bold mb-6">本を追加</h1>

      <div className="flex flex-col gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">ISBN</label>
          <div className="flex gap-2">
            <input
              value={isbn}
              onChange={(e) => setIsbn(e.target.value)}
              className="flex-1 border rounded px-3 py-2 text-sm"
              placeholder="例：9784101010014"
            />
            <button
              onClick={handleSearchIsbn}
              disabled={searching}
              className="border px-4 py-2 rounded text-sm"
            >
              {searching ? '検索中...' : 'ISBNで検索'}
            </button>
          </div>
        </div>

        {searchMessage && (
          <p className="text-sm text-gray-600">{searchMessage}</p>
        )}

        <div>
          <label className="block text-sm font-medium mb-1">タイトル（必須）</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full border rounded px-3 py-2 text-sm"
            placeholder="例：風のマジム"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">著者</label>
          <input
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            className="w-full border rounded px-3 py-2 text-sm"
            placeholder="例：原田マハ"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">総ページ数</label>
          <input
            type="number"
            value={totalPages}
            onChange={(e) => setTotalPages(e.target.value)}
            className="w-full border rounded px-3 py-2 text-sm"
            placeholder="例：300"
            min={1}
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