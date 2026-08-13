import useCountUp from "../hooks/useCountUp";
import { normalizeName } from "../services/excelService";

function AnimatedNumber({ target, delay = 0 }) {
    const value = useCountUp(target || 0, 1200, delay);
    return Math.round(value).toLocaleString("tr-TR");
}

function AnimatedCurrency({ target, delay = 0 }) {
    const value = useCountUp(target || 0, 1200, delay);
    return (
        <span className="currency">
            <span className="currency-sign">$</span>
            {Math.round(value).toLocaleString("tr-TR")}
        </span>
    );
}

function firstWord(name) {
    return normalizeName(name).split(/\s+/)[0];
}

function lastWord(name) {
    const parts = normalizeName(name).split(/\s+/);
    return parts[parts.length - 1];
}

function SySiralamaTable({ rows = [], allSys = [], sySayilari = {} }) {
    const syMap = {};

    rows.forEach(r => {
        if (!r.sy) return;
        if (!syMap[r.sy]) {
            syMap[r.sy] = { sy: r.sy, danismanSayisi: 0, adet: 0, uretim: 0 };
        }
        syMap[r.sy].danismanSayisi += 1;
        syMap[r.sy].adet += r.netCount || 0;
        syMap[r.sy].uretim += r.production || 0;
    });

    const merged = allSys.map(sy => {
        const key = normalizeName(sy);
        const match = Object.keys(syMap).find(k => {
            if (normalizeName(k) === key) return true;
            if (key.length < 6 || normalizeName(k).length < 6) return false;
            return firstWord(k) === firstWord(sy) && lastWord(k) === lastWord(sy);
        });
        return syMap[match] || { sy, danismanSayisi: 0, adet: 0, uretim: 0 };
    });

    const counts = Object.keys(sySayilari);
    const mergedWithCounts = merged.map(r => {
        const key = normalizeName(r.sy);
        let count = sySayilari[key];
        if (count == null) {
            const match = counts.find(k => {
                if (normalizeName(k) === key) return true;
                if (key.length < 6 || normalizeName(k).length < 6) return false;
                return firstWord(k) === firstWord(r.sy) && lastWord(k) === lastWord(r.sy);
            });
            count = match ? sySayilari[match] : 0;
        }
        return { ...r, danismanSayisi: count || 0 };
    });

    const sorted = mergedWithCounts
        .map(r => ({ ...r, uretkenlik: r.danismanSayisi ? r.uretim / r.danismanSayisi : 0 }))
        .sort((a, b) => b.uretkenlik - a.uretkenlik);

    return (
        <section className="table-card">
            <h2>Satış Yönetici Sıralama</h2>
            <div className="table-scroll">
                <table>
                    <thead>
                        <tr>
                            <th>#</th>
                            <th>Satış Yöneticisi</th>
                            <th>Danışman</th>
                            <th>Üretkenlik</th>
                            <th>Üretim</th>
                        </tr>
                    </thead>

                    <tbody>
                        {sorted.map((row, index) => (
                            <tr key={row.sy} className={index < 3 ? "top3" : ""}>
                                <td>{index + 1}</td>
                                <td style={{textAlign:"left"}}>{row.sy}</td>
                                <td><AnimatedNumber target={row.danismanSayisi} delay={index * 60} /></td>
                                <td><AnimatedCurrency target={row.uretkenlik} delay={index * 60} /></td>
                                <td><AnimatedCurrency target={row.uretim} delay={index * 60} /></td>
                            </tr>
                        ))}
                    </tbody>
                    <tfoot>
                        <tr>
                            <td></td>
                            <td>Genel Toplam</td>
                            <td><AnimatedNumber target={sorted.reduce((s, r) => s + r.danismanSayisi, 0)} delay={600} /></td>
                            <td></td>
                            <td><AnimatedCurrency target={sorted.reduce((s, r) => s + r.uretim, 0)} delay={600} /></td>
                        </tr>
                    </tfoot>
                </table>
            </div>
        </section>
    );
}

export default SySiralamaTable;
