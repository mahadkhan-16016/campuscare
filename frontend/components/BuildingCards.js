"use client";
// BuildingCards.js - the campus buildings, a warmer colour means more open complaints
import Link from "next/link";
import { BLOCKS, BUILDINGS } from "@/lib/constants";
import { useTilt } from "@/lib/useTilt";
import Icon from "./Icon";

export default function BuildingCards({ openByBlock }) {
  const tilt = useTilt(10);

  return (
    <div className="row g-3">
      {BLOCKS.map((block) => {
        const count = openByBlock[block] || 0;
        const heat = count === 0 ? "calm" : count <= 2 ? "warm" : "hot";
        return (
          <div className="col-md-4" key={block}>
            <Link href={`/complaints?block=${block}`} className={`building ${heat}`} {...tilt}>
              <Icon name="building" size={30} />
              <strong>{BUILDINGS[block].name}</strong>
              <span>{BUILDINGS[block].about}</span>
              <em>{count} open</em>
            </Link>
          </div>
        );
      })}
    </div>
  );
}
