export const dynamic = "force-dynamic";

import { prisma } from "@/lib/db";
import Link from "next/link";
import { Tag, BookOpen } from "lucide-react";

export default async function CategoriesPage() {
  const categories = await prisma.category.findMany({
    include: {
      _count: { select: { articles: true } },
      articles: {
        where: { published: true },
        select: { id: true, title: true, views: true },
        orderBy: { views: "desc" },
        take: 3,
      },
    },
    orderBy: { name: "asc" },
  });

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <Tag className="w-6 h-6 text-teal-600" />
          カテゴリ一覧
        </h1>
        <p className="text-gray-500 text-sm mt-1">
          知りたい分野のカテゴリを選んでナレッジを探しましょう
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {categories.map((category) => (
          <div key={category.id} className="bg-white rounded-2xl border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
            {/* カテゴリヘッダー */}
            <div
              className="px-5 py-4"
              style={{ backgroundColor: category.color + "15", borderBottom: `2px solid ${category.color}30` }}
            >
              <div className="flex items-center gap-2 mb-2">
                <span className="text-2xl">{category.icon}</span>
                <div>
                  <h2 className="font-bold text-gray-900">{category.name}</h2>
                  <p className="text-xs" style={{ color: category.color }}>
                    {category._count.articles}件のナレッジ
                  </p>
                </div>
              </div>
              {category.description && (
                <p className="text-sm text-gray-600">{category.description}</p>
              )}
            </div>

            {/* 人気記事プレビュー */}
            <div className="p-4">
              {category.articles.length > 0 ? (
                <div className="space-y-2">
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">人気の記事</p>
                  {category.articles.map((article) => (
                    <Link
                      key={article.id}
                      href={`/articles/${article.id}`}
                      className="block text-sm text-gray-700 hover:text-teal-600 transition-colors truncate"
                    >
                      · {article.title}
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-400">まだ記事がありません</p>
              )}

              <Link
                href={`/articles?categoryId=${category.id}`}
                className="mt-4 flex items-center justify-center gap-1.5 w-full py-2 rounded-xl text-sm font-medium transition-colors"
                style={{
                  backgroundColor: category.color + "15",
                  color: category.color,
                }}
              >
                <BookOpen className="w-3.5 h-3.5" />
                すべて見る
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
