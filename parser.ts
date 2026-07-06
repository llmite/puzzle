import * as fs from 'fs';

interface Counter {
    in: number;
    out: number;
}

interface GraphEdge {
    to: string;
    fragment: string;
}

interface PuzzleData {
    total_count: number;
    fragments: string[];
    counters: Record<string, Counter>;
    graph: Record<string, GraphEdge[]>;
}


function parseFragmentsToJson(txtFilePath: string, jsonFilePath: string): void {
    try {
        const content = fs.readFileSync(txtFilePath, 'utf-8');

        const fragments = content.match(/\d+/g) || [];

        if (fragments.length === 0) {
            console.log('No fragments found in the file.');
            return;
        }

        const data: PuzzleData = {
            total_count: fragments.length,
            fragments: fragments,
            counters: {},
            graph: {}
        };

        for (const frag of fragments) {
            if (frag.length < 4) continue; 

            const prefix = frag.slice(0, 2);
            const suffix = frag.slice(-2);

            if (!data.counters[prefix]) {
                data.counters[prefix] = { in: 0, out: 0 };
            }
            data.counters[prefix].out++;

            if (!data.counters[suffix]) {
                data.counters[suffix] = { in: 0, out: 0 };
            }
            data.counters[suffix].in++;

            if (!data.graph[prefix]) {
                data.graph[prefix] = [];
            }
            data.graph[prefix].push({ to: suffix, fragment: frag });
        }

        fs.writeFileSync(jsonFilePath, JSON.stringify(data, null, 4), 'utf-8');
        
        console.log(`Successfully processed fragments: ${fragments.length}. File saved to ${jsonFilePath}`);

    } catch (error) {
        console.error(`An error occurred while processing the file: ${(error as Error).message}`);
    }
}

parseFragmentsToJson('source.txt', 'puzzle_data.json');