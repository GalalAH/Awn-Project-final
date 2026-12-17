// import React, { useContext } from 'react'
// import { apiValue } from './Data/AllData'
import { CartProvider } from "react-use-cart";
import Navbar from "./Temp/Navbar";
import Hero from "./Home/Hero";
import Footer from "./Temp/Footer";
import Impact from "./Home/Impact";
import { useEffect } from "react";
import { supabase, isSupabaseConfigured } from "./lib/supabaseClient";

function App() {
  // const data = useContext(apiValue);

  useEffect(() => {
    async function testConnection() {
      console.log("1. هل .env متقرأ صح؟", isSupabaseConfigured);

      if (!supabase) {
        console.error("❌ Supabase مش متهيأ، راجع ملف .env واعمل restart.");
        return;
      }

      const { data, error } = await supabase
        .from("surplus_donations")
        .select("*")
        .limit(5);

      if (error) {
        console.error("❌ في خطأ في الاتصال أو الجدول:", error.message);
      } else {
        console.log("✅ الاتصال شغال تمام! البيانات الحالية:", data);
      }
    }

    testConnection();
  }, []);
  return (
    <CartProvider>
      <Navbar />
      <Hero />
      <Impact />
      <Footer />
    </CartProvider>
  );
}

export default App;
