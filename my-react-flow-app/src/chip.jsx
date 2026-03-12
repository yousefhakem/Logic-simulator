import T from "./theme"
import { useState } from "react";

export default function Chip({ color, label, sub, onClick }) {
    const [h, setH] = useState(false);
    return (
      <button
        onClick={onClick}
        onMouseEnter={() => setH(true)}
        onMouseLeave={() => setH(false)}
        style={{
          width: "100%",
          textAlign: "left",
          background: h ? `${color}12` : `${color}07`,
          border: `1px solid ${h ? color + "44" : color + "1a"}`,
          borderRadius: 7,
          padding: "8px 10px",
          marginBottom: 4,
          cursor: "pointer",
          fontFamily: "'DM Mono', monospace",
          transition: "all 0.1s",
        }}
      >
        <div
          style={{
            color,
            fontSize: 11,
            fontWeight: 500,
            letterSpacing: "0.06em",
          }}
        >
          {label}
        </div>
        {sub && (
          <div style={{ color: T.muted, fontSize: 8, marginTop: 1 }}>{sub}</div>
        )}
      </button>
    );
  }