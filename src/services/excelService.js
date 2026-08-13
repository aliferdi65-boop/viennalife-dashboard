import * as XLSX from "xlsx";

function toNumber(value) {
    if (typeof value === "number") return value;
    if (value == null || value === "") return 0;

    const normalized = String(value)
        .replace(/[₺$%]/g, "")
        .replace(/\./g, "")
        .replace(",", ".")
        .trim();

    return Number(normalized) || 0;
}

export function normalizeName(value) {
    return String(value || "")
        .toLocaleUpperCase("tr-TR")
        .replace(/İ/g, "I")
        .replace(/Ğ/g, "G")
        .replace(/Ü/g, "U")
        .replace(/Ş/g, "S")
        .replace(/Ö/g, "O")
        .replace(/Ç/g, "C")
        .trim();
}

function cell(row, index) {
    return row[index] ?? "";
}

function normalizeRow(row) {
    return {
        name: cell(row, 0),
        title: cell(row, 1),
        externalVoice: toNumber(cell(row, 2)),
        target: toNumber(cell(row, 3)),
        applicationProduction: toNumber(cell(row, 4)),
        production: toNumber(cell(row, 5)),
        externalVoiceHgo: toNumber(cell(row, 6)),
        hgoPl: toNumber(cell(row, 7)),
        netCount: toNumber(cell(row, 8)),
        tdo: toNumber(cell(row, 9))
    };
}

function normalizeCorluRow(row) {
    const bolge = row[0] || "";
    const syAdi = row[1] || "";
    const adSoyad = row[2] || "";
    const gorusmeHedefi = toNumber(row[3]);
    const gorusmeOrani = toNumber(row[4]);
    const beklenenAdet = toNumber(row[5]);
    const adetOrani = toNumber(row[6]);

    return {
        bolge,
        syAdi,
        adSoyad,
        gorusmeHedefi,
        gorusmeOrani,
        beklenenAdet,
        adetOrani,
        adet3: gorusmeOrani * 3
    };
}

const MRM_REGIONS = [
    { offset: 0, nameCol: 0, bolge: "Çorlu" },
    { offset: 11, nameCol: 11, bolge: "Lüleburgaz" },
    { offset: 22, nameCol: 22, bolge: "Silivri" }
];

const EXCLUDED_NAMES = ["BAHADIR OĞULCAN ÖNAL", "GÜLÜZAR AYDIN", "BUKET SAYGI", "ENGİN ÇEKİM"];

function isValidName(value) {
    if (!value || typeof value !== "string") return false;
    const v = value.trim().toLowerCase();
    if (v === "" || v.includes("toplam") || v.includes("ad soyad") || v.includes("değerler") || v.includes("unvan")) return false;
    return v.length >= 3;
}

function parseRowRegion(row, offset, bolge) {
    const name = cell(row, offset);
    if (!isValidName(name)) return null;
    if (EXCLUDED_NAMES.map(normalizeName).includes(normalizeName(name))) return null;

    return {
        name: name.trim(),
        title: cell(row, offset + 1),
        bolge,
        externalVoice: toNumber(cell(row, offset + 2)),
        target: toNumber(cell(row, offset + 3)),
        applicationProduction: toNumber(cell(row, offset + 4)),
        production: toNumber(cell(row, offset + 5)),
        externalVoiceHgo: toNumber(cell(row, offset + 6)),
        hgoPl: toNumber(cell(row, offset + 7)),
        netCount: toNumber(cell(row, offset + 8)),
        tdo: toNumber(cell(row, offset + 9))
    };
}

export async function loadMrmExcel() {
    const response = await fetch("/10.08.xlsx");
    const buffer = await response.arrayBuffer();
    const workbook = XLSX.read(buffer);
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json(sheet, { header: 1 });

    const consultants = [];

    for (const row of rows) {
        for (const region of MRM_REGIONS) {
            const c = parseRowRegion(row, region.offset, region.bolge);
            if (c) consultants.push(c);
        }
    }

    return consultants;
}

export async function loadLiveProduction() {
    const response = await fetch("/live_production.xlsx?v=" + Date.now(), { cache: "no-store" });
    const buffer = await response.arrayBuffer();
    const workbook = XLSX.read(buffer);
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json(sheet, { header: 1 });

    const headerRowIndex = rows.findIndex(row => row && row.some(c => String(c || "").includes("Danışman")));
    if (headerRowIndex < 0) return [];

    const headerRow = rows[headerRowIndex];
    const colOf = names => headerRow.findIndex(c => names.some(n => String(c || "").toUpperCase().includes(n)));
    const yoneticiCol = colOf(["EY ADI", "EY AD", "YÖNETİCİ", "ACENTE"]);
    const danismanCol = colOf(["FINANSAL DANIŞMAN", "DANIŞMAN"]);
    const apeCol = colOf(["APE", "ORG YILLIK APE"]);
    const titleCol = colOf(["ROL", "ÜNVAN", "UNVAN"]);

    const consultants = [];
    const seen = new Set();

    for (let i = headerRowIndex + 1; i < rows.length; i++) {
        const row = rows[i];
        if (!row || !row.length) continue;

        const yonetici = (cell(row, yoneticiCol) || "").toString().trim();
        const danisman = (cell(row, danismanCol) || "").toString().trim();
        const ape = toNumber(cell(row, apeCol));

        if (!danisman || danisman.length < 3) continue;

        if (!seen.has(danisman)) {
            seen.add(danisman);
            consultants.push({
                name: danisman,
                sy: yonetici,
                title: titleCol >= 0 ? (cell(row, titleCol) || "").toString().trim() : "",
                production: 0,
                netCount: 0
            });
        }

        const c = consultants.find(r => r.name === danisman);
        c.production += ape;
        c.netCount += 1;
    }

    return consultants;
}

function normalizeSyRow(row) {
    return {
        bolge: cell(row, 0),
        yonetici: cell(row, 1),
        danismanSayisi: toNumber(cell(row, 2)),
        adet: toNumber(cell(row, 3)),
        standartApe: toNumber(cell(row, 4)),
        uretkenlik: toNumber(cell(row, 5))
    };
}

export async function loadSySiralamaExcel() {
    const response = await fetch("/sysiralama_23.07.xlsx");
    const buffer = await response.arrayBuffer();
    const workbook = XLSX.read(buffer);
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, range: 1 });

    return rows
        .map(normalizeSyRow)
        .filter(row => row.yonetici);
}

export async function loadTrakyaUretim() {
    const response = await fetch("/TRAKYAÜRETİM.xlsx");
    const buffer = await response.arrayBuffer();
    const workbook = XLSX.read(buffer);
    const sheet = workbook.Sheets["ÜRETİM1"] || workbook.Sheets[workbook.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json(sheet, { header: 1 });

    const tdoSheet = workbook.Sheets["TDO"];
    const tdoRows = tdoSheet ? XLSX.utils.sheet_to_json(tdoSheet, { header: 1 }) : [];
    const tdoMap = {};
    tdoRows.forEach(r => {
        const n = (r[0] || "").toString().trim();
        if (n && n.length >= 3) tdoMap[n] = toNumber(r[1]);
    });

    const consMap = {};

    rows.forEach((r, i) => {
        if (i === 0) return;
        const name = (r[0] || "").toString().trim();
        if (!name || name.length < 3) return;
        const sy = (r[1] || "").toString().trim();

        if (!consMap[name]) {
            consMap[name] = { name, sy, adet: 0, production: 0 };
        }
        consMap[name].adet += 1;
        consMap[name].production += toNumber(r[5]);
        consMap[name].sy = sy;
    });

    return Object.values(consMap).map(c => ({
        ...c,
        tdo: tdoMap[c.name] || 0
    }));
}

export async function loadBolgeExcel() {
    const response = await fetch("/bolge.xlsx");
    const buffer = await response.arrayBuffer();
    const workbook = XLSX.read(buffer);
    const sheet = workbook.Sheets["PERSONEL LİSTESİ"] || workbook.Sheets[workbook.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, range: 1 });

    const map = {};

    rows.forEach(r => {
        const name = (r[2] || "").toString().trim();
        if (!name || name.length < 3) return;
        map[normalizeName(name)] = {
            bolge: (r[0] || "").toString().trim(),
            sy: (r[1] || "").toString().trim(),
            durum: (r[3] || "").toString().trim()
        };
    });

    return map;
}

export async function loadBolgeSayisiExcel() {
    const response = await fetch("/BÖLGELERSAYISI.xlsx");
    const buffer = await response.arrayBuffer();
    const workbook = XLSX.read(buffer);
    const sheet = workbook.Sheets["Sheet1"] || workbook.Sheets[workbook.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json(sheet, { header: 1 });

    const map = {};

    for (let i = 1; i < rows.length; i++) {
        const row = rows[i];
        if (!row || !row[0]) continue;

        const sy = (row[0] || "").toString().trim();
        if (!sy) continue;

        map[normalizeName(sy)] = toNumber(cell(row, 3));
    }

    return map;
}

export async function loadCorluExcel() {
    const response = await fetch("/aktivite.xlsx");
    const buffer = await response.arrayBuffer();
    const workbook = XLSX.read(buffer);
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, range: 1 });

    const consultants = [];
    let currentBolge = "";

    for (const row of rows) {
        const c = normalizeCorluRow(row);
        if (c.bolge && String(c.bolge).toLowerCase().includes("toplam")) continue;
        if (c.syAdi && String(c.syAdi).toLowerCase().includes("toplam")) continue;
        if (!c.adSoyad) continue;

        if (c.bolge && !String(c.bolge).toLowerCase().includes("toplam")) {
            currentBolge = String(c.bolge);
        }

        consultants.push({ ...c, bolge: currentBolge });
    }

    return consultants;
}
