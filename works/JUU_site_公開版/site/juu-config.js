/* ==========================================================================
   JUU arts & stay — 掲載数値の設定ファイル
   --------------------------------------------------------------------------
   ・このファイルの「ここから書き換え」の範囲だけを編集してください。
   ・値を変えると、index.html と art.html の両方（英語版・日本語版）に反映されます。
   ・null にした項目は「確認中」（英語版は「TBC」）と表示されます。
   ・値が確認できたら、null を数値に書き換えるだけで元の表示に戻ります。
   ========================================================================== */
window.JUU_CONFIG = {

  /* ===== ここから書き換え ===== */

  /* 宿の基本情報 */
  openYear: 2019,          // 開業年
  priceFrom: null,         // ※現在サイトでは未使用（料金は各予約サイトへ誘導する表記に変更）
  minNights: 2,            // 最少宿泊数（泊）。「2泊〜」「2泊3日から」と表示

  /* アクセスの所要時間（分） */
  access: {
    chidoribashi: 5,       // 千鳥橋駅から徒歩
    nishikujo: 10,         // JR西九条駅から徒歩
    usjTaxi: 10,           // USJからタクシー
    namba: 15,             // なんばから電車
    kix: 70,               // 関西国際空港から
    kyoto: 60              // 京都から電車
  },

  /* 確認中の数値（運営に確認できたら値を入れる） */
  reviewCount: 116,        // レビュー件数（Airbnb・2026年12月時点）
  bookingScore: 8.2,       // Booking.com 評価スコア（2026年12月時点・クチコミ14件）
  bookingScoreMax: 10,     // Booking.com の満点（通常は 10 のまま）
  airbnbRating: 4.91,      // Airbnb 評価（2026年12月時点）
  superhost: null,         // スーパーホスト  true＝表示 / false＝表示しない / null＝確認中

  /* 表示の切り替え（true＝表示 / false＝非表示） */
  showNews: false,             // お知らせ欄（セクション全体）と、ヘッダー・フッターの「お知らせ」リンク
  showInstagramNews: false,    // お知らせ欄のInstagramリンクと「Instagramでもご覧いただけます」の文
  showInstagramFooter: false   // フッターのInstagramリンク（index.html・art.html）

  /* ===== ここまで ===== */
};


/* --------------------------------------------------------------------------
   ここから下は表示のための仕組みです（通常は編集不要）
   -------------------------------------------------------------------------- */
(function () {
  var C = window.JUU_CONFIG;
  var known = function (v) { return v !== null && v !== undefined && v !== ''; };

  /* 1) 表示の切り替え：ページが描かれる前にCSSで隠す（ちらつき防止） */
  var flags = {
    news:            !!C.showNews,
    instagramNews:   !!C.showInstagramNews,
    instagramFooter: !!C.showInstagramFooter,
    bookingKnown:    known(C.bookingScore),
    airbnbKnown:     known(C.airbnbRating) || C.superhost === true,
    bookingPerfect:  known(C.bookingScore) && Number(C.bookingScore) >= Number(C.bookingScoreMax)
  };
  var hide = [];
  for (var f in flags) { if (!flags[f]) hide.push('[data-if="' + f + '"]'); }
  var css = '.is-pending{color:var(--mute)}' +
            '.score-num.is-pending{font-size:clamp(3rem,7vw,5.5rem);letter-spacing:.04em}' +
            'html[lang="ja"] .score-num.is-pending{font-family:var(--serif-jp);font-weight:300}';
  if (hide.length) css += hide.join(',') + '{display:none!important}';
  var st = document.createElement('style');
  st.id = 'juu-config-style';
  st.textContent = css;
  (document.head || document.documentElement).appendChild(st);

  /* 2) 数値の差し込み */
  function lang() { return (document.documentElement.lang || 'en').indexOf('ja') === 0 ? 'ja' : 'en'; }
  function pending(l) { return l === 'ja' ? '確認中' : 'TBC'; }
  function num(v) { return String(Number(v)); }
  function get(path) {
    return path.split('.').reduce(function (o, k) { return (o === null || o === undefined) ? o : o[k]; }, C);
  }

  /* 戻り値が null のときは「確認中」を表示 */
  var R = {
    openYear:      function () { return known(C.openYear) ? String(C.openYear) : null; },
    reviewCount:   function () { return known(C.reviewCount) ? String(C.reviewCount) : null; },
    priceFrom:     function () { return known(C.priceFrom) ? Number(C.priceFrom).toLocaleString('en-US') : null; },
    minNights:     function () { return known(C.minNights) ? num(C.minNights) : null; },
    minNightsDays: function () { return known(C.minNights) ? String(Number(C.minNights) + 1) : null; },

    /* ヒーロー下：10/10 */
    bookingHero: function () {
      if (!known(C.bookingScore)) return null;
      return num(C.bookingScore) + '<sup style="font-size:.6em;color:var(--mute)">/' + num(C.bookingScoreMax) + '</sup>';
    },
    /* §05 の大きな数字：10.0 */
    bookingBig: function () {
      if (!known(C.bookingScore)) return null;
      var p = Number(C.bookingScore).toFixed(1).split('.');
      return p[0] + '<sup>.' + p[1] + '</sup>';
    },
    /* 予約ブロック：Rated 10 / 10（未確認のときは行ごと非表示） */
    bookingLine: function (l) {
      if (!known(C.bookingScore)) return l === 'ja' ? '評価 確認中' : 'Rating TBC';
      return (l === 'ja' ? '評価 ' : 'Rated ') + num(C.bookingScore) + ' / ' + num(C.bookingScoreMax);
    },
    /* 予約ブロック：Superhost · 4.91（評価もスーパーホストも未確認のときは行ごと非表示） */
    airbnbLine: function (l) {
      var sh = C.superhost === true ? (l === 'ja' ? 'スーパーホスト' : 'Superhost') : '';
      var rt = known(C.airbnbRating) ? String(C.airbnbRating) : '';
      return [sh, rt].filter(Boolean).join(' · ');
    },
    /* アートページのクレジット：「スーパーホスト。」（確認中のあいだは何も出さない） */
    superhostBio: function (l) {
      return C.superhost === true ? (l === 'ja' ? 'スーパーホスト。' : 'Superhost. ') : '';
    }
  };

  function apply() {
    var l = lang();
    var els = document.querySelectorAll('[data-v]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], key = el.getAttribute('data-v');
      var out = R[key] ? R[key](l) : (known(get(key)) ? String(get(key)) : null);
      if (out === null) { el.textContent = pending(l); el.classList.add('is-pending'); }
      else { el.innerHTML = out; el.classList.remove('is-pending'); }
    }
    /* 検索エンジン向けの評価（構造化データ）は、件数と評価の両方が確認できたときだけ出す */
    var ld = document.querySelector('script[type="application/ld+json"]');
    if (ld) {
      try {
        var d = JSON.parse(ld.textContent);
        if (d && d['@type']) {
          /* 他社サイト（Airbnb等）の評価を自社の構造化データに入れることは
             Googleのガイドラインで認められていないため、常に削除する。
             画面上の評価表示はそのまま残る。 */
          delete d.aggregateRating;
          ld.textContent = JSON.stringify(d, null, 2);
        }
      } catch (e) {}
    }
  }

  window.JUU_apply = apply;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply);
  else apply();
})();
