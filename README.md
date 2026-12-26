# MemorTech sayti

Kompaniya sayti va uning boshqaruv paneli. Sayt uch tilda (oʻzbek, rus, ingliz), kunduzgi va tungi rejimda ishlaydi. Sahifalar paneldagi konstruktorda, saytning oʻzida tahrirlanadi.

Next.js (App Router), TypeScript, Tailwind CSS.

## Ishga tushirish

Node.js 20.9 yoki yangirogʻi kerak.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # tayyor versiya
npm start        # tayyor versiyani ochish
npm run lint
```

## Boshqaruv paneli

Manzil: `/admin`. Parol `.env.local` faylidagi `ADMIN_PASSWORD` qatorida turadi (kamida 10 belgi). Parolni almashtirib, saytni qayta ishga tushirsangiz, hamma qaytadan kiradi.

| Boʻlim | Nima qilinadi |
| --- | --- |
| Dizayn | Konstruktor: bosh sahifa va Portfolio sahifasi saytdagi koʻrinishida tahrirlanadi |
| Soʻrovlar | Saytdagi formadan kelgan ism va telefonlar: qoʻngʻiroq, Telegram, holati, eslatma, oʻchirish |
| Loyihalar | Qoʻshish, tahrirlash, skrinshot yuklash, muqova rangi, tartibi, yashirish |
| Jamoa | Odam qoʻshish, portretni chiziqlarga moslab kesish |
| Fikrlar | Mijoz fikri. Faqat “Mijoz rozi” belgilangani saytga chiqadi |
| Aloqa | Telefon, email, Telegram, GitHub, LinkedIn |

- Saqlangan narsa saytda darhol yangilanadi. Bosh sahifa, filtr, umumiy sonlar, sitemap va ulashish rasmi ham oʻzi oʻzgaradi.
- Yangi yozuv “Saytga chiqarish” bosilguncha yashirin turadi. Uni “Koʻrib chiqish” orqali oldindan koʻrish mumkin.
- Tarjima yozilmagan joyda oʻzbekcha matn chiqadi. Nechta matn qolgani RU va EN yonida koʻrinadi.
- Natijaga faqat tekshirsa boʻladigan raqamni yozing.

### Konstruktor

| Nima qilasiz | Qanday |
| --- | --- |
| Tanlash | Elementni bosing. Oʻng tomonda uning sozlamalari chiqadi |
| Koʻchirish | Torting. Element toʻr chizigʻiga oʻzi yopishadi, boshqa boʻlimga ham oʻtadi. Strelkalar bir qadam suradi |
| Oʻlchami | Ramkadagi tutqichlardan torting |
| Matnni yozish | Tanlangan matnni yana bir marta bosing. Tepada tilni almashtirib, tarjimasini ham shu yerda yozing |
| Yangi element yoki boʻlim | “Qoʻshish” tugmasi: bosing yoki sahifaga torting |
| Loyiha, kartochka, hamkor | Blokni tanlab, ichidagisini bosing: tartibi, oʻlchami, matni |
| Telefon koʻrinishi | Tepadagi telefon belgisi. U yerda koʻchirilgan narsa kompyuterdagi joyini oʻzgartirmaydi |
| Ortga | Ctrl+Z. “Oldingi versiyalar” roʻyxatida saytga chiqqan oxirgi 8 ta koʻrinish ham turadi |

- Oʻzgarishlar “Saytga chiqarish” bosilguncha faqat shu brauzerda turadi va oʻzi saqlanib boradi.
- **Hamkorlar:** istalgan logotipni yuklang. Foni olib tashlanadi, saytda bir rangda turadi, ustiga borilganda oʻz rangiga qaytadi.
- Menyu boʻlimlardan yigʻiladi: boʻlimda “Menyuda koʻrinsin” yoqilgan boʻlsa, chiqadi.
- Loyiha soni, soha va texnologiyalar soni qoʻlda yozilmaydi, saytdagi maʼlumotdan hisoblanadi.

## Maʼlumotlar qayerda

Kompyuterda va oʻz serveringizda: `storage/` papkasida (boshqa joy kerak boʻlsa, `STORAGE_DIR` ga toʻliq yoʻlini yozing). Vercelʼda: loyihaga ulangan yopiq Blob omborida. Ichi bir xil:

| Nomi | Nima |
| --- | --- |
| `design.json`, `design-versions.json` | Sahifalar va ularning oldingi koʻrinishlari |
| `projects.json`, `team.json`, `testimonials.json`, `contacts.json` | Saytdagi maʼlumotlar |
| `inquiries.json` | Mijozlarning soʻrovlari |
| `media/` | Yuklangan rasmlar |
| `backup/` | Eski nusxalar: papkada oxirgi 40 tasi, Blobʼda oxirgi 60 kunligi |

- **Zaxira nusxa:** shu fayllarni nusxalashning oʻzi yetadi. Ular ichida mijozlarning aloqa maʼlumotlari bor, GitHubga qoʻymang (`storage/` `.gitignore` da yopilgan).
- **Eski holatga qaytarish:** kerakli faylni `backup/` dan olib, asosiysining oʻrniga qoʻying. Papkada sayt 5 daqiqa ichida yangilanadi, Vercelʼda paneldan biror narsani saqlang yoki Redeploy bosing.
- `src/design/initial.ts` dagi sahifalar va `src/data/` dagi loyiha, jamoa, aloqa maʼlumotlari faqat boshlangʻich nusxa. Boʻlim panelda birinchi marta saqlangach, sayt uni ombordan oʻqiydi.

## Kodda qolgan matnlar

| Nimani oʻzgartirasiz | Qayerda |
| --- | --- |
| Forma, menyu, loyiha sahifasidagi doimiy yozuvlar | `src/i18n/uz.ts`, `ru.ts`, `en.ts` |
| Ranglar | `src/styles/system.css` |
| Elementlarning koʻrinishi va toʻr | `src/styles/design.css` |

Bu matnlar uchala tilda yozilishi shart. Biri qolib ketsa, TypeScript xato koʻrsatadi va build toʻxtaydi.

## Soʻrovlar Telegramga ham kelishi uchun

Soʻrovlar panelda bot boʻlmasa ham saqlanadi. Telegramda xabar olish uchun:

1. @BotFather orqali bot oching va tokenini oling.
2. Botga yozing yoki uni guruhga qoʻshing, keyin chat ID raqamini aniqlang.
3. `.env.local` fayliga `TELEGRAM_BOT_TOKEN` va `TELEGRAM_CHAT_ID` ni yozib, saytni qayta ishga tushiring.

## Vercelʼga joylash

1. Vercelʼda **Add New → Project** orqali shu repozitoriyni tanlang. **Environment Variables** ga `ADMIN_PASSWORD` ni qoʻshib, **Deploy** bosing.
2. Loyihaning **Storage** boʻlimida **Blob** ombor oching: **Private**, hudud `fra1`, muhit faqat **Production**. Usiz sayt ochiladi, lekin panel hech narsa saqlamaydi.
3. **Deployments** boʻlimida oxirgi versiyaga **Redeploy** bosing.

### Domen

memortech.uz loyihaning **Settings → Domains** boʻlimiga qoʻshilgan, `www` unga yoʻnaltiriladi. DNS yozuvlari domen olingan joyda (Ahost):

| Turi | Nomi | Qiymati |
| --- | --- | --- |
| A | memortech.uz | `216.198.79.1` |
| CNAME | www | `67a4de3ae5f70b46.vercel-dns-017.com` |

Nameserverʼlarni Vercelʼga oʻtkazmang: shu domendagi boshqa loyihalarning `api.…` manzillari ham Ahostʼdagi yozuvlarda turadi.

Qisqa havolalar (`memortech.uz/h` kabi) loyihaning **CDN → Routing Rules** boʻlimida, kodsiz qoʻshiladi va oʻzgartiriladi. Ahostʼdagi “Domenni yoʻnaltirish” endi ishlamaydi.

Kodda manzil yozilmaydi: sayt Vercelʼdagi asosiy domenini oʻzi biladi, domen almashsa, bir marta **Redeploy** qilinadi. Keyin `git push` qilingan har bir oʻzgarish saytga oʻzi chiqadi, paneldagi maʼlumotlarga tegmaydi.

Vercelʼning bepul (Hobby) tarifi notijorat loyihalar uchun. Kompaniya sayti uchun Pro tarif yoki oʻz serveringiz kerak boʻladi.

## Oʻz serveringizga qoʻyish

1. `.env.example` dan nusxa olib, `.env.local` deb nomlang va qiymatlarni yozing. `NEXT_PUBLIC_SITE_URL` build paytida oʻqiladi, shuning uchun uni oldin yozing.
2. `npm ci`, `npm run build`, keyin `npm start`. Sayt bitta jarayonda ishlasin (pm2 da `cluster` emas, `fork`).
3. Oldiga nginx va https qoʻying. Https boʻlmasa, panelga kirib boʻlmaydi.

```nginx
server {
    server_name memortech.uz;
    client_max_body_size 20m;                                          # skrinshotlar uchun

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;                                   # panelda saqlash uchun
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;   # spamdan himoya uchun
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Yangi versiya qoʻyganda `storage/` ga tegmang. Kompyuterda tahrirlagan maʼlumotlaringiz serverda ham kerak boʻlsa, `storage/` papkasini koʻchiring.

## Bilib qoʻying

- Asosiy til oʻzbekcha: `/`. Ruscha: `/ru`, inglizcha: `/en`.
- `public/` dagi rasmni eski nomi bilan almashtirsangiz, sayt 30 kungacha eskisini koʻrsatishi mumkin. Yangi nom bering.
- Yashil fonda matn doim qora: oq matn bu yashilda yaxshi oʻqilmaydi.
- Manzaralar (`public/scene/`) shu sayt uchun chizilgan, birovning surati emas.
- Shrift: Onest (SIL Open Font License, `src/fonts/OFL.txt`). Oʻzbekcha oʻ va gʻ uchun `ʻ` (U+02BB), tutuq belgisi uchun `ʼ` (U+02BC) ishlatilgan. Panel oddiy `'` belgisini oʻzi toʻgʻrilaydi.
