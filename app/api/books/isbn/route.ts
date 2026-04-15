import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const isbn = request.nextUrl.searchParams.get('isbn')?.trim()

  if (!isbn) {
    return NextResponse.json(
      { error: 'ISBNが指定されていません。' },
      { status: 400 }
    )
  }

  const url = `https://www.googleapis.com/books/v1/volumes?q=isbn:${encodeURIComponent(isbn)}`

  try {
    const res = await fetch(url, {
      cache: 'no-store',
    })

    const text = await res.text()

    if (!res.ok) {
      return NextResponse.json(
        {
          error: 'Google Books API の取得に失敗しました。',
          status: res.status,
          statusText: res.statusText,
          body: text,
          url,
        },
        { status: 500 }
      )
    }

    const data = JSON.parse(text)

    if (!data.items || data.items.length === 0) {
      return NextResponse.json(
        {
          error: 'ISBNで本情報を取得できませんでした。',
          url,
        },
        { status: 404 }
      )
    }

    const info = data.items[0]?.volumeInfo ?? {}

    return NextResponse.json({
      title: info.title ?? '',
      author: Array.isArray(info.authors) ? info.authors.join(' / ') : '',
      total_pages: info.pageCount ?? null,
      isbn,
      url,
    })
  } catch (error) {
    return NextResponse.json(
      {
        error: 'ISBN検索中に例外が発生しました。',
        detail: error instanceof Error ? error.message : String(error),
        url,
      },
      { status: 500 }
    )
  }
}