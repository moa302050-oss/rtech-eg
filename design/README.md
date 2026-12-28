# design/ — صور التصاميم المصدر / Source design screens

الفولدر ده مخصص لصور الشاشات اللي متصممة في فيجما، عشان أي وكيل كود (Claude Code أو غيره) يقرا الشكل الحقيقي ويبني منه، بدل ما يخمّن.

This folder holds the design screens exported from Figma, so any coding agent builds from the real design instead of guessing.

---

## بالعربي

### ١. إزاي تصدّر الشاشة من فيجما

- علّم على **الفريم (Frame)** اللي فيه الشاشة كاملة، مش على عنصر جواه.
- من البانل اليمين، تحت خالص، افتح **Export** → دوس **+** → اختار **PNG** → اختار **2x** → دوس **Export**.
- أو بسرعة: كليك يمين على الفريم → **Copy/Paste as** → **Copy as PNG**. دي بتنزل بمقاس 1x وبتتحط في الكليبورد، فالصقها في ملف. لو محتاج 2x استخدم طريق Export الأول.

مهم: الصورة تكون تصدير من فيجما نفسه، مش سكرين شوت من المتصفح ولا صورة موبايل مصوّرة بكاميرا. ومتقصّش الفريم، سيب الشاشة كاملة بحوافها.

### ٢. إزاي تسمّي الملف

`screen-name@2x.png`

- كله حروف صغيرة، وكلمات مفصولة بشرطة: `home@2x.png`، `unit-detail@2x.png`.
- لو الشاشة ليها نسختين موبايل وديسكتوب: `home-mobile@2x.png` و `home-desktop@2x.png`.
- لو ليها حالات (فاضي، تحميل، خطأ): نفس الاسم + الحالة، زي `units-empty@2x.png`.
- PNG بس. مفيش JPG ولا صور مضغوطة.

### ٣. الفولدر الصح لكل شاشة

| الفولدر | الشاشة | صفحتها في المنصة |
| --- | --- | --- |
| `home/` | الرئيسية | `index.html` |
| `units/` | الوحدات / النتائج | `listings.html` |
| `unit-detail/` | تفاصيل الوحدة | `unit.html` |
| `search/` | الفلاتر والبحث والخريطة | `v24/filters.html` و `v24/map.html` |
| `owner/` | لوحة المالك وقائمة وحداته | `owner.html` و `v24/dash.html` |
| `admin/` | لوحة الإدارة والأعضاء | `v24/admin.html` |

شاشات تانية موجودة في المنصة ولسه ملهاش فولدر (زي `add.html` لإضافة وحدة، و`v24/queue.html` لطلبات الوحدات، و`v24/team.html` للأعضاء، و`v13/assistant.html` للمساعد). اعمل فولدر بنفس الطريقة لما تحتاجها.

### ٤. إزاي تقول للوكيل يبني منها

بعد ما تحط الصورة، اكتب له بالحرف:

```
ابنِ الشاشة من design/home/home@2x.png
```

ولو فيه أكتر من صورة لنفس الشاشة، سمّيهم في الطلب. والوكيل يفتح الصورة ويشتغل من بكسلاتها، مش من وصف مكتوب.

---

## English

### 1. Exporting a screen from Figma

- Select the **Frame** that holds the whole screen, not an element inside it.
- In the right panel, at the bottom, open **Export** → press **+** → choose **PNG** → choose **2x** → press **Export**.
- Faster route: right-click the frame → **Copy/Paste as** → **Copy as PNG**. That one is 1x and goes to the clipboard, so paste it into a file. Use the Export route when you need 2x.

The image must be a real Figma export, not a browser screenshot or a photo of a phone. Do not crop the frame; keep the whole screen with its edges.

### 2. Naming

`screen-name@2x.png`

- Lowercase, words joined by hyphens: `home@2x.png`, `unit-detail@2x.png`.
- Mobile and desktop versions: `home-mobile@2x.png` and `home-desktop@2x.png`.
- States (empty, loading, error): same name plus the state, e.g. `units-empty@2x.png`.
- PNG only, no JPG, no compressed images.

### 3. Which subfolder

| Folder | Screen | Page in the build |
| --- | --- | --- |
| `home/` | Home | `index.html` |
| `units/` | Units / results | `listings.html` |
| `unit-detail/` | Unit detail | `unit.html` |
| `search/` | Filters, search, map | `v24/filters.html`, `v24/map.html` |
| `owner/` | Owner panel and owner's unit list | `owner.html`, `v24/dash.html` |
| `admin/` | Admin and members | `v24/admin.html` |

Other screens exist without a folder yet (`add.html` for adding a unit, `v24/queue.html` for the unit queue, `v24/team.html` for members, `v13/assistant.html` for the assistant). Add a folder the same way when you need one.

### 4. Telling the agent to build from it

Once the image is in place, say:

```
Build the screen from design/home/home@2x.png
```

If there is more than one image for the same screen, name them in the request. The agent opens the image and works from its pixels, not from a written description.

---

The screens here are the source of truth for layout and graphics. Colour, type and copy still come from `DESIGN.md` and `COPY.md`.
