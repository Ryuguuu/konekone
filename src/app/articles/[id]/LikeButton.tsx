"use client";

import { useState } from "react";
import { Heart } from "lucide-react";

interface LikeButtonProps {
  articleId: string;
  likeCount: number;
}

export default function LikeButton({ articleId, likeCount: initialCount }: LikeButtonProps) {
  const [liked, setLiked] = useState(false);
  const [count, setCount] = useState(initialCount);
  const [loading, setLoading] = useState(false);

  const handleLike = async () => {
    if (loading) return;
    setLoading(true);

    try {
      const res = await fetch("/api/likes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ articleId }),
      });
      const data = await res.json();
      setLiked(data.liked);
      setCount((prev) => (data.liked ? prev + 1 : prev - 1));
    } catch {
      // エラー処理省略
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleLike}
      disabled={loading}
      className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium text-sm transition-all ${
        liked
          ? "bg-red-50 text-red-500 border border-red-200"
          : "bg-gray-100 text-gray-600 hover:bg-red-50 hover:text-red-500 hover:border-red-200 border border-transparent"
      }`}
    >
      <Heart className={`w-4 h-4 ${liked ? "fill-red-500" : ""}`} />
      {liked ? "いいね済み" : "いいね"}
      <span className="ml-1">{count}</span>
    </button>
  );
}
