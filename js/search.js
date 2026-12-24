// A small TF-IDF retriever: the "R" in RAG, with no model and no server.
const STOP = new Set('a an and are as at be been by can did do does for from had has have he her his how i in is it its me my of on or s she so tell that the their them they this to use used using was were what when where which who why will with work worked you your about any ever know show give purushottam kumar'.split(' '));
const SAME = { rag: 'retrieval', llms: 'llm', genai: 'generative', gen: 'generative', chatbots: 'chatbot', heart: 'ecg', cardiac: 'ecg', lung: 'breathing', breath: 'breathing', papers: 'paper', publication: 'paper', publications: 'paper', published: 'paper', research: 'paper', college: 'education', degree: 'education', university: 'education', studied: 'education', study: 'education', job: 'experience', company: 'experience', career: 'experience', hire: 'contact', email: 'contact', reach: 'contact', linkedin: 'contact', languages: 'language', skills: 'skill', projects: 'project', agents: 'agent', crypto: 'blockchain', house: 'estate', housing: 'estate', prices: 'price', certificates: 'certificate', talks: 'talk', conference: 'talk', conferences: 'talk', nvidia: 'gpu', cuda: 'gpu', databases: 'database' };
export const words = s => (s.toLowerCase().match(/[a-z0-9+]+/g) || []).filter(w => !STOP.has(w) && (w.length > 1 || w === 'c')).map(w => SAME[w] || w);

export function index(docs) {
  const df = {}, bags = docs.map(d => {
    const bag = {};
    for (const w of words(`${d.title} ${d.title} ${d.keys || ''} ${d.text}`)) bag[w] = (bag[w] || 0) + 1;
    for (const w in bag) df[w] = (df[w] || 0) + 1;
    return bag;
  });
  const idf = w => Math.log(1 + docs.length / (df[w] || docs.length));
  const vec = bag => {
    const v = {}; let len = 0;
    for (const w in bag) { v[w] = (1 + Math.log(bag[w])) * idf(w); len += v[w] ** 2; }
    len = Math.sqrt(len) || 1;
    for (const w in v) v[w] /= len;
    return v;
  };
  const vecs = bags.map(vec);
  return (q, k = 2) => {
    const bag = {}; for (const w of words(q)) if (df[w]) bag[w] = (bag[w] || 0) + 1;
    const qv = vec(bag);
    return vecs.map((v, i) => ({ doc: docs[i], score: Object.keys(qv).reduce((s, w) => s + qv[w] * (v[w] || 0), 0) }))
      .filter(r => r.score > 0.04).sort((a, b) => b.score - a.score).slice(0, k);
  };
}
