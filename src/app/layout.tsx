import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/layout/Header";

export const metadata: Metadata = {
  title: "こねこね - 社内ナレッジ共有",
  description: "社内の知識をみんなで共有・活用できるナレッジ管理サービス。AIチャットで蓄積された知識を簡単に引き出せます。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body className="min-h-screen bg-slate-50">
        <Header />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
          {children}
        </main>
        <footer className="mt-16 py-8 border-t border-gray-200 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <div className="w-6 h-6 bg-gradient-to-br from-teal-500 to-emerald-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-xs">こ</span>
              </div>
              <span className="font-bold text-gray-700">こねこね</span>
            </div>
            <p className="text-sm text-gray-500">社内ナレッジ共有サービス — つくる楽園</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
