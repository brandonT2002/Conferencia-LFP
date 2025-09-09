import fs from 'fs';
import readline from 'node:readline';
import { stdin as input, stdout as output } from 'node:process';

const rl = readline.createInterface({ input, output });

export default class IO {
    readInput = (msg) => {
        return new Promise((resolve) => {
            rl.question(`${msg}`, (input) => {
                resolve(input);
            });
        });
    }

    readFile = (filePath, encoding = 'utf-8') => {
        try {
            return [fs.readFileSync(filePath, encoding), null];
        } catch (error) {
            return [null, error];
        }
    }

    close = () => {
        rl.close();
    }
}