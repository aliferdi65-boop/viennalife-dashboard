import Header from "./Header";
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

function AnimatedPercent({ value, delay = 0 }) {
    const animated = useCountUp(value || 0, 1200, delay);
    return "%" + Math.round(animated);
}

function TargetTable({ title, rows = [], highlight }) {
    return (
        <section className={`table-card target-card ${highlight}`}>
            <h2>{title}</h2>
            <div className="table-scroll">
                <table>
                    <thead>
                        <tr>
                            <th>#</th>
                            <th>Danışman</th>
                            <th>Ünvan</th>
                            <th>Hedef</th>
                            <th>Üretim</th>
                            <th>Oran</th>
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map((row, index) => (
                            <tr key={index} className={index < 3 ? "top3" : ""}>
                                <td>{index + 1}</td>
                                <td>{row.name}</td>
                                <td>{row.title}</td>
                                <td><AnimatedCurrency target={row.hedef} delay={index * 50} /></td>
                                <td><AnimatedCurrency target={row.uretim} delay={index * 50} /></td>
                                <td><AnimatedPercent value={row.oran} delay={index * 50} /></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </section>
    );
}

function TargetDashboard({ rows }) {
    const merged = rows
        .map(r => ({
            name: r.name,
            title: r.title,
            hedef: Math.round((r.target || 0) / 1.9),
            uretim: r.production || 0
        }))
        .filter(r => r.hedef > 0)
        .map(r => ({
            ...r,
            oran: r.hedef ? Math.round((r.uretim / r.hedef) * 100) : 0
        }));

    const achieved = merged
        .filter(r => r.oran >= 100)
        .sort((a, b) => b.oran - a.oran);

    const approaching = merged
        .filter(r => r.oran < 100)
        .sort((a, b) => b.oran - a.oran)
        .slice(0, 10);

    return (
        <div className="app">
            <Header title="HEDEF TAKİBİ" badge="3 / 3" />

            <main className="content target-content-2">
                <TargetTable title="Hedefini Gerçekleştirenler" rows={achieved} highlight="ok" />
                <TargetTable title="Hedefine Yaklaşanlar" rows={approaching} highlight="near" />
            </main>

            <footer className="footer">
                ViennaLife Trakya Dashboard • Son Güncelleme:{" "}
                {new Date().toLocaleDateString("tr-TR")}
            </footer>
        </div>
    );
}

export default TargetDashboard;
