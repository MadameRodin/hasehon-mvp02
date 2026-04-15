import Link from "next/link";
import { supabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

type AltitudeDetail = {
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
  description: string | null;
  timeline_label: string | null;
};

type PersonLink = {
  role_label: string | null;
  person_name: string | null;
};

type AltitudeLink = {
  id: string;
  category: "read" | "watch" | "listen";
  title: string;
  description: string | null;
  url: string | null;
  is_official: boolean;
  sort_order: number;
};

type Props = {
  params: Promise<{ id: string }>;
};

function formatAltitude(m: number): string {
  if (m < 1) return `${Math.round(m * 100)}cm`;
  if (m < 1000) return Number.isInteger(m) ? `${m}m` : `${m.toFixed(2)}m`;
  return `${(m / 1000).toFixed(1)}km`;
}

function formatCategory(category: AltitudeDetail["category"]): string {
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

function formatLocation(row: {
  country: string;
  region: string | null;
  city: string | null;
  area: string | null;
}): string {
  return [row.country, row.region, row.city, row.area]
    .filter(Boolean)
    .join(" / ");
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <h2 className="text-sm font-semibold text-gray-500">{children}</h2>;
}

function LinkSection({
  title,
  items,
}: {
  title: string;
  items: AltitudeLink[];
}) {
  if (items.length === 0) return null;

  return (
    <section>
      <SectionTitle>{title}</SectionTitle>
      <div className="mt-3 space-y-3">
        {items.map((item) => {
          const content = (
            <div className="rounded-xl border border-gray-100 bg-gray-50 px-4 py-3">
              <p className="text-base font-medium text-gray-900">
                {item.title}
              </p>
              {item.description && (
                <p className="text-sm text-gray-600 mt-1">
                  {item.description}
                </p>
              )}
            </div>
          );

          if (item.url) {
            return (
              <a
                key={item.id}
                href={item.url}
                target="_blank"
                rel="noreferrer"
                className="block"
              >
                {content}
              </a>
            );
          }

          return <div key={item.id}>{content}</div>;
        })}
      </div>
    </section>
  );
}

export default async function AltitudeDetailPage({ params }: Props) {
  const { id } = await params;

  const { data: detail, error: detailError } = await supabase
    .from("altitude_masters")
    .select(`
      id,
      name,
      name_en,
      category,
      altitude_m,
      country,
      region,
      city,
      area,
      description,
      timeline_label
    `)
    .eq("id", id)
    .single();

  const { data: personData, error: personError } = await supabase
    .from("altitude_master_persons")
    .select(`
      role_label,
      sort_order,
      altitude_persons (
        name
      )
    `)
    .eq("altitude_master_id", id)
    .order("sort_order", { ascending: true });

  const { data: linkData, error: linkError } = await supabase
    .from("altitude_links")
    .select(`
      id,
      category,
      title,
      description,
      url,
      is_official,
      sort_order
    `)
    .eq("altitude_master_id", id)
    .order("is_official", { ascending: false })
    .order("sort_order", { ascending: true });

  if (detailError || !detail || personError || linkError) {
    return (
      <main className="max-w-3xl mx-auto px-4 py-8">
        <Link href="/altitude" className="text-sm text-gray-500 hover:underline">
          ← 一覧へ戻る
        </Link>

        <h1 className="text-2xl font-bold mt-6 mb-4">
          知界高度詳細
        </h1>

        <p className="text-sm text-red-600">
          データの取得に失敗しました。
        </p>

        <p className="text-xs text-gray-500 mt-2">
          id: {id}
        </p>
      </main>
    );
  }

  const personLinks: PersonLink[] =
    personData?.map((item: any) => ({
      role_label: item.role_label as string | null,
      person_name: item.altitude_persons?.name as string | null,
    })) ?? [];

  const links = (linkData ?? []) as AltitudeLink[];

  const readLinks = links.filter((item) => item.category === "read");
  const watchLinks = links.filter((item) => item.category === "watch");
  const listenLinks = links.filter((item) => item.category === "listen");

  return (
    <main className="max-w-3xl mx-auto px-4 py-8">
      <Link href="/altitude" className="text-sm text-gray-500 hover:underline">
        ← 一覧へ戻る
      </Link>

      <div className="mt-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              {detail.name}
            </h1>

            {detail.name_en && (
              <p className="text-sm text-gray-500 mt-2">
                {detail.name_en}
              </p>
            )}
          </div>

          <div className="text-right">
            <p className="text-2xl font-bold text-gray-900">
              {formatAltitude(detail.altitude_m)}
            </p>

            <p className="text-sm text-gray-500 mt-1">
              {formatCategory(detail.category)}
            </p>
          </div>
        </div>

        <div className="mt-8 space-y-6">

          <section>
            <SectionTitle>場所</SectionTitle>
            <p className="text-base text-gray-900 mt-2">
              {formatLocation(detail)}
            </p>
          </section>

          {detail.timeline_label && (
            <section>
              <SectionTitle>いつ</SectionTitle>
              <p className="text-base text-gray-900 mt-2">
                {detail.timeline_label}
              </p>
            </section>
          )}

          {detail.description && (
            <section>
              <SectionTitle>概要</SectionTitle>
              <p className="text-base text-gray-900 mt-2 leading-7">
                {detail.description}
              </p>
            </section>
          )}

          {personLinks.length > 0 && (
            <section>
              <SectionTitle>関連人物</SectionTitle>
              <div className="mt-3 space-y-2">
                {personLinks.map((person, index) => (
                  <div
                    key={`${person.person_name}-${index}`}
                    className="rounded-xl border border-gray-100 bg-gray-50 px-4 py-3"
                  >
                    <p className="text-base text-gray-900">
                      {person.person_name}
                      {person.role_label
                        ? `（${person.role_label}）`
                        : ""}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {(readLinks.length > 0 ||
            watchLinks.length > 0 ||
            listenLinks.length > 0) && (
            <div className="border-t border-gray-100 pt-6 space-y-6">
              <LinkSection title="読む" items={readLinks} />
              <LinkSection title="観る" items={watchLinks} />
              <LinkSection title="聴く" items={listenLinks} />
            </div>
          )}

          <div className="border-t border-gray-100 pt-6">
            <p className="text-sm text-gray-600 mb-3">
              おすすめを教えてね
            </p>

            <Link
              href={`/altitude/${id}/post`}
              className="inline-flex items-center rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
            >
              投稿する
            </Link>
          </div>

        </div>
      </div>
    </main>
  );
}