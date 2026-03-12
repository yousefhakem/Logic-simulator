import {
  InputNode,
  OutputNode,
  AndNode,
  NotNode,
  CompositeNode,
} from "./premetive-nodes";

import SignalEdge from "./signalEdge";

export const nodeTypes = {
  inputNode: InputNode,
  outputNode: OutputNode,
  andNode: AndNode,
  notNode: NotNode,
  compositeNode: CompositeNode,
};

export const edgeTypes = { signal: SignalEdge };
