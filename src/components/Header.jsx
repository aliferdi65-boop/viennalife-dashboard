import { useEffect, useState } from "react";

function Header({ title = "ÜRETİM PERFORMANSI", badge = "1 / 5" }) {
    const [now, setNow] = useState(new Date());

    useEffect(() => {
        const timer = setInterval(() => setNow(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    const dateStr = new Intl.DateTimeFormat("tr-TR", {
        timeZone: "Europe/Istanbul",
        day: "2-digit",
        month: "long",
        year: "numeric"
    }).format(now);

    const timeStr = new Intl.DateTimeFormat("tr-TR", {
        timeZone: "Europe/Istanbul",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit"
    }).format(now);

    return (
        <header className="header">
            <div className="logo">
                <img src="/logo.jpg" className="logo-image" alt="ViennaLife" />

                <div className="logo-text">
                    <h1>VIENNALIFE</h1>
                    <p>Trakya Grup Müdürlüğü</p>
                </div>
            </div>

            <div className="title">
                <h2>{title}</h2>
                <span>{badge}</span>
            </div>

            <div className="clock">
                <div>{dateStr}</div>
                <h1>{timeStr}</h1>
            </div>
        </header>
    );
}

export default Header;
