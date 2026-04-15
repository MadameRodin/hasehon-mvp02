'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

type Props = {
  bookId: string
}

type UserBook = {
  id: string
  status: string | null
  current_page: number | null
}

export default function UserBookSection({ bookId }: Props) {
  const [userBook, setUserBook] = useState<UserBook | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadUserBook = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        setLoading(false)
        return
      }

      const { data } = await supabase
        .from('user_books')
        .select('id, status, current_page')
        .eq('user_id', user.id)
        .eq('book_id', bookId)
        .maybeSingle()

      if (data) {
        setUserBook(data)
      }

      setLoading(false)
    }

    loadUserBook()
  }, [bookId])

  if (loading) {
    return <p className="mt-6 text-sm text-gray-500">読み込み中...</p>
  }

  if (!userBook) {
    return (
      <div className="mt-6">
        <p className="text-sm text-gray-500">
          この本はまだあなたの本棚に登録されていません。
        </p>
      </div>
    )
  }

  return (
    <section className="mt-6">
      <div className="rounded-2xl border px-6 py-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
          <div>
            <p className="text-xs text-gray-400 mb-1">状態</p>
            <p className="text-sm text-gray-700">{userBook.status ?? '—'}</p>
          </div>

          <div>
            <p className="text-xs text-gray-400 mb-1">現在ページ</p>
            <p className="text-sm text-gray-700">{userBook.current_page ?? '—'}</p>
          </div>
        </div>

        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
            <Link
              href={`/reading-logs/new?userBookId=${userBook.id}`}
              className="inline-flex items-center justify-center bg-black text-white text-sm px-5 py-3 rounded-xl sm:col-span-2"
            >
              読書進捗 ＋
            </Link>

            <Link
              href={`/cast-settings/new?userBookId=${userBook.id}`}
              className="inline-flex items-center justify-center bg-purple-700 text-white text-sm px-5 py-3 rounded-xl sm:col-span-3"
            >
              本キャスごっこ ＋
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Link
              href={`/gutto-memos/new?bookId=${bookId}`}
              className="inline-flex items-center justify-center bg-gray-800 text-white text-sm px-5 py-3 rounded-xl"
            >
              ぐっとハッとメモ ＋
            </Link>

            <Link
              href={`/obi-memos/new?userBookId=${userBook.id}`}
              className="inline-flex items-center justify-center border border-blue-600 text-blue-600 text-sm px-5 py-3 rounded-xl"
            >
              帯作りごっこ ＋
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}