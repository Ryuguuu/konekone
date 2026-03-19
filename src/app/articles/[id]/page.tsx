export const dynamic = "force-dynamic";

import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Eye, Heart, MessageCircle, Clock, ArrowLeft, User, PlusCircle } from "lucide-react";
import LikeButton from "./LikeButton";
import CommentSection from "./CommentSection";

interface Props {
  params: Promise<{ id: string }>;
}

function formatDate(date: Date): string {
  return date.toLocaleDateString("ja-JP", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function renderMarkdown(content: string): string {
  return content
    .replace(/^### (.+)$/gm, '<h3>$1</h3>')
    .replace(/^## (.+)$/gm, '<h2>$1</h2>')
    .replace(/^# (.+)$/gm, '<h1>$1</h1>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/```[\s\S]*?```/g, (match) => {
      const code = match.replace(/```\w*\n?/, '').replace(/```$/, '');
      return `<pre><code>${code.trim()}</code></pre>`;
    })
    .replace(/^\| (.+) \|$/gm, (match) => {
      const cells = match.split('|').filter(c => c.trim());
      const isHeader = false;
      return `<tr>${cells.map(c => `<td>${c.trim()}</td>`).join('')}</tr>`;
    })
    .replace(/^> (.+)$/gm, '<blockquote>$1</blockquote>')
    .replace(/^---$/gm, '<hr />')
    .replace(/^- (.+)$/gm, '<li>$1</li>')
    .replace(/^\d+\. (.+)$/gm, '<li>$1</li>')
    .replace(/(<li>.*<\/li>\n?)+/g, (match) => `<ul>${match}</ul>`)
    .replace(/^(?!<[h|u|l|b|p|h|i|c|t|d|s])(.+)$/gm, (match) => {
      if (match.trim() === '') return '';
      return `<p>${match}</p>`;
    })
    .replace(/\n{3,}/g, '\n\n');
}

export default async function ArticlePage({ params }: Props) {
  const { id } = await params;

  const article = await prisma.article.findUnique({
    where: { id },
    include: {
      author: { select: { id: true, name: true, avatar: true, bio: true } },
      category: true,
      tags: { include: { tag: true } },
      comments: {
        include: { author: { select: { id: true, name: true, avatar: true } } },
        orderBy: { createdAt: "desc" },
      },
      _count: { select: { likes: true, comments: true } },
    },
  });

  if (!article) notFound();

  // ビューを更新
  await prisma.article.update({
    where: { id },
    data: { views: { increment: 1 } },
  });

  const relatedArticles = await prisma.article.findMany({
    where: {
      published: true,
      id: { not: id },
      categoryId: article.categoryId || undefined,
    },
    select: { id: true, title: true, views: true },
    take: 4,
  });

  return (
    <div className="max-w-4xl mx-auto">
      {/* 戻るボタン */}
      <Link
        href="/articles"
        className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-teal-600 mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        ナレッジ一覧に戻る
      </Link>

      <article className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
        {/* ヘッダー */}
        <div className="p-6 sm:p-8 border-b border-gray-100">
          {/* カテゴリ */}
          {article.category && (
            <Link
              href={`/articles?categoryId=${article.category.id}`}
              className="inline-flex items-center gap-1.5 mb-4 text-sm font-medium px-3 py-1 rounded-full"
              style={{
                backgroundColor: article.category.color + "20",
                color: article.category.color,
              }}
            >
              <span>{article.category.icon}</span>
              {article.category.name}
            </Link>
          )}

          {/* タイトル */}
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 leading-tight mb-4">
            {article.title}
          </h1>

          {/* タグ */}
          {article.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-5">
              {article.tags.map(({ tag }) => (
                <Link
                  key={tag.id}
                  href={`/articles?tag=${tag.name}`}
                  className="text-sm px-3 py-1 bg-gray-100 text-gray-600 rounded-full hover:bg-teal-100 hover:text-teal-700 transition-colors"
                >
                  #{tag.name}
                </Link>
              ))}
            </div>
          )}

          {/* メタ情報 */}
          <div className="flex flex-wrap items-center justify-between gap-4 text-sm text-gray-500">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-teal-100 rounded-full flex items-center justify-center text-sm font-bold text-teal-700">
                {article.author.name.charAt(0)}
              </div>
              <div>
                <p className="font-medium text-gray-700">{article.author.name}</p>
                <p className="text-xs flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {formatDate(article.createdAt)}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <span className="flex items-center gap-1">
                <Eye className="w-4 h-4" />
                {article.views} 回閲覧
              </span>
              <span className="flex items-center gap-1">
                <Heart className="w-4 h-4" />
                {article._count.likes} いいね
              </span>
              <span className="flex items-center gap-1">
                <MessageCircle className="w-4 h-4" />
                {article._count.comments} コメント
              </span>
            </div>
          </div>
        </div>

        {/* 本文 */}
        <div className="p-6 sm:p-8">
          <div
            className="prose max-w-none"
            dangerouslySetInnerHTML={{ __html: renderMarkdown(article.content) }}
          />
        </div>

        {/* アクションエリア */}
        <div className="px-6 sm:px-8 py-4 border-t border-gray-100 bg-gray-50 flex items-center justify-between">
          <LikeButton articleId={article.id} likeCount={article._count.likes} />
          <Link
            href={`/articles/${article.id}/edit`}
            className="text-sm text-gray-500 hover:text-teal-600 transition-colors"
          >
            編集する
          </Link>
        </div>
      </article>

      {/* コメントセクション */}
      <div className="mt-6">
        <CommentSection
          articleId={article.id}
          comments={article.comments.map(c => ({
            ...c,
            createdAt: c.createdAt.toISOString(),
          }))}
        />
      </div>

      {/* 関連記事 */}
      {relatedArticles.length > 0 && (
        <div className="mt-8 bg-white rounded-2xl border border-gray-200 p-6">
          <h2 className="text-base font-bold text-gray-900 mb-4 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-teal-600" />
            同じカテゴリの記事
          </h2>
          <div className="space-y-3">
            {relatedArticles.map((a) => (
              <Link
                key={a.id}
                href={`/articles/${a.id}`}
                className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 transition-colors group"
              >
                <span className="text-sm font-medium text-gray-700 group-hover:text-teal-600 transition-colors">
                  {a.title}
                </span>
                <span className="text-xs text-gray-400 flex items-center gap-1 flex-shrink-0 ml-4">
                  <Eye className="w-3 h-3" />
                  {a.views}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// BookOpen import fix
function BookOpen(props: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
      <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
    </svg>
  );
}
