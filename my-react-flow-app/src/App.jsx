import { useCallback, useEffect, useState } from "react";
import {
  ReactFlow,
  addEdge,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  Handle,
  Position,
  Panel,
  getBezierPath,
  BaseEdge,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

const T = {
  bg: "#04070d",
  panel: "#070b14",
  border: "#0c1828",
  dim: "#1a2a3a",
  muted: "#2a4060",
  text: "#8aaabf",
  bright: "#c8dde8",
  green: "#00ff9d",
  amber: "#ffb300",
  blue: "#00aaff",
  red: "#ff4422",
  purple: "#9966ff",
};

const HEADER_H = 28;

function Shell({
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

function InputNode({ id, data }) {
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

function OutputNode({ data }) {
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

function AndNode({ data }) {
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

function NotNode({ data }) {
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

function CompositeNode({ data }) {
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

// ── Signal Edge ───────────────────────────────────────────────────────────────
function SignalEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  data,
}) {
  const [edgePath] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  });
  const on = data?.signal === 1;
  return (
    <>
      <BaseEdge
        id={id}
        path={edgePath}
        style={{
          stroke: on ? T.green : T.dim,
          strokeWidth: on ? 2 : 1.5,
          filter: on ? `drop-shadow(0 0 4px ${T.green})` : "none",
          transition: "stroke 0.15s, filter 0.15s",
        }}
      />
      {on && (
        <circle
          r="3"
          fill={T.green}
          style={{ filter: `drop-shadow(0 0 4px ${T.green})` }}
        >
          <animateMotion dur="0.8s" repeatCount="indefinite" path={edgePath} />
        </circle>
      )}
    </>
  );
}

const edgeTypes = { signal: SignalEdge };

const nodeTypes = {
  inputNode: InputNode,
  outputNode: OutputNode,
  andNode: AndNode,
  notNode: NotNode,
  compositeNode: CompositeNode,
};

let _n = 1;
const uid = () => `n${_n++}`;

const DEMO_NODES = [
  {
    id: "d1",
    type: "inputNode",
    position: { x: 80, y: 100 },
    data: { label: "A", value: 0 },
  },
  {
    id: "d2",
    type: "inputNode",
    position: { x: 80, y: 220 },
    data: { label: "B", value: 0 },
  },
  { id: "d3", type: "andNode", position: { x: 280, y: 150 }, data: {} },
  { id: "d4", type: "notNode", position: { x: 480, y: 150 }, data: {} },
  {
    id: "d5",
    type: "outputNode",
    position: { x: 680, y: 150 },
    data: { label: "Q" },
  },
];
const DEMO_EDGES = [
  {
    id: "e1",
    type: "signal",
    data: { signal: 0 },
    source: "d1",
    sourceHandle: "out",
    target: "d3",
    targetHandle: "a",
  },
  {
    id: "e2",
    type: "signal",
    data: { signal: 0 },
    source: "d2",
    sourceHandle: "out",
    target: "d3",
    targetHandle: "b",
  },
  {
    id: "e3",
    type: "signal",
    data: { signal: 0 },
    source: "d3",
    sourceHandle: "out",
    target: "d4",
    targetHandle: "a",
  },
  {
    id: "e4",
    type: "signal",
    data: { signal: 0 },
    source: "d4",
    sourceHandle: "out",
    target: "d5",
    targetHandle: "in",
  },
];

function Chip({ color, label, sub, onClick }) {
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

// ── Simulation ────────────────────────────────────────────────────────────────
function simulate(nodes, edges, savedGates) {
  const signals = {};

  for (let pass = 0; pass < nodes.length + 1; pass++) {
    // seed input nodes
    nodes.forEach((n) => {
      if (n.type === "inputNode") {
        signals[n.id] = n.data.value ?? 0;
      }
    });
    console.log("signals1 = " + JSON.stringify(signals));

    // build incoming map: "targetNodeId:targetHandle" -> signal value
    const incoming = {};
    edges.forEach((edge) => {
      const val = signals[edge.source] ?? 0;
      incoming[`${edge.target}:${edge.targetHandle}`] = val;
    });
    console.log("incoming = " + JSON.stringify(incoming));
    // evaluate each node
    nodes.forEach((n) => {
      switch (n.type) {
        case "andNode": {
          const a = incoming[`${n.id}:a`] ?? 0;
          const b = incoming[`${n.id}:b`] ?? 0;
          signals[n.id] = a & b;
          break;
        }
        case "notNode": {
          const a = incoming[`${n.id}:a`] ?? 0;
          signals[n.id] = a ? 0 : 1;
          break;
        }
        case "outputNode": {
          signals[n.id] = incoming[`${n.id}:in`] ?? 0;
          break;
        }
        case "compositeNode": {
          const gate = savedGates.find((g) => g.id === n.data.gateId);
          console.log("gate = " + JSON.stringify(gate));
          if (!gate) break;

          // bind outer incoming signals onto inner input nodes
          const innerNodes = gate.nodes.map((inner) => {
            if (inner.type === "inputNode") {
              const val = incoming[`${n.id}:${inner.id}`] ?? 0;
              return { ...inner, data: { ...inner.data, value: val } };
            }
            return inner;
          });
          console.log("innerNodes = " + JSON.stringify(innerNodes));

          // recursively simulate the inner graph
          const innerSignals = simulate(innerNodes, gate.edges, savedGates);

          console.log("innerSignals = " + JSON.stringify(innerSignals));

          // map inner output nodes back to this composite node's output signals
          gate.nodes.forEach((inner) => {
            if (inner.type === "outputNode") {
              signals[`${n.id}:${inner.id}`] = innerSignals[inner.id] ?? 0;
            }
          });

          console.log("signals2 = " + JSON.stringify(signals));
          break;
        }
        default:
          break;
      }
    });
  }

  return signals;
}

// ── App ───────────────────────────────────────────────────────────────────────
export default function App() {
  const [nodes, setNodes, onNodesChange] = useNodesState(DEMO_NODES);
  const [edges, setEdges, onEdgesChange] = useEdgesState(DEMO_EDGES);
  const [signals, setSignals] = useState({});
  const [savedGates, setSavedGates] = useState([]);
  const [rfInstance, setRfInstance] = useState(null);

  // re-simulate whenever graph changes
  useEffect(() => {
    const newSignals = simulate(nodes, edges, savedGates);
    setSignals(newSignals);
    // stamp each edge with the signal value of its source node
    setEdges((eds) =>
      eds.map((e) => ({
        ...e,
        type: "signal",
        data: { signal: newSignals[e.source] ?? 0 },
      }))
    );

    nodes && localStorage.setItem("current_nodes", JSON.stringify(nodes));
    savedGates &&
      localStorage.setItem("saved_gates", JSON.stringify(savedGates));
  }, [nodes, edges.length, savedGates]);

  const handleToggle = useCallback(
    (nodeId) => {
      setNodes((nds) =>
        nds.map((n) =>
          n.id === nodeId
            ? { ...n, data: { ...n.data, value: n.data.value === 1 ? 0 : 1 } }
            : n
        )
      );
    },
    [setNodes]
  );

  // inject onToggle + output signal into every node before passing to ReactFlow
  const nodesWithHandlers = nodes.map((n) => {
    const output =
      n.type === "compositeNode"
        ? Object.fromEntries(
            (n.data.outputDefs || []).map((d) => [
              d.id,
              signals[`${n.id}:${d.id}`] ?? 0,
            ])
          )
        : signals[n.id] ?? 0;

    const base =
      n.type === "inputNode"
        ? { ...n, data: { ...n.data, onToggle: handleToggle } }
        : n;

    return { ...base, data: { ...base.data, output } };
  });

  const onConnect = useCallback(
    (p) =>
      setEdges((es) =>
        addEdge({ ...p, type: "signal", data: { signal: 0 } }, es)
      ),
    [setEdges]
  );

  const place = (type, extra = {}) => {
    const pos = rfInstance
      ? rfInstance.screenToFlowPosition({
          x: window.innerWidth / 2,
          y: window.innerHeight / 2,
        })
      : { x: 300, y: 200 };
    setNodes((ns) => [
      ...ns,
      { id: uid(), type, position: pos, data: { value: 0, ...extra } },
    ]);
  };

  function saveGate() {
    if (edges.length <= 0) return;

    const name = window.prompt("Gate name:");
    if (!name) return;

    setSavedGates((prev) => [
      ...prev,
      {
        id: `g_${Date.now()}`,
        name,
        color: T.purple,
        inputDefs: nodes
          .filter((n) => n.type === "inputNode")
          .map((n) => ({ id: n.id, label: n.data.label || "IN" })),
        outputDefs: nodes
          .filter((n) => n.type === "outputNode")
          .map((n) => ({ id: n.id, label: n.data.label || "OUT" })),
        nodes: [...nodes],
        edges: [...edges],
      },
    ]);

    return true;
  }

  return (
    <>
      <link
        href="https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&display=swap"
        rel="stylesheet"
      />
      <div
        style={{
          width: "100vw",
          height: "100vh",
          display: "flex",
          background: T.bg,
          fontFamily: "'DM Mono', monospace",
        }}
      >
        <div
          style={{
            width: 220,
            background: T.panel,
            borderRight: `1px solid ${T.border}`,
            display: "flex",
            flexDirection: "column",
            flexShrink: 0,
          }}
        >
          <div
            style={{
              padding: "16px 14px 14px",
              borderBottom: `1px solid ${T.border}`,
            }}
          >
            <div
              style={{
                color: T.green,
                fontSize: 8,
                letterSpacing: "0.3em",
                opacity: 0.7,
                marginBottom: 2,
              }}
            >
              ⬡ LOGIC GATE
            </div>
            <div
              style={{
                color: T.bright,
                fontSize: 18,
                fontWeight: 500,
                letterSpacing: "0.02em",
              }}
            >
              SIMULATOR
            </div>
          </div>

          <div style={{ padding: "12px 10px 4px" }}>
            <div
              style={{
                color: T.muted,
                fontSize: 8,
                letterSpacing: "0.2em",
                marginBottom: 8,
                paddingLeft: 1,
              }}
            >
              PRIMITIVES
            </div>
            <Chip
              color={T.green}
              label="INPUT"
              sub="signal source · 0 or 1"
              onClick={() => place("inputNode", { label: "IN" })}
            />
            <Chip
              color={T.amber}
              label="OUTPUT"
              sub="signal probe"
              onClick={() => place("outputNode", { label: "OUT" })}
            />
            <Chip
              color={T.blue}
              label="AND"
              sub="out = A & B"
              onClick={() => place("andNode")}
            />
            <Chip
              color={T.red}
              label="NOT"
              sub="out = ¬A"
              onClick={() => place("notNode")}
            />
          </div>

          <div style={{ height: 1, background: T.border, margin: "8px 0" }} />

          <div style={{ flex: 1, padding: "4px 10px 8px", overflowY: "auto" }}>
            <div
              style={{
                color: T.muted,
                fontSize: 8,
                letterSpacing: "0.2em",
                marginBottom: 8,
                paddingLeft: 1,
              }}
            >
              SAVED GATES ({savedGates.length})
            </div>
            {savedGates.map((g) => (
              <div
                key={g.id}
                style={{
                  background: `${g.color}08`,
                  border: `1px solid ${g.color}1a`,
                  borderRadius: 7,
                  padding: "8px 10px",
                  marginBottom: 5,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 3,
                  }}
                >
                  <span
                    style={{ color: g.color, fontSize: 11, fontWeight: 500 }}
                  >
                    {g.name}
                  </span>
                  <span style={{ color: T.dim, fontSize: 8 }}>
                    {g.inputDefs.length}in·{g.outputDefs.length}out
                  </span>
                </div>
                <button
                  disabled={
                    savedGates.find((g) => {
                      return JSON.stringify(g.nodes) == JSON.stringify(nodes);
                    })
                      ? true
                      : false
                  }
                  onClick={() =>
                    place("compositeNode", {
                      gateId: g.id,
                      label: g.name,
                      color: g.color,
                      inputDefs: g.inputDefs,
                      outputDefs: g.outputDefs,
                    })
                  }
                  style={{
                    width: "100%",
                    background: `${g.color}15`,
                    border: `1px solid ${g.color}33`,
                    borderRadius: 5,
                    padding: "4px 0",
                    color: g.color,
                    fontSize: 9,
                    cursor: "pointer",
                    fontFamily: "'DM Mono', monospace",
                    fontWeight: 500,
                  }}
                >
                  + PLACE
                </button>
              </div>
            ))}
          </div>

          <div style={{ padding: "10px", borderTop: `1px solid ${T.border}` }}>
            <button
              style={{
                width: "100%",
                background: `${T.purple}22`,
                border: `1px solid ${T.purple}44`,
                borderRadius: 7,
                padding: "9px",
                color: T.purple,
                fontSize: 10,
                fontWeight: 500,
                letterSpacing: "0.1em",
                cursor: "pointer",
                fontFamily: "'DM Mono', monospace",
                marginBottom: "5px",
              }}
              onClick={
                savedGates.find((g) => {
                  return JSON.stringify(g.nodes) == JSON.stringify(nodes);
                }) ?? saveGate
              }
            >
              ⬡ SAVE AS GATE
            </button>
            <button
              style={{
                width: "100%",
                background: `${T.purple}22`,
                border: `1px solid ${T.purple}44`,
                borderRadius: 7,
                padding: "9px",
                color: T.purple,
                fontSize: 10,
                fontWeight: 500,
                letterSpacing: "0.1em",
                cursor: "pointer",
                fontFamily: "'DM Mono', monospace",
              }}
              onClick={() => {
                if (window.confirm("Save?")) {
                  if (
                    savedGates.find((g) => {
                      return JSON.stringify(g.nodes) == JSON.stringify(nodes);
                    }) === null
                  ) {
                    saveGate();
                  }
                } else {
                  setEdges([]);
                  setNodes([]);
                }
              }}
            >
              ⬡ CLEAR
            </button>
            <div
              style={{
                display: "flex",
                justifyContent: "space-around",
                marginTop: 10,
              }}
            >
              {[
                ["NODES", nodes.length],
                ["EDGES", edges.length],
                ["GATES", savedGates.length],
              ].map(([k, v]) => (
                <div key={k} style={{ textAlign: "center" }}>
                  <div
                    style={{
                      color: T.muted,
                      fontSize: 7,
                      letterSpacing: "0.12em",
                    }}
                  >
                    {k}
                  </div>
                  <div
                    style={{
                      color: T.green,
                      fontSize: 15,
                      fontWeight: 500,
                      lineHeight: 1.3,
                    }}
                  >
                    {v}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div style={{ flex: 1 }}>
          <ReactFlow
            nodes={nodesWithHandlers}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onInit={setRfInstance}
            nodeTypes={nodeTypes}
            edgeTypes={edgeTypes}
            deleteKeyCode="Backspace"
            fitView
            style={{ background: T.bg }}
          >
            <Background color={T.border} gap={26} size={1} variant="dots" />
            <Controls
              style={{
                background: T.panel,
                border: `1px solid ${T.border}`,
                borderRadius: 6,
              }}
            />
            <MiniMap
              style={{
                background: T.panel,
                border: `1px solid ${T.border}`,
                borderRadius: 6,
              }}
              nodeColor={(n) =>
                ({
                  inputNode: T.green,
                  outputNode: T.amber,
                  andNode: T.blue,
                  notNode: T.red,
                }[n.type] || T.purple)
              }
            />
            <Panel position="top-right">
              <div
                style={{
                  background: T.panel,
                  border: `1px solid ${T.border}`,
                  borderRadius: 6,
                  padding: "6px 12px",
                  color: T.muted,
                  fontSize: 8,
                  letterSpacing: "0.1em",
                }}
              >
                DBL-CLICK TO RENAME · DEL TO REMOVE
              </div>
            </Panel>
          </ReactFlow>
        </div>
      </div>
    </>
  );
}
