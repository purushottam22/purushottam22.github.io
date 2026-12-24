// All page content that repeats lives here. Edit this file to update the site.
const GH = 'https://github.com/purushottam22/';

export const projects = [
  { id: 'agents', area: 'Generative AI', title: 'Multi-agent course evaluation',
    text: 'Specialised LLM agents validate, classify and evaluate courses, from ingestion to the final report. Tool calls enforce the rules, and MCP keeps context consistent between steps.',
    did: ['Designed the multi-LLM architecture', 'Built retrieval on AWS Lambda and a vector database', 'Designed the schema for storing evaluations'],
    tech: ['Python', 'MCP', 'RAG', 'AWS Lambda', 'SQS', 'RDS'] },
  { id: 'ecg', area: 'Health signals', title: 'ECG analysis and arrhythmia classification',
    text: 'Deep learning models that sort heartbeats into several arrhythmia classes, with noise removal and R-peak and P-peak detection ahead of the model.',
    did: ['Trained and evaluated TensorFlow and Keras models', 'Generated synthetic ECG with GANs and domain adaptation', 'Explained predictions with CXPlain'],
    tech: ['TensorFlow', 'Keras', 'SciPy', 'GANs', 'Databricks', 'AWS S3'] },
  { id: 'gpu', area: 'Performance', title: 'Profiling Stable Diffusion on the GPU',
    text: 'A performance study of throughput and latency across batch sizes and precisions, ending in recommendations for making the model faster.',
    did: ['Wrote PyTorch hooks to track memory and tensor shapes', 'Traced GPU kernels with NVIDIA Nsight Systems'],
    tech: ['PyTorch', 'Stable Diffusion', 'CUDA', 'Nsight Systems'] },
  { id: 'rag', area: 'Generative AI', title: 'Enterprise RAG chatbot', keys: 'retrieval retrieval',
    text: 'A chatbot that retrieves company knowledge before it answers, and calls functions when a question needs an action.',
    did: ['Built retrieval and function calling on Azure OpenAI', 'Connected it to Lambda, API Gateway and Bedrock'],
    tech: ['Azure OpenAI', 'Amazon Bedrock', 'FastAPI', 'Streamlit'] },
  { id: 'vector', area: 'Generative AI', title: 'Vector search on PostgreSQL',
    text: 'A serverless RAG system that stores embeddings in pgvector and FAISS and retrieves them through AWS Lambda.',
    did: ['Designed the ER diagram and tables on Amazon RDS', 'Wrote and refined the prompts'],
    tech: ['pgvector', 'FAISS', 'PostgreSQL', 'AWS Lambda'] },
  { id: 'estate', area: 'Forecasting', title: 'US real estate price forecasting',
    text: 'A machine learning pipeline that forecasts property prices, built with a client team in the US.',
    did: ['Engineered features and tuned hyperparameters', 'Ran preprocessing and training on EC2'],
    tech: ['Python', 'Feature engineering', 'AWS EC2'] },
];

export const code = [
  { title: 'Breathing phase detection', text: 'A 1D U-Net that marks inhalation and exhalation in lung sounds, with an F1 score above 80% in training and test.', url: GH + 'U-NET-breath-detection' },
  { title: 'License chatbot', text: 'A fine-tuned language model that answers questions about open source licences.', url: GH + 'Chatbot-for-license-using-fine-tune-llm' },
  { title: 'Author profiling', text: 'LSTM models that predict gender, age and dialect from Arabic tweets. Adding text features raised dialect accuracy from 55% to 80%.', url: GH + 'Author-Profiling-in-Social-Media' },
  { title: 'Academic certificates on blockchain', text: 'Issues and verifies certificates using encryption, steganography and Ethereum.', url: GH + 'Academic-certificate-using-blockchain' },
];

export const papers = [
  { year: 2025, title: 'Advancements in time series forecasting models: A comparative study for energy consumption prediction', where: 'AIP Conference Proceedings', url: 'https://doi.org/10.1063/5.0250409' },
  { year: 2024, title: 'Secure digital academic certificate verification system using blockchain', where: 'International Journal of Information and Computer Security', url: 'https://doi.org/10.1504/IJICS.2024.141600' },
  { year: 2022, title: 'Biomedical watermarking using Arnold transformation', where: 'Springer', url: 'https://link.springer.com/chapter/10.1007/978-981-16-2761-3_67' },
  { year: 2019, title: 'Gender, age and dialect recognition using tweets in a deep learning framework', where: 'Notebook for FIRE 2019', url: 'https://scholar.google.com/scholar?q=Gender+Age+and+Dialect+Recognition+using+Tweets+in+a+Deep+Learning+Framework+Notebook+for+FIRE+2019' },
];

export const talks = [
  { year: 2026, title: 'Automatic detection of breathing phases from lung sounds using a U-Net–BiLSTM deep learning framework', where: 'COMSYS, West Bengal' },
  { year: 2024, title: 'Advancements in time series forecasting models', where: 'AIP Conference, Rajasthan' },
  { year: 2020, title: 'Earthworm cultivation using IoT devices', where: 'Young Scientist Conference, India International Science Festival' },
  { year: 2020, title: 'Secure digital academic certificate using blockchain', where: 'Institute Innovation and Incubation Council, West Bengal' },
];

const list = a => a.map(p => `${p.title} (${p.year}, ${p.where})`).join('; ') + '.';
// What the "Ask my résumé" box can search
export const passages = [
  ...projects.map(p => ({ id: p.id, title: p.title, keys: `${p.area} ${p.keys || ''}`, text: `${p.text} ${p.did.join('. ')}. Tools: ${p.tech.join(', ')}.`, link: '#work' })),
  { id: 'breath', title: code[0].title, keys: 'health signal audio deep learning', text: code[0].text, link: code[0].url },
  { id: 'licence', title: code[1].title, keys: 'license llm fine-tuning open source', text: code[1].text, link: code[1].url },
  { id: 'author', title: code[2].title, keys: 'nlp natural language processing', text: code[2].text, link: code[2].url },
  { id: 'cert', title: code[3].title, keys: 'blockchain security cryptography', text: code[3].text, link: code[3].url },
  { id: 'papers', title: 'Research papers', keys: 'paper paper paper', text: list(papers), link: '#research' },
  { id: 'talks', title: 'Conference talks', keys: 'talk talk presentation presented', text: list(talks), link: '#research' },
  { id: 'job', title: 'Experience at Innominds', keys: 'current role years', text: 'Senior data scientist at Innominds Software, Hyderabad. Joined in July 2021 as a trainee software engineer.', link: '#background' },
  { id: 'education', title: 'Education', keys: 'education btech', text: 'B.Tech from the National Institute of Technology, Durgapur, 2017 to 2021, with a CGPA of 8.69 out of 10.', link: '#background' },
  { id: 'skills', title: 'Skills', keys: 'skill skill language programming database cloud', text: 'Languages: Python, C, C++, Java, HTML, Solidity. Databases: MySQL, PostgreSQL, Firebase, MongoDB, Databricks. Also deep learning, NLP, explainable AI, AWS, FastAPI, MLOps, React and blockchain, on Linux and Windows.', link: '#background' },
  { id: 'poc', title: 'Proofs of concept', keys: 'speech voice mobile web app', text: 'Speech to text with NVIDIA Riva, EEG signal classification, a chatbot inside Microsoft Teams, FastAPI services, Flutter mobile apps, and web apps with React Native and Next.js.', link: '#work' },
  { id: 'contact', title: 'Contact', keys: 'contact contact available', text: 'Write to kumarpurushottam062@gmail.com, or find me on LinkedIn. I am based in Patna, Bihar, India.', link: '#contact' },
];
