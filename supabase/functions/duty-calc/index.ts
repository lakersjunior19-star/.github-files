const BASE = 'https://external.unipassghana.com';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, content-type, apikey',
  'Content-Type': 'application/json',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: CORS });
  }

  const url   = new URL(req.url);
  const make  = (url.searchParams.get('make')  || '').trim();
  const model = (url.searchParams.get('model') || '').trim();
  const year  = (url.searchParams.get('year')  || '').trim();

  if (!make || !model || !year) {
    return json({ error: 'make, model, and year are required' }, 400);
  }

  try {
    const makeHtml = await doPost(
      `${BASE}/co/popup/selectCommonVehicleMakePopup.do`,
      `searchCodeName=${enc(make)}&miv_pageNo=1&miv_pageSize=50&codeObjId=searchMakeCd&codeNameObjId=searchMakeNm&callBackNm=x`
    );
    const makeCode = extractCode(makeHtml, make);
    if (!makeCode) return json({ error: 'Make not found', make });

    const modelHtml = await doPost(
      `${BASE}/co/popup/selectCommonVehicleModelPopup.do`,
      `searchCodeName=${makeCode}&miv_pageNo=1&miv_pageSize=300&codeObjId=searchModelTypeCd&codeNameObjId=searchModelTypeNm&callBackNm=x`
    );
    const modelMatch = extractBestModel(modelHtml, model);
    if (!modelMatch) return json({ error: 'Model not found', make, model });

    const today     = new Date();
    const endDate   = fmtDate(today);
    const startDate = fmtDate(new Date(today.getTime() - 90 * 86400000));

    const dutyHtml = await doPost(
      `${BASE}/cl/tm/tax/selectUsedVehicleTaxCalculate.do?decorator=popup&MENU_ID=IIM01S03V02`,
      [
        'searchType=02',
        `searchMakeCd=${makeCode}`,
        `searchMakeNm=${enc(make)}`,
        `searchModelTypeCd=${modelMatch.code}`,
        `searchModelTypeNm=${enc(modelMatch.name)}`,
        `searchManufactureYear=${year}`,
        `searchStartApprovalDate=${startDate}`,
        `searchEndApprovalDate=${endDate}`,
        'miv_pageNo=1',
        'miv_pageSize=50',
        'screenType=S',
        'MENU_ID=IIM01S03V02',
      ].join('&')
    );

    return json({ make, model, year, results: parseDuty(dutyHtml) });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return json({ error: 'Duty lookup failed', details: msg }, 500);
  }
});

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: CORS });
}

async function doPost(url: string, body: string) {
  const r = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  });
  if (!r.ok) throw new Error(`HTTP ${r.status} from upstream`);
  return r.text();
}

function enc(s: string) { return encodeURIComponent(s); }

function extractCode(html: string, name: string) {
  const re = /selectCommonCode\('(\d+)',\s*'([^']+)'/g;
  let m: RegExpExecArray | null, best: string | null = null;
  const nl = name.toLowerCase();
  while ((m = re.exec(html))) {
    if (m[2].toLowerCase() === nl) return m[1];
    if (!best && m[2].toLowerCase().startsWith(nl)) best = m[1];
  }
  return best;
}

function extractBestModel(html: string, model: string) {
  const re = /selectCommonCode\('(\d+)',\s*'([^']+)'/g;
  let m: RegExpExecArray | null;
  let exact: { code: string; name: string } | null = null;
  let prefix: { code: string; name: string } | null = null;
  let contains: { code: string; name: string } | null = null;
  const ml = model.toLowerCase().trim();
  while ((m = re.exec(html))) {
    const nl = m[2].toLowerCase().trim();
    if (nl === ml) { exact = { code: m[1], name: m[2] }; break; }
    if (!prefix   && nl.startsWith(ml)) prefix   = { code: m[1], name: m[2] };
    if (!contains && nl.includes(ml))   contains = { code: m[1], name: m[2] };
  }
  return exact || prefix || contains;
}

function parseDuty(html: string) {
  const tds: string[] = [];
  html.replace(/<td[^>]*>([\s\S]*?)<\/td>/gi, (_, c: string) => {
    tds.push(c.replace(/<[^>]+>/g, '').trim());
    return '';
  });
  const COLS = 14;
  const rows = [];
  for (let i = 0; i + COLS <= tds.length; i += COLS) {
    const r = tds.slice(i, i + COLS);
    if (!/^\d+$/.test(r[0])) continue;
    rows.push({
      trim:           r[1],
      year:           r[2],
      make:           r[3],
      model:          r[4],
      hdvUsd:         r[5],
      cifGhs:         r[12],
      totalTaxGhs:    r[13],
      assessmentDate: r[11],
    });
  }
  return rows;
}

function fmtDate(d: Date) {
  return [
    String(d.getDate()).padStart(2, '0'),
    String(d.getMonth() + 1).padStart(2, '0'),
    d.getFullYear(),
  ].join('/');
}
