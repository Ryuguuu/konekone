"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Save, Eye, EyeOff, Plus, X, Loader2, Lightbulb } from "lucide-react";

interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
}

interface ArticleEditorProps {
  categories: Category[];
  initialData?: {
    id?: string;
    title?: string;
    content?: string;
    summary?: string;
    categoryId?: string | null;
    tagNames?: string[];
    published?: boolean;
  };
}

const CONTENT_TIPS = [
  "見出し：# 大見出し、## 中見出し、### 小見出し",
  "太字：**テキスト**",
  "リスト：- 項目名",
  "番号リスト：1. 項目名",
  "コード：`コード`",
  "区切り線：---",
];

export default function ArticleEditor({ categories, initialData }: ArticleEditorProps) {
  const router = useRouter();
  const [title, setTitle] = useState(initialData?.title || "");
  const [content, setContent] = useState(initialData?.content || "");
  const [summary, setSummary] = useState(initialData?.summary || "");
  const [categoryId, setCategoryId] = useState(initialData?.categoryId || "");
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState<string[]>(initialData?.tagNames || []);
  const [published, setPublished] = useState(initialData?.published ?? true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPreview, setShowPreview] = useState(false);

  const addTag = () => {
    const trimmed = tagInput.trim().replace(/^#/, "");
    if (trimmed && !tags.includes(trimmed)) {
      setTags([...tags, trimmed]);
    }
    setTagInput("");
  };

  const removeTag = (tag: string) => {
    setTags(tags.filter((t) => t !== tag));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      setError("タイトルと本文は必須です");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const url = initialData?.id ? `/api/articles/${initialData.id}` : "/api/articles";
      const method = initialData?.id ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          content,
          summary: summary || undefined,
          categoryId: categoryId || null,
          tagNames: tags,
          published,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "投稿に失敗しました");
      }

      const article = await res.json();
      router.push(`/articles/${article.id}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "エラーが発生しました");
    } finally {
      setLoading(false);
    }
  };

  const renderPreview = (text: string) => {
    return text
      .replace(/^### (.+)$/gm, '<h3>$1</h3>')
      .replace(/^## (.+)$/gm, '<h2>$1</h2>')
      .replace(/^# (.+)$/gm, '<h1>$1</h1>')
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/^- (.+)$/gm, '<li>$1</li>')
      .replace(/^\d+\. (.+)$/gm, '<li>$1</li>')
      .replace(/^---$/gm, '<hr />')
      .replace(/^> (.+)$/gm, '<blockquote>$1</blockquote>')
      .replace(/^(?!<)(.+)$/gm, '<p>$1</p>');
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
          {error}
        </div>
      )}

      {/* タイトル */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-1.5">
          タイトル <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="記事のタイトルを入力してください"
          className="w-full px-4 py-3 bg-gray-100 rounded-xl text-base text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white transition-all"
        />
      </div>

      {/* カテゴリ */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-1.5">カテゴリ</label>
        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          className="w-full px-4 py-3 bg-gray-100 rounded-xl text-base text-gray-700 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white transition-all"
        >
          <option value="">カテゴリを選択（任意）</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.icon} {cat.name}
            </option>
          ))}
        </select>
      </div>

      {/* 要約 */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-1.5">
          要約（省略可）
        </label>
        <textarea
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          placeholder="記事の内容を2〜3文で説明してください（一覧に表示されます）"
          rows={2}
          className="w-full px-4 py-3 bg-gray-100 rounded-xl text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white transition-all resize-none"
        />
      </div>

      {/* 本文 */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="text-sm font-semibold text-gray-700">
            本文 <span className="text-red-500">*</span>
          </label>
          <button
            type="button"
            onClick={() => setShowPreview(!showPreview)}
            className="flex items-center gap-1.5 text-sm text-teal-600 hover:text-teal-800 transition-colors"
          >
            {showPreview ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            {showPreview ? "編集に戻る" : "プレビュー"}
          </button>
        </div>

        {showPreview ? (
          <div
            className="prose max-w-none bg-white border border-gray-200 rounded-xl p-5 min-h-64"
            dangerouslySetInnerHTML={{ __html: renderPreview(content) }}
          />
        ) : (
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={`マークダウン形式で記事を書いてください。\n\n例：\n# 見出し\n## 小見出し\n\n本文を書いてください。\n\n- リスト項目1\n- リスト項目2`}
            rows={16}
            className="w-full px-4 py-3 bg-gray-100 rounded-xl text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white transition-all resize-y font-mono leading-relaxed"
          />
        )}

        {/* 書き方ヒント */}
        {!showPreview && (
          <div className="mt-2 bg-amber-50 border border-amber-200 rounded-xl p-3">
            <p className="text-xs font-semibold text-amber-700 flex items-center gap-1 mb-1.5">
              <Lightbulb className="w-3.5 h-3.5" />
              書き方ヒント
            </p>
            <div className="grid sm:grid-cols-2 gap-1">
              {CONTENT_TIPS.map((tip) => (
                <p key={tip} className="text-xs text-amber-600">{tip}</p>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* タグ */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-1.5">タグ</label>
        <div className="flex gap-2 mb-2">
          <input
            type="text"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addTag();
              }
            }}
            placeholder="タグを入力してEnterを押す"
            className="flex-1 px-4 py-2.5 bg-gray-100 rounded-xl text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white transition-all"
          />
          <button
            type="button"
            onClick={addTag}
            className="px-4 py-2.5 bg-teal-600 text-white rounded-xl text-sm font-medium hover:bg-teal-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => (
              <span
                key={tag}
                className="flex items-center gap-1.5 text-sm px-3 py-1 bg-teal-100 text-teal-700 rounded-full"
              >
                #{tag}
                <button type="button" onClick={() => removeTag(tag)}>
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* 公開設定 */}
      <div className="flex items-center gap-3 bg-gray-50 rounded-xl px-4 py-3 border border-gray-200">
        <button
          type="button"
          onClick={() => setPublished(!published)}
          className={`relative w-11 h-6 rounded-full transition-colors ${published ? "bg-teal-600" : "bg-gray-300"}`}
        >
          <span
            className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${published ? "translate-x-5" : ""}`}
          />
        </button>
        <div>
          <p className="text-sm font-medium text-gray-800">
            {published ? "公開する" : "下書きにする"}
          </p>
          <p className="text-xs text-gray-500">
            {published ? "みんなが閲覧できます" : "自分だけが閲覧できます"}
          </p>
        </div>
      </div>

      {/* 送信ボタン */}
      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={loading}
          className="flex items-center gap-2 px-6 py-3 bg-teal-600 text-white rounded-xl font-semibold hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {loading ? "投稿中..." : (initialData?.id ? "更新する" : "投稿する")}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="px-6 py-3 bg-gray-100 text-gray-700 rounded-xl font-semibold hover:bg-gray-200 transition-colors"
        >
          キャンセル
        </button>
      </div>
    </form>
  );
}
