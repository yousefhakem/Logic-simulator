import Shell from "./shell";
import T from "./theme"

export function InputNode({ id, data }) {
  const val = data.value ?? 0;
  const on = val === 1;
  return (
    <Shell
      color={on ? T.green : `${T.green}55`}
      label={data.label || "INPUT"}
      tag="SRC"
      outputs={[{ id: "out" }]}
      w={108}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 7,
        }}
      >
        <div
          onClick={() => data.onToggle?.(id)}
          style={{
            width: 44,
            height: 22,
            borderRadius: 11,
            background: on ? `${T.green}22` : T.bg,
            border: `1.5px solid ${on ? T.green : T.green + "33"}`,
            position: "relative",
            cursor: "pointer",
            transition: "all 0.15s",
            boxShadow: on ? `0 0 10px ${T.green}44` : "none",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: 3,
              left: on ? 23 : 3,
              width: 14,
              height: 14,
              borderRadius: "50%",
              background: on ? T.green : T.dim,
              transition: "left 0.15s, background 0.15s",
              boxShadow: on ? `0 0 6px ${T.green}` : "none",
            }}
          />
        </div>
        <span
          style={{
            color: on ? T.green : T.muted,
            fontSize: 20,
            fontWeight: 600,
            lineHeight: 1,
            transition: "color 0.15s",
            textShadow: on ? `0 0 10px ${T.green}` : "none",
          }}
        >
          {val}
        </span>
      </div>
    </Shell>
  );
}

export function OutputNode({ data }) {
  const val = data.output ?? 0;
  const on = val === 1;
  return (
    <Shell
      color={on ? T.amber : `${T.amber}55`}
      label={data.label || "OUTPUT"}
      tag="SINK"
      inputs={[{ id: "in" }]}
      w={108}
    >
      <div style={{ display: "flex", justifyContent: "center" }}>
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: "50%",
            background: on ? `${T.amber}18` : T.bg,
            border: `1.5px solid ${on ? T.amber : T.amber + "22"}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transition: "all 0.15s",
            boxShadow: on ? `0 0 10px ${T.amber}44` : "none",
          }}
        >
          <span
            style={{
              color: on ? T.amber : T.muted,
              fontSize: 15,
              fontWeight: 600,
              transition: "color 0.15s",
              textShadow: on ? `0 0 8px ${T.amber}` : "none",
            }}
          >
            {val}
          </span>
        </div>
      </div>
    </Shell>
  );
}

export function AndNode({ data }) {
  const out = data.output ?? 0;
  return (
    <Shell
      color={T.blue}
      label="AND"
      tag="GATE"
      inputs={[
        { id: "a", label: "A" },
        { id: "b", label: "B" },
      ]}
      outputs={[{ id: "out" }]}
      w={120}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: 8,
        }}
      >
        <svg width="56" height="38" viewBox="0 0 56 38">
          <path
            d="M6 4 L26 4 Q50 4 50 19 Q50 34 26 34 L6 34 Z"
            fill={`${T.blue}0e`}
            stroke={`${T.blue}40`}
            strokeWidth="1.5"
          />
          <text
            x="27"
            y="24"
            textAnchor="middle"
            fill={`${T.blue}88`}
            fontSize="12"
            fontFamily="DM Mono"
            fontWeight="500"
          >
            &amp;
          </text>
        </svg>
        <span
          style={{
            color: out ? T.blue : T.muted,
            fontSize: 13,
            fontWeight: 600,
            transition: "color 0.15s",
            textShadow: out ? `0 0 8px ${T.blue}` : "none",
          }}
        >
          {out}
        </span>
      </div>
    </Shell>
  );
}

export function NotNode({ data }) {
  const out = data.output ?? 0;
  return (
    <Shell
      color={T.red}
      label="NOT"
      tag="GATE"
      inputs={[{ id: "a", label: "A" }]}
      outputs={[{ id: "out" }]}
      w={120}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: 8,
        }}
      >
        <svg width="56" height="38" viewBox="0 0 56 38">
          <path
            d="M6 4 L42 19 L6 34 Z"
            fill={`${T.red}0e`}
            stroke={`${T.red}40`}
            strokeWidth="1.5"
          />
          <circle
            cx="48"
            cy="19"
            r="5"
            fill={`${T.red}0e`}
            stroke={`${T.red}40`}
            strokeWidth="1.5"
          />
          <text
            x="20"
            y="23"
            textAnchor="middle"
            fill={`${T.red}88`}
            fontSize="13"
            fontFamily="DM Mono"
            fontWeight="500"
          >
            ¬
          </text>
        </svg>
        <span
          style={{
            color: out ? T.red : T.muted,
            fontSize: 13,
            fontWeight: 600,
            transition: "color 0.15s",
            textShadow: out ? `0 0 8px ${T.red}` : "none",
          }}
        >
          {out}
        </span>
      </div>
    </Shell>
  );
}

export function CompositeNode({ data }) {
  console.log("Composite component " + data.label + "Rendered.");
  const color = data.color || T.purple;
  const ins = (data.inputDefs || []).map((d) => ({ id: d.id, label: d.label }));
  const outs = (data.outputDefs || []).map((d) => ({
    id: d.id,
    label: d.label,
  }));
  console.log(JSON.stringify(ins) + " " + JSON.stringify(outs));
  return (
    <Shell
      color={color}
      label={data.label || "GATE"}
      tag="CUSTOM"
      inputs={ins}
      outputs={outs}
      w={140}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 4,
          minHeight: Math.max(ins.length, outs.length) * 20,
        }}
      >
        {outs.map((o) => {
          const val = (data.output || {})[o.id] ?? 0;
          return (
            <div
              key={o.id}
              style={{
                display: "flex",
                justifyContent: "flex-end",
                alignItems: "center",
              }}
            >
              <span
                style={{
                  color: val ? color : `${color}44`,
                  fontSize: 9,
                  fontWeight: 600,
                  textShadow: val ? `0 0 6px ${color}` : "none",
                }}
              >
                {val}
              </span>
            </div>
          );
        })}
      </div>
    </Shell>
  );
}
