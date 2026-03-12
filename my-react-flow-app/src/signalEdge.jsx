import { getBezierPath, BaseEdge } from "@xyflow/react";
import T from "./theme"

export default function SignalEdge({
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
