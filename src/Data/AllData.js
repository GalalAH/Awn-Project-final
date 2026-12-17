import axios from 'axios';
import React, { useEffect, useState } from 'react'
import { createContext } from 'react';


const apiValue = createContext();

function AllData({ children }) {
    const [text, setText] = useState([]);
    useEffect(() => {
        axios.get('https://dummyjson.com/products')
            .then((result) => {
                setText(result.data.products);
            })
    }, [])
    return (
        <apiValue.Provider value={text}>
            {children}
        </apiValue.Provider>
    )
}

export { AllData, apiValue }