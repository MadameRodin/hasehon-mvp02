import Link from 'next/link'
import { supabase } from '@/lib/supabase'

export const dynamic = 'force-dynamic'

type Book = {
  id: string
  title: string | null
  author: string | null
}

type UserBook = {
  id: string
  book_id: string
}

type ObiMemo = {
  id: string
  user_book_id: string
}

type GuttoMemo = {
  id: string
  user_book_id: string
}

export default async function HomePage() {
  const { data: booksData } = await supabase
    .from('books')
    .select('id, title, author')
    .order('created_at', { ascending: true })

  const books = (booksData ?? []) as Book[]

  const { data: userBooksData } = await supabase
    .from('user_books')
    .select('id, book_id')

  const userBooks = (userBooksData ?? []) as UserBook[]

  const { data: obiData } = await supabase
    .from('obi_memos')
    .select('id, user_book_id')

  const obiMemos = (obiData ?? []) as ObiMemo[]

  const { data: guttoData } = await supabase
    .from('gutto_memos')
    .select('id, user_book_id')

  const guttoMemos = (guttoData ?? []) as GuttoMemo[]

  const bookCards = books.map((book) => {
    const relatedUserBooks = userBooks.filter((ub) => ub.book_id === book.id)
    const relatedUserBookIds = relatedUserBooks.map((ub) => ub.id)

    const hasObi = obiMemos.some((obi) => relatedUserBookIds.includes(obi.user_book_id))
    const hasGutto = guttoMemos.some((g) => relatedUserBookIds.includes(g.user_book_id))

    return {
      ...book,
      hasObi,
      hasGutto,
    }
  })

  return (
    <main className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">馳せる本棚</h1>

      <div className="mb-6">
        <Link
          href="/books/new"
          className="inline-block bg-black text-white px-4 py-2 rounded"
        >
          ＋ 本を追加
        </Link>
      </div>

      <div className="space-y-4">
        {bookCards.map((book) => (
          <Link
            key={book.id}
            href={`/books/${book.id}`}
            className="block border rounded-lg px-5 py-4 hover:bg-gray-50 transition"
          >
            <div className="text-lg font-bold">{book.title}</div>
            <div className="text-sm text-gray-500">{book.author}</div>

            <div className="mt-3 flex gap-2 flex-wrap">
              {book.hasObi && (
                <span className="text-xs px-2 py-1 rounded-full border text-blue-700 border-blue-300 bg-blue-50">
                  帯あり
                </span>
              )}
              {book.hasGutto && (
                <span className="text-xs px-2 py-1 rounded-full border text-gray-700 border-gray-300 bg-gray-50">
                  ぐっとあり
                </span>
              )}
            </div>
          </Link>
        ))}
      </div>
    </main>
  )
}