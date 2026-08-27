import fs from 'fs';
import { parse } from 'node-html-parser';

let html = fs.readFileSync('index.html', 'utf8');

// Parse HTML using string replacement for safety, but maybe we can use regexes.
