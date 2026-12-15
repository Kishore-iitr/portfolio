/*
  All site content lives in this file.

  To add a project, copy one block and change the text. Fields:
    id      short unique name, used in the link (…github.io/#id)
    cat     embedded | ai | data | dev
    title   project name
    line    one sentence shown on the card
    what    what the project is
    usp     what makes it different
    result  what was achieved
    stat    optional [number, label] shown large
    stack   list of tools
    when    optional date or status
    images  list of [file in /img, caption]. Captions starting with "Illustration"
            mark drawings that are not photos, screenshots or measured results.
    links   list of [label, url]
*/
const GH = 'https://github.com/Kishore-iitr/';

const CATEGORIES = [
  { id: 'dev',      name: 'Development',          blurb: 'Full-stack products and web apps.' },
  { id: 'ai',       name: 'AI and agents',        blurb: 'Agents, retrieval, fine-tuning and the tooling around language models.' },
  { id: 'data',     name: 'Data and ML',          blurb: 'Prediction, risk, recommendation and vision on real datasets.' },
  { id: 'embedded', name: 'Embedded and robotics', blurb: 'Drones, robot arms, instruments and FPGA logic.' }
];

const PROJECTS = [
  /* ------------------------------------------------------------- development */
  {
    id: 'omnistream', cat: 'dev', title: 'OmniStream Live', when: '2026',
    line: 'Talk to an AI agent by voice, camera and shared screen, in one browser tab.',
    what: 'A real-time conversational platform that streams audio and video over WebRTC to Gemini Live and speaks back, with a live transcript alongside.',
    usp: 'Speech goes in and speech comes out of one model, with no separate transcription and voice steps, so you can interrupt it naturally.',
    result: 'A working full-duplex studio with voice, webcam, screen sharing and text chat on a single page.',
    stack: ['FastAPI', 'WebRTC', 'GetStream', 'Gemini Live', 'JavaScript'],
    images: [['omnistream.webp', 'The in-page studio']],
    links: [['Code', GH + 'Real-Time-multimodal-live-agent']]
  },
  {
    id: 'business-intelligence', cat: 'dev', title: 'Company intelligence platform', when: 'Internship, June 2026 – present',
    line: 'From scattered business directories to one clean company database.',
    what: 'A data platform built as a Data Science and AI intern at Him Soft Solution. It discovers companies country by country, enriches each record, removes duplicates and presents the analysis.',
    usp: 'New countries are added through configuration files instead of new code, and long runs resume from checkpoints after a failure.',
    result: 'First deployment covers the UAE with more than 213,000 company records. The design supports over 12 countries.',
    stat: ['213K+', 'company records'],
    stack: ['Python', 'Streamlit', 'Playwright', 'Pandas', 'Plotly', 'Fuzzy matching'],
    images: [['bi-funnel.webp', 'Architecture, from the design deck'], ['bi-phases.webp', 'The seven-phase acquisition pipeline']],
    links: [['Code', GH + 'Business-Intelligence-Data-Collection-Platform']]
  },
  {
    id: 'alphavision', cat: 'dev', title: 'AlphaVision AI', when: '2026',
    line: 'Stock forecasting that shows its uncertainty as well as its prediction.',
    what: 'A full-stack equity analysis platform that combines GARCH and ARIMA with XGBoost, LightGBM, CatBoost and random forest forecasts over several horizons.',
    usp: 'Models compete on time-ordered data with no leakage from the future, and SHAP explains why the winner predicted what it did.',
    result: 'Complete Next.js and FastAPI application with risk corridors, explanations and an analyst chat, packaged in Docker.',
    stack: ['Next.js', 'TypeScript', 'FastAPI', 'XGBoost', 'GARCH', 'Docker'],
    images: [['alphavision.svg', 'Illustration: a price forecast with widening risk corridors']],
    links: []
  },
  {
    id: 'ai-tutor', cat: 'dev', title: 'AI Tutor', when: '2026',
    line: 'Class 10 science and maths notes with a tutor that answers on the spot.',
    what: 'A learning site for CBSE Class 10 with chapter notes, interactive simulations and Putty, an assistant that answers questions by text or voice.',
    usp: 'Runs as one static page with no backend. Equations render properly and each simulation is matched to its chapter.',
    result: 'Covers the Class 10 science and mathematics chapters, with streaming answers and saved chats.',
    stack: ['JavaScript', 'Puter.js', 'KaTeX', 'PhET', 'Web Speech API'],
    images: [['tutor.webp', 'Chapter reader with the tutor button at bottom right']],
    links: [['Code', GH + 'AI_TUTOR']]
  },
  {
    id: 'fourier-studio', cat: 'dev', title: 'Fourier Audio Studio', when: 'April 2026',
    line: 'Pull a sound apart into its frequencies, change them, and listen again.',
    what: 'An interactive tool that shows the waveform, spectrum and spectrogram of any audio file, filters chosen frequencies and rebuilds the signal.',
    usp: 'Makes the mathematics audible: remove a band, hear the difference, and see the reconstruction error.',
    result: 'Deployed as a public web app that handles WAV, MP3, AAC and FLAC.',
    stack: ['Python', 'Streamlit', 'librosa', 'NumPy FFT'],
    images: [['fourier.webp', 'The app on first load']],
    links: [['Live app (may need a minute to wake up)', 'https://musicfrequencyanalysis.streamlit.app/'], ['Code', GH + 'Fourier_Audio_studio']]
  },
  {
    id: 'youth-hub', cat: 'dev', title: 'Youth Leadership Hub playbook', when: '2026',
    line: 'A free website that shows a town how to run its own youth hub.',
    what: 'A strategy project published as a website: governance, a 12-month calendar, funding and a replication checklist for semi-urban Indian towns.',
    usp: 'The model runs with no paid full-time staff, on a budget of about ₹3.6 lakh a year.',
    result: 'Published and live, with a pilot plan for Belagavi and a 20-step launch checklist.',
    stack: ['HTML', 'CSS', 'GitHub Pages', 'Strategy'],
    images: [['youth.webp', 'The live playbook']],
    links: [['Live site', 'https://kishore-iitr.github.io/Youth-Hub-Playbook/'], ['Code', GH + 'Youth-Hub-Playbook']]
  },

  /* ---------------------------------------------------------------------- ai */
  {
    id: 'task-model-induction', cat: 'ai', title: 'From screen logs to automation', when: 'October 2026',
    line: 'Watches how office work is done, finds what to automate, then automates it.',
    what: 'A seven-day engineering challenge. It splits raw desktop recordings into separate business tasks, ranks them by automation value, and builds a working agent for the best candidate.',
    usp: 'Covers the whole path from unlabelled recordings to a running agent that turns written company rules into checked SQL, with a person reviewing exceptions.',
    result: '94.5% macro F1 at a 30-second tolerance across 63 sessions and 2,009 labelled task runs.',
    stat: ['94.5%', 'macro F1 at 30 s'],
    stack: ['LangGraph', 'OCR', 'PostgreSQL', 'Python'],
    images: [['tmi-pipeline.webp', 'The rule pipeline in the working prototype']],
    links: [['Code and report', GH + 'I-m-besides-you']]
  },
  {
    id: 'flipkart-genie', cat: 'ai', title: 'Flipkart Genie', when: 'May–June 2026',
    line: 'Say what you want to achieve and get a complete, compatible cart.',
    what: 'A concept shopping assistant for a product challenge at IIT Roorkee. It turns goals such as “build a drone under ₹50,000”, or a recipe, into a full basket. Not affiliated with Flipkart.',
    usp: 'Plans around the goal instead of keywords. Corrective retrieval checks each suggestion against the product database before showing it.',
    result: 'Working prototype with separate product and grocery agents, vector search and a live cart with budget totals.',
    stack: ['Next.js', 'TypeScript', 'LangGraph', 'SQLite', 'Tailwind CSS'],
    images: [['genie-engine.webp', 'How a goal becomes a cart, from the product deck'], ['genie-layout.webp', 'Chat and cart side by side'], ['genie-crag.webp', 'Corrective retrieval over live inventory']],
    links: [['Code and deck', GH + 'Flipkart-Genie']]
  },
  {
    id: 'corrective-rag', cat: 'ai', title: 'Corrective RAG', when: 'December 2026',
    line: 'A question-answering system that checks its sources, then checks itself.',
    what: 'Retrieval-augmented generation for clinical questions. It grades what it retrieved, drops irrelevant sentences, searches the web when its sources fall short, and verifies the final answer.',
    usp: 'Two checkpoints, one before the answer is written and one after. An answer with unsupported claims is sent back and rewritten.',
    result: 'No hallucinated answers on a 10-question clinical test set, where plain RAG hallucinated on 6 of 10. Key-fact recall rose from 30% to 96.7%.',
    stat: ['0 of 10', 'hallucinated answers'],
    stack: ['LangGraph', 'LangChain', 'FastAPI', 'BM25', 'RAGAS', 'TruLens'],
    images: [['crag.svg', 'Illustration: the correction loop']],
    links: [['Code', GH + 'Advanced-CRAG-for-efficient-retrieval-']]
  },
  {
    id: 'function-calling', cat: 'ai', title: 'Teaching a small model to call functions', when: 'December 2026',
    line: 'Fine-tuning a 1.7B model on free GPUs, measured on a frozen public benchmark.',
    what: 'Two-stage fine-tuning of Qwen3-1.7B for tool use: supervised training first, then reinforcement learning with a rule-based reward.',
    usp: 'The test set was frozen before the first run and every claim has a confidence interval. It runs on free compute with no paid API.',
    result: 'Supervised training moved overall accuracy from 87.4% to 89.0% on 1,240 test items, a gain within the margin of error. The study also found a cost: the model became worse at knowing when not to call a function (83.3% to 75.4%).',
    stat: ['1,240', 'frozen test items'],
    stack: ['Qwen3', 'LoRA', 'GRPO', 'BFCL v4', 'Ollama'],
    images: [['finetune-ast.webp', 'Accuracy by category for each system'], ['finetune-grpo.webp', 'Reward curves during reinforcement learning']],
    links: [['Code and results', GH + 'finetuning-small-llm']]
  },
  {
    id: 'rosteriq', cat: 'ai', title: 'RosterIQ', when: 'March 2026',
    line: 'An operations agent for healthcare rosters that remembers past investigations.',
    what: 'Built for the HiLabs AgentX challenge. It answers questions about provider-roster pipelines, finds stuck jobs and explains likely causes.',
    usp: 'Three kinds of memory: what it investigated before, how to run a diagnosis, and what the domain terms mean. Users can improve its procedures in plain language.',
    result: 'Working agent with SQL grounded in the real schema, seven chart types and proactive alerts for failing markets.',
    stack: ['Python', 'DuckDB', 'ChromaDB', 'FAISS', 'Streamlit', 'Plotly'],
    images: [['roster.webp', 'Pipeline health heatmap'], ['roster2.webp', 'Retry and duration analysis']],
    links: [['Code and report', GH + 'intelligent-rosteriq']]
  },
  {
    id: 'event-planner', cat: 'ai', title: 'Agentic event planner', when: 'April 2026',
    line: 'Seven specialist agents plan a conference together.',
    what: 'A multi-agent system for organising conferences. Separate agents handle sponsors, speakers, exhibitors, venues, pricing, community outreach and event operations.',
    usp: 'A router calls only the agents a request needs, and each answer passes hallucination and usefulness checks before it is shown.',
    result: 'Deployed web app with a pricing simulator and full run tracing, entered in the HighPrep agentic AI challenge.',
    stat: ['7', 'specialist agents'],
    stack: ['LangGraph', 'LangChain', 'ChromaDB', 'LangSmith', 'Streamlit'],
    images: [['event-graph.webp', 'The agent graph'], ['event-app.webp', 'Control panel of the deployed app']],
    links: [['Live app (may need a minute to wake up)', 'https://eventplannerv1agent.streamlit.app/'], ['Code', GH + 'Conference-Organizer-AI-Agent']]
  },
  {
    id: 'llm-tracing', cat: 'ai', title: 'Local LLM tracing and replay', when: 'June–July 2026',
    line: 'A flight recorder for language models running on your own machine.',
    what: 'C++ hooks inside llama.cpp record the time, memory use and tensor state of each layer. A dashboard then replays the run step by step.',
    usp: 'You can scrub back through a finished run and look at attention maps at any point, instead of guessing from the final text.',
    result: 'Sub-millisecond layer timing, with every generated token checked for NaN and infinity errors.',
    stack: ['C++', 'llama.cpp', 'Streamlit', 'Plotly'],
    images: [['llmtrace.svg', 'Illustration: attention map and layer timings']],
    links: []
  },
  {
    id: 'haqdarshak', cat: 'ai', title: 'Welfare scheme assistant', when: 'June 2026',
    line: 'Helps people find government schemes they qualify for, in their own language.',
    what: 'A chatbot that asks four or five simple questions, finds matching Indian welfare schemes and explains the documents needed.',
    usp: 'Sends the result as a short SMS that works on a basic keypad phone, and can run offline with a local model.',
    result: 'Supports English, Hindi, Marathi, Tamil and Bengali, including mixed speech. It answers only from its scheme database and says so when it does not know.',
    stat: ['5', 'languages'],
    stack: ['Streamlit', 'RAG', 'Twilio', 'llama.cpp'],
    images: [['haqdarshak.svg', 'Illustration: a multilingual conversation ending in a checklist']],
    links: [['Code', GH + 'Welfare-Scheme-Assistant']]
  },
  {
    id: 'support-auditor', cat: 'ai', title: 'Support Integrity Auditor', when: 'June 2026',
    line: 'Finds support tickets that were given the wrong priority.',
    what: 'Compares what a ticket says with the priority it was assigned, and flags the mismatches.',
    usp: 'Needs no hand labels. A local model and resolution times create the training signal, and each flag comes with evidence quoted from the ticket.',
    result: 'Complete three-stage pipeline: labelling, a fine-tuned BERT classifier, and a written evidence file for each case.',
    stack: ['BERT', 'Ollama', 'Mistral', 'PyTorch'],
    images: [['sia.svg', 'Illustration: assigned priority against what the ticket says']],
    links: [['Code', GH + 'Support-Integrity-Auditor-SIA']]
  },
  {
    id: 'llm-gateway', cat: 'ai', title: 'Cost-aware LLM gateway', when: 'In progress',
    line: 'Sends each question to the cheapest model that can answer it.',
    what: 'A gateway that chooses between small and larger Qwen3 models, with reasoning switched on or off, for every request.',
    usp: 'Works with any app that already uses the OpenAI API, and lets the caller set how much quality matters.',
    result: 'Router, cache and gateway code are public. Final measurements are still being collected.',
    stack: ['Python', 'Ollama', 'Qwen3', 'Semantic cache'],
    images: [['gateway.svg', 'Illustration: routing across four model tiers']],
    links: [['Code', GH + 'cost-aware-llm-gateway']]
  },
  {
    id: 'injection-firewall', cat: 'ai', title: 'Prompt-injection firewall', when: 'In progress',
    line: 'A guard against hidden instructions that try to hijack an AI agent.',
    what: 'A protective layer between an agent and the content it reads, designed to catch instructions planted in emails, pages and documents.',
    usp: 'Each defence layer is tested on its own against a public agent-security benchmark, so its real contribution is visible.',
    result: 'Early stage: the specification and first modules are public.',
    stack: ['Python', 'AgentDojo', 'Qwen3', 'Classifier fine-tuning'],
    images: [['firewall.svg', 'Illustration: filtering safe and injected content']],
    links: [['Code', GH + 'Injection-firewall']]
  },

  /* -------------------------------------------------------------------- data */
  {
    id: 'credit-card-fraud', cat: 'data', title: 'Real-time card fraud detection', when: 'November 2026',
    line: 'Finding the 0.17% of transactions that are fraud, and explaining each alert.',
    what: 'A fraud-scoring service that combines XGBoost and extra trees on heavily imbalanced data, compared with an approach from published research.',
    usp: 'Each score comes with a SHAP explanation, so a reviewer can see which signals raised the alarm.',
    result: 'Area under the precision-recall curve of 0.866, against 0.728 for the research baseline, with false alarms cut from 29 to 17.',
    stat: ['0.866', 'AUPRC, baseline 0.728'],
    stack: ['XGBoost', 'SMOTE', 'SHAP', 'FastAPI'],
    images: [['fraud-pr.webp', 'Precision and recall against the baseline'], ['fraud-shap.webp', 'What drives the model\'s decisions'], ['fraud-cm.webp', 'Confusion matrices for both approaches']],
    links: []
  },
  {
    id: 'house-prices', cat: 'data', title: 'House prices from satellite images', when: 'January 2026',
    line: 'Adds a view from above to the usual bedrooms and square feet.',
    what: 'A price model that combines property records with features taken from satellite images by a neural network.',
    usp: 'Grad-CAM heatmaps show which parts of the neighbourhood influenced each valuation.',
    result: 'R² of 0.897 with images against 0.891 without. A small gain, and the study shows that how the two are combined matters more than the image network.',
    stat: ['0.897', 'R² score'],
    stack: ['EfficientNet', 'ResNet18', 'XGBoost', 'Grad-CAM'],
    images: [['house-map.webp', 'Price by location in the dataset'], ['house-arch.webp', 'How tables and images are combined']],
    links: [['Code and report', GH + 'MultiModal-House-Price-Prediction']]
  },
  {
    id: 'investment-platform', cat: 'data', title: 'Investment intelligence platform', when: 'June 2026',
    line: 'Twenty-one years of NIFTY-50 history turned into readable risk.',
    what: 'A dashboard for exploring Indian equities: forecasting, risk measures, unusual-event detection and sample portfolios for three risk levels.',
    usp: 'Every figure comes with a plain-language explanation, so it is useful to someone who is not a quant.',
    result: 'Analyses 235,192 trading records across 65 stocks and 13 sectors.',
    stat: ['235K', 'trading records'],
    stack: ['Python', 'ARIMA', 'Streamlit', 'Plotly'],
    images: [['invest-risk.webp', 'Risk and return of NIFTY-50 stocks, 2000 to 2021']],
    links: [['Code and report', GH + 'Data-Driven-Investment-Intelligence-Platform']]
  },
  {
    id: 'iv-surface', cat: 'data', title: 'Implied volatility surface', when: 'June 2026',
    line: 'Filling the gaps in an options market without inventing wiggles.',
    what: 'Reconstructs missing implied-volatility values for NIFTY options across strikes and times.',
    usp: 'Uses a shape-preserving curve at the edges and simple linear splines in the middle, which avoids the swings that polynomials produce.',
    result: 'The hybrid had the lowest error of the seven approaches tried, which included regression and earlier spline designs.',
    stat: ['7', 'approaches compared'],
    stack: ['SciPy', 'PCHIP', 'Splines', 'Pandas'],
    images: [['iv-smile.webp', 'Implied volatility by strike price at one moment']],
    links: [['Code and report', GH + 'IV_surface_prediction']]
  },
  {
    id: 'netflix', cat: 'data', title: 'Netflix recommendation system', when: 'June 2026',
    line: 'Compare five recommenders on the Netflix Prize data, and ask why.',
    what: 'An interactive lab for training and comparing recommendation models on the Netflix Prize dataset.',
    usp: 'Choose the data size, split and models yourself. It also handles brand-new users and explains its suggestions in words.',
    result: 'Deployed app with SVD, nearest neighbours, ALS, XGBoost and random forest, scored on RMSE and MAP@10.',
    stat: ['5', 'models compared'],
    stack: ['Python', 'Surprise', 'XGBoost', 'Optuna', 'Streamlit'],
    images: [['netflix.svg', 'Illustration: a sparse ratings matrix with unknowns to predict']],
    links: [['Live app (may need a minute to wake up)', 'https://netflixrecommendationplatformbest.streamlit.app/'], ['Code', GH + 'Netflix_recommendation_platform']]
  },
  {
    id: 'ocr', cat: 'data', title: 'Three ways to read a messy page', when: 'September 2026',
    line: 'Classical OCR, deep learning and a vision model on the same images.',
    what: 'Runs Tesseract, EasyOCR and a vision-language model on the same degraded invoice and handwriting samples, and scores them the same way.',
    usp: 'Careful clean-up (denoise, deskew, threshold) gives the free offline tool its best chance, so the comparison is fair.',
    result: 'On three test images the vision model read every word. Tesseract managed 79% on the invoice and 27% on messy handwriting.',
    stat: ['3', 'methods compared'],
    stack: ['OpenCV', 'Tesseract', 'EasyOCR', 'Qwen2.5-VL'],
    images: [['ocr.webp', 'The degraded invoice used as a test image']],
    links: [['Code', GH + 'A-simple-OCR-Pipeline']]
  },
  {
    id: 'stars', cat: 'data', title: 'Star classification', when: 'March 2025',
    line: 'Enter a star\'s temperature and brightness, and find out what it is.',
    what: 'Classifies stars into types from temperature, luminosity, radius, magnitude and colour.',
    usp: 'Physics and machine learning in one small app, with sliders that let anyone explore the result.',
    result: 'Complete project from data analysis to an interactive web app.',
    stack: ['scikit-learn', 'Streamlit', 'Pandas'],
    images: [['stars.svg', 'Illustration: stars by temperature and luminosity']],
    links: [['Code', GH + 'Star-Classification']]
  },

  /* ---------------------------------------------------------------- embedded */
  {
    id: 'needle', cat: 'embedded', title: 'Magnetically steered surgical needle', when: 'March–May 2025',
    line: 'Bends a flexible needle from outside, using magnets.',
    what: 'A tabletop prototype for minimally invasive surgery, built by a team of three. Two electromagnets steer a flexible needle while a stepper motor moves it forward.',
    usp: 'Steers without touching the needle tip, using an ordinary Arduino, MOSFETs and a stepper driver.',
    result: 'Working prototype with controlled deflection in both directions, supported by MATLAB simulation of the magnetic field and needle path.',
    stack: ['Arduino', 'Electromagnets', 'DRV8825', 'MATLAB', 'PID'],
    images: [['needle-rig.webp', 'The control electronics, electromagnets and linear stage'], ['needle-test.webp', 'Deflection test on the bench'], ['needle-circuit.webp', 'Wiring diagram']],
    links: []
  },
  {
    id: 'isdc', cat: 'embedded', title: 'Mars-mission drone', when: 'ISDC 2025',
    line: 'Eighth in the world at the International Space Drone Challenge.',
    what: 'A multi-purpose drone for a simulated Mars mission, built with the AirSoc team at IIT Roorkee. I worked mainly on the software.',
    usp: 'One aircraft designed to handle several mission tasks instead of one.',
    result: 'Global Rank 8 among more than 100 international teams.',
    stat: ['8th', 'of 100+ teams worldwide'],
    stack: ['Pixhawk', 'Raspberry Pi', 'MAVLink', 'Python'],
    images: [['isdc.svg', 'Illustration: a quadcopter over Mars']],
    links: []
  },
  {
    id: 'chessbot', cat: 'embedded', title: 'ChessBot', when: 'May 2026',
    line: 'A robot arm that sees the board, thinks, and moves the pieces.',
    what: 'A physical chess opponent. A webcam spots your move, Stockfish chooses a reply, and a 3-DOF arm plays it on the board.',
    usp: 'Joins vision, game engine and robotics in one loop. It even uses a different grip for knights because they are taller.',
    result: 'Plays against a person on a real board, with moves turned into joint angles by its own inverse kinematics.',
    stack: ['Arduino', 'OpenCV', 'Stockfish', 'Inverse kinematics', 'Python'],
    images: [['chessbot.svg', 'Illustration: the arm reaching over the board']],
    links: [['Code', GH + 'ChessBot-V2']]
  },
  {
    id: 'raman', cat: 'embedded', title: 'Raman analysis of diamonds', when: 'Research internship, Dec 2025 – Jan 2026',
    line: 'Classifying diamonds by how they scatter laser light.',
    what: 'Research internship at Titan Company. I built the link between spectrometer, camera and software, and the pipeline that cleans and classifies the spectra.',
    usp: 'One system controls the lasers, optics, imaging and microcontrollers, so measurement and analysis happen together.',
    result: '95% classification accuracy, with synchronised data capture at 10 Hz.',
    stat: ['95%', 'classification accuracy'],
    stack: ['ESP32', 'Arduino', 'Spectroscopy', 'Signal processing', 'Python'],
    images: [['raman.svg', 'Illustration: a spectrum with diamond\'s 1332 cm⁻¹ line']],
    links: []
  },
  {
    id: 'fpga-maze', cat: 'embedded', title: 'FPGA maze solver', when: 'AirSoc, IIT Roorkee',
    line: 'Depth-first search written as a circuit instead of a program.',
    what: 'An autonomous maze solver with its search, backtracking and memory implemented directly in hardware.',
    usp: 'The search is described in Verilog, so it runs as parallel logic instead of one instruction at a time.',
    result: 'Explores the maze, backtracks from dead ends and finds a path in real time.',
    stack: ['Verilog', 'FPGA', 'Depth-first search'],
    images: [['fpga.svg', 'Illustration: a maze solved by depth-first search']],
    links: []
  },
  {
    id: 'ground-control', cat: 'embedded', title: 'Drone ground control station', when: 'Dec 2025 – Jan 2026',
    line: 'Everything the drone knows, live on one screen.',
    what: 'Ground control software that connects to a drone over MAVLink, shows live telemetry and logs every flight.',
    usp: 'Written from scratch in Python, so the team can add what each experiment needs instead of adapting a fixed tool.',
    result: 'End-to-end link from flight controller to screen to log, covering motion, GPS, altitude and battery data.',
    stack: ['Python', 'MAVLink', 'Pixhawk', 'Raspberry Pi'],
    images: [['gcs.svg', 'Illustration: a telemetry screen']],
    links: []
  },
  {
    id: 'line-following', cat: 'embedded', title: 'Vision-guided drone navigation', when: '2026',
    line: 'A drone that follows a painted line using only its camera.',
    what: 'Detects a line in the camera feed, measures how far the drone has drifted and corrects its course. Developed in a Gazebo simulation, with a Raspberry Pi version for hardware.',
    usp: 'Follows a path with a camera alone, so it does not depend on GPS.',
    result: 'Closed loop from camera to flight command working in simulation. Testing showed a limit on turns sharper than 45 degrees, traced to controller tuning and image delay.',
    stack: ['ROS', 'Gazebo', 'OpenCV', 'PyMAVLink', 'Raspberry Pi'],
    images: [['linefollow.svg', 'Illustration: measuring drift from the line']],
    links: []
  },
  {
    id: 'robot-arm', cat: 'embedded', title: '3-DOF robot arm simulator', when: 'June 2025',
    line: 'Click a point and watch the arm work out how to reach it.',
    what: 'An interactive simulator for a three-joint planar robot arm.',
    usp: 'Solves the joint angles directly in closed form, so the arm responds as soon as you click.',
    result: 'Live animation with goal tracking, a drawn path and reach limits.',
    stack: ['Python', 'NumPy', 'Matplotlib'],
    images: [['arm.webp', 'Poses plotted from the simulator\'s own inverse-kinematics solver']],
    links: [['Code', GH + '3-DOF-planar-robot-simulation']]
  },
  {
    id: 'classroom-vision', cat: 'embedded', title: 'Classroom face recognition', when: 'November 2026',
    line: 'Recognises who is in the room from a webcam or a small ESP32 camera.',
    what: 'Detects, counts and identifies students in a live classroom feed, using a few reference photos of each person.',
    usp: 'Runs on an ordinary CPU and accepts video from a low-cost wireless ESP32 camera.',
    result: 'Works on live webcam, ESP32 stream and recorded video, and labels unknown faces as unknown.',
    stack: ['InsightFace', 'OpenCV', 'ESP32-CAM', 'ONNX Runtime'],
    images: [['classroom.svg', 'Illustration: faces marked as known or unknown']],
    links: []
  },
  {
    id: 'wifi-plane', cat: 'embedded', title: 'WiFi-controlled plane', when: 'March 2025',
    line: 'A model aircraft flown from a phone.',
    what: 'A fixed-wing aircraft that steers by running its two motors at different speeds, controlled over WiFi by an ESP32.',
    usp: 'Flies from a smartphone through a custom WiFi interface, so it needs no separate radio transmitter.',
    result: 'Designed and built with real-time control between phone and aircraft.',
    stack: ['ESP32', 'WiFi', 'Differential thrust'],
    images: [['plane.svg', 'Illustration: twin motors and a wireless link']],
    links: []
  },
  {
    id: 'digital-piano', cat: 'embedded', title: 'Digital piano', when: 'Oct–Nov 2025',
    line: 'An electronic instrument, from design to working build.',
    what: 'Design and implementation of a digital piano system, a course project in the Department of Physics at IIT Roorkee.',
    usp: 'Brings digital electronics and the physics of sound together in one instrument you can play.',
    result: 'Completed, and verified by the course faculty.',
    stack: ['Digital electronics'],
    images: [['piano.svg', 'Illustration: keys and the waveform of a chord']],
    links: []
  }
];
