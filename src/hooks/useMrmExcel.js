import {useEffect,useState} from "react";
import {loadMrmExcel} from "../services/excelService";

export default function useMrmExcel(){

    const [rows,setRows]=useState([]);

    useEffect(() => {

        loadMrmExcel().then(setRows);

    },[]);

    return rows;

}