import React from "react";
import { ArrowUpRight, MapPin } from "lucide-react";
import { catalog, inquiry } from "./catalog.js";

export function Actions({item, ar, t, chosen = [], pick, saved}) {
  const tour = item.id === "adventures";
  const link = tour ? inquiry(item, ar) : null;
  const source = saved && chosen.length === 1
    ? item.listings?.[chosen[0]] || item.source
    : item.source;
  const external = { target: "_blank", rel: "noreferrer" };
  return <>
    <div className="links">
      <a {...external} className="primary" href={tour ? link : item.contact || item.source}>
        {tour ? t("Ask on WhatsApp", "استفسر عبر واتساب") : item.contact
          ? t("Contact producer", "تواصل مع المنتج") : t("Visitor guide", "دليل الزائر")}
        <ArrowUpRight />
      </a>
      {item.map && <a {...external} href={"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(item.map)}>
        <MapPin />{t("Map","الخريطة")}
      </a>}
      {(tour || item.contact) && <a {...external} href={source}>{t("Source","المصدر")}<ArrowUpRight /></a>}
    </div>
    {saved && item.products && <div className="reorder">
      {item.products.filter(([id])=>chosen.includes(id)).map(([id,en,arabic])=>
        <div key={id} className="ordered">
          <a {...external} href={inquiry(item,ar,id)}>
            <span>{ar ? arabic : en}<b>{t("Order again via WhatsApp","اطلب مجدداً عبر واتساب")} <ArrowUpRight /></b></span>
          </a>
          <button aria-label={t("Remove ","إزالة ")+(ar ? arabic : en)} onClick={()=>pick(item.id,id)}>×</button>
        </div>
      )}
      {chosen.length < item.products.length && <select aria-label={t("Product from ","منتج من ")+(ar ? item.ar : item.name)}
        value="" onChange={e=>{if(e.target.value) pick(item.id,e.target.value)}}>
        <option value="">{chosen.length ? t("Save another product","احفظ منتجاً آخر") : t("Choose a product to order again","اختر منتجاً لإعادة الطلب")}</option>
        {item.products.filter(([id])=>!chosen.includes(id)).map(([id,en,arabic])=><option key={id} value={id}>{ar ? arabic : en}</option>)}
      </select>}
    </div>}
  </>;
}

export function Compare({ar,t,pick,products}) {
  return <details className="compare">
    <summary>{t("Compare dates & figs","قارن التمور والتين")}</summary>
    {catalog.filter(item=>item.products).map(item=><section key={item.id}>
      <strong>{ar ? item.ar : item.name}</strong>
      <small>{item.id==="ghanayem" ? t("Freeze-dried · 25 g packs","مجفف بالتجميد · عبوات ٢٥ غ") : t("Fillings, coatings & gift boxes","حشوات وتغليف وعلب هدايا")}</small>
      {item.products.map(([id,en,arabic])=>{
        const selected = products[item.id]?.includes(id) ?? false;
        return <button key={id} aria-pressed={selected} onClick={()=>pick(item.id,id)}>
          <span>{ar ? arabic : en}</span><b>{selected ? t("Saved","محفوظ") : t("Save","حفظ")}</b>
        </button>;
      })}
    </section>)}
  </details>;
}
