"use client";

import { useState } from "react";
import { MessageCircle, Send } from "lucide-react";
import { DEMO_USER_ID } from "@/lib/constants";

interface Comment {
  id: string;
  content: string;
  createdAt: string;
  author: { id: string; name: string; avatar: string | null };
}

interface CommentSectionProps {
  articleId: string;
  comments: Comment[];
}

export default function CommentSection({ articleId, comments: initialComments }: CommentSectionProps) {
  const [comments, setComments] = useState(initialComments);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() || loading) return;

    setLoading(true);
    try {
      const res = await fetch(`/api/articles/${articleId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, authorId: DEMO_USER_ID }),
      });
      const comment = await res.json();
      setComments((prev) => [{ ...comment, createdAt: new Date(comment.createdAt).toISOString() }, ...prev]);
      setContent("");
    } catch {
      // エラー処理
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (str: string) =>
    new Date(str).toLocaleDateString("ja-JP", { year: "numeric", month: "short", day: "numeric" });

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6">
      <h2 className="text-base font-bold text-gray-900 mb-4 flex items-center gap-2">
        <MessageCircle className="w-4 h-4 text-teal-600" />
        コメント ({comments.length})
      </h2>

      {/* コメント投稿フォーム */}
      <form onSubmit={handleSubmit} className="mb-6">
        <div className="flex gap-3">
          <div className="w-8 h-8 bg-teal-100 rounded-full flex items-center justify-center text-sm font-bold text-teal-700 flex-shrink-0 mt-1">
            あ
          </div>
          <div className="flex-1">
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="コメントを入力してください..."
              rows={3}
              className="w-full px-4 py-3 bg-gray-100 rounded-xl text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white transition-all resize-none"
            />
            <div className="flex justify-end mt-2">
              <button
                type="submit"
                disabled={!content.trim() || loading}
                className="flex items-center gap-1.5 px-4 py-2 bg-teal-600 text-white rounded-xl text-sm font-medium hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
                投稿する
              </button>
            </div>
          </div>
        </div>
      </form>

      {/* コメント一覧 */}
      {comments.length === 0 ? (
        <p className="text-sm text-gray-400 text-center py-6">まだコメントがありません。最初のコメントを投稿してみましょう！</p>
      ) : (
        <div className="space-y-4">
          {comments.map((comment) => (
            <div key={comment.id} className="flex gap-3">
              <div className="w-8 h-8 bg-teal-100 rounded-full flex items-center justify-center text-sm font-bold text-teal-700 flex-shrink-0">
                {comment.author.name.charAt(0)}
              </div>
              <div className="flex-1 bg-gray-50 rounded-xl px-4 py-3">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-medium text-gray-800">{comment.author.name}</span>
                  <span className="text-xs text-gray-400">{formatDate(comment.createdAt)}</span>
                </div>
                <p className="text-sm text-gray-700 leading-relaxed">{comment.content}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
