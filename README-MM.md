# ROM Dynamics Learn အသုံးပြုနည်း

`learn.romdynamics.com` အတွက် static website ဖြစ်ပါတယ်။ `amr.romdynamics.com` project လို HTML/CSS/JavaScript ဖိုင်တွေနဲ့ ရေးထားပြီး မူလ student Flutter UI ရဲ့ အပြာ/အဖြူ theme၊ sidebar၊ robotics artwork၊ course cards နဲ့ course detail ပုံစံတွေကို ပြန်အသုံးပြုထားပါတယ်။

Flutter build၊ Docker၊ backend API၊ database၊ admin page၊ signup/signin မလိုပါ။ မူလ course ၂၇ ခုရဲ့ သင်တန်းကြေး၊ availability နဲ့ lesson outline တွေ ပါဝင်ပါတယ်။ သင်ခန်းစာ video ကို website ပေါ်မှာ တိုက်ရိုက်ဖွင့်ကြည့်တဲ့စနစ် မပါဝင်ပါ။ ဝန်ထမ်းက enrollment အတည်ပြုပြီး သင်တန်း access သီးသန့်ပေးရပါမယ်။

## စမ်းကြည့်ရန်

`public/index.html` ကို browser မှာ တိုက်ရိုက်ဖွင့်နိုင်ပါတယ်။ Local server သုံးလိုရင် project folder ထဲမှာ:

```sh
python3 -m http.server 8080 --directory public
```

ပြီးရင် `http://localhost:8080` ကို ဖွင့်ပါ။ Package install နဲ့ build step မလိုပါ။

## မတင်ခင် ဖြည့်ရမည့် link များ

**`public/data/site.js`** ဖိုင်တစ်ခုထဲမှာ ပြင်နိုင်ပါတယ်။

| နေရာ | ဖြည့်ရမည့်အချက် |
| --- | --- |
| `contacts.telegram` | မိမိတို့ Telegram contact URL အမှန် |
| `contacts.facebook` | Facebook Page URL; လောလောဆယ် AMR project ထဲက ROMROBOTS Page ကို သုံးထားပါတယ် |
| `enrollment.googleFormUrl` | Google Form ရဲ့ ကျောင်းသားဖြည့်ရမည့် responder link |
| `coin.mmkPerCoin` | 1 PCD ရဲ့ MMK တန်ဖိုး; တောင်းဆိုထားသည့်အတိုင်း `5000` ထည့်ထားပါတယ် |
| `courses` | သင်တန်းနာမည်၊ ကြေး၊ category၊ အချိန်နဲ့ သင်ခန်းစာ outline |

Telegram နဲ့ Google Form URL မရသေးလို့ အလွတ်ထားပါတယ်။ Link မဖြည့်ရသေးတဲ့နေရာမှာ အသိပေးစာ ပြထားပြီး payment မလုပ်ခင် team ကို ဆက်သွယ်ခိုင်းထားပါတယ်။ မတင်ခင် URL အမှန်တွေ ဖြည့်ပေးပါ။ Facebook Page မှန်ကန်မှုကိုလည်း စစ်ပါ။

`window.SITE_DATA =` နဲ့ နောက်ဆုံး `;` ကို မဖျက်ပါနဲ့။ ကွင်းတွေ၊ comma တွေကို မပျက်အောင် ပြင်ပါ။ ဒီဖိုင်က public ဖြစ်တာကြောင့် password၊ API key၊ ကျောင်းသားအချက်အလက်၊ screenshot၊ private Google Sheet edit link တွေ မထည့်ပါနဲ့။

## My Wallet နဲ့ PCD

My Wallet မှာ လက်ကျန် coin ကို အလွတ်ထားပါတယ်။ ကိုယ့်ရဲ့ balance သိချင်ရင် Telegram ကို ဆက်သွယ်ဖို့ ပြထားပါတယ်။

**1 PCD = 5,000 MMK** အသေသတ်မှတ်ထားပြီး `သင်တန်းကြေး ÷ 5000` နဲ့ course coin value ကို တွက်ပြပါတယ်။ ဥပမာ 350,000 MMK ဆိုရင် 70 PCD ဖြစ်ပါတယ်။ တစ်လကြေးဆိုရင် PCD ကိုလည်း တစ်လစာအဖြစ် ပြထားပါတယ်။ Website က wallet ထဲ coin အလိုအလျောက် ထည့်ပေးခြင်း မလုပ်ပါ။

## Google Form / Google Sheet ပြင်ဆင်နည်း

Google Sheet ကို ကျောင်းသားတွေ တိုက်ရိုက် edit ခိုင်းမယ့်အစား **Google Form ဖြည့်ပြီး response တွေကို Google Sheet ထဲဝင်အောင်** ချိတ်ပေးပါ။

1. Google Form တစ်ခုလုပ်ပါ။ နာမည်၊ ဖုန်း/Telegram username၊ သင်တန်း access ပေးဖို့ email၊ သင်တန်းနာမည်၊ learning format၊ ပေးသွင်းငွေ၊ payment method၊ ငွေလွှဲရက်/reference တို့ကို required field ထားပါ။
2. **Payment Screenshot** အတွက် **File upload** question ထည့်ပါ။ Image file တွေကိုသာ လက်ခံပြီး သင့်တော်တဲ့ file size limit ထားပါ။
3. Form description ထဲမှာ ငွေလွှဲရန် account နဲ့ လမ်းညွှန်ချက်အမှန် ထည့်ပါ။ အတန်းဖွင့်မဖွင့်နဲ့ အချိန်ဇယားကို အရင်အတည်ပြုဖို့ ပြောပါ။
4. **Responses → Link to Sheets** မှာ response spreadsheet တစ်ခု ချိတ်ပါ။ Screenshot တွေက Google Drive မှာ သိမ်းပြီး Sheet ထဲမှာ screenshot link တွေ ဝင်လာပါမယ်။ Response sheet နဲ့ screenshot folder ကို public မလုပ်ပါနဲ့။
5. Form ကို publish/share လုပ်ပြီး ကျောင်းသားဖြည့်ရမည့် responder URL ကို copy ယူပါ။ မိမိ organization ပြင်ပ account တစ်ခုနဲ့လည်း ဖြည့်လို့ရမရ စမ်းပါ။
6. URL ကို `public/data/site.js` ထဲက `enrollment.googleFormUrl` မှာ ထည့်ပါ။ `https://docs.google.com/forms/.../viewform` သို့မဟုတ် `https://forms.gle/...` link ကို သုံးနိုင်ပါတယ်။
7. Screenshot တစ်ခုနဲ့ test submission လုပ်ပြီး Google Sheet မှာ response ဝင်မဝင်၊ screenshot ကို ဝန်ထမ်းဖွင့်ကြည့်လို့ရမရ စမ်းပါ။

Screenshot upload အတွက် Google က Google account signin ခိုင်းပါတယ်။ ROM Dynamics website account လုပ်စရာ မလိုပါ။ Google account မသုံးနိုင်သူတွေကို Facebook/Telegram ကနေ ဝန်ထမ်းနဲ့ ဆက်သွယ်ခိုင်းနိုင်ပါတယ်။

Google လမ်းညွှန်: [Google Form နဲ့ Google Sheet ချိတ်နည်း](https://support.google.com/docs/answer/6281888?hl=en)၊ [File upload question](https://support.google.com/docs/answer/7322334?hl=en)။

### Course / ကြေး အလိုအလျောက်ဖြည့်ချင်ရင်

Google Form ရဲ့ **Pre-fill form** ကနေ course၊ learning format၊ amount အတွက် sample value တွေဖြည့်ပြီး generated link ထဲက `entry.123456` လို field ID တွေကို ယူပါ။

```js
"prefill": {
  "courseEntry": "entry.123456",
  "modeEntry": "entry.234567",
  "amountEntry": "entry.345678"
}
```

အပေါ်က ID တွေက ဥပမာပဲ ဖြစ်ပါတယ်။ မိမိ Form ရဲ့ ID အမှန်တွေ ထည့်ပါ။ Dropdown သုံးထားရင် website မှာရှိတဲ့ course / format စာသားနဲ့ တူရပါမယ်။ Prefill အတွက် full `docs.google.com` link သုံးပါ။ Short link က Form ကိုပဲ ဖွင့်ပေးပါတယ်။ Prefill ID မထည့်လည်း ကျောင်းသားက ကိုယ်တိုင်ဖြည့်နိုင်ပြီး **Copy enrollment summary** ခလုတ်လည်း ပါပါတယ်။ Response တွေကို ကျောင်းသားက ပြင်နိုင်တာကြောင့် ဝန်ထမ်းက screenshot နဲ့ ကြေးအမှန်ကို ပြန်စစ်ပြီးမှ အတည်ပြုပါ။

## Course ပြင်ဆင်နည်း

`public/data/site.js` ထဲက `courses` list ကို ပြင်ပါ။ Course အသစ်ထည့်ချင်ရင် ရှိပြီးသား object တစ်ခု copy လုပ်ပြီး `course_id`၊ `slug`၊ `title`၊ `category`၊ `duration`၊ `summary`၊ `fees`၊ `outline` တွေ ပြင်ပါ။ `slug` မထပ်စေရပါ။ ဥပမာနဲ့ အသေးစိတ်ကို [English README](README.md) မှာ ကြည့်နိုင်ပါတယ်။

- `fees[].amount`: MMK ကြေးကို နံပါတ်အဖြစ် ထည့်ပါ။ ဥပမာ `350000`။
- `fees[].mode`: သင်ယူမည့် format နာမည်။
- `fees[].basis`: `course`၊ `month` သို့မဟုတ် `module`။
- `availability`: အတန်းချိန်အရင်မေးဖို့ `contact_to_confirm` ထားပါ။
- `temporarily_closed`၊ `coming_soon`၊ `not_opening` ဆိုရင် payment ခလုတ်မပြဘဲ ပိတ်ထားသည့်အခြေအနေ ပြပါမယ်။
- `outline.sections`: ခေါင်းစဉ်၊ `videos` lesson နာမည်စာရင်းနဲ့ nested `children` တွေ ထည့်နိုင်ပါတယ်။ `total_videos` ကိုလည်း မှန်အောင် ပြင်ပါ။

Course link ဥပမာ: `https://learn.romdynamics.com/#course/robotics-engineering`။ Refresh လုပ်လည်း static hosting မှာ အလုပ်လုပ်ပါတယ်။

## Cloudflare Pages ပေါ်တင်နည်း

ဒီ folder ကို သီးသန့် Git repository အဖြစ်တင်ပြီး Cloudflare မှာ **Workers & Pages → Create application → Pages → Import an existing Git repository** ကို ရွေးပါ။

| Setting | Value |
| --- | --- |
| Framework preset | None |
| Build command | `exit 0` |
| Build output directory | `public` |
| Root directory | Repository root |
| Environment variables | မလိုပါ |

Deploy ပြီးရင် Pages project ရဲ့ **Custom domains → Set up a custom domain** မှာ **learn.romdynamics.com** ထည့်ပါ။ Cloudflare မှာ domain zone ရှိရင် လမ်းညွှန်အတိုင်း DNS record ကို confirm လုပ်ပါ။ တခြား DNS provider သုံးရင် Cloudflare ပြတဲ့ `*.pages.dev` ကို CNAME ချိတ်ပါ။ DNS သီးသန့်မချိတ်မီ Pages project ရဲ့ Custom domains ထဲမှာ domain ကို ထည့်ရပါမယ်။

`wrangler.jsonc` က Pages အတွက် ပြင်ထားပါတယ်။ Manual deploy လုပ်ချင်ရင်:

```sh
npx wrangler pages deploy public --project-name rom-learn
```

မိမိ Pages project နာမည်မတူရင် `rom-learn` ကို ပြောင်းပါ။ AMR reference project က Workers command ကို ဒီ Pages config နဲ့ မသုံးပါနဲ့။

လမ်းညွှန်: [Cloudflare static HTML](https://developers.cloudflare.com/pages/framework-guides/deploy-anything/)၊ [Custom domain](https://developers.cloudflare.com/pages/configuration/custom-domains/)။ လက်ရှိအလုပ်က implementation ဖြစ်ပြီး Cloudflare deploy၊ DNS ပြင်ဆင်မှုနဲ့ Google Form/Sheet တည်ဆောက်မှုကို မလုပ်ရသေးပါ။

## မတင်ခင် စမ်းရန်

Phone/desktop layout၊ course search/filter၊ course detail၊ outline ဖွင့်ကြည့်မှု၊ learning format တစ်ခုချင်းစီရဲ့ MMK/PCD၊ closed course အခြေအနေ၊ menu၊ back navigation၊ Facebook/Telegram URL အမှန်နဲ့ screenshot ပါတဲ့ Google Form submission တစ်ခုကို စစ်ပါ။ Site ကို browser width 320–1920px နဲ့ direct file preview မှာ စမ်းထားပါတယ်။ Form အမှန်နဲ့ end-to-end payment submission ကို link ဖြည့်ပြီးမှ စမ်းနိုင်ပါမယ်။

## Missing entry-point error ဖြေရှင်းနည်း

ဒီ error က **Workers** deploy command ဖြစ်တဲ့ `npx wrangler deploy` ကို သုံးနေချိန်မှာ default config က **Pages** အတွက် ဖြစ်နေလို့ ဖြစ်ပါတယ်။ Pages config ကို ဆက်ထိန်းထားပြီး Workers အတွက် `wrangler.workers.jsonc` ကို သီးသန့် ထည့်ထားပါတယ်။

လက်ရှိ Workers Git integration နဲ့ ဆက်သုံးမယ်ဆိုရင် Cloudflare ရဲ့ **Deploy command** ကို ဒီအတိုင်း ပြောင်းပါ:

```sh
npx wrangler deploy --config wrangler.workers.jsonc
```

Root directory ကို repository root ထားပါ။ Build command ကို အလွတ်ထားနိုင်ပြီး လိုအပ်ရင် `exit 0` ထည့်ပါ။ Config ထဲက `name` ကို Cloudflare မှာရှိတဲ့ Worker project နာမည်နဲ့ တူအောင်ထားပါ။ ဖိုင်အသစ်ကို Git push လုပ်ပြီး deployment ကို retry လုပ်ပါ။ Workers သုံးရင် `learn.romdynamics.com` ကို Worker ရဲ့ **Settings → Domains & Routes** မှာ ချိတ်ပါ။

မူလတောင်းဆိုထားတဲ့ **Pages** အဖြစ်တင်မယ်ဆိုရင် Pages project ကို ရွေး/အသစ်လုပ်ပြီး အပေါ်က Pages settings ကို သုံးပါ။ Pages အတွက် default `wrangler.jsonc` နဲ့ `wrangler pages deploy` command ကို ဆက်သုံးနိုင်ပါတယ်။

လမ်းညွှန်: [Cloudflare Workers static assets](https://developers.cloudflare.com/workers/static-assets/)။
