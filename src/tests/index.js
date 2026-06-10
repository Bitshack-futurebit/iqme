// Test registry. To add a new test:
//   1. Create src/tests/<your-test>.js exporting a descriptor with the shape:
//        { id, title, tagline, badge, meta, build(jsPsych) -> timeline, renderResults(jsPsych, nav) }
//      `nav` is { onRetake, onHome } — call these from your results screen's buttons.
//   2. Import it here and add it to the array below.
// The home screen and router pick it up automatically — no other changes needed.
import { matrixTest } from './matrix.js';
import { worldviewTest } from './worldview.js';
import { baiTest } from './bai.js';

export const tests = [matrixTest, worldviewTest, baiTest];

export const getTest = (id) => tests.find((t) => t.id === id);
