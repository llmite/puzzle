import * as fs from 'fs';

interface Counter { in: number; out: number; }
interface GraphEdge { to: string; fragment: string; }
interface PuzzleData {
    total_count: number;
    fragments: string[];
    counters: Record<string, Counter>;
    graph: Record<string, GraphEdge[]>;
}

const data: PuzzleData = JSON.parse(fs.readFileSync('puzzle_data.json', 'utf-8'));
const totalFragments = data.total_count;

let globalLongestPath: string[] = [];

function findLongestTrail(
    currentNode: string, 
    currentPath: string[], 
    graph: Record<string, GraphEdge[]>
): void {
    if (currentPath.length > globalLongestPath.length) {
        globalLongestPath = [...currentPath];
    }

    if (globalLongestPath.length === totalFragments) {
        return;
    }

    const edges = graph[currentNode];
    if (!edges) {
        return;
    }
    
    for (let i = 0; i < edges.length; i++) {
        const edge = edges[i]!; 
        
        edges.splice(i, 1);
        currentPath.push(edge.fragment);

        findLongestTrail(edge.to, currentPath, graph);

        currentPath.pop();
        edges.splice(i, 0, edge);
        
        if (globalLongestPath.length === totalFragments) break;
    }
}

console.log('Starting enumeration from all possible starting points...\n');

const allNodes = Object.keys(data.graph);

for (const startNode of allNodes) {
    const startEdges = data.graph[startNode];
    if (!startEdges || startEdges.length === 0) continue;

    const workingGraph: Record<string, GraphEdge[]> = JSON.parse(JSON.stringify(data.graph));
    
    findLongestTrail(startNode, [], workingGraph);

    if (globalLongestPath.length === totalFragments) {
        break;
    }
}

if (globalLongestPath.length > 0) {
    let resultString = globalLongestPath[0]!;
    
    for (let i = 1; i < globalLongestPath.length; i++) {
        resultString += globalLongestPath[i]!.slice(2);
    }
    
    console.log(`Maximum chain length: ${globalLongestPath.length} out of ${totalFragments} fragments.`);
    console.log(`Unused pieces: ${totalFragments - globalLongestPath.length}`);
    console.log(`\nFinal number:\n${resultString}`);
} else {
    console.log('Failed to construct any chain.');
}