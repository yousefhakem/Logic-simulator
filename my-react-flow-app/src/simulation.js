export default function simulate(nodes, edges, savedGates) {
  const signals = {};

  for (let pass = 0; pass < nodes.length + 1; pass++) {
    // seed input nodes
    nodes.forEach((n) => {
      if (n.type === "inputNode") {
        signals[n.id] = n.data.value ?? 0;
      }
    });

    // build incoming map: "targetNodeId:targetHandle" -> signal value
    const incoming = {};
    edges.forEach((edge) => {
      const handleSignal = signals[`${edge.source}:${edge.sourceHandle}`];
      const val =
        handleSignal !== undefined ? handleSignal : signals[edge.source] ?? 0;
      incoming[`${edge.target}:${edge.targetHandle}`] = val;
    });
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
          if (!gate) break;

          // bind outer incoming signals onto inner input nodes
          const innerNodes = gate.nodes.map((inner) => {
            if (inner.type === "inputNode") {
              const val = incoming[`${n.id}:${inner.id}`] ?? 0;
              return { ...inner, data: { ...inner.data, value: val } };
            }
            return inner;
          });

          // recursively simulate the inner graph
          const innerSignals = simulate(innerNodes, gate.edges, savedGates);

          // map inner output nodes back to this composite node's output signals
          gate.nodes.forEach((inner) => {
            if (inner.type === "outputNode") {
              signals[`${n.id}:${inner.id}`] = innerSignals[inner.id] ?? 0;
            }
          });

          break;
        }
        default:
          break;
      }
    });
  }

  return signals;
}
