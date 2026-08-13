import {useEffect,useState} from "react";
import {loadExcel} from "../services/excelService";

export default function useExcel(){

    const [rows,setRows]=useState([]);

    useEffect(()=>{

        loadExcel().then(setRows);

    },[]);

    return rows;

}