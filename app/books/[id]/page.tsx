import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import UserBookSection from '@/components/UserBookSection'

export const dynamic = 'force-dynamic'

type Props = {
  params: Promise<{ id: string }>
}

type Book = {
  id: string
  title: string | null
  author: string | null
  total_pages: number | null
  isbn: string | null
}

export default async function BookDetailPage({ params }: Props) {
  const { id } = await params

  const { data: book, error } = await supabase
    .from('books')
    .select('id, title, author, total_pages, isbn')
    .eq('id', id)
    .maybeSingle()

  if (error || !book) {
    return (
      <main className="max-w-xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6">本詳細</h1>
        <p className="text-sm text-gray-500">本が見つかりません。</p>
        <Link href="/" className="inline-block mt-6 text-sm text-gray-500 hover:underline">
          一覧へ戻る
        </Link>
      </main>
    )
  }

  const typedBook = book as Book

  return (
    <main className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">本詳細</h1>

      <section className="border rounded-2xl px-6 py-5 flex flex-col gap-4">
        <div>
          <p className="text-xs text-gray-400 mb-1">タイトル</p>
          <p className="text-xl font-bold">{typedBook.title ?? '—'}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-gray-400 mb-1">著者</p>
            <p className="text-sm text-gray-700">{typedBook.author ?? '—'}</p>
          </div>

          <div>
            <p className="text-xs text-gray-400 mb-1">総ページ数</p>
            <p className="text-sm text-gray-700">
              {typedBook.total_pages != null ? `${typedBook.total_pages} ページ` : '—'}
            </p>
          </div>

          <div className="sm:col-span-2">
            <p className="text-xs text-gray-400 mb-1">ISBN</p>
            <p className="text-sm text-gray-700 break-all">{typedBook.isbn ?? '—'}</p>
          </div>
        </div>
      </section>

      <UserBookSection bookId={id} />

      <Link href="/" className="inline-block mt-8 text-sm text-gray-500 hover:underline">
        一覧へ戻る
      </Link>
    </main>
  )
}