import { useCallback, useEffect, useState } from "react";
import {
  ReactFlow,
  addEdge,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  Panel,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import Chip from "./chip";

import DEMO_EDGES from "./DEMO_EDGES.json";
import DEMO_NODES from "./DEMO_NODES.json";
import T from "./theme";
import { nodeTypes, edgeTypes } from "./types";

import simulate from "./simulation";

let _n = 1;
const uid = () => `n${_n++}`;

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
      eds.map((e) => {
        // NEW: Grab the correct visual signal value
        const handleSignal = newSignals[`${e.source}:${e.sourceHandle}`];
        const val =
          handleSignal !== undefined ? handleSignal : newSignals[e.source] ?? 0;

        return {
          ...e,
          type: "signal",
          data: { signal: val },
        };
      })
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
              onClick={() => {
                const alreadySaved = savedGates.some(
                  (g) => JSON.stringify(g.nodes) === JSON.stringify(nodes)
                );
                if (!alreadySaved) saveGate();
              }}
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
                if (
                  window.confirm(
                    "Are you sure you want to clear the board? Unsaved progress will be lost."
                  )
                ) {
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
