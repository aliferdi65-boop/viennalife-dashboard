import { useEffect, useState } from "react";
import useCountUp from "../hooks/useCountUp";

const CONFETTI_COLORS = ["#f6d479", "#d8b05d", "#e8c972", "#9bc9ff", "#5de18b", "#ffb3bd"];

function makeBurst(id) {
    const parts = Array.from({ length: 26 }, () => {
        const angle = -Math.PI / 2 + (Math.random() * Math.PI * 1.6) - Math.PI * 0.3;
        const dist = 70 + Math.random() * 120;
        return {
            key: Math.random().toString(36).slice(2),
            x: Math.cos(angle) * dist,
            y: Math.sin(angle) * dist,
            rot: Math.random() * 360,
            w: 5 + Math.random() * 5,
            h: 8 + Math.random() * 6,
            color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
            delay: Math.random() * 0.25
        };
    });
    return { id, parts };
}

function LeaderCard({ rows = [] }) {
    const [burst, setBurst] = useState(() => makeBurst(0));

    useEffect(() => {
        const timer = setInterval(() => {
            setBurst(prev => makeBurst(prev.id + 1));
        }, 3000);
        return () => clearInterval(timer);
    }, []);

    if (!rows.length) return null;

    const leader = [...rows].sort((a, b) => b.production - a.production)[0];

    const prodValue = useCountUp(Number(leader.production || 0), 1600, 200);
    const adetValue = useCountUp(Number(leader.netCount || 0), 1600, 400);

    return (
        <section className="leader-card">
            <div className="confetti-layer" key={burst.id}>
                {burst.parts.map(p => (
                    <span
                        key={p.key}
                        className="confetti-piece"
                        style={{
                            width: p.w,
                            height: p.h,
                            background: p.color,
                            "--dx": `${p.x}px`,
                            "--dy": `${p.y}px`,
                            "--rot": `${p.rot}deg`,
                            animationDelay: `${p.delay}s`
                        }}
                    />
                ))}
            </div>

            <div className="leader-badge">🏆</div>

            <h2 className="leader-title">Üretim Birincisi</h2>

            <div className="leader-name">{leader.name}</div>
            <div className="leader-rank">{leader.title}</div>

            <div className="leader-production">
                $ {Math.round(prodValue).toLocaleString("tr-TR")}
            </div>

            <div className="leader-hgo-grid">
                <div>
                    <span>Adet</span>
                    <strong>{Math.round(adetValue).toLocaleString("tr-TR")}</strong>
                </div>
                <div>
                    <span>Yönetici</span>
                    <strong>{leader.sy}</strong>
                </div>
            </div>
        </section>
    );
}

export default LeaderCard;
