/* Server-side duty lookup — proxies Ghana Customs data, never exposed to client */
const BASE = 'https://external.unipassghana.com';

exports.handler = async (event) => {
  const CORS = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json',
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers: CORS, body: '' };
  }

  const p = event.queryStringParameters || {};
  const make  = (p.make  || '').trim();
  const model = (p.model || '').trim();
  const year  = (p.year  || '').trim();

  if (!make || !model || !year) {
    return { statusCode: 400, headers: CORS, body: JSON.stringify({ error: 'make, model, and year are required' }) };
  }

  try {
    // Step 1: Resolve Make code
    const makeHtml = await post(
      `${BASE}/co/popup/selectCommonVehicleMakePopup.do`,
      `searchCodeName=${enc(make)}&miv_pageNo=1&miv_pageSize=50&codeObjId=searchMakeCd&codeNameObjId=searchMakeNm&callBackNm=x`
    );
    const makeCode = extractCode(makeHtml, make);
    if (!makeCode) {
      return { statusCode: 200, headers: CORS, body: JSON.stringify({ error: 'Make not found', make }) };
    }

    // Step 2: Resolve Model code
    const modelHtml = await post(
      `${BASE}/co/popup/selectCommonVehicleModelPopup.do`,
      `searchCodeName=${makeCode}&miv_pageNo=1&miv_pageSize=300&codeObjId=searchModelTypeCd&codeNameObjId=searchModelTypeNm&callBackNm=x`
    );
    const modelMatch = extractBestModel(modelHtml, model);
    if (!modelMatch) {
      return { statusCode: 200, headers: CORS, body: JSON.stringify({ error: 'Model not found', make, model }) };
    }

    // Step 3: Fetch duty data
    const today     = new Date();
    const endDate   = fmtDate(today);
    const startDate = fmtDate(new Date(today.getTime() - 90 * 86400000));

    const dutyHtml = await post(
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
        'miv_pageSize=10',
        'screenType=S',
        'MENU_ID=IIM01S03V02',
      ].join('&')
    );

    const results = parseDuty(dutyHtml);
    return {
      statusCode: 200,
      headers: CORS,
      body: JSON.stringify({ make, model, year, results }),
    };
  } catch (err) {
    return { statusCode: 500, headers: CORS, body: JSON.stringify({ error: 'Duty lookup failed', details: err.message }) };
  }
};

/* ── helpers ── */

async function post(url, body) {
  const r = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  });
  if (!r.ok) throw new Error(`HTTP ${r.status} from ${url}`);
  return r.text();
}

function enc(s) { return encodeURIComponent(s); }

function extractCode(html, name) {
  const re = /selectCommonCode\('(\d+)',\s*'([^']+)'/g;
  let m, best = null;
  const nl = name.toLowerCase();
  while ((m = re.exec(html))) {
    if (m[2].toLowerCase() === nl) return m[1];
    if (!best && m[2].toLowerCase().startsWith(nl)) best = m[1];
  }
  return best;
}

function extractBestModel(html, model) {
  const re = /selectCommonCode\('(\d+)',\s*'([^']+)'/g;
  let m, exact = null, prefix = null, contains = null;
  const ml = model.toLowerCase().trim();
  while ((m = re.exec(html))) {
    const nl = m[2].toLowerCase().trim();
    if (nl === ml) { exact = { code: m[1], name: m[2] }; break; }
    if (!prefix   && nl.startsWith(ml)) prefix   = { code: m[1], name: m[2] };
    if (!contains && nl.includes(ml))   contains = { code: m[1], name: m[2] };
  }
  return exact || prefix || contains;
}

function parseDuty(html) {
  const tds = [];
  html.replace(/<td[^>]*>([\s\S]*?)<\/td>/gi, (_, c) => {
    tds.push(c.replace(/<[^>]+>/g, '').trim());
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
      currency:       r[6],
      hsCode:         r[8],
      exchangeRate:   r[9],
      assessmentDate: r[11],
      cifGhs:         r[12],
      totalTaxGhs:    r[13],
    });
  }
  return rows;
}

function fmtDate(d) {
  return [
    String(d.getDate()).padStart(2, '0'),
    String(d.getMonth() + 1).padStart(2, '0'),
    d.getFullYear(),
  ].join('/');
}
