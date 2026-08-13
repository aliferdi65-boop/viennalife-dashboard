import {useEffect,useState} from "react";
import {loadTrakyaUretim} from "../services/excelService";

export default function useTrakyaUretim(){

    const [rows,setRows]=useState([]);

    useEffect(()=>{

        loadTrakyaUretim().then(setRows);

    },[]);

    return rows;

}
