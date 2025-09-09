import IO from "../Utils/IO.js";
import Scanner from "../Language/Scanner.js";

const io = new IO();

const [input, error] = io.readFile('./input/input.txt');

if (error) {
    console.error('Error reading file:', error);
    throw new Error(error);
}

console.log('=== ANAÁLISIS LÉXICO ===\n');
const lines = input.split('\n');
const width = String(lines.length).length;

for (let i = 0; i < lines.length; i++) {
    const lineNumber = (i + 1).toString().padStart(width, ' ');
    console.log(`\x1b[96m${lineNumber}\x1b[0m │ ${lines[i]}`);
}

console.log("===============");

const scanner = new Scanner(input);

let token = scanner.next_token();

let tokens = [];

while(token.type !== 'EOF') {
    tokens.push(token);
    token = scanner.next_token();
}

console.log("\n\x1b[32mTOKENS\x1b[0m");
console.table(tokens)

console.log("\n\x1b[31mERRORS\x1b[0m");
console.table(scanner.errors)

io.close();