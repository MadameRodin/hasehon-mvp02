import Link from "next/link";
import { supabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

type AltitudeMaster = {
  id: string;
  name: string;
  name_en: string | null;
  category:
    | "building_japan"
    | "building_world"
    | "nature"
    | "plant"
    | "vehicle"
    | "creature"
    | "space"
    | "celestial";
  altitude_m: number;
  country: string;
  region: string | null;
  city: string | null;
  area: string | null;
  timeline_label: string | null;
};

type UserBookRow = {
  current_page: number | null;
  status: string | null;
  books: {
    total_pages: number | null;
  } | null;
};

function formatAltitude(m: number): string {
  if (m < 1) return `${Math.round(m * 100)}cm`;
  if (m < 1000) return Number.isInteger(m) ? `${m}m` : `${m.toFixed(2)}m`;
  return `${(m / 1000).toFixed(1)}km`;
}

function formatDiff(m: number): string {
  if (m < 1) return `${Math.round(m * 100)}cm`;
  if (m < 100) return `${Math.round(m)}m`;
  return `${m.toFixed(2)}m`;
}

function formatCategory(category: AltitudeMaster["category"]): string {
  switch (category) {
    case "building_japan":
      return "建築（日本）";
    case "building_world":
      return "建築（世界）";
    case "nature":
      return "自然";
    case "plant":
      return "植物";
    case "vehicle":
      return "乗り物";
    case "creature":
      return "生き物";
    case "space":
      return "宇宙開発";
    case "celestial":
      return "天体";
    default:
      return category;
  }
}

function formatLocation(item: AltitudeMaster): string {
  return [item.country, item.region, item.city, item.area]
    .filter(Boolean)
    .join(" / ");
}

function calcReadPages(row: UserBookRow): number {
  const currentPage = row.current_page ?? 0;
  const totalPages = row.books?.total_pages ?? 0;
  const status = row.status ?? "";

  if (currentPage > 0) return currentPage;
  if (status === "読了" && totalPages > 0) return totalPages;

  return 0;
}

function buildCurrentText(current: AltitudeMaster | null): string {
  if (!current) return "今、地図の入口";
  return `今、${current.name}の高さ`;
}

function buildNextText(currentM: number, next: AltitudeMaster | null): string {
  if (!next) return "次の目的地はまだありません";
  const diff = next.altitude_m - currentM;
  return `あと${formatDiff(diff)}で${next.name}`;
}

export default async function AltitudePage() {
  const { data: userBooks } = await supabase
    .from("user_books")
    .select(`
      current_page,
      status,
      books (
        total_pages
      )
    `);

  const { data: masters } = await supabase
    .from("altitude_masters")
    .select(
      "id, name, name_en, category, altitude_m, country, region, city, area, timeline_label"
    )
    .order("altitude_m", { ascending: true });

  const items = (masters ?? []) as AltitudeMaster[];
  const readingRows = (userBooks ?? []) as UserBookRow[];

  const totalPages = readingRows.reduce(
    (sum, row) => sum + calcReadPages(row),
    0
  );

  const currentAltitudeM = totalPages * 0.001;

  const currentMarker =
    [...items].reverse().find((item) => item.altitude_m <= currentAltitudeM) ?? null;

  const nextMarker =
    items.find((item) => item.altitude_m > currentAltitudeM) ?? null;

  const actualIndex = currentMarker
    ? items.findIndex((item) => item.id === currentMarker.id)
    : -1;

  const focusIndex = actualIndex >= 0 ? actualIndex : 0;

  const start = Math.max(focusIndex - 2, 0);
  const end = Math.min(start + 5, items.length);

  const windowItems = items.slice(start, end);
  const visibleItems = [...windowItems].reverse();

  return (
    <main className="max-w-3xl mx-auto px-4 py-8">

      {/* 👇 本一覧へ戻る */}
      <div className="mb-6">
        <Link
          href="/"
          className="inline-flex items-center rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
        >
          本一覧へ戻る
        </Link>
      </div>

      {/* 現在地 */}
      <div className="mb-8 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <p className="text-sm text-gray-500 mb-2">現在地</p>
        <h1 className="text-2xl font-bold text-gray-900">
          {buildCurrentText(currentMarker)}
        </h1>

        <div className="mt-4 space-y-1">
          <p className="text-base text-gray-700">
            累計 {formatAltitude(currentAltitudeM)}
          </p>
          <p className="text-sm text-gray-500">
            {totalPages}ページ読了分
          </p>
          <p className="text-sm text-gray-700 mt-2">
            {buildNextText(currentAltitudeM, nextMarker)}
          </p>
        </div>
      </div>

      {/* タイトル */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold">知界高度マップ</h2>
        <p className="text-sm text-gray-500 mt-2">
          高さ順に、知界高度マスターを見られる一覧です。
        </p>
      </div>

      {/* 一覧（5件） */}
      <div className="space-y-4">
        {visibleItems.map((item) => {
          const reached = currentAltitudeM >= item.altitude_m;
          const isCurrent = item.id === currentMarker?.id;
          const isNext = nextMarker ? item.id === nextMarker.id : false;

          return (
            <div key={item.id} className="relative">

              {isCurrent && (
                <div className="mb-2">
                  <span className="inline-flex items-center gap-1 rounded-full border border-gray-300 bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-700">
                    👤 今ここ
                  </span>
                </div>
              )}

              <Link
                href={`/altitude/${item.id}`}
                className={[
                  "relative block rounded-2xl border p-4 shadow-sm transition",
                  isCurrent
                    ? "border-gray-400 bg-gray-50"
                    : isNext
                    ? "border-blue-300 bg-blue-50 shadow-md"
                    : "border-gray-200 bg-white",
                  reached ? "opacity-60" : "",
                ].join(" ")}
              >
                {isCurrent && (
                  <div className="absolute left-0 top-4 bottom-4 w-1 rounded-r-full bg-gray-500" />
                )}

                <div className="flex items-start justify-between gap-4 pl-2">
                  <div>
                    <h3
                      className={[
                        "text-lg text-gray-900",
                        !reached ? "font-bold" : "font-semibold",
                      ].join(" ")}
                    >
                      {item.name}
                    </h3>

                    <p className="text-sm text-gray-500 mt-1">
                      {formatCategory(item.category)}
                    </p>

                    <p className="text-sm text-gray-700 mt-2">
                      {formatLocation(item)}
                    </p>

                    {item.timeline_label && (
                      <p className="text-sm text-gray-500 mt-1">
                        {item.timeline_label}
                      </p>
                    )}

                    <p
                      className={[
                        "text-sm mt-2",
                        isNext
                          ? "text-blue-700 font-semibold"
                          : "text-gray-600",
                      ].join(" ")}
                    >
                      {reached
                        ? "到達済み"
                        : `あと${formatDiff(
                            item.altitude_m - currentAltitudeM
                          )}`}
                    </p>
                  </div>

                  <div className="text-right">
                    <p
                      className={[
                        "text-lg",
                        !reached
                          ? "font-bold text-gray-900"
                          : "font-semibold text-gray-800",
                        isNext ? "text-blue-700" : "",
                      ].join(" ")}
                    >
                      {formatAltitude(item.altitude_m)}
                    </p>
                  </div>
                </div>
              </Link>
            </div>
          );
        })}
      </div>

      {/* ALLへ */}
      <div className="mt-8">
        <Link
          href="/altitude/all"
          className="inline-flex items-center rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
        >
          もっと高い世界を見る
        </Link>
      </div>

    </main>
  );
}