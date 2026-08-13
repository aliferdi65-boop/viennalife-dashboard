import {useEffect,useState} from "react";
import {loadLiveProduction} from "../services/excelService";

export default function useLiveProduction(){

    const [rows,setRows]=useState([]);

    useEffect(() => {

        loadLiveProduction().then(setRows);

    },[]);

    return rows;

}
