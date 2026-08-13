import {useEffect,useState} from "react";
import {loadBolgeExcel} from "../services/excelService";

export default function useBolgeExcel(){

    const [map,setMap]=useState({});

    useEffect(() => {

        loadBolgeExcel().then(setMap);

    },[]);

    return map;

}
