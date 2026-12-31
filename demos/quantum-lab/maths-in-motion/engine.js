import {createAdvanced} from './experiments/advanced.js?v=0.2.1';
import {createFoundation} from './experiments/foundation.js?v=0.2.1';
import {createQuantum} from './experiments/quantum.js?v=0.2.1';
import {createExtra} from './experiments/extra.js?v=0.2.1';
import {EXPERIMENTS} from './catalog-data.js?v=0.2.1';
import {createCinema} from './experiments/cinema.js?v=0.2.1';
const factories={cinema:createCinema,advanced:createAdvanced,foundation:createFoundation,quantum:createQuantum,extra:createExtra};
export function createExperiment(id,context){const e=EXPERIMENTS[id];if(!e)throw new Error('Unknown experiment: '+id);return factories[e.type](e.model,context);}
