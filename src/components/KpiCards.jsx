import useCountUp from "../hooks/useCountUp";

function AnimatedNumber({ target, format = "number", delay = 0 }) {
    const value = useCountUp(target || 0, 1400, delay);

    if (format === "currency") {
        return "$ " + Math.round(value).toLocaleString("tr-TR");
    }
    if (format === "percent") {
        return "%" + Math.round(value * 100);
    }
    if (format === "integer") {
        return Math.round(value).toLocaleString("tr-TR");
    }
    return Math.round(value).toLocaleString("tr-TR");
}

function kalanIsGunu() {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const lastDay = new Date(year, month + 1, 0).getDate();
    let count = 0;
    for (let d = now.getDate(); d <= lastDay; d++) {
        const day = new Date(year, month, d).getDay();
        if (day !== 0 && day !== 6) count++;
    }
    return count;
}

function KpiCards({ rows, total }) {
    const totalProduction = Number(total?.production || 0);
    const totalAdet = Number(total?.adet || 0);
    const bolgeHedefOdalApe = 305450;
    const totalConsultant = 43;
    const kalanGun = kalanIsGunu();
    const productionPercent = bolgeHedefOdalApe ? (totalProduction / bolgeHedefOdalApe) : 0;
    const prodValue = useCountUp(totalProduction, 1400, 0);
    const pctValue = useCountUp(productionPercent * 100, 1400, 300);

    const cards = [
        {
            title: "Hedef",
            format: "currency",
            target: bolgeHedefOdalApe,
            delay: 0
        },
        {
            title: "Toplam Üretim / Hedef",
            render: (
                <h2>
                    <span className="currency">
                        <span className="currency-sign">$</span>
                        {Math.round(prodValue).toLocaleString("tr-TR")}
                    </span>
                    <span className="kpi-slash"> / %{Math.round(pctValue)}</span>
                </h2>
            ),
            delay: 0,
            progress: productionPercent
        },
        {
            title: "Toplam Adet",
            format: "integer",
            target: totalAdet,
            delay: 100
        },
        {
            title: "Kalan İş Günü",
            format: "integer",
            target: kalanGun,
            delay: 300
        },
        {
            title: "Danışman",
            format: "integer",
            target: totalConsultant,
            delay: 400
        }
    ];

    return (
        <div className="kpi-grid">
            {cards.map((item, index) => (
                <div className="kpi-card" key={index}>
                    <span>{item.title}</span>
                    {item.render || (
                        <h2>
                            <AnimatedNumber
                                target={item.target}
                                format={item.format}
                                delay={item.delay}
                            />
                        </h2>
                    )}
                    {item.progress != null && (
                        <div className="kpi-progress">
                            <div
                                className="kpi-progress-fill"
                                style={{ width: `${Math.min(item.progress * 100, 100)}%` }}
                            />
                        </div>
                    )}
                </div>
            ))}
        </div>
    );
}

export default KpiCards;
