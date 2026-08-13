import { useEffect, useRef, useState } from "react";
import useCountUp from "../hooks/useCountUp";

function AnimatedCurrency({ target, delay = 0 }) {
    const value = useCountUp(target || 0, 1200, delay);
    return (
        <span className="currency">
            <span className="currency-sign">$</span>
            {Math.round(value).toLocaleString("tr-TR")}
        </span>
    );
}

function AnimatedNumber({ target, delay = 0 }) {
    const value = useCountUp(target || 0, 1200, delay);
    return Math.round(value).toLocaleString("tr-TR");
}

const MEDALS = ["🥇", "🥈", "🥉"];

function RankArrow({ name, currentIndex }) {
    const prevRanks = useRef({});
    const [delta, setDelta] = useState(0);

    useEffect(() => {
        const prevIndex = prevRanks.current[name];
        if (prevIndex !== undefined && prevIndex !== currentIndex) {
            setDelta(prevIndex - currentIndex);
        }
        prevRanks.current[name] = currentIndex;
    }, [name, currentIndex]);

    if (!delta) return null;

    return (
        <span
            className={delta > 0 ? "rank-arrow up" : "rank-arrow down"}
            title={delta > 0 ? `Yükseldi ${delta} basamak` : `Düştü ${-delta} basamak`}
        >
            {delta > 0 ? "▲" : "▼"}
            {Math.abs(delta)}
        </span>
    );
}

function TopTable({ rows = [], total = {} }) {
  const top10 = [...rows]
    .sort((a, b) => b.production - a.production)
    .slice(0, 10);

  return (
    <section className="table-card">
      <h2>İlk 10 Üretim Sıralaması</h2>

      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Danışman</th>
              <th>Satış Yöneticisi</th>
              <th>Üretim</th>
              <th>Adet</th>
            </tr>
          </thead>

          <tbody>
            {top10.map((row, index) => (
              <tr key={row.name} className={index < 3 ? "top3" : ""}>
                <td>
                  <span className={index < 3 ? `rank rank-${index + 1}` : ""}>
                    {MEDALS[index] || index + 1}
                  </span>
                  <RankArrow name={row.name} currentIndex={index} />
                </td>
                <td>
                  <span className={index < 3 ? `medal-name name-${index + 1}` : ""}>
                    {row.name}
                  </span>
                </td>
                <td style={{textAlign:"left"}}>{row.sy}</td>
                <td><AnimatedCurrency target={row.production} delay={index * 60} /></td>
                <td><AnimatedNumber target={row.netCount} delay={index * 60} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default TopTable;
