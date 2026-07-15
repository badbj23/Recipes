import { useCallback, useEffect, useState } from "react";


export function Debounce(value,delay){
    const [debounce, setDebounce] = useState(value);

    useEffect(()=>{
        const handler = setTimeout(() => setDebounce(value), delay);
        return () => clearTimeout(handler);

    },[value, delay]);

    return debounce;
}