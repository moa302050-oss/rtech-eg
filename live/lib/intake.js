const AREAS = new Set(['capital', 'mostakbal', 'newcairo', 'zayed', 'october', 'coast', 'sokhna', 'obour', 'shorouk']);
const SECTORS = new Set(['residential', 'commercial', 'admin', 'medical', 'hotel', 'coastal', 'industrial', 'land']);
const DEALS = new Set(['sale', 'rent']);

export function e164Egypt(raw) {
  const d = String(raw || '').replace(/\D/g, '');
  if (/^01[0-9]{9}$/.test(d)) return '+20' + d.slice(1);
  if (/^20[0-9]{10}$/.test(d)) return '+' + d;
  if (/^[1-9][0-9]{7,14}$/.test(d)) return '+' + d;
  return null;
}

function numOrNull(v) {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(String(v).replace(/[^\d.]/g, ''));
  return Number.isFinite(n) ? n : null;
}

function intOrNull(v) {
  const n = numOrNull(v);
  return n === null ? null : Math.round(n);
}

function pickArea(v) {
  const k = String(v || '').trim();
  return AREAS.has(k) ? k : null;
}

function pickSector(v) {
  const k = String(v || '').trim();
  return SECTORS.has(k) ? k : null;
}

export function ownerTrackingCode() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let s = '';
  for (let i = 0; i < 6; i += 1) s += alphabet[Math.floor(Math.random() * alphabet.length)];
  return 'RT-O-' + s;
}

// owner_requests: the wizard's payload, mapped onto the table.
export function buildOwner(data, idempotencyKey) {
  const d = data || {};
  const name = String(d.name || '').trim();
  const phone = e164Egypt(d.phone);
  if (name.length < 2 || name.length > 120) return { error: 'اكتب اسمك.' };
  if (!phone) return { error: 'اكتب رقم واتساب مصري صحيح، زي 01012345678.' };
  const deal = DEALS.has(d.deal) ? d.deal : 'sale';
  const price = numOrNull(d.price);
  if (!price || price <= 0) return { error: 'السعر لازم يكون موجود.' };
  const size = numOrNull(d.size);
  if (!size || size <= 0) return { error: 'المساحة لازم تكون موجودة.' };
  return {
    row: {
      tracking_code: ownerTrackingCode(),
      idempotency_key: idempotencyKey,
      profile_id: null,
      full_name: name,
      whatsapp_phone: phone,
      area: pickArea(d.area),
      sector: pickSector(d.sector),
      deal,
      unit_type: String(d.typeAr || '').slice(0, 60) || null,
      size_m2: size,
      price,
      district: String(d.district || '').slice(0, 120) || null,
      compound: String(d.compound || '').slice(0, 120) || null,
      description: String(d.desc || '').slice(0, 2000) || null,
      source: 'form',
      status: 'received',
    },
    phone,
    name,
  };
}

// search_requests: reference_code and status come from the DB trigger.
export function buildSearch(data, idempotencyKey) {
  const d = data || {};
  const name = String(d.name || '').trim();
  const phone = e164Egypt(d.phone);
  if (name.length < 2 || name.length > 120) return { error: 'اكتب اسمك.' };
  if (!phone) return { error: 'اكتب رقم واتساب مصري صحيح، زي 01012345678.' };
  const bmin = numOrNull(d.budgetMin);
  const bmax = numOrNull(d.budgetMax);
  if (bmin === null && bmax === null) return { error: 'اكتب الميزانية، ولو تقديري.' };
  if (bmin !== null && bmax !== null && bmin > bmax) return { error: 'الميزانية: الأقل أكبر من الأعلى.' };
  const beds = intOrNull(d.beds);
  return {
    row: {
      idempotency_key: idempotencyKey,
      profile_id: null,
      full_name: name,
      whatsapp_phone: phone,
      deal: DEALS.has(d.deal) ? d.deal : 'sale',
      area: pickArea(d.area),
      sector: pickSector(d.sector),
      budget_min: bmin,
      budget_max: bmax,
      beds_min: beds,
      beds_max: null,
      pay_method: String(d.pay || '').slice(0, 40) || null,
      timing: String(d.when || '').slice(0, 40) || null,
      note: String(d.note || '').slice(0, 1000) || null,
      status: 'received',
    },
    phone,
    name,
  };
}
