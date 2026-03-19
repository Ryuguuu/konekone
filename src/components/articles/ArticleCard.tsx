"use client";

import Link from "next/link";
import { Eye, Heart, MessageCircle, Clock } from "lucide-react";

interface Tag {
  tag: { id: string; name: string };
}

interface Article {
  id: string;
  title: string;
  summary: string | null;
  content: string;
  views: number;
  createdAt: string;
  author: { id: string; name: string; avatar: string | null };
  category: { id: string; name: string; color: string; icon: string } | null;
  tags: Tag[];
  _count: { likes: number; comments: number };
}

interface ArticleCardProps {
  article: Article;
  compact?: boolean;
}

function timeAgo(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 60) return `${minutes}分前`;
  if (hours < 24) return `${hours}時間前`;
  if (days < 30) return `${days}日前`;
  return date.toLocaleDateString("ja-JP");
}

export default function ArticleCard({ article, compact = false }: ArticleCardProps) {
  return (
    <Link href={`/articles/${article.id}`}>
      <div className="bg-white rounded-2xl border border-gray-200 p-5 hover:shadow-md hover:border-teal-300 transition-all duration-200 cursor-pointer h-full">
        {/* カテゴリバッジ */}
        {article.category && (
          <div className="flex items-center gap-1.5 mb-3">
            <span className="text-sm">{article.category.icon}</span>
            <span
              className="text-xs font-medium px-2 py-0.5 rounded-full"
              style={{
                backgroundColor: article.category.color + "20",
                color: article.category.color,
              }}
            >
              {article.category.name}
            </span>
          </div>
        )}

        {/* タイトル */}
        <h3 className={`font-bold text-gray-900 leading-snug mb-2 line-clamp-2 ${compact ? "text-base" : "text-lg"}`}>
          {article.title}
        </h3>

        {/* サマリー */}
        {!compact && (
          <p className="text-gray-500 text-sm leading-relaxed line-clamp-2 mb-3">
            {article.summary || article.content.slice(0, 100)}
          </p>
        )}

        {/* タグ */}
        {article.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {article.tags.slice(0, 3).map(({ tag }) => (
              <span
                key={tag.id}
                className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full"
              >
                #{tag.name}
              </span>
            ))}
          </div>
        )}

        {/* フッター */}
        <div className="flex items-center justify-between mt-auto pt-3 border-t border-gray-100">
          <div className="flex items-center gap-1.5">
            <div className="w-6 h-6 bg-teal-100 rounded-full flex items-center justify-center text-xs font-bold text-teal-700">
              {article.author.name.charAt(0)}
            </div>
            <span className="text-xs text-gray-500">{article.author.name}</span>
          </div>
          <div className="flex items-center gap-3 text-xs text-gray-400">
            <span className="flex items-center gap-1">
              <Eye className="w-3.5 h-3.5" />
              {article.views}
            </span>
            <span className="flex items-center gap-1">
              <Heart className="w-3.5 h-3.5" />
              {article._count.likes}
            </span>
            <span className="flex items-center gap-1">
              <MessageCircle className="w-3.5 h-3.5" />
              {article._count.comments}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {timeAgo(article.createdAt)}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
