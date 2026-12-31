# Hotspots on a unit photo

A hotspot is one dot on a unit photo that a client taps to read a short line about
that spot: the balcony, the kitchen, the entrance. It is the one idea taken from
the Silva reel (1 Jan 2027), and it is the whole feature: no new page, no new
section, no change to the layout.

Files: `hotspots.js`, `hotspots.css`, `hotspots.json`, loaded by `unit.html` only.

## Where the definitions live

Two places, read in this order by `RT_HOTSPOTS`:

1. `unit.hotspots` — an array on the unit object. This is the shape the database
   will return, so the day a `property_hotspots` table exists the only change is
   in `data-live.js`: select the rows and put them on the unit.
2. `hotspots.json` — the same rows keyed by unit code, for today, while no table
   exists. One file, one fetch, no build step.

A row is the row the table will hold:

```json
{
  "RT-401": [
    {
      "photo_index": 0,
      "x": 38.5,
      "y": 62,
      "title_ar": "البلكونة",
      "title_en": "Balcony",
      "body_ar": "بلكونة على الشارع، تكفي ترابيزة وأربع كراسي."
    }
  ]
}
```

- `x`, `y` are percentages of the photo itself (0 to 100), not of the screen. The
  photo is drawn with `object-fit: cover`, so `hotspots.js` maps the percentage
  through the crop: a dot lands on the same balcony at 390px and at 1440px.
- `photo_index` is the index into the unit's photo list (`unit.imgs`), so a unit
  with several photos can carry a different set of dots per photo.
- `title_en` is optional. Arabic first, English under it, as everywhere else.

The matching table, when the time comes:

```sql
create table property_hotspots (
  id uuid primary key default gen_random_uuid(),
  property_code text not null,
  photo_index int not null default 0,
  x numeric not null check (x >= 0 and x <= 100),
  y numeric not null check (y >= 0 and y <= 100),
  title_ar text not null,
  title_en text,
  body_ar text not null,
  sort int not null default 0,
  created_at timestamptz not null default now()
);
```

`hotspots.json` then shrinks to `{}` and stops being read.

## What the code refuses to draw

- **No photo, no dots.** The dots live inside the photo element; a unit with no
  photo has no element to hang them on, so nothing renders. No dot ever floats on
  an empty frame or a placeholder.
- **A photo that fails to load** takes its dots with it (`error` clears the layer).
- **No definition, no dots.** There is no default set and no guessed set. A unit
  nobody has annotated shows nothing at all. Today `hotspots.json` is `{}` and no
  unit has an uploaded photo, so every unit page renders exactly as it did before
  this feature existed.
- **A row with no title or no body** is dropped: a dot that opens an empty card is
  worse than no dot.
- **Nothing is written.** Hotspots are read-only content. No table, no write, no
  consent needed, nothing stored on the visitor's device.

## The interaction

- A dot is a `<button>` with a 44px target (the gold circle is 22px). Tap opens a
  card next to the dot; tap the same dot, the close button, anywhere else, or
  Escape closes it. Hover is never required.
- Dots carry a number, so the state is not signalled by colour alone.
- The card is clamped inside the photo, so it never leaves the frame on a phone.
- Under `prefers-reduced-motion: reduce` the pulse stops and the card does not
  animate.

## Copy rules for whoever fills the file

Same rules as the rest of the site: Egyptian عامية, one short sentence, no claim
about the unit that is not visible in that photo, no promise, no em dash. Describe
what is there: «بلكونة على الشارع، تكفي ترابيزة وأربع كراسي.» not «إطلالة مميزة».

## The first set: nothing can be written yet

A row needs two numbers that only exist once there is a photo: `x` and `y`. None
of the three published units has a photo (every row comes back with `imgs: []`
while the media bucket is empty), so there is no image to place a dot on and no
position that would mean anything. A coordinate written now would be a place on
a photo that does not exist, which is exactly the kind of invention this file
refuses. `hotspots.json` therefore stays `{}`, and it will stay `{}` until a unit
has both a photo and a person who looked at that photo.

What each unit's own row does support, once its photo arrives. Taken from
`public_properties` on 1 Jan 2027, nothing added:

| Unit | What the row says | What a spot could be about |
| --- | --- | --- |
| RT-401 | شقة للبيع، 145 م²، 3 غرف، 2 حمام، Palm Hills، التجمع الخامس، غير مفروشة، «شقة ٣ غرف بفيو جنينة» | the three bedrooms, the two bathrooms, the garden view |
| RT-402 | شقة للإيجار، 110 م²، 2 غرف، 2 حمام، Beverly Hills، الشيخ زايد، غير مفروشة | the two bedrooms, the two bathrooms |
| RT-403 | شاليه للبيع، 95 م²، 2 غرف، 1 حمام، Stella، العين السخنة، «شاليه على البحر» | the two bedrooms, the bathroom, the sea side |

A field in the row is what a spot may talk about, not the spot itself: the
position still has to come from someone looking at the actual photo, and the
sentence still has to describe what is visible there.

One conflict to settle before RT-402 gets any spot text: the row says
`furnished: false` and its description says «إيجار مفروش». Both cannot be true.
