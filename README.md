# 株式会社壱期（いちご）｜サイト更新ガイド

本番は https://ichigo-nagi.com/ （Xserver）。main の dist を deploy/nagi-sync.sh で5分ごとに同期。ビルド不要。Vercel は表示確認用。本番の3ページは検索掲載を許可。Vercel は vercel.json の X-Robots-Tag で検索対象から除外。新しいページは pages に登録し、canonical URL を確認する。

## 更新箇所

dist/index.html に共通ヘッダー、3つの表示ブロック、共通フォーム、フッターがある。冒頭の pages で各ページのタイトルと説明を指定し、data-page と CSS で表示を切り替える。

| URL | ブロック | 内容 |
|---|---|---|
| / | corporate-page | お知らせ、事業紹介、会社概要、採用案内 |
| /?page=nagi | nagi-page | 横浜 玉川学園前の写真、支援、利用案内、FAQ |
| /?page=recruit | recruit-page | 仕事紹介・募集要項・質問窓口 |

- 増棟時：同じ事業所なら nagi-page の home 内で写真・所在地・定員を更新。法人トップの事業紹介や各ページの説明、FAQも確認。
- 新事業所・新サービス：services の article.service を複製し、専用 URL を付ける。pages にキーを追加し、main 内に専用ブロックを追加。冒頭の非表示ルールも追加する。各見出しやリンク先の ID はページをまたいで重複させない。旧リンク #home、#about、#guide は凪へ転送する。
- 採用開始時：recruit-page 内の募集準備中の文と応募受付前の表示を一緒に差し替え、確定した職種、条件、応募方法を掲載。求人別の連絡先を設けるまでは質問のみ共通フォームの「その他のご相談」で受け付ける。
- デザインは dist/style.css。画像は dist/assets に英数字・ハイフン等のファイル名で追加。CSS・JSの変更時は index.html の v= を更新。

## 問い合わせ

本番の public_html/contact.php はサーバーに別途配置済みで、自動同期の対象外。dist に PHP や個別 HTML を追加すると同期が止まる。メール送信先や入力種別の制限は PHP 側。dist/script.js は本番ドメインでのみフォームを有効にする。選択肢を追加する場合は PHP の許可リストも変更する。CONTACT_SETUP.md は旧 Vercel 版の資料で、本番設定には使わない。

公開反映の確認：法人トップ→凪→アクセス、採用情報→募集要項、各ページの問い合わせ欄を確認。実送信は担当者と調整してから行う。
