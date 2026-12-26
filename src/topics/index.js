// Kurikulum per topik. Topik tanpa isi tetap tercantum, dengan tanda "Belum tersedia".
import CATALOG from './catalog.json' with { type: 'json' };

const CONTENT = {
  'kerja-data': () => import('./content/work-and-tables.js'),
  variable: () => import('./content/variables.js'),
  if: () => import('./content/conditions.js'),
  'list-for': () => import('./content/lists-and-loops.js'),
  dictionary: () => import('./content/dictionary.js'),
};
export const STAGES = CATALOG;
export const TOPICS = STAGES.flatMap((stage) => stage.topics.map((topic) => ({ ...topic, stage })));
export const findTopic = (id) => TOPICS.find((topic) => topic.id === id);
export const isReady = (id) => Object.hasOwn(CONTENT, id);
export const READY = TOPICS.filter((topic) => isReady(topic.id));

export async function loadTopic(id) {
  const topic = findTopic(id);
  if (!topic || !isReady(id)) return null;
  return { ...topic, ...(await CONTENT[id]()).default };
}
