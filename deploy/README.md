# ichigo-nagi.com の静的サイト同期

公開リポジトリ Naoki-kubo64/ichigo の main:dist が配信元。main の変更は次回の定期実行で公開されます。確認用の変更は別ブランチを使ってください。Vercel の設定は独立しています。

1. nagi-sync.sh をファイルマネージャで ichigo-nagi.com 直下（public_html と同じ階層、公開領域の外）に配置。改行は LF。
2. サーバーパネルの Cron設定で 分 */5、時間・日・月・曜日は各 *。コマンドは /bin/bash /home/サーバーID/ichigo-nagi.com/nagi-sync.sh （サーバーIDは置換）。bash, git, timeout, flock と GitHub への HTTPS 接続が必要です。
3. 最初の実行後、ichigo-nagi.com/.nagi-sync/status.txt の OK とコミット番号を確認。エラー時は history.log と Cron 通知を確認。公開URLでも確認してください。

対象は index.html, style.css, script.js と assets 内の許可した画像・フォントのみ。その他の dist ファイルがあると更新を停止します。削除の同期はしません。PHP、.htaccess、.user.ini は別管理です。初回は対象ファイルの既存分を .nagi-sync/original に保存します。ファイル単位で置き換え、index.html は最後です。中断時は次回再試行します。スクリプト自体は自動更新されません。

停止するには Cron 設定を削除。通常の復旧は GitHub の対象変更を revert して次の同期を確認。緊急時は Cron を止め実行終了後に original の中身を public_html に戻します。復旧後、再同期が必要なら .nagi-sync/tree を削除して Cron を再設定してください。
