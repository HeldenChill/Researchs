// Runs tests inside the CPU budget: npm run test:paced -- <files>. One process, half of one logical processor.
import os from 'node:os';
import { afterEach, after } from 'node:test';
import { makePacer } from './experiments/dead-paths/pass-1/pacer.mjs';

os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL);
const pacer = makePacer();
// For long loops inside one test.
export const pace = () => pacer.tick();
afterEach(pace);
after(async () => { await pacer.finish(); console.log('CPU', JSON.stringify(pacer.report())); });
