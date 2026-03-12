import { Handle, Position } from "@xyflow/react";
import T from "./theme"


const HEADER_H = 28;

export default function Shell({
  color,
  label,
  tag,
  inputs = [],
  outputs = [],
  children,
  w = 130,
}) {
  return (
    <div
      style={{
        width: w,
        background: T.panel,
        border: `1px solid ${color}28`,
        borderTop: `2px solid ${color}66`,
        borderRadius: 8,
        fontFamily: "'DM Mono', monospace",
        boxShadow: `0 4px 24px #00000066, 0 0 0 1px ${T.border}`,
        position: "relative",
      }}
    >
      <div
        style={{
          padding: "5px 10px",
          borderBottom: `1px solid ${color}18`,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <span
          style={{
            color,
            fontSize: 10,
            fontWeight: 500,
            letterSpacing: "0.1em",
          }}
        >
          {label}
        </span>
        {tag && (
          <span
            style={{ color: T.muted, fontSize: 8, letterSpacing: "0.08em" }}
          >
            {tag}
          </span>
        )}
      </div>

      {inputs.map((inp, i) => {
        const frac = (i + 1) / (inputs.length + 1);
        const top = `calc(${HEADER_H}px + (100% - ${HEADER_H}px) * ${frac})`;
        return (
          <div key={inp.id}>
            <Handle
              type="target"
              position={Position.Left}
              id={inp.id}
              style={{
                top,
                left: -5,
                width: 8,
                height: 8,
                background: T.dim,
                border: `1.5px solid ${color}44`,
                borderRadius: "50%",
              }}
            />
            {inp.label && (
              <span
                style={{
                  position: "absolute",
                  left: 14,
                  top: `calc(${HEADER_H}px + (100% - ${HEADER_H}px) * ${frac} - 7px)`,
                  color: T.muted,
                  fontSize: 8,
                  pointerEvents: "none",
                }}
              >
                {inp.label}
              </span>
            )}
          </div>
        );
      })}

      {outputs.map((out, i) => {
        const frac = (i + 1) / (outputs.length + 1);
        const top = `calc(${HEADER_H}px + (100% - ${HEADER_H}px) * ${frac})`;
        return (
          <div key={out.id}>
            <Handle
              type="source"
              position={Position.Right}
              id={out.id}
              style={{
                top,
                right: -5,
                width: 8,
                height: 8,
                background: T.dim,
                border: `1.5px solid ${color}44`,
                borderRadius: "50%",
              }}
            />
            {out.label && (
              <span
                style={{
                  position: "absolute",
                  right: 14,
                  top: `calc(${HEADER_H}px + (100% - ${HEADER_H}px) * ${frac} - 7px)`,
                  color: T.muted,
                  fontSize: 8,
                  pointerEvents: "none",
                  textAlign: "right",
                }}
              >
                {out.label}
              </span>
            )}
          </div>
        );
      })}

      <div style={{ padding: "10px 12px 12px" }}>{children}</div>
    </div>
  );
}
