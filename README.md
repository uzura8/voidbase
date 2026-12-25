# voidbase

Cloudflare Workers 向けの Void ボイラープレートです。D1 とデプロイ手順を含み、ここからアプリを足していけます。

入っているものは次のとおりです。

- Void 1.18.1（Vite + Cloudflare Workers）
- D1（SQLite）とデモ用の `posts` テーブル
- `GET /` で Hello World を返すルート
- `GET /api/posts` で投稿一覧を返すデモ API
- pnpm と GitHub Actions による Cloudflare デプロイ設定

D1 と Worker の作成・公開は `void deploy` が行います。Terraform は使いません。最初の公開先は `*.workers.dev` です。独自ドメインが必要になったら `void domain add` を使います。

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
| `void.config.ts` | Void / Worker の設定。Worker 名は `voidbase` |
| `void.lock.json` | 手元のデプロイ先アカウントやリソース ID。Git では管理しない |
| `node_modules/void/docs/` | インストール済み Void のドキュメント |

## デプロイ

手元から出す場合:

```sh
pnpm void connect --platform cloudflare
pnpm void deploy --platform cloudflare
```

初回デプロイは手元の1台から行います。成功すると workers.dev の URL が表示され、`void.lock.json` に D1 などのリソース ID が入ります。このファイルは各環境で保持し、Git には上げません。

GitHub Actions で出す場合は、先に手元で初回デプロイし、できた `void.lock.json` を Secret に保存します。`.github/workflows/void-deploy.yml` は `main` への push で動き、Secret から lock を復元して `void deploy` します。`CLOUDFLARE_API_TOKEN` が無い fork や未設定リポジトリでは、デプロイをスキップします。

### GitHub の Secrets と Variables

| 名前 | 種類 | 用途 |
| --- | --- | --- |
| `CLOUDFLARE_API_TOKEN` | Secret | 必須。Cloudflare へのデプロイ |
| `CLOUDFLARE_ACCOUNT_ID` | Secret | トークンが複数アカウントに届く場合。常に入れておくと安全 |
| `VOID_LOCK_JSON` | Secret | 初回デプロイ後の `void.lock.json` 全文 |
| `CLOUDFLARE_WORKERS_SUBDOMAIN` | Variable | workers.dev の readiness 確認に必要なとき。例: `my-team` |

`VOID_LOCK_JSON` は、たとえば次で登録できます。

```sh
gh secret set VOID_LOCK_JSON < void.lock.json
```

### API トークンの権限

トークンは対象アカウントに限定し、少なくとも次を付けます。

- Account / Workers Scripts / Edit
- Account / D1 / Edit

初回に Worker を作る場合、Void の手順では Workers Admin 相当の権限が必要です。このリポジトリでは Worker 作成済みでも、D1 マイグレーションのために D1 Edit は残します。権限の詳細は Void の [Cloudflare CI 設定](node_modules/void/docs/integrations/cloudflare.md#deploying-from-ci) を見てください。

## ドキュメント

Void の使い方は、このプロジェクトに入っているドキュメントを見てください。

- セットアップ: `node_modules/void/docs/guide/quickstart.md`
- コマンド一覧: `node_modules/void/docs/reference/cli.md`
- Cloudflare: `node_modules/void/docs/integrations/cloudflare.md`
- 公式サイト: [https://void.cloud](https://void.cloud)
