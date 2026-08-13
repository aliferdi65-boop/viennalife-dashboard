import {useEffect,useState} from "react";
import {loadCorluExcel} from "../services/excelService";

export default function useCorluExcel(){

    const [rows,setRows]=useState([]);

    useEffect(()=>{

        loadCorluExcel().then(setRows);

    },[]);

    return rows;

}
