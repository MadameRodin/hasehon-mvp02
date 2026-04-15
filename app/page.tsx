import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import AuthStatus from '@/components/AuthStatus'

export const dynamic = 'force-dynamic'

type Book = {
  id: string
  title: string | null
  author: string | null
}

type UserBookRow = {
  current_page: number | null
  status: string | null
  books: {
    total_pages: number | null
  } | null
}

type AltitudeMaster = {
  id: string
  name: string
  altitude_m: number
}

function calcReadPages(row: UserBookRow): number {
  const currentPage = row.current_page ?? 0
  const totalPages = row.books?.total_pages ?? 0
  const status = row.status ?? ''

  if (currentPage > 0) return currentPage
  if (status === '読了' && totalPages > 0) return totalPages

  return 0
}

function formatAltitude(m: number): string {
  if (m < 1) return `${Math.round(m * 100)}cm`
  if (m < 1000) return Number.isInteger(m) ? `${m}m` : `${m.toFixed(2)}m`
  return `${(m / 1000).toFixed(1)}km`
}

function formatDiff(m: number): string {
  if (m < 1) return `${Math.round(m * 100)}cm`
  if (m < 100) return `${Math.round(m)}m`
  return `${m.toFixed(2)}m`
}

function buildCurrentText(current: AltitudeMaster | null): string {
  if (!current) return '今、地図の入口'
  return `今、${current.name}の高さ`
}

function buildNextText(currentM: number, next: AltitudeMaster | null): string {
  if (!next) return '次の目的地はまだありません'
  const diff = next.altitude_m - currentM
  return `あと${formatDiff(diff)}で${next.name}`
}

export default async function HomePage() {
  const { data: booksData } = await supabase
    .from('books')
    .select('id, title, author')
    .order('created_at', { ascending: true })

  const { data: userBooksData } = await supabase
    .from('user_books')
    .select(`
      current_page,
      status,
      books (
        total_pages
      )
    `)

  const { data: mastersData } = await supabase
    .from('altitude_masters')
    .select('id, name, altitude_m')
    .order('altitude_m', { ascending: true })

  const books = (booksData ?? []) as Book[]
  const userBooks = (userBooksData ?? []) as UserBookRow[]
  const masters = (mastersData ?? []) as AltitudeMaster[]

  const totalPages = userBooks.reduce((sum, row) => sum + calcReadPages(row), 0)
  const currentAltitudeM = totalPages * 0.001

  const currentMarker =
    [...masters].reverse().find((item) => item.altitude_m <= currentAltitudeM) ?? null

  const nextMarker =
    masters.find((item) => item.altitude_m > currentAltitudeM) ?? null

  return (
    <main className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-4">馳せる本棚</h1>

      <AuthStatus />

      <div className="mb-6 flex gap-3">
        <Link
          href="/login"
          className="inline-block border px-4 py-2 rounded text-sm"
        >
          ログイン
        </Link>

        <Link
          href="/books/new"
          className="inline-block bg-black text-white px-4 py-2 rounded text-sm"
        >
          ＋ 本を追加（ISBN）
        </Link>
      </div>

      {/* 知界高度への導線 */}
      <section className="mb-6 rounded-2xl border border-gray-200 bg-white px-4 py-4 shadow-sm">
        <p className="text-xs text-gray-400 mb-2">知界高度</p>

        <p className="text-base font-semibold text-gray-900">
          {buildCurrentText(currentMarker)}
        </p>

        <p className="text-sm text-gray-600 mt-2">
          累計 {formatAltitude(currentAltitudeM)}
        </p>

        <p className="text-sm text-gray-500 mt-1">
          {totalPages}ページ読了分
        </p>

        <p className="text-sm text-gray-700 mt-2">
          {buildNextText(currentAltitudeM, nextMarker)}
        </p>

        <div className="mt-4">
          <Link
            href="/altitude"
            className="inline-flex items-center rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
          >
            知界高度を見る
          </Link>
        </div>
      </section>

      {/* 思想の流れを軽く見せる */}
      <section className="mb-6 border rounded-2xl px-4 py-4 bg-white">
        <p className="text-xs text-gray-400 mb-3">この本棚の遊び方</p>

        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="inline-flex items-center justify-center bg-purple-700 text-white px-3 py-1.5 rounded-full">
            本キャスごっこ ＋
          </span>
          <span className="text-gray-400">→</span>
          <span className="inline-flex items-center justify-center bg-gray-800 text-white px-3 py-1.5 rounded-full">
            ぐっとハッとメモ ＋
          </span>
          <span className="text-gray-400">→</span>
          <span className="inline-flex items-center justify-center border border-blue-600 text-blue-600 px-3 py-1.5 rounded-full">
            帯作りごっこ ＋
          </span>
        </div>

        <p className="text-xs text-gray-500 mt-3">
          遊ぶ → 感じる → 伝える
        </p>
      </section>

      <div className="space-y-4">
        {books.length === 0 && (
          <p className="text-gray-500 text-sm">
            まだ本が登録されていません。
          </p>
        )}

        {books.map((book) => (
          <Link
            key={book.id}
            href={`/books/${book.id}`}
            className="block border rounded-2xl px-5 py-4 hover:bg-gray-50 transition"
          >
            <div className="text-xl font-bold">
              {book.title ?? 'タイトルなし'}
            </div>

            <div className="text-sm text-gray-500 mt-1">
              {book.author ?? '著者不明'}
            </div>

            {/* 軽い思想ラベル */}
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="inline-flex items-center justify-center bg-purple-700 text-white text-xs px-3 py-1 rounded-full">
                本キャスごっこ ＋
              </span>

              <span className="inline-flex items-center justify-center bg-gray-800 text-white text-xs px-3 py-1 rounded-full">
                ぐっとハッとメモ ＋
              </span>

              <span className="inline-flex items-center justify-center border border-blue-600 text-blue-600 text-xs px-3 py-1 rounded-full">
                帯作りごっこ ＋
              </span>
            </div>
          </Link>
        ))}
      </div>
    </main>
  )
}