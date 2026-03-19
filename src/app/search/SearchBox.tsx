"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";

const POPULAR_KEYWORDS = ["新入社員", "メール", "Excel", "会議", "マニュアル", "休暇"];

export default function SearchBox({ initialQuery }: { initialQuery: string }) {
  const [query, setQuery] = useState(initialQuery);
  const router = useRouter();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query.trim())}`);
    }
  };

  const handleKeywordClick = (keyword: string) => {
    setQuery(keyword);
    router.push(`/search?q=${encodeURIComponent(keyword)}`);
  };

  return (
    <div>
      <form onSubmit={handleSearch} className="flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="キーワードを入力してください"
            className="w-full pl-12 pr-4 py-4 bg-white border border-gray-200 rounded-2xl text-base text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500 shadow-sm text-lg"
            autoFocus
          />
        </div>
        <button
          type="submit"
          className="px-6 py-4 bg-teal-600 text-white rounded-2xl font-semibold hover:bg-teal-700 transition-colors shadow-sm text-base"
        >
          検索
        </button>
      </form>

      {/* よく検索されるキーワード */}
      <div className="flex flex-wrap items-center gap-2 mt-3">
        <span className="text-xs text-gray-400">よく検索：</span>
        {POPULAR_KEYWORDS.map((keyword) => (
          <button
            key={keyword}
            onClick={() => handleKeywordClick(keyword)}
            className="text-sm px-3 py-1 bg-gray-100 text-gray-600 rounded-full hover:bg-teal-100 hover:text-teal-700 transition-colors"
          >
            {keyword}
          </button>
        ))}
      </div>
    </div>
  );
}
