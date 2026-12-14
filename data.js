(function () {
  "use strict";

  const GENRES = [
    {
      id: "genre1",
      label: "ジャンル1",
      subtitle: "系統",
      options: [
        { code: "W", label: "和食", en: "Washoku", emoji: "🥢", colorClass: "badge-washoku" },
        { code: "Y", label: "洋食", en: "Yoshoku", emoji: "🍽️", colorClass: "badge-yoshoku" },
        { code: "C", label: "中華", en: "Chinese", emoji: "🥟", colorClass: "badge-chinese" },
        { code: "E", label: "エスニック・その他", en: "Ethnic & Other", emoji: "🌶️", colorClass: "badge-ethnic" }
      ]
    },
    {
      id: "genre2",
      label: "ジャンル2",
      subtitle: "主食",
      options: [
        { code: "R", label: "米", en: "Rice", emoji: "🍚", colorClass: "badge-rice" },
        { code: "N", label: "麺", en: "Noodles", emoji: "🍜", colorClass: "badge-noodles" },
        { code: "F", label: "粉物・その他", en: "Flour & Other", emoji: "🥞", colorClass: "badge-flour" }
      ]
    },
    {
      id: "genre3",
      label: "ジャンル3",
      subtitle: "メイン",
      options: [
        { code: "M", label: "肉", en: "Meat", emoji: "🥩", colorClass: "badge-meat" },
        { code: "S", label: "魚", en: "Seafood", emoji: "🐟", colorClass: "badge-seafood" }
      ]
    }
  ];

  const COMBINATIONS = {
    WRM: {
      title: "王道ガッツリ定食タイプ",
      tagline: "白米と肉の安定感にすべてを委ねたい、実直な満腹志向。",
      dishes: ["生姜焼き定食", "牛丼", "親子丼", "鶏の唐揚げ定食"],
      emoji: "🍖"
    },
    WRS: {
      title: "癒やしの和心職人タイプ",
      tagline: "出汁と魚の旨みが染みわたる、丁寧なごちそうを求める気分。",
      dishes: ["海鮮丼", "焼き魚定食", "寿司", "うな重"],
      emoji: "🍣"
    },
    WNM: {
      title: "濃厚だしススリストタイプ",
      tagline: "和風出汁に肉のコクを合わせた一杯で、勢いよく満たされたい。",
      dishes: ["肉うどん", "鴨南蛮そば", "鶏白湯ラーメン", "豚バラつけそば"],
      emoji: "🍲"
    },
    WNS: {
      title: "粋な旨味ハンタータイプ",
      tagline: "魚介の香りとつるっとした喉越しをスマートに楽しむ通好み。",
      dishes: ["魚介出汁ラーメン", "鯛塩ラーメン", "冷やし海鮮そば", "あさりうどん"],
      emoji: "🍥"
    },
    WFM: {
      title: "屋台のお祭り番長タイプ",
      tagline: "ソースの香りとアツアツの鉄板で、テンションを一気に上げたい。",
      dishes: ["豚玉お好み焼き", "豚モダン焼き", "もんじゃ焼き", "ねぎ焼き"],
      emoji: "🥢"
    },
    WFS: {
      title: "鉄板シーフード職人タイプ",
      tagline: "外はカリッと中はふわっと、魚介の風味を粉物で味わう粋な選択。",
      dishes: ["たこ焼き", "海鮮お好み焼き", "明石焼き", "しらすお好み焼き"],
      emoji: "🐙"
    },
    YRM: {
      title: "ご褒美ビストロ主役タイプ",
      tagline: "濃厚ソースとライスが織りなす、満足度120%の王様ディナー。",
      dishes: ["ハンバーグライス", "カツカレー", "ロコモコ", "ビーフストロガノフ"],
      emoji: "🍛"
    },
    YRS: {
      title: "海辺のカフェ優雅タイプ",
      tagline: "バターやクリームと魚介のハーモニーで、ちょっとおしゃれに満たされたい。",
      dishes: ["シーフードドリア", "シーフードピラフ", "魚介のパエリア", "サーモンポキボウル"],
      emoji: "🥘"
    },
    YNM: {
      title: "濃厚ソース絡めマスタータイプ",
      tagline: "フォークに絡むお肉とソースのコクを、夢中で味わいたい気分。",
      dishes: ["ボロネーゼ", "カルボナーラ", "ナポリタン", "ローストビーフまぜパスタ"],
      emoji: "🍝"
    },
    YNS: {
      title: "地中海リゾート気分タイプ",
      tagline: "魚介の旨みとオイル・トマトの香りで、軽やかに華やぐ一皿。",
      dishes: ["ペスカトーレ", "明太子パスタ", "ボンゴレビアンコ", "サーモンクリームパスタ"],
      emoji: "🦐"
    },
    YFM: {
      title: "ジャンク愛の開放者タイプ",
      tagline: "理性より本能に従う日。チーズと肉と小麦の無敵トリオに飛び込もう。",
      dishes: ["ハンバーガー", "ミートラバーズピザ", "BLTサンド", "ホットドッグ"],
      emoji: "🍔"
    },
    YFS: {
      title: "おしゃれベーカリー通タイプ",
      tagline: "サクッと軽やかなパンや生地に、魚介の旨みを挟んでスマートに。",
      dishes: ["フィッシュバーガー", "ツナメルトサンド", "スモークサーモンベーグル", "アンチョビピザ"],
      emoji: "🥪"
    },
    CRM: {
      title: "火力全開チャーハン覇者タイプ",
      tagline: "強火で炒めた肉とご飯の香ばしさに、レンゲが止まらない。",
      dishes: ["チャーシュー炒飯", "青椒肉絲定食", "回鍋肉定食", "魯肉飯（ルーローハン）"],
      emoji: "🍚"
    },
    CRS: {
      title: "海鮮あんかけ賢者タイプ",
      tagline: "とろみのある旨味餡と魚介の食感で、心まで温まる実力派。",
      dishes: ["エビチリ定食", "海鮮あんかけ炒飯", "中華丼", "天津飯"],
      emoji: "🍤"
    },
    CNM: {
      title: "背徳スープ飲み干しタイプ",
      tagline: "ガツンと効いた肉ダシと中華麺の快感に、理性が負ける最高の一杯。",
      dishes: ["チャーシュー麺", "担々麺", "家系ラーメン", "油そば"],
      emoji: "🍜"
    },
    CNS: {
      title: "海鮮チャンポン名人タイプ",
      tagline: "魚介のスープがしみ込んだ麺を、具材ごと豪快に味わう実力派。",
      dishes: ["海鮮あんかけ焼きそば", "長崎ちゃんぽん", "海老ワンタン麺", "海鮮塩ラーメン"],
      emoji: "🥢"
    },
    CFM: {
      title: "点心ハシゴ冒険家タイプ",
      tagline: "肉汁じゅわっと溢れる皮もの天国。いくつでも食べられそうな無敵感。",
      dishes: ["焼き餃子", "肉まん", "小籠包", "焼売"],
      emoji: "🥟"
    },
    CFS: {
      title: "海老点心グルメ通タイプ",
      tagline: "ぷりっと弾けるエビや魚介の点心を、一口ごとにじっくり堪能したい。",
      dishes: ["海老蒸し餃子", "海鮮春巻き", "大根餅", "海老トースト"],
      emoji: "🥟"
    },
    ERM: {
      title: "スパイス情熱トラベラータイプ",
      tagline: "異国の香りと肉のパンチで、いつもの日常から一瞬でトリップしたい。",
      dishes: ["ガパオライス", "カオマンガイ", "タコライス", "バターチキンカレー"],
      emoji: "🍛"
    },
    ERS: {
      title: "南国マーケット探検家タイプ",
      tagline: "爽やかなハーブやスパイスの刺激と魚介の組み合わせに惹かれる気分。",
      dishes: ["グリーンカレー", "海鮮ナシゴレン", "トムヤム炒飯", "フィッシュカレー"],
      emoji: "🌴"
    },
    ENM: {
      title: "アジア屋台の自由人タイプ",
      tagline: "異国の麺とスパイス香るお肉をずるっと啜る、肩の力が抜けた最高タイム。",
      dishes: ["牛肉のフォー", "韓国冷麺", "ジャージャー麺", "ラクサ"],
      emoji: "🍜"
    },
    ENS: {
      title: "酸味と辛味の芸術家タイプ",
      tagline: "甘・辛・酸の絶妙なバランスと魚介の旨みがクセになる感覚派。",
      dishes: ["パッタイ", "トムヤムクンヌードル", "海鮮スンドゥブ", "ミーゴレン"],
      emoji: "🌶️"
    },
    EFM: {
      title: "多国籍ストリート王タイプ",
      tagline: "片手でかぶりつくワールドワイドな肉×生地で、気分も最高潮。",
      dishes: ["ケバブサンド", "ビーフタコス", "キーマカレー＆ナン", "プルコギキンパ"],
      emoji: "🌮"
    },
    EFS: {
      title: "異国シーフード開拓者タイプ",
      tagline: "ちょっと珍しい組み合わせにワクワクする、食の冒険心が止まらない日。",
      dishes: ["フィッシュタコス", "海鮮チヂミ", "バインセオ", "シーフードカレー＆ナン"],
      emoji: "🌯"
    }
  };

  window.MESHI_BTI_DATA = {
    GENRES: GENRES,
    COMBINATIONS: COMBINATIONS
  };
})();
