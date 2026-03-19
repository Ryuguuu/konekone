import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { DEMO_USER_ID } from "@/lib/constants";

export async function POST() {
  try {
    // 既存データのクリーンアップ
    await prisma.chatMessage.deleteMany({});
    await prisma.chatSession.deleteMany({});
    await prisma.like.deleteMany({});
    await prisma.comment.deleteMany({});
    await prisma.articleTag.deleteMany({});
    await prisma.article.deleteMany({});
    await prisma.tag.deleteMany({});
    await prisma.category.deleteMany({});

    // ユーザー作成
    const user = await prisma.user.upsert({
      where: { id: DEMO_USER_ID },
      update: {},
      create: {
        id: DEMO_USER_ID,
        name: "管理者",
        email: "admin@koneneko.jp",
        role: "admin",
        bio: "こねこねシステム管理者",
      },
    });

    const user2 = await prisma.user.upsert({
      where: { id: "user-002" },
      update: {},
      create: {
        id: "user-002",
        name: "デザイナー田中",
        email: "tanaka@koneneko.jp",
        role: "member",
        bio: "UI/UXデザイナー。気づきを記録するのが好きです",
      },
    });

    const user3 = await prisma.user.upsert({
      where: { id: "user-003" },
      update: {},
      create: {
        id: "user-003",
        name: "エンジニア佐藤",
        email: "sato@koneneko.jp",
        role: "member",
        bio: "フロントエンドエンジニア。ツールの使い方を探求中",
      },
    });

    // カテゴリ作成（クリエイティブ・ツール寄りに）
    const categories = await Promise.all([
      prisma.category.upsert({
        where: { name: "ツールの使い方" },
        update: {},
        create: { name: "ツールの使い方", description: "Figma・Notion・Slackなどのツール活用術", color: "#7c3aed", icon: "🛠️" },
      }),
      prisma.category.upsert({
        where: { name: "クリエイティブ" },
        update: {},
        create: { name: "クリエイティブ", description: "デザイン・表現・アイデア発想のナレッジ", color: "#db2777", icon: "🎨" },
      }),
      prisma.category.upsert({
        where: { name: "気づき・発見" },
        update: {},
        create: { name: "気づき・発見", description: "仕事や日常でふと気づいたこと", color: "#f59e0b", icon: "💡" },
      }),
      prisma.category.upsert({
        where: { name: "AIの使い方" },
        update: {},
        create: { name: "AIの使い方", description: "ChatGPTなどAIツールを仕事に活かす方法", color: "#0ea5e9", icon: "🤖" },
      }),
      prisma.category.upsert({
        where: { name: "業務・仕事術" },
        update: {},
        create: { name: "業務・仕事術", description: "仕事を効率よく進めるための知恵", color: "#059669", icon: "📋" },
      }),
    ]);

    // タグ作成
    const tags = await Promise.all([
      prisma.tag.upsert({ where: { name: "Figma" }, update: {}, create: { name: "Figma" } }),
      prisma.tag.upsert({ where: { name: "Notion" }, update: {}, create: { name: "Notion" } }),
      prisma.tag.upsert({ where: { name: "ChatGPT" }, update: {}, create: { name: "ChatGPT" } }),
      prisma.tag.upsert({ where: { name: "デザイン" }, update: {}, create: { name: "デザイン" } }),
      prisma.tag.upsert({ where: { name: "気づき" }, update: {}, create: { name: "気づき" } }),
      prisma.tag.upsert({ where: { name: "Slack" }, update: {}, create: { name: "Slack" } }),
      prisma.tag.upsert({ where: { name: "アイデア" }, update: {}, create: { name: "アイデア" } }),
      prisma.tag.upsert({ where: { name: "ショートカット" }, update: {}, create: { name: "ショートカット" } }),
      prisma.tag.upsert({ where: { name: "色" }, update: {}, create: { name: "色" } }),
      prisma.tag.upsert({ where: { name: "写真" }, update: {}, create: { name: "写真" } }),
    ]);

    // ===== 記事作成 =====

    const article1 = await prisma.article.upsert({
      where: { id: "article-001" },
      update: {},
      create: {
        id: "article-001",
        title: "Figmaを10倍速く使うためのショートカット＆小技まとめ",
        summary: "毎日Figmaを使っていて「もっと速くなりたい」と思って調べた技を全部まとめました。知らなかった人はぜひ。",
        content: `# Figmaを10倍速く使うためのショートカット＆小技まとめ

毎日Figmaを触っていると「もっとここが速くなれば…」という場面が積み重なってきます。
調べたり試したりして発見した技を一気に共有します。

## よく使うショートカット

| キー | 動作 |
|------|------|
| **V** | 選択ツール |
| **F** | フレームツール |
| **T** | テキストツール |
| **R** | 長方形ツール |
| **Cmd + G** | グループ化 |
| **Cmd + Shift + G** | グループ解除 |
| **Cmd + Option + G** | フレームに変換 |
| **Cmd + D** | 複製 |
| **Alt + ドラッグ** | コピーしながら移動 |
| **Cmd + /** | コマンドパレット |

## 知ると世界が変わる操作

### オートレイアウトは必ず使う
コンポーネントにはほぼ全部オートレイアウトをかけています。
\`Shift + A\` で即適用。パディングや間隔を数値で管理できて、変更が楽すぎる。

### Cmd + クリックで深い階層に直接アクセス
グループやフレームが何重にもなっているとき、\`Cmd + クリック\`で深い要素を直接選べます。
ダブルクリック連打から解放されました。

### コンポーネントの "Swap" 機能
同じ種類のコンポーネントをまとめて差し替えたいとき、右クリック → "Swap component" が使えます。
ボタンのバリアントを一括変更するときに重宝します。

### スタイルを使い回す
カラー・テキスト・エフェクトはスタイルに登録しておくと、
後で一括変更できて神。デザインシステム的に動かせます。

## プラグインで差をつける

- **Iconify** — アイコン呼び出しが圧倒的に速い
- **Unsplash** — ストック写真をFigma内で検索・挿入
- **Lorem ipsum** — ダミーテキストの挿入
- **A11y - Color Contrast Checker** — アクセシビリティチェック

## 地味に便利な小技

- フレームの外をクリックすると全体が見える（\`Escape\` でも可）
- 数値入力欄に \`+10\` や \`*2\` など計算式が使える
- \`Cmd + Shift + H/V\` で水平・垂直方向に整列
- スペーサーを選んで数値入力で等間隔に並べられる

---

まだまだ発見があったら追記します。知ってる技があればコメントで教えてください！`,
        published: true,
        views: 412,
        authorId: user2.id,
        categoryId: categories[0].id,
      },
    });

    await prisma.articleTag.upsert({
      where: { articleId_tagId: { articleId: article1.id, tagId: tags[0].id } },
      update: {},
      create: { articleId: article1.id, tagId: tags[0].id },
    });
    await prisma.articleTag.upsert({
      where: { articleId_tagId: { articleId: article1.id, tagId: tags[7].id } },
      update: {},
      create: { articleId: article1.id, tagId: tags[7].id },
    });

    const article2 = await prisma.article.upsert({
      where: { id: "article-002" },
      update: {},
      create: {
        id: "article-002",
        title: "Notionで「思考の外部化」をやってみたら仕事が変わった話",
        summary: "頭の中に溜め込んでいたタスク・アイデア・メモを全部Notionに出したら、驚くほど仕事がクリアになりました。",
        content: `# Notionで「思考の外部化」をやってみたら仕事が変わった話

半年前まで、僕は頭の中にぜんぶ詰め込んでいました。
タスク、アイデア、気になったこと、未読のリンク。

あるとき「これ全部Notionに出してみよう」と試したら、
驚くほど仕事がクリアになりました。その方法を共有します。

## やっていること

### 1. インボックスページを作る

まず「なんでも放り込む場所」として \`/inbox\` ページを作りました。
気になったこと、思いついたこと、あとで読みたいURL、とにかく全部ここに書く。

**ポイント：完璧に整理しようとしない。**
インボックスは「いったん置く場所」なので、箇条書きで雑でいい。

### 2. 週に1回だけ整理する

週次レビュー（30分）でインボックスを眺めて、
- プロジェクトのページに移動
- 不要なものは削除
- すぐできることはその場でやる

毎日整理しようとすると続かないので、週1回だけにしたのがよかった。

### 3. プロジェクトはデータベースで管理

\`\`\`
プロジェクトDB
├── ステータス（未着手 / 進行中 / 完了）
├── 期限
├── 関連ページ（メモ・資料リンク）
└── タグ
\`\`\`

フィルターで「今週の進行中タスク」だけ表示すると、余計なノイズが消えて集中できます。

### 4. 「気づきノート」を毎日1行書く

業務日報とは別に、**その日気づいたこと・学んだこと**を1行書く習慣をつけました。

例：
> 「クライアントはデザインより言葉に反応する。ビジュアルの前にコピーを詰めるべき」

これが半年分溜まると、自分の思考パターンが見えてきてかなり面白い。

## テンプレート共有

よく使うNotionテンプレートを共有します：

- **週次レビューテンプレート** — 今週の振り返り・来週の計画
- **プロジェクトキックオフ** — 目的・スコープ・関係者・スケジュール
- **1on1メモ** — 話したいこと・決まったこと・ネクストアクション

---

Notionは「使い方が自由すぎて難しい」ツールですが、
まずインボックス1ページだけ作るところから始めてみてください。`,
        published: true,
        views: 387,
        authorId: user2.id,
        categoryId: categories[0].id,
      },
    });

    await prisma.articleTag.upsert({
      where: { articleId_tagId: { articleId: article2.id, tagId: tags[1].id } },
      update: {},
      create: { articleId: article2.id, tagId: tags[1].id },
    });
    await prisma.articleTag.upsert({
      where: { articleId_tagId: { articleId: article2.id, tagId: tags[4].id } },
      update: {},
      create: { articleId: article2.id, tagId: tags[4].id },
    });

    const article3 = await prisma.article.upsert({
      where: { id: "article-003" },
      update: {},
      create: {
        id: "article-003",
        title: "ChatGPTへの「頼み方」で出力が10倍変わる。プロンプトの型5選",
        summary: "「使ってみたけどイマイチだった」という声をよく聞きます。頼み方を変えるだけで全然違う結果が出ます。",
        content: `# ChatGPTへの「頼み方」で出力が10倍変わる。プロンプトの型5選

「ChatGPT使ってみたけどそんなに便利じゃなかった」
そういう声をよく聞きます。

大体の場合、頼み方が漠然としているのが原因です。
実際に使っている型を5つ紹介します。

---

## 型1：役割を与える（ロールプロンプト）

> 「あなたは10年のキャリアを持つUIデザイナーです。〜についてアドバイスをください」

役割を与えるだけで、回答の視点と深さが大きく変わります。
「プロとして答えてください」「批評家の視点で」など色々試せます。

---

## 型2：出力形式を指定する

漠然と聞くと長文が返ってくるので、形式を指定します。

> 「〜について、箇条書きで5点にまとめてください」
> 「〜を、表形式で比較してください」
> 「〜を、初心者向けに3ステップで説明してください」

---

## 型3：制約を与える

> 「100文字以内で」
> 「専門用語を使わずに」
> 「ネガティブな言葉を使わずに」

制約があると、AIは工夫して答えを絞り込みます。
コピーライティングや要約タスクに特に効きます。

---

## 型4：例を与える（Few-shot）

> 「以下の例を参考に、同じ形式で〇〇を作成してください。
> 例1：〜
> 例2：〜」

例を見せると出力のトンマナや形式が揃います。
SNS投稿文・件名・商品説明文などを大量生成するときに便利。

---

## 型5：段階的に深掘りする

最初から完璧な回答を求めない。

1. まず「〜についての概要を教えて」で全体像を掴む
2. 「その中で〇〇について詳しく」で深掘り
3. 「その部分をもっと具体的に、事例を交えて」でさらに深掘り

会話形式で使うのが一番パワーを引き出せます。

---

## 実際の使いどころ（クリエイティブ業務）

- **コピー案を大量生成** → 良いものをピックアップして磨く
- **デザインコンセプトの壁打ち** → 「こんなブランドのデザイン方向性を3案考えて」
- **フィードバックをもらう** → 「このキャッチコピーの弱い点を指摘して」
- **リサーチの補助** → 「〇〇業界のトレンドを2024年の視点でまとめて」

AIを「優秀なアシスタント」として使い倒しましょう。`,
        published: true,
        views: 521,
        authorId: user3.id,
        categoryId: categories[3].id,
      },
    });

    await prisma.articleTag.upsert({
      where: { articleId_tagId: { articleId: article3.id, tagId: tags[2].id } },
      update: {},
      create: { articleId: article3.id, tagId: tags[2].id },
    });
    await prisma.articleTag.upsert({
      where: { articleId_tagId: { articleId: article3.id, tagId: tags[6].id } },
      update: {},
      create: { articleId: article3.id, tagId: tags[6].id },
    });

    const article4 = await prisma.article.upsert({
      where: { id: "article-004" },
      update: {},
      create: {
        id: "article-004",
        title: "「余白」を意識し始めたら、デザインが急に良くなった",
        summary: "デザインの改善点を指摘してもらったとき「余白が足りない」と言われ続けて、ようやくその意味が分かった話。",
        content: `# 「余白」を意識し始めたら、デザインが急に良くなった

デザインを始めて最初の1年、フィードバックで言われ続けた言葉がある。

**「余白が足りない」**

最初は「情報を詰め込んだほうが親切じゃないの？」と思っていた。
でもあるとき、すごく余白の多いサイトを見て「なんかいいな」と感じた。
その理由を考えてみたら、余白の本当の役割が見えてきた。

---

## 余白がやっていること

### 1. 視線を誘導する

余白が少ない → 目がどこに行けばいいか分からない
余白がある → 自然と「ここを見てください」というメッセージになる

人の目は「空いているほう」に引き寄せられる性質がある。
だから余白は「何も無い場所」じゃなくて「視線を向かわせる装置」。

### 2. グループを作る

近いものは関連がある、遠いものは別の話。
これを「ゲシュタルト原則」というらしいが、要は**間隔で意味を伝えられる**ということ。

ラベルとインプットが近い → セットに見える
セクション間に余白がある → 話題が変わったと感じる

### 3. 「上品さ」を作る

高級ブランドのサイトがなぜあんなに広々しているかというと、
**余白 = 価値がある** というサインだから。

スーパーのチラシと高級百貨店のカタログの違いは、情報量の密度。
余白が多いほど「一つひとつが大切」という印象になる。

---

## 気をつけていること

- **コンポーネント内の余白（padding）は統一する**
  8px / 16px / 24px の倍数で揃えると全体が整って見える

- **余白は思ったより多めにしていい**
  「多すぎるかな」くらいがちょうどいいことが多い

- **行間（line-height）を忘れない**
  テキストは行間も余白のうち。1.6〜1.8くらいを基本にしている

---

デザインに行き詰まったとき、まず余白を増やしてみると解決することが多い。
「ダメだ」と思ったら、いったん要素を削って余白を作ってみてください。`,
        published: true,
        views: 298,
        authorId: user2.id,
        categoryId: categories[1].id,
      },
    });

    await prisma.articleTag.upsert({
      where: { articleId_tagId: { articleId: article4.id, tagId: tags[3].id } },
      update: {},
      create: { articleId: article4.id, tagId: tags[3].id },
    });
    await prisma.articleTag.upsert({
      where: { articleId_tagId: { articleId: article4.id, tagId: tags[4].id } },
      update: {},
      create: { articleId: article4.id, tagId: tags[4].id },
    });

    const article5 = await prisma.article.upsert({
      where: { id: "article-005" },
      update: {},
      create: {
        id: "article-005",
        title: "Slackを「情報の墓場」にしないための使い方",
        summary: "チャンネルが増えすぎて何が大事か分からなくなってきたので、整理してみたら劇的にスッキリしました。",
        content: `# Slackを「情報の墓場」にしないための使い方

気づいたらチャンネルが50個を超えていました。
全部眺める体力もなく、重要な連絡を見逃すことも増えてきた。

整理して仕組みを作ったら、かなり改善されたので共有します。

## チャンネル設計の考え方

### 原則：チャンネルは目的で分ける

- **プロジェクト系** → \`#proj-○○\`（終わったらアーカイブ）
- **テーマ系** → \`#topic-デザイン\`、\`#topic-技術\` など常設
- **雑談系** → \`#random\`、\`#good-finds\`（気になった記事シェア用）
- **アナウンス系** → \`#announce\`（重要連絡のみ。絵文字ダメ）

チャンネル名にプレフィックスをつけると探しやすくなります。

### 増えすぎたら定期的にアーカイブ

3ヶ月使われていないチャンネルは基本アーカイブ。
アーカイブしても検索で遡れるので消えるわけじゃない。

---

## 通知設定を整える

デフォルトのまま使っていると全部通知が来て疲弊します。

**おすすめ設定：**
- 全体の通知 → **ダイレクトメッセージとメンションのみ**
- 重要チャンネルだけ → **すべての新規メッセージ** に変更
- 就業時間外 → **通知オフ**（スケジュール設定を活用）

---

## 地味に便利な機能

### リマインダー
「あとで対応したい」メッセージを即リマインダーに設定できます。
メッセージの上で \`...\` → 「後でリマインドする」

### スター付き
重要なメッセージや見返したいリンクにスターをつけておくと、
サイドバーの「スター付き」から一発でアクセスできます。

### Slashコマンド
- \`/remind\` → 自分へのリマインダー
- \`/dnd\` → 通知を一時停止
- \`/search\` → メッセージ検索

---

## 投稿するときに意識すること

- **長文はスレッドに書く** → メインタイムラインを汚さない
- **絵文字リアクションを活用** → 「了解です」を絵文字で済ませると往復が減る
- **@here は本当に急ぎのときだけ** → 全員の通知が鳴るので乱用しない

---

ツールは使い方次第でストレスにもなるし快適にもなる。
自分に合った仕組みを育てていきましょう。`,
        published: true,
        views: 241,
        authorId: user3.id,
        categoryId: categories[0].id,
      },
    });

    await prisma.articleTag.upsert({
      where: { articleId_tagId: { articleId: article5.id, tagId: tags[5].id } },
      update: {},
      create: { articleId: article5.id, tagId: tags[5].id },
    });

    const article6 = await prisma.article.upsert({
      where: { id: "article-006" },
      update: {},
      create: {
        id: "article-006",
        title: "色を選ぶのが苦手だった自分が、配色を楽しめるようになった3つの発見",
        summary: "センスがないと思っていたけど、実はルールがあった。その「ルール」を知ってから配色が怖くなくなりました。",
        content: `# 色を選ぶのが苦手だった自分が、配色を楽しめるようになった3つの発見

デザインの中で一番苦手だったのが「配色」でした。

何を選んでもなんか違う気がする。
センスがないからだ、と諦めていたけど、実は**ルールがある**と知ってから変わりました。

---

## 発見1：色の数を減らせばなんとかなる

迷うのは、選択肢が多すぎるから。

**3色ルール**を意識するだけで格段に楽になります：
- **メインカラー** 1色（ブランドカラー・最も使う色）
- **サブカラー** 1色（アクセント・ボタンなど）
- **ベースカラー** 1色（背景や余白のグレー・白）

例外として黒・白・グレーは「カウント外」にしていいです。

---

## 発見2：「彩度」と「明度」を揃えるとまとまる

バラバラに見える配色の多くは、色相（赤・青など）ではなく
**彩度や明度がバラバラなのが原因**です。

試してほしいこと：
1. Figmaでカラーピッカーを開く
2. 使う色を全部並べてHSBで比較する
3. S（彩度）とB（明度）の数値を揃えてみる

少し揃えるだけで、不思議とまとまった印象になります。

---

## 発見3：参考にする色はひとつだけ決める

「あのサイトの青が好き」「あのロゴの緑が好き」と
複数から持ってきた色を混ぜるとバラバラになります。

参考にする世界観を**ひとつ**に絞って、そこから色を展開する。

好きな写真1枚から配色を抽出するのも良い方法です。
Figmaのプラグイン「Coolors」や「Image Palette」が便利。

---

## 自分がよく使う配色パターン

- **ほぼモノクロ + 1アクセントカラー** → 迷ったらこれ。外しにくい。
- **類似色（同系色）のグラデーション** → やわらかく統一感が出る
- **補色（反対の色）の小面積使い** → メリハリが出るが使い方に注意

---

「センスがない」は「ルールを知らない」だと思います。
ルールを覚えたら、あとはどんどん試すだけ。`,
        published: true,
        views: 334,
        authorId: user2.id,
        categoryId: categories[1].id,
      },
    });

    await prisma.articleTag.upsert({
      where: { articleId_tagId: { articleId: article6.id, tagId: tags[3].id } },
      update: {},
      create: { articleId: article6.id, tagId: tags[3].id },
    });
    await prisma.articleTag.upsert({
      where: { articleId_tagId: { articleId: article6.id, tagId: tags[8].id } },
      update: {},
      create: { articleId: article6.id, tagId: tags[8].id },
    });

    const article7 = await prisma.article.upsert({
      where: { id: "article-007" },
      update: {},
      create: {
        id: "article-007",
        title: "「アイデアが出ない」を脱出するために試している7つの方法",
        summary: "クリエイティブブロックは誰にでも来ます。自分が試して効いたものをまとめました。",
        content: `# 「アイデアが出ない」を脱出するために試している7つの方法

締め切りは迫っているのに、何も思い浮かばない。
そういうとき、無理に考え続けても出てこないことが多い。

試して効いた方法を共有します。

---

## 1. とにかく数を出す（量→質）

「良いアイデアを出そう」とすると詰まります。
まず**10分で20案**を目標に、質を気にせず全部書き出す。

ひどいアイデアも書く。「それは無理だろ」も書く。
最悪なアイデアから良いアイデアが生まれることが意外と多い。

---

## 2. 「制約」を課す

自由すぎると逆に出ない。制約がアイデアを絞り出します。

例：
- 「3色だけ使う」
- 「文字を使わない」
- 「5分で作る」
- 「正反対のコンセプトで考えたら？」

制約を変えるたびに違う方向のアイデアが出てきます。

---

## 3. 他の業界から盗む

デザイン業界ばかり見ていると視野が狭くなります。
**全然関係ない分野**のクリエイティブを見てみる。

- 建築・プロダクトデザイン
- 食のパッケージ
- 音楽のアルバムアートワーク
- 古い映画のポスター

「あ、これをUIに持ち込んだらどうなるんだろ」という発想が生まれます。

---

## 4. 手を動かしながら考える

PCの前でぼーっとしてても出ない。
**スケッチブックに手描き**で荒々しく描くと、意外とアイデアが動き出します。

完成度は不要。シルエットと矢印だけでもいい。
手が動くと脳も動く、という感覚があります。

---

## 5. 散歩する

シャワーや散歩中に急にアイデアが浮かぶことがよくあります。
これは「デフォルトモードネットワーク」という脳の働きで、
**意識的に考えていないとき**に無意識が整理してくれるらしい。

行き詰まったら、いったん外に出るのが実は最短ルート。

---

## 6. 「逆から考える」

「どうすれば良くなるか」ではなく、
**「どうすれば最悪になるか」**を考えてみる。

最悪リストを作ったら、それを反転させる。
制約に縛られた思考から解放されます。

---

## 7. 誰かに話す（ラバーダック法）

具体的なフィードバックを求めなくていい。
**誰かに話しているうちに、自分でアイデアが出てくる**ことが多い。

相手がいない場合は、Notionに「今考えていること」を書き出すだけでも効果があります。

---

アイデアが出ない状態は「才能がない」じゃなくて「燃料切れ」です。
インプットを増やして、いったん休みましょう。`,
        published: true,
        views: 445,
        authorId: user2.id,
        categoryId: categories[2].id,
      },
    });

    await prisma.articleTag.upsert({
      where: { articleId_tagId: { articleId: article7.id, tagId: tags[6].id } },
      update: {},
      create: { articleId: article7.id, tagId: tags[6].id },
    });
    await prisma.articleTag.upsert({
      where: { articleId_tagId: { articleId: article7.id, tagId: tags[4].id } },
      update: {},
      create: { articleId: article7.id, tagId: tags[4].id },
    });

    const article8 = await prisma.article.upsert({
      where: { id: "article-008" },
      update: {},
      create: {
        id: "article-008",
        title: "スマホで撮った写真がプロっぽくなるシンプルな編集手順",
        summary: "一眼カメラがなくてもOK。スマホ写真でも、編集の順番と考え方を知るだけで見違えます。",
        content: `# スマホで撮った写真がプロっぽくなるシンプルな編集手順

「一眼カメラじゃないから」と諦めていませんか？
実は、**撮影後の編集**でかなりの差がつきます。

使うアプリ：Lightroom Mobile（無料で十分使えます）

---

## 基本の編集フロー

### ステップ1：露出・明るさを整える

まず全体の明るさを合わせます。

- **露出** → 全体の明るさ。暗すぎたら上げる
- **ハイライト** → 明るい部分。飛んでいたら下げる
- **シャドウ** → 暗い部分。つぶれていたら上げる
- **白レベル / 黒レベル** → コントラストの最大・最小値を調整

よくある失敗：露出を上げすぎて白飛びさせてしまうこと。
ハイライトを下げながら露出を上げるのがコツ。

---

### ステップ2：色味を整える

- **色温度（ホワイトバランス）** → 青みがかって見えたら暖かく、黄みがかっていたら冷たく
- **彩度 / 自然な彩度** → 自然な彩度のほうが色を壊しにくい。彩度は慎重に

---

### ステップ3：トーンカーブで仕上げ

少し慣れたらカーブで全体の雰囲気を決めます。

- **S字カーブ** → コントラストが増してメリハリが出る
- **シャドウを少し持ち上げる** → 写真がやわらかく、おしゃれな雰囲気に

---

## 「雰囲気が合わない」を直す方法

SNSで映える写真と自分の写真を並べたとき、
テイストが全然違う…という場合、**カラーミキサー**を使います。

特定の色相（緑・オレンジなど）の彩度・輝度・色相をそれぞれ細かく調整できます。

例：料理の写真でオレンジ系を少し明るく・彩度を上げると食欲が増す

---

## よくやる失敗

- 彩度上げすぎ → 色が不自然になる
- シャープネス上げすぎ → ざらついて見える
- 全部同じプリセット → 写真によって最適値が違う

---

## プリセットを自分で作っておくと楽

一度良い設定ができたら、「プリセットとして保存」しておくと
次から1タップで同じ雰囲気に仕上げられます。

写真シリーズのトーンを揃えたいときに特に便利。`,
        published: true,
        views: 178,
        authorId: user3.id,
        categoryId: categories[1].id,
      },
    });

    await prisma.articleTag.upsert({
      where: { articleId_tagId: { articleId: article8.id, tagId: tags[9].id } },
      update: {},
      create: { articleId: article8.id, tagId: tags[9].id },
    });

    const article9 = await prisma.article.upsert({
      where: { id: "article-009" },
      update: {},
      create: {
        id: "article-009",
        title: "「見やすいスライド」に共通していた5つのパターン",
        summary: "社内外でのプレゼン資料を作るたびに感じたことを言語化してみました。良いスライドには確かに共通点がある。",
        content: `# 「見やすいスライド」に共通していた5つのパターン

色んな人のプレゼン資料を見てきて、
「これは分かりやすいな」と感じるスライドに共通点があることに気づきました。

---

## パターン1：1スライドに1メッセージ

情報を詰め込みすぎているスライドは、何を言いたいのか分からなくなります。

**良いスライドは「一言で要約できる」。**

スライドを作り終わったあとに「このスライドは何を言いたいか」を一文で言えるか確認します。
言えなければ、分割するか削るかする。

---

## パターン2：タイトルに「結論」が書いてある

「第3四半期の売上について」ではなく、
**「第3四半期の売上は目標を15%上回りました」**

タイトルだけ読んでも内容が伝わると、聞き手の理解速度が上がります。

---

## パターン3：フォントは2種類まで

見やすいスライドほどフォントを絞っています。

- **見出し用** 1種類（太め・大きめ）
- **本文用** 1種類（細め・読みやすい）

日本語ならNoto Sans JPが使いやすい。英数字との相性も良い。

---

## パターン4：色は「意味がある使い方」だけ

カラフルにすると逆に目が疲れます。

- ベース：白 or 薄いグレー
- テキスト：黒 or 濃いグレー
- 強調：1色だけ（ブランドカラーや赤）

**色は「ここ見て」という指差しに使う。**
全部目立たせようとすると何も目立たなくなる。

---

## パターン5：図・アイコンを使って抽象概念を視覚化する

テキストだけでは「なんとなく分かった」で終わります。
**フロー図・比較表・アイコン**を使うと頭に残ります。

作るのが大変なら、アイコンを添えるだけでも印象がガラッと変わります。
Flaticon・The Noun Projectなどで無料アイコンが手に入ります。

---

スライドは「情報を届けるための道具」。
デザインの良し悪しより、**読む人が迷わないか**を優先するとうまくいきます。`,
        published: true,
        views: 267,
        authorId: user2.id,
        categoryId: categories[2].id,
      },
    });

    await prisma.articleTag.upsert({
      where: { articleId_tagId: { articleId: article9.id, tagId: tags[3].id } },
      update: {},
      create: { articleId: article9.id, tagId: tags[3].id },
    });
    await prisma.articleTag.upsert({
      where: { articleId_tagId: { articleId: article9.id, tagId: tags[4].id } },
      update: {},
      create: { articleId: article9.id, tagId: tags[4].id },
    });

    const article10 = await prisma.article.upsert({
      where: { id: "article-010" },
      update: {},
      create: {
        id: "article-010",
        title: "VSCodeの拡張機能、これだけ入れておけばいい（2024年版）",
        summary: "入れすぎると重くなるので、本当に使っている厳選リストを共有します。",
        content: `# VSCodeの拡張機能、これだけ入れておけばいい（2024年版）

拡張機能を入れすぎてVSCodeが重くなった経験、ありませんか。
今は厳選して入れるようにしました。本当に使っているものだけ紹介します。

---

## 必須レベル

### Prettier — Code formatter
コードの自動整形。保存するたびに綺麗になります。
チームで使うなら \`.prettierrc\` でルールを統一すると良い。

### ESLint
JavaScript / TypeScriptのバグを書いている最中に指摘してくれます。
「なんでエラーになるか分からない」の9割はESLintが教えてくれます。

### GitLens
Gitの履歴・ブレーム情報をコードに重ねて表示。
「この行、誰がいつ書いたんだ？」がすぐ分かります。

---

## あると便利

### GitHub Copilot
AIがコード補完してくれます。有料（月10ドル）ですが、
慣れると手放せなくなる。補完の精度は正直高い。

### Auto Rename Tag
HTMLタグの開始タグを変えたとき、閉じタグも自動で変わります。
地味だけど毎日使う機能。

### Path Intellisense
ファイルパスを入力するとき、候補を出してくれます。
\`../../../\` を手打ちする苦痛から解放されます。

### Error Lens
エラーや警告を**コードの行末にインライン表示**してくれます。
Problems パネルを開かなくていいので作業が速くなります。

---

## テーマ（見た目）

### One Dark Pro
長時間見ていても疲れにくいダークテーマ。
カラーの識別がしやすいのが気に入っています。

---

## 入れなくなったもの

- **Bracket Pair Colorizer** → VSCode本体に機能が入ったので不要に
- **Material Icon Theme** → 個人的には標準アイコンで十分になった
- **Import Cost** → import のサイズ表示が邪魔になってきた

---

拡張機能の入れ過ぎは起動が遅くなる原因になります。
定期的に見直して、使っていないものはオフにしましょう。`,
        published: true,
        views: 389,
        authorId: user3.id,
        categoryId: categories[0].id,
      },
    });

    await prisma.articleTag.upsert({
      where: { articleId_tagId: { articleId: article10.id, tagId: tags[7].id } },
      update: {},
      create: { articleId: article10.id, tagId: tags[7].id },
    });

    return NextResponse.json({
      message: "シードデータを作成しました",
      user,
      categories: categories.length,
      articles: 10,
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "シードデータの作成に失敗しました" }, { status: 500 });
  }
}
