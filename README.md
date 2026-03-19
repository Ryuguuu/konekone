# こねこね 🐱 - 社内ナレッジ共有サービス

社内の知識・経験を蓄積・共有できるナレッジ管理Webアプリです。
AIチャット機能を活用して、15歳〜80歳まで誰でも蓄積された知識を引き出せます。

## 機能一覧

- 📝 **ナレッジ投稿・管理** - マークダウン形式で記事を作成・編集
- 🗂️ **カテゴリ・タグ管理** - 分野別に記事を整理
- 🤖 **AIチャット** - OpenAI GPTが社内ナレッジを元に質問に回答
- 🔍 **全文検索** - タイトル・本文・タグからナレッジを検索
- ❤️ **いいね・コメント** - ナレッジへのリアクション機能
- 📊 **閲覧数・人気記事** - よく読まれているナレッジを把握

## セットアップ

### 1. 依存パッケージのインストール

```bash
npm install
```

### 2. 環境変数の設定

`.env.local` ファイルを編集してください：

```env
DATABASE_URL="file:/絶対パス/KonelSNS/prisma/dev.db"
OPENAI_API_KEY="your-openai-api-key-here"  # OpenAI APIキーを設定
```

※ DATABASE_URLは絶対パスで指定してください（例：`file:/Users/yourname/Desktop/code/KonelSNS/prisma/dev.db`）

※ OpenAI APIキーがなくてもAIチャット機能はモック応答で動作します。

### 3. データベースの作成

```bash
npx prisma migrate dev
```

### 4. 開発サーバーの起動

```bash
npm run dev
```

ブラウザで http://localhost:3000 を開いてください。

### 5. サンプルデータの投入（任意）

アプリを起動後、以下のURLにアクセスしてサンプルデータを作成できます：

```
http://localhost:3000/api/seed
```

または curl コマンド：
```bash
curl -X POST http://localhost:3000/api/seed
```

## 技術スタック

| 技術 | 用途 |
|------|------|
| Next.js 15 (App Router) | フレームワーク |
| TypeScript | 型安全な開発 |
| Tailwind CSS | スタイリング |
| Prisma + SQLite | データベース |
| OpenAI GPT-4o-mini | AIチャット |

## ページ構成

| URL | ページ |
|-----|--------|
| `/` | ホーム（ダッシュボード） |
| `/articles` | ナレッジ一覧 |
| `/articles/new` | ナレッジ投稿 |
| `/articles/:id` | ナレッジ詳細 |
| `/articles/:id/edit` | ナレッジ編集 |
| `/chat` | AIチャット |
| `/categories` | カテゴリ一覧 |
| `/search` | 検索 |

## アクセシビリティへの配慮

- 大きめのフォントサイズ・タップターゲット（15歳〜80歳対応）
- シンプルで直感的なナビゲーション
- 高コントラストなデザイン
- モバイルレスポンシブ対応

## 開発コマンド

```bash
npm run dev      # 開発サーバー起動
npm run build    # 本番ビルド
npm run start    # 本番サーバー起動
npx prisma studio  # データベースGUI
```
