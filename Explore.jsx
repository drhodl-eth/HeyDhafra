import { Actions, Compare } from "./Discovery";
import React, { useState } from "react";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Bookmark,
} from "lucide-react";
import { catalog } from "./catalog";
import dunes from "./thumbnails/dunes.jpg?inline";
import figs from "./thumbnails/figs.jpg?inline";
import dates from "./thumbnails/dates.jpg?inline";
import oasis from "./thumbnails/oasis.jpg?inline";

const pictures = { dunes, figs, dates, oasis };
export function LocalImage({ image }) {
  return <img src={pictures[image]} alt="" />;
}

export function Explore({ ar, t, saved, toggle, ask, enabled, products, pick }) {
  const [filter, setFilter] = useState("all");
  const [selected, select] = useState(null);
  const title = (item) => (ar ? item.ar : item.name);
  const category = (item) => (ar ? item.typeAr : item.type);
  const filters = [
    ["all", t("All", "الكل")],
    ["food", t("Producers", "المنتجون")],
    ["places", t("Places & tours", "أماكن وجولات")],
  ];
  function bookmark(item) {
    const marked = saved.includes(item.id);
    return (
      <button
        className="pin"
        aria-pressed={marked}
        aria-label={
          (marked ? t("Unsave ", "إلغاء حفظ ") : t("Save ", "حفظ ")) +
          title(item)
        }
        onClick={() => toggle(item.id)}
      >
        <Bookmark fill={marked ? "currentColor" : "none"} />
      </button>
    );
  }
  if (selected)
    return (
      <div className="place">
        <button className="returnList" onClick={() => select(null)}>
          <ChevronLeft />
          {t("All listings", "العودة للقائمة")}
        </button>
        <LocalImage image={selected.image} />
        <div className="top">
          <h3>{title(selected)}</h3>
          {bookmark(selected)}
        </div>
        <p>{ar ? selected.detailAr : selected.detail}</p>
        <Actions item={selected} ar={ar} t={t} />
        {enabled && (
          <button className="ask" onClick={() => ask(title(selected))}>
            {t("Ask Dhafra about this", "اسأل ظفرة عن هذا")}
            <ChevronRight />
          </button>
        )}
      </div>
    );
  return (
    <>
      <div className="filters">
        {filters.map(([id, label]) => (
          <button
            key={id}
            aria-pressed={filter === id}
            onClick={() => setFilter(id)}
          >
            {label}
          </button>
        ))}
      </div>
      {filter !== "places" && <Compare {...{ar,t,products,pick}} />}
      {catalog
        .filter(
          (item) =>
            filter === "all" || Boolean(item.products) === (filter === "food"),
        )
        .map((item) => (
          <div className="listing" key={item.id}>
            <button className="listingMain" onClick={() => select(item)}>
              <LocalImage image={item.image} />
              <span>
                <b>{title(item)}</b>
                <small>{category(item)}</small>
              </span>
            </button>
            {bookmark(item)}
          </div>
        ))}
      <small className="caption">
        {t("Images are illustrative.", "الصور توضيحية.")}
      </small>
    </>
  );
}
