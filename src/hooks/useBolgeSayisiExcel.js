import { useEffect, useState } from "react";
import { loadBolgeSayisiExcel } from "../services/excelService";

export default function useBolgeSayisiExcel() {
    const [map, setMap] = useState({});

    useEffect(() => {
        loadBolgeSayisiExcel().then(setMap);
    }, []);

    return map;
}
