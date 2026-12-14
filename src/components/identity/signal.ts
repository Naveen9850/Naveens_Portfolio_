export type SignalNode = {
  title: string;
  role: string;
  description: string;
  position: [number, number, number];
  diagram: [number, number];
};

export const signalNodes: readonly SignalNode[] = [
  { title: 'User query', role: 'Next.js → FastAPI', description: 'A question or debate prompt enters the API with the relevant conversation context.', position: [-2.9, .15, .35], diagram: [12, 50] },
  { title: 'Retrieval', role: 'Semantic search', description: 'The query is matched to relevant Indian law passages before the debate is assembled.', position: [-1.60, .71, .03], diagram: [29, 35] },
  { title: 'Vector database', role: 'ChromaDB', description: 'The indexed legal corpus returns source sections and references for the agents to work from.', position: [-1.24, -1.05, -.36], diagram: [29, 76] },
  { title: 'Prosecution', role: 'Advocate agent', description: 'The prosecution agent develops arguments from its assigned role and the retrieved evidence.', position: [-.02, 1.04, .48], diagram: [51, 21] },
  { title: 'Defense', role: 'Advocate agent', description: 'The defense agent develops a separate response using the evidence and debate context.', position: [.01, -.91, .26], diagram: [51, 72] },
  { title: 'Judge review', role: 'Debate evaluation', description: 'The project’s judge agent evaluates the debate. Source references remain available for readers to review.', position: [1.59, .31, .64], diagram: [71, 47] },
  { title: 'Cited response', role: 'Research interface', description: 'The interface presents the response alongside available act and section references.', position: [2.91, -.18, .14], diagram: [90, 49] },
];

export const signalEdges = [[0, 1], [1, 2], [1, 3], [2, 4], [3, 5], [4, 5], [5, 6]] as const;
