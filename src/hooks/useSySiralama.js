import {useEffect,useState} from "react";
import {loadSySiralamaExcel} from "../services/excelService";

export default function useSySiralama(){

    const [rows,setRows]=useState([]);

    useEffect(()=>{

        loadSySiralamaExcel().then(setRows);

    },[]);

    return rows;

}
