import {
  ArrowBackIosRounded,
  ArrowForwardIosRounded,
} from "@material-ui/icons";
import { useCallback, useEffect, useRef, useState } from "react";
import ListItem from "../listItem/ListItem";
import "./list.scss";

export default function List({ list, onSelectMovie }) {
  const rowRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const items = list?.Content || list?.content || [];

  const updateScrollState = useCallback(() => {
    const el = rowRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    updateScrollState();
    window.addEventListener("resize", updateScrollState);
    return () => window.removeEventListener("resize", updateScrollState);
  }, [items.length, updateScrollState]);

  const handleScroll = (direction) => {
    const el = rowRef.current;
    if (!el) return;
    const distance = Math.max(el.clientWidth * 0.8, 300);
    el.scrollBy({
      left: direction === "left" ? -distance : distance,
      behavior: "smooth",
    });
  };

  if (items.length === 0) return null;

  return (
    <section className="list">
      <div className="listHeader">
        <span className="accentBar" />
        <h2 className="listTitle">{list?.title}</h2>
        <span className="listCount">{items.length}</span>
      </div>

      <div className="wrapper">
        <button
          type="button"
          className={
            canScrollLeft ? "sliderArrow left visible" : "sliderArrow left"
          }
          onClick={() => handleScroll("left")}
          aria-label="Scroll left"
          disabled={!canScrollLeft}
        >
          <ArrowBackIosRounded className="arrowIcon" />
        </button>

        <div
          className="container"
          ref={rowRef}
          onScroll={updateScrollState}
        >
          {items.map((item, i) => (
            <ListItem
              key={`${item}-${i}`}
              item={item}
              onSelectMovie={onSelectMovie}
            />
          ))}
        </div>

        <button
          type="button"
          className={
            canScrollRight ? "sliderArrow right visible" : "sliderArrow right"
          }
          onClick={() => handleScroll("right")}
          aria-label="Scroll right"
          disabled={!canScrollRight}
        >
          <ArrowForwardIosRounded className="arrowIcon" />
        </button>
      </div>
    </section>
  );
}
