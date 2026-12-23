import { anon } from './supabase';

const FIELDS = [
  'id', 'code', 'area', 'sector', 'deal', 'unit_type', 'size_m2', 'beds', 'baths',
  'floor', 'year_built', 'price', 'price_period', 'district', 'compound',
  'furnished', 'description', 'published_at',
].join(',');

// Photos are still the repo's webp set until they are uploaded to Storage.
const IMG_BASE = process.env.NEXT_PUBLIC_IMG_BASE || 'https://moa302050-oss.github.io/rtech-eg/demo/';

const TYPE_AR = {
  apartment: 'شقة', flat: 'شقة', studio: 'استوديو', duplex: 'دوبلكس', penthouse: 'بنتهاوس',
  villa: 'فيلا', townhouse: 'تاون هاوس', twinhouse: 'توين هاوس', chalet: 'شاليه',
  office: 'مكتب', shop: 'محل', retail: 'محل', clinic: 'عيادة', warehouse: 'مخزن',
  land: 'أرض', building: 'عمارة', hotel: 'فندقي',
};

function arabicType(raw) {
  if (!raw) return '';
  const k = String(raw).trim();
  const low = k.toLowerCase();
  if (TYPE_AR[low]) return TYPE_AR[low];
  return /[\u0600-\u06FF]/.test(k) ? k : k; // already Arabic, or keep as stored
}

function num(v) {
  return v === null || v === undefined ? null : Number(v);
}

// Same object shape the demo's data.js produced, so site.js / v10.js render
// the existing screens unchanged.
function toUnit(row, media) {
  const imgs = media && media.length
    ? media.map((m) => '/api/media?p=' + encodeURIComponent(m.storage_path))
    : [1, 2, 3].map((n) => IMG_BASE + 'img/u/' + row.code + '-' + n + '.webp');
  return {
    id: row.id,
    code: row.code,
    area: row.area,
    sector: row.sector,
    deal: row.deal,
    size: num(row.size_m2),
    beds: num(row.beds),
    baths: num(row.baths),
    floor: num(row.floor),
    year: num(row.year_built),
    price: num(row.price),
    period: row.price_period || 'total',
    typeAr: arabicType(row.unit_type),
    district: row.district || '',
    compound: row.compound || '',
    furnished: Boolean(row.furnished),
    desc: row.description || '',
    published: row.published_at || null,
    imgs,
  };
}

export async function listUnits() {
  const sb = anon();
  const { data, error } = await sb
    .from('public_properties')
    .select(FIELDS)
    .order('published_at', { ascending: false, nullsFirst: false })
    .limit(1000);
  if (error) throw new Error(error.message);

  const rows = data || [];
  let media = [];
  if (rows.length) {
    const { data: m } = await sb
      .from('property_media')
      .select('property_id,storage_path,position')
      .in('property_id', rows.map((r) => r.id))
      .order('position', { ascending: true });
    media = m || [];
  }
  return rows.map((r) => toUnit(r, media.filter((m) => m.property_id === r.id)));
}
