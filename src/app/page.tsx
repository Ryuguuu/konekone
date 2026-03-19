export const dynamic = "force-dynamic";

import Link from "next/link";
import { prisma } from "@/lib/db";
import ArticleCard from "@/components/articles/ArticleCard";
import { BookOpen, MessageCircle, TrendingUp, Users, PlusCircle, ArrowRight, Sparkles } from "lucide-react";

async function getStats() {
  const [articleCount, categoryCount] = await Promise.all([
    prisma.article.count({ where: { published: true } }),
    prisma.category.count(),
  ]);
  return { articleCount, categoryCount };
}

async function getLatestArticles() {
  return prisma.article.findMany({
    where: { published: true },
    include: {
      author: { select: { id: true, name: true, avatar: true } },
      category: true,
      tags: { include: { tag: true } },
      _count: { select: { likes: true, comments: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 6,
  });
}

async function getPopularArticles() {
  return prisma.article.findMany({
    where: { published: true },
    include: {
      author: { select: { id: true, name: true, avatar: true } },
      category: true,
      tags: { include: { tag: true } },
      _count: { select: { likes: true, comments: true } },
    },
    orderBy: { views: "desc" },
    take: 3,
  });
}

async function getCategories() {
  return prisma.category.findMany({
    include: { _count: { select: { articles: true } } },
    orderBy: { name: "asc" },
  });
}

export default async function HomePage() {
  const [stats, latestArticles, popularArticles, categories] = await Promise.all([
    getStats(),
    getLatestArticles(),
    getPopularArticles(),
    getCategories(),
  ]);

  return (
    <div className="space-y-10">
      {/* ヒーローセクション */}
      <section className="relative overflow-hidden bg-gradient-to-br from-teal-600 via-teal-500 to-emerald-500 rounded-3xl px-8 py-12 text-white shadow-xl">
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="w-5 h-5 text-teal-200" />
            <span className="text-teal-100 text-sm font-medium">社内ナレッジ共有サービス</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold mb-3 leading-tight">
            つくる楽園
          </h1>
          <p className="text-teal-100 text-base sm:text-lg max-w-xl leading-relaxed mb-8">
            「こねこね」は社内の経験・知識を蓄積・共有するサービスです。
            AIチャットで、積み重ねられた知識をいつでも引き出せます。
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/chat"
              className="flex items-center gap-2 px-5 py-3 bg-white text-teal-700 rounded-xl font-semibold hover:bg-teal-50 transition-colors shadow-sm text-sm sm:text-base"
            >
              <MessageCircle className="w-5 h-5" />
              AIに質問する
            </Link>
            <Link
              href="/articles/new"
              className="flex items-center gap-2 px-5 py-3 bg-teal-700 text-white rounded-xl font-semibold hover:bg-teal-800 transition-colors border border-teal-400 text-sm sm:text-base"
            >
              <PlusCircle className="w-5 h-5" />
              ナレッジを投稿
            </Link>
          </div>
        </div>
        {/* 装飾 */}
        <div className="absolute right-0 top-0 w-64 h-64 bg-white opacity-5 rounded-full -translate-y-16 translate-x-16" />
        <div className="absolute right-24 bottom-0 w-40 h-40 bg-white opacity-5 rounded-full translate-y-10" />
      </section>

      {/* 統計 */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { icon: BookOpen, label: "ナレッジ記事", value: stats.articleCount, unit: "件", color: "text-teal-600 bg-teal-50" },
          { icon: Users, label: "カテゴリ", value: categories.length, unit: "種類", color: "text-blue-600 bg-blue-50" },
          { icon: TrendingUp, label: "閲覧数合計", value: latestArticles.reduce((s, a) => s + a.views, 0), unit: "回", color: "text-purple-600 bg-purple-50" },
          { icon: MessageCircle, label: "AIチャット", value: "24時間", unit: "対応", color: "text-orange-600 bg-orange-50" },
        ].map(({ icon: Icon, label, value, unit, color }) => (
          <div key={label} className="bg-white rounded-2xl border border-gray-200 p-4 flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}>
              <Icon className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-gray-500">{label}</p>
              <p className="text-xl font-bold text-gray-900">
                {value}
                <span className="text-sm font-normal text-gray-500 ml-0.5">{unit}</span>
              </p>
            </div>
          </div>
        ))}
      </section>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* メインコンテンツ */}
        <div className="lg:col-span-2 space-y-8">
          {/* 最新のナレッジ */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-teal-600" />
                最新のナレッジ
              </h2>
              <Link href="/articles" className="flex items-center gap-1 text-sm text-teal-600 hover:text-teal-800 font-medium">
                すべて見る <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            {latestArticles.length === 0 ? (
              <div className="bg-white rounded-2xl border border-dashed border-gray-300 p-12 text-center">
                <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500 mb-4">まだナレッジが登録されていません</p>
                <Link href="/articles/new" className="inline-flex items-center gap-2 px-4 py-2 bg-teal-600 text-white rounded-xl text-sm font-medium hover:bg-teal-700 transition-colors">
                  <PlusCircle className="w-4 h-4" />
                  最初のナレッジを投稿する
                </Link>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 gap-4">
                {latestArticles.map((article) => (
                  <ArticleCard
                    key={article.id}
                    article={{
                      ...article,
                      createdAt: article.createdAt.toISOString(),
                    }}
                  />
                ))}
              </div>
            )}
          </section>
        </div>

        {/* サイドバー */}
        <div className="space-y-6">
          {/* AIチャット誘導 */}
          <div className="bg-gradient-to-br from-teal-50 to-emerald-50 border border-teal-200 rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 bg-teal-600 rounded-xl flex items-center justify-center">
                <MessageCircle className="w-4 h-4 text-white" />
              </div>
              <h3 className="font-bold text-gray-900">AIに質問しよう</h3>
            </div>
            <p className="text-sm text-gray-600 leading-relaxed mb-4">
              分からないことは何でもAIに聞いてください。社内のナレッジを元に、丁寧に答えます。
            </p>
            <Link
              href="/chat"
              className="block w-full text-center py-2.5 bg-teal-600 text-white rounded-xl text-sm font-semibold hover:bg-teal-700 transition-colors"
            >
              チャットを始める
            </Link>
          </div>

          {/* カテゴリ一覧 */}
          <div className="bg-white rounded-2xl border border-gray-200 p-5">
            <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
              <span>カテゴリ</span>
            </h3>
            <div className="space-y-2">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/articles?categoryId=${cat.id}`}
                  className="flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-gray-50 transition-colors group"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-base">{cat.icon}</span>
                    <span className="text-sm font-medium text-gray-700 group-hover:text-teal-600 transition-colors">
                      {cat.name}
                    </span>
                  </div>
                  <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
                    {cat._count.articles}
                  </span>
                </Link>
              ))}
            </div>
            <Link
              href="/categories"
              className="block text-center text-sm text-teal-600 hover:text-teal-800 mt-3 pt-3 border-t border-gray-100 font-medium"
            >
              すべてのカテゴリ →
            </Link>
          </div>

          {/* 人気のナレッジ */}
          {popularArticles.length > 0 && (
            <div className="bg-white rounded-2xl border border-gray-200 p-5">
              <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-orange-500" />
                よく読まれています
              </h3>
              <div className="space-y-3">
                {popularArticles.map((article, idx) => (
                  <Link
                    key={article.id}
                    href={`/articles/${article.id}`}
                    className="flex items-start gap-3 group"
                  >
                    <span className="text-2xl font-extrabold text-gray-200 leading-none mt-0.5 w-6 text-center">
                      {idx + 1}
                    </span>
                    <div>
                      <p className="text-sm font-medium text-gray-700 group-hover:text-teal-600 transition-colors line-clamp-2">
                        {article.title}
                      </p>
                      <p className="text-xs text-gray-400 mt-0.5">{article.views} 回閲覧</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
