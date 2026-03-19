import ChatInterface from "@/components/chat/ChatInterface";
import { MessageCircle, BookOpen, Lightbulb, Shield } from "lucide-react";

export default function ChatPage() {
  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <MessageCircle className="w-6 h-6 text-teal-600" />
          AIチャット
        </h1>
        <p className="text-gray-500 text-sm mt-1">
          社内のナレッジを元に、AIが丁寧に質問に答えます
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* チャットインターフェース */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden" style={{ height: "680px", display: "flex", flexDirection: "column" }}>
            <ChatInterface />
          </div>
        </div>

        {/* 説明・ガイド */}
        <div className="space-y-5">
          <div className="bg-gradient-to-br from-teal-50 to-emerald-50 border border-teal-200 rounded-2xl p-5">
            <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
              <Lightbulb className="w-4 h-4 text-teal-600" />
              使い方
            </h3>
            <ul className="space-y-2 text-sm text-gray-700">
              <li className="flex items-start gap-2">
                <span className="text-teal-500 font-bold mt-0.5">1.</span>
                <span>気になることを日本語で入力する</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-teal-500 font-bold mt-0.5">2.</span>
                <span>Enterキーを押すか送信ボタンをクリック</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-teal-500 font-bold mt-0.5">3.</span>
                <span>AIが社内のナレッジを参照して回答します</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-teal-500 font-bold mt-0.5">4.</span>
                <span>関連記事のリンクから詳しく確認できます</span>
              </li>
            </ul>
          </div>

          <div className="bg-white border border-gray-200 rounded-2xl p-5">
            <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-blue-600" />
              こんな質問が得意です
            </h3>
            <ul className="space-y-2 text-sm text-gray-600">
              {[
                "業務の手順を教えてほしい",
                "社内ルールを確認したい",
                "ツールの使い方が分からない",
                "よくある問題の解決方法",
                "新入社員として何をすべきか",
              ].map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-400 flex-shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4">
            <div className="flex items-start gap-2">
              <Shield className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm font-semibold text-amber-800 mb-1">ご注意</p>
                <p className="text-xs text-amber-700 leading-relaxed">
                  AIの回答は参考情報です。重要な判断は必ず上司や担当者に確認してください。
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
