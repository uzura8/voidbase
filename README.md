# voidbase

Cloudflare Workers 向けの Void ボイラープレートです。D1 とデプロイ手順を含み、ここからアプリを足していけます。

入っているものは次のとおりです。

- Void 1.18.1（Vite + Cloudflare Workers）
- D1（SQLite）とデモ用の `posts` テーブル
- `GET /` で Hello World を返すルート
- `GET /api/posts` で投稿一覧を返すデモ API
- pnpm と GitHub Actions による Cloudflare デプロイ設定

## 必要なもの

- Node.js 24.22 以上、または 26.12 以上
- pnpm
- デプロイする場合は Cloudflare アカウント

ローカル起動だけなら、Cloudflare アカウントは不要です。アカウントは [Cloudflare のサインアップ](https://dash.cloudflare.com/sign-up) から作れます。

## セットアップ

```sh
pnpm install
```

clone したあとに `void init` をやり直す必要はありません。デプロイする場合は、自分の Cloudflare アカウントへ接続します。

```sh
pnpm void connect --platform cloudflare
```

ブラウザで Cloudflare にログインし、使うアカウントを選びます。Void はアカウント ID や、あとで作る D1 などのリソース ID を `void.lock.json` に保存します。このファイルはアカウント固有なので、リポジトリには含めません。

## 起動

```sh
pnpm run dev
```

ブラウザで [http://localhost:5173](http://localhost:5173) を開きます。

- `/` … Hello World
- `/api/posts` … 投稿一覧（初期状態は `[]`）

停止するときは、起動したターミナルで `Ctrl+C` を押します。

## よく使うコマンド

```sh
# 依存関係を入れる
pnpm install

# 開発サーバーを起動する
pnpm run dev

# 本番用にビルドする
pnpm run build

# Void CLI を実行する
pnpm void <command>

# Cloudflare に接続する
pnpm void connect --platform cloudflare

# マイグレーションの適用状況を見る
pnpm void db status

# スキーマ変更から SQL マイグレーションを作る
pnpm void db generate

# ローカル D1 にマイグレーションを適用する
pnpm void db migrate

# Cloudflare にデプロイする
pnpm void deploy --platform cloudflare
```

開発サーバー起動時にも、ローカル D1 へ未適用のマイグレーションが入ります。スキーマを変えたら `db/schema.ts` を編集し、`pnpm void db generate` で作った SQL を確認してからコミットしてください。

## ディレクトリ

| パス | 内容 |
| --- | --- |
| `routes/` | サーバーのルート。`routes/api/` が API |
| `db/schema.ts` | D1 のテーブル定義 |
| `db/migrations/` | SQL マイグレーション |
| `src/demo.ts` | 型付き `fetch` のデモ |
| `void.config.ts` | Void / Worker の設定 |
| `void.lock.json` | 手元のデプロイ先アカウントやリソース ID。Git では管理しない |
| `node_modules/void/docs/` | インストール済み Void のドキュメント |

## デプロイ

手元から出す場合:

```sh
pnpm void connect --platform cloudflare
pnpm void deploy --platform cloudflare
```

初回デプロイのあと、`void.lock.json` に D1 などのリソース ID が入ります。このファイルは各環境で保持し、Git には上げません。

GitHub Actions で出す場合は、`.github/workflows/void-deploy.yml` を使います。Secrets に `CLOUDFLARE_API_TOKEN` を入れます。トークンが複数アカウントに届く場合は、`CLOUDFLARE_ACCOUNT_ID` も入れます。CI では、その環境用の `void.lock.json` を Git 以外から復元してからデプロイします。

## ドキュメント

Void の使い方は、このプロジェクトに入っているドキュメントを見てください。

- セットアップ: `node_modules/void/docs/guide/quickstart.md`
- コマンド一覧: `node_modules/void/docs/reference/cli.md`
- 公式サイト: [https://void.cloud](https://void.cloud)
