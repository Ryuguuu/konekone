export const dynamic = "force-dynamic";

import { prisma } from "@/lib/db";
import ArticleCard from "@/components/articles/ArticleCard";
import Link from "next/link";
import { BookOpen, PlusCircle } from "lucide-react";

interface Props {
  searchParams: Promise<{ categoryId?: string; tag?: string; page?: string }>;
}

export default async function ArticlesPage({ searchParams }: Props) {
  const params = await searchParams;
  const { categoryId, tag } = params;
  const page = parseInt(params.page || "1");
  const limit = 12;
  const skip = (page - 1) * limit;

  const where = {
    published: true,
    ...(categoryId ? { categoryId } : {}),
    ...(tag ? { tags: { some: { tag: { name: tag } } } } : {}),
  };

  const [articles, total, categories, currentCategory] = await Promise.all([
    prisma.article.findMany({
      where,
      include: {
        author: { select: { id: true, name: true, avatar: true } },
        category: true,
        tags: { include: { tag: true } },
        _count: { select: { likes: true, comments: true } },
      },
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.article.count({ where }),
    prisma.category.findMany({
      include: { _count: { select: { articles: true } } },
      orderBy: { name: "asc" },
    }),
    categoryId ? prisma.category.findUnique({ where: { id: categoryId } }) : null,
  ]);

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="space-y-6">
      {/* ページヘッダー */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-teal-600" />
            {currentCategory ? `${currentCategory.icon} ${currentCategory.name}` : tag ? `#${tag}` : "ナレッジ一覧"}
          </h1>
          <p className="text-gray-500 text-sm mt-1">{total}件のナレッジ</p>
        </div>
        <Link
          href="/articles/new"
          className="flex items-center gap-2 px-4 py-2.5 bg-teal-600 text-white rounded-xl text-sm font-semibold hover:bg-teal-700 transition-colors shadow-sm"
        >
          <PlusCircle className="w-4 h-4" />
          投稿する
        </Link>
      </div>

      <div className="flex gap-6">
        {/* サイドバー：カテゴリフィルター */}
        <aside className="hidden lg:block w-56 flex-shrink-0">
          <div className="bg-white rounded-2xl border border-gray-200 p-4 sticky top-20">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">カテゴリで絞り込む</h3>
            <div className="space-y-1">
              <Link
                href="/articles"
                className={`block px-3 py-2 rounded-xl text-sm transition-colors ${!categoryId && !tag ? "bg-teal-600 text-white font-medium" : "text-gray-600 hover:bg-gray-100"}`}
              >
                すべて ({total})
              </Link>
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/articles?categoryId=${cat.id}`}
                  className={`flex items-center justify-between px-3 py-2 rounded-xl text-sm transition-colors ${
                    categoryId === cat.id ? "bg-teal-600 text-white font-medium" : "text-gray-600 hover:bg-gray-100"
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    <span>{cat.icon}</span>
                    {cat.name}
                  </span>
                  <span className={`text-xs ${categoryId === cat.id ? "text-teal-100" : "text-gray-400"}`}>
                    {cat._count.articles}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </aside>

        {/* 記事一覧 */}
        <div className="flex-1 min-w-0">
          {articles.length === 0 ? (
            <div className="bg-white rounded-2xl border border-dashed border-gray-300 p-16 text-center">
              <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 mb-4">ナレッジがまだありません</p>
              <Link href="/articles/new" className="inline-flex items-center gap-2 px-4 py-2 bg-teal-600 text-white rounded-xl text-sm font-medium hover:bg-teal-700 transition-colors">
                <PlusCircle className="w-4 h-4" />
                最初のナレッジを投稿する
              </Link>
            </div>
          ) : (
            <>
              <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {articles.map((article) => (
                  <ArticleCard
                    key={article.id}
                    article={{ ...article, createdAt: article.createdAt.toISOString() }}
                  />
                ))}
              </div>

              {/* ページネーション */}
              {totalPages > 1 && (
                <div className="flex justify-center gap-2 mt-8">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                    <Link
                      key={p}
                      href={`/articles?${new URLSearchParams({ ...(categoryId ? { categoryId } : {}), ...(tag ? { tag } : {}), page: String(p) })}`}
                      className={`w-10 h-10 flex items-center justify-center rounded-xl text-sm font-medium transition-colors ${
                        p === page ? "bg-teal-600 text-white" : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
                      }`}
                    >
                      {p}
                    </Link>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
