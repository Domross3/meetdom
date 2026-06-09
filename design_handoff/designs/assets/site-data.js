/* ============================================================
   Dominic Ross — shared site data + chrome
   Exposes window.Site
   ============================================================ */
(function () {
  const DISCIPLINES = [
    { slug:'cs', key:'CS', label:'Computer Science', cssvar:'--accent', kind:'Major', desc:'Systems, algorithms, AI, and the craft of building software.', progress:0.9, progressLabel:'major · almost there' },
    { slug:'cogsci', key:'CogSci', label:'Cognitive Science', cssvar:'--accent', kind:'Major', desc:'How the mind works — computation, decision-making, and behavior.', progress:1, progressLabel:'major complete' },
    { slug:'business', key:'Business', label:'Business', cssvar:'--accent', kind:'Minor', desc:'Finance, strategy, organizational leadership, and markets.', progress:1, progressLabel:'minor complete' },
    { slug:'philosophy', key:'Philosophy', label:'Philosophy', cssvar:'--accent', kind:'Minor', desc:'Ethics, mind, and the philosophy of emerging technology.', progress:0.933, progressLabel:'14 / 15 credits' },
    { slug:'entrepreneurship', key:'Entrepreneurship', label:'Entrepreneurship', cssvar:'--accent', kind:'Minor', desc:'Venture creation, leadership, and finding the right problem.', progress:1, progressLabel:'minor complete' },
    { slug:'extracurricular', key:'Extracurricular', label:'Extracurricular', cssvar:'--accent', kind:'For fun', desc:'Classes I took that count for nothing.', progress:1, progressLabel:'just for the love of it' },
  ];
  const COURSES = [
    { code:'ALA 280', name:'Undergraduate Research', disc:[], sem:'Fall', year:2022, credits:1, note:'Began working in a research lab.', long:'Conducted a meta-analysis on the effects of year-round education on achievement in K-12 schools. My role involved literature review, data extraction, and statistical analysis using Excel.' },
    { code:'BIOLOGY 171', name:'Ecology and Evolutionary Biology', disc:[], sem:'Fall', year:2022, credits:4, note:'Explored biology while uncertain about major.' },
    { code:'EARTH 114', name:'Global Warming', disc:['Extracurricular'], sem:'Fall', year:2022, credits:1, note:'Explored environmental science out of personal interest.' },
    { code:'PHIL 183', name:'Critical Reasoning', disc:['Philosophy','CogSci'], sem:'Fall', year:2022, credits:3, note:'One of my most influential courses — taught me how to reason (better).' },
    { code:'PSYCH 112', name:'Psychology as a Natural Science', disc:['CogSci'], sem:'Fall', year:2022, credits:4, note:'To avoid redundancy with AP Psych, took a more biology-focused intro psych course.' },

    { code:'ALA 280', name:'Undergraduate Research', disc:[], sem:'Winter', year:2023, credits:1, note:'Continued working in a research lab.', long:'Conducted a meta-analysis on the effects of year-round education on achievement in K-12 schools. My role involved literature review, data extraction, and statistical analysis using Excel.' },
    { code:'ANTHRCUL 101', name:'Anthropology', disc:[], sem:'Winter', year:2023, credits:4, note:'Learned the value of culture in human behavior and decision-making.' },
    { code:'EECS 183', name:'Programming Concepts', disc:['CS'], sem:'Winter', year:2023, credits:4, note:'First coding experience in college, in C++.' },
    { code:'PSYCH 235', name:'Evolution and Behavior', disc:['Extracurricular'], sem:'Winter', year:2023, credits:4, note:'One of my favorite classes — learned about the strongest basis of human behavior.' },
    { code:'SPANISH 231', name:'Second Year Spanish', disc:[], sem:'Winter', year:2023, credits:4, note:'Took my first course taught in another language, which was hard.' },

    { code:'ALA 225', name:'Undergraduate Internship', disc:['Extracurricular'], sem:'Spring/Summer', year:2023, credits:1, note:'Worked in another research lab focused on training image-segmentation models with ML.' },

    { code:'ACC 471', name:'Accounting Principles', disc:['Business'], sem:'Fall', year:2023, credits:3, note:'First business course, not as bad as everyone says.' },
    { code:'COGSCI 200', name:'Introduction to Cognitive Science', disc:['CogSci'], sem:'Fall', year:2023, credits:4, note:'Forgot why I took this but it ended up becoming my first declared major.' },
    { code:'EECS 203', name:'Discrete Mathematics', disc:['CS'], sem:'Fall', year:2023, credits:4, note:'Propositional and predicate logic, sets, graphs, combinatorics, proofs.' },
    { code:'EECS 280', name:'Programming & Data Structures', disc:['CS'], sem:'Fall', year:2023, credits:4, note:'A huge step up from last semester, and my first B. Learned how time-consuming a class could be.' },
    { code:'WRITING 160', name:'Multimodal Composition', disc:[], sem:'Fall', year:2023, credits:4, note:"A seemingly boring writing class saved by one of the best professors I've had at Michigan." },

    { code:'EECS 281', name:'Data Structures & Algorithms', disc:['CS'], sem:'Winter', year:2024, credits:4, note:'The famous "weeder" course for CS majors — a third of students who enroll don\'t finish.', long:'The first class without partners. Intense projects that had to be comparable to the professor solution in time and memory while matching exact output — before AI was functional. Learned algorithm optimization, complexity analysis, data structures, and dynamic programming.' },
    { code:'ENTR 407', name:'Entrepreneurship Hour', disc:['Entrepreneurship'], sem:'Winter', year:2024, credits:1, note:'UMich flies out entrepreneurial alumni who speak on Friday mornings.' },
    { code:'ENTR 410', name:'Finding Your Venture', disc:['Entrepreneurship'], sem:'Winter', year:2024, credits:2, note:'The class I would end up being an instructional aide for — going from 0 to 1 in venture creation.' },
    { code:'PSYCH 223', name:'Entrepreneurial Creativity', disc:['Entrepreneurship'], sem:'Winter', year:2024, credits:3, note:"The only class I've taken focused on what you do outside of the curriculum." },
    { code:'ROB 101', name:'Computational Linear Algebra', disc:['CS'], sem:'Winter', year:2024, credits:4, note:'Took what I heard was the "most fun" linear algebra class. Still wasn\'t fun.' },
    { code:'STATS 206', name:'Introduction to Data Science', disc:['CS'], sem:'Winter', year:2024, credits:4, note:'Learned the basics of data science and got my first introduction to Python.' },

    { code:'ENTR 401X', name:'Entrepreneurship Practicum', disc:['Entrepreneurship'], sem:'Spring/Summer', year:2024, credits:3, note:'Worked with a Danish startup focused on carbon compliance as a web developer.' },
    { code:'ENTR 411', name:'Venture Development', disc:['Entrepreneurship'], sem:'Spring/Summer', year:2024, credits:3, note:'Studied entrepreneurship abroad in Copenhagen.' },
    { code:'ECON 101', name:'Principles of Economics', disc:['Business'], sem:'Spring/Summer', year:2024, credits:3, note:'Returned from abroad to learn the principles of economics, which was surprisingly interesting.' },
    { code:'SPANISH 232', name:'Second Year Spanish II', disc:[], sem:'Spring/Summer', year:2024, credits:4, note:'Two-hour classes taught in Spanish four days a week, with oral exams — earned "Spanish Proficiency" by university standards.' },

    { code:'FIN 302', name:'Making Financial Decisions', disc:['Business'], sem:'Fall', year:2024, credits:3, note:"A class that should've been taken as a freshman — the basics of financial decisions." },
    { code:'MO 302', name:'Positive Leadership: People & Organizations', disc:['Business'], sem:'Fall', year:2024, credits:3, note:'Learned how effective organizations thrive by putting employees first.' },
    { code:'MO 324', name:'Leading Yourself', disc:['Business'], sem:'Fall', year:2024, credits:3, note:'A class that felt sort of like therapy — highly introspective, focused on self-improvement through proven frameworks.' },
    { code:'PSYCH 240', name:'Introduction to Cognitive Psychology', disc:['CogSci'], sem:'Fall', year:2024, credits:4, note:'Learned the low-level mental processes of perception, representation, and language.' },
    { code:'STRATEGY 445', name:'Business at the Base of the Pyramid', disc:['Business'], sem:'Fall', year:2024, credits:3, note:'Using business as a force for good for the half of the world in poverty. The intellectual grounding of SolStove.' },

    { code:'ECON 398', name:'Strategy', disc:['CogSci'], sem:'Winter', year:2025, credits:4, note:'A class focused on game theory — incredibly useful in perspective and policy.' },
    { code:'EECS 492', name:'Introduction to Artificial Intelligence', disc:['CS','CogSci'], sem:'Winter', year:2025, credits:4, note:'My first CS upper-level had to be AI. The algorithms and processes that drive it.' },
    { code:'ENTR 490', name:'Entrepreneurial Leadership (ELP)', disc:['Entrepreneurship','Extracurricular'], sem:'Winter', year:2025, credits:3, note:'My first semester of the rigorous Entrepreneurial Leadership Program.' },
    { code:'PHIL 361', name:'Ethics', disc:['Philosophy','CogSci'], sem:'Winter', year:2025, credits:4, note:'Maybe the most influential class I\'ve taken. Focused on answering "How should I live my life?"' },
    { code:'TO 411', name:'Excel Skills for Business', disc:['Business','Extracurricular'], sem:'Winter', year:2025, credits:3, note:'Exactly what you think.' },

    { code:'AALTO', name:'International Strategy', disc:['Business'], sem:'Spring/Summer', year:2025, credits:3, note:'Studied how European companies and countries approach international strategy at Aalto University in Finland.' },
    { code:'INTERNSHIP', name:'Technical Sales Planning Intern · Toyoda Gosei', disc:['Business','CS'], sem:'Spring/Summer', year:2025, credits:0, note:'Worked as a technical sales planning intern at Toyoda Gosei, building and automating with Excel, SQL, and Power Automate. The Aalto course was the academic credit attached to this experience.' },

    { code:'ENTR 490', name:'Entrepreneurial Action & Vision (ELP)', disc:['Entrepreneurship','Extracurricular'], sem:'Fall', year:2025, credits:3, note:'Continuing ELP — a guide for SolStove alongside advanced entrepreneurship topics.' },
    { code:'MO 320', name:'Leading a Good Life', disc:['Business','Extracurricular'], sem:'Fall', year:2025, credits:3, note:'The only class I would leave at 8 for. Feeling good, doing good, and being good.' },
    { code:'PHIL 340', name:'Minds & Machines', disc:['Philosophy','CogSci'], sem:'Fall', year:2025, credits:4, note:'Responsible for me returning to CS with a more intrinsic interest in the technology shaping our lives.' },
    { code:'PSYCH 303', name:'Research Methods in Psychology', disc:['CogSci'], sem:'Fall', year:2025, credits:3, note:'Learned a lot about research processes for psychology.' },
    { code:'PSYCH 363', name:'Human Cognitive Evolution', disc:['CogSci'], sem:'Fall', year:2025, credits:3, note:'Explaining human behavior through evolutionary differences with our closest relatives.' },
    { code:'PSYCH 449', name:'Decision Processes', disc:['CogSci'], sem:'Fall', year:2025, credits:3, note:'The psychology of human decisions. How we reason, how we should, how we can.' },

    { code:'EECS 370', name:'Introduction to Computer Organization', disc:['CS'], sem:'Winter', year:2026, credits:4, note:"Returned to CS with the lowest-level course in the major — how computers work in 1's and 0's." },
    { code:'EECS 441', name:'Mobile App Development for Entrepreneurs', disc:['CS','Entrepreneurship'], sem:'Winter', year:2026, credits:4, note:'Building an iOS app focused on giving users more agency when interacting with their phones.' },
    { code:'EECS 484', name:'Database Management Systems', disc:['CS'], sem:'Winter', year:2026, credits:4, note:'Designing databases with SQL and learning the theory and architecture behind them.' },
    { code:'PHIL 421', name:'Philosophy of Emerging Technology', disc:['Philosophy'], sem:'Winter', year:2026, credits:3, note:'Actively reasoning about trends in emerging technology, with a large focus on AI.' },
    { code:'STRATEGY 400', name:'Strategy for Sustainable Development', disc:['Business','Extracurricular'], sem:'Winter', year:2026, credits:3, note:'How to make the business case for sustainability.' },
  ];

  const PROJECTS = [
    { id:'aspera', title:'Aspera', status:'active', start:'2026-03', tagline:'An AI life-optimization app that treats the human as the system.',
      disc:['CS','CogSci','Entrepreneurship'], tags:['Claude API','Multi-Agent Workflow','React Native','Next.js','Chrome Extension','Supabase'],
      description:"A hackathon-built app that uses Claude to correlate your inputs (sleep, caffeine, workouts, music) with your outputs (focus, energy, tasks) — then steps in to protect mental health instead of only chasing productivity. It spans three surfaces sharing one backend: a React Native mobile app, a Next.js web dashboard + API, and a Chrome focus extension.",
      details:"What I care about here is the workflow more than the stack. Aspera was built fast, at the CBC Hackathon, with AI agents in the loop the whole way — I spent my effort orchestrating them to scaffold three surfaces at once rather than hand-writing every line. Claude is also the product's reasoning layer: cross-source insight synthesis with confidence levels, keystone-habit detection, and a 'somatic interceptor' that guides breathing and reappraisal during rough stretches, with a server-side proxy so API keys never ship in the app. It's genuinely rough in places and still in progress — exactly the kind of agent-assisted, multi-surface build I'm trying to get better at. Stack: React Native + Expo, Next.js 15 + React 19, Claude via the Anthropic SDK, Supabase, Chrome MV3, EAS / TestFlight.",
      repo:'https://github.com/Domross3/aspera',
      linkCaveats:"Built at a hackathon and still evolving — the mobile app runs through Expo / TestFlight and needs a Claude API key for the AI features (it ships with mock data otherwise)." },
    { id:'resume-bot', title:'Resume Tailorer', status:'active', start:'2026-03', pinned:true,
      tagline:'A pipeline that rewrites a resume to fit a job description — and renders the PDF itself.',
      disc:['CS','CogSci','Entrepreneurship'], tags:['Python','Pydantic','ReportLab'],
      description:"I hated tailoring resumes so much I spent hours building a bot to do it for me. If you're a recruiter reading this, the resume I applied with was likely made by this bot. I ran it as a multi-agent program, letting two coding assistants compete on their own API keys with a five-dollar budget — one took off early and never gave up the lead.",
      details:'Five specialized bots coordinate through a shared state object and a deterministic render pipeline. An Analyzer extracts priorities from the job description; a Mapper rewrites and reorders content to fit while preserving truth; a Pruner compresses to one page; a Critic audits for factual drift, number errors, and keyword coverage; and a Formatter — purely programmatic, no model — renders the final one-page PDF with ReportLab. Python guardrails handle project retention, number parity, and page-count checks so the output is both tailored and structurally safe.',
      link:'https://resumeforge-lmgr.onrender.com/', repo:'https://github.com/Domross3/job-bot-claude',
      linkCaveats:"Trained around a specific master-resume format, slow to cold-start on Render's free tier, and only live while API credits last.",
      resources:[{label:'Master Resume (AI-generated)', url:'https://drive.google.com/file/d/1IR1iDrWcm-cBlvdL-KogVUy9LH43mu0M/view?usp=sharing'},{label:'Sample Tailored Resume', url:'https://drive.google.com/file/d/1Y92DirU1rd3Fo8O3KG8yghDj9PjJ3_FF/view?usp=sharing'},{label:'Sample Job Description', url:'https://drive.google.com/file/d/1cttnJhfZgZ96ubZAYfFXZZhgF8XqK4C4/view?usp=sharing'}] },
    { id:'education-portfolio', title:'This Website', status:'active', start:'2026-03', tagline:'An interactive education portfolio with natural-language site search.',
      disc:['CS'], tags:['React','Vite','Tailwind'],
      description:'A personal portfolio built with React and Vite — an interactive timeline of coursework, discipline deep-dives, a project showcase, and a natural-language search that points visitors to the most relevant pages.',
      details:"The search runs on a lightweight client-side retrieval layer over the site's structured content: it tokenizes and expands questions, ranks relevant projects, disciplines, and courses, then returns a short synthesized answer with direct links — fast, grounded, and ready for a future LLM-backed upgrade." },
    { id:'solstove', title:'SolStove', status:'paused', start:'2025-01', tagline:'Clean-cooking solutions for underprivileged communities.',
      disc:['Business','Entrepreneurship'], tags:['Finance','Grant Writing','Impact'],
      description:'A startup providing clean cooking alternatives to communities that cook over open wood fires, which cause serious respiratory harm. As finance lead, I helped the team secure $5,500 in grant funding from the University of Michigan.',
      details:"Currently on pause — I'm a finite being focused on other projects and a rigorous academic schedule. I love this team and am excited for what's next.",
      images:[{src:'../assets/projects/solstove-1.png',caption:'Last day of the Entrepreneurial Leadership Program with our professor, Grace Hsia Haberl'},{src:'../assets/projects/solstove-2.png',caption:'BCG visit — this one looks like it belongs in a commercial'},{src:'../assets/projects/solstove-3.png',caption:'Pitching to BCG consultants who gave us feedback on our venture'},{src:'../assets/projects/solstove-4.png',caption:'A beautiful moment captured by Lecture Capture'}],
      resources:[{label:'LinkedIn post from Impact Studio', url:'https://www.linkedin.com/posts/1-in-3-people-globally-cook-over-open-fires-share-7402428748479791105-mSht'},{label:'Entrepreneurial Leadership Program', url:'https://cfe.umich.edu/launch/entrepreneurial-leadership-program/'}] },
  ];

  const POSTS = [
    { id:'try-this-if-you-use-llms', title:'Try this if you use LLMs', date:'2026-03-20', pinned:true, tags:['AI','Opinion'],
      preview:'A prompt I wrote to recover years of context when switching LLMs.',
      content:[
        {type:'paragraph', text:"I was one of the first users of ChatGPT, and I've used it consistently for years across a bunch of use cases. But when one lab refused to build fully autonomous weapons and mass-surveillance systems and another signed a defense deal hours later, I decided it was time to mostly switch."},
        {type:'paragraph', text:"One perk of being a consistent AI user is that the system gets to know you, which makes help increasingly frictionless over time. To combat the switching cost, I wrote this prompt to paste into a new model to trigger memory updates:"},
        {type:'blockquote', text:'Please give me as much information about me as you can from your time interacting with me. Use as many tokens as you possibly can for this task without exceeding my daily limit.'},
        {type:'paragraph', text:'The response was over 50 pages double-spaced. It summarized a lot of factual content with the typical sycophancy that gets to me, ending with this:'},
        {type:'pullquote', text:'You are Dominic Ross, a highly interdisciplinary, ambitious, reflective University of Michigan student… drawn to the intersection of cognitive science, philosophy, business, AI, strategy, and entrepreneurship, especially where human behavior, technology, and institutions collide… unusually committed to building a life that is not merely successful, but self-authored.'},
        {type:'paragraph', text:'It was right about a lot of it — it remembered things I would have forgotten and connected dots across years. But it also flattered me in ways that made me concerned for the general populace. "Analytically sharp." "Unusually committed." That\'s not just annoying; it\'s concerning when millions of people get daily affirmations from a system with every incentive to keep them coming back. Artificially inflated egos at scale is not a small problem.'},
        {type:'paragraph', text:"Whether or not you're planning to leave your current model, I'd recommend doing this exercise. It's valuable to understand what data a model thinks is important about you — especially right before the era of targeted AI ads. And you might learn something about yourself."},
      ] },
    { id:'anthropic-presentation', title:'Anthropic', date:'2026-03-16', tags:['AI','UMich','Anthropic'],
      subtitle:'A presentation I gave at the University of Michigan analyzing Anthropic, in mid-March 2026.',
      thumbnail:'https://img.youtube.com/vi/jP5Iwq4oaD8/maxresdefault.jpg',
      videoUrl:'https://www.youtube.com/embed/jP5Iwq4oaD8?rel=0' },
  ];

  const SEM_ORDER = { 'Winter':1, 'Spring/Summer':2, 'Fall':3 };

  // Skills — Dom's approved list, intentionally scrambled.
  const SKILLS = [
    'Claude Skills','Leadership','C++','Automation','Database Management Systems',
    'Entrepreneurship','Codex','SQL','Multi-Agent Workflows','Project Management','Claude MCPs',
    'AI-Assisted Development','Computer Organization','Consulting','Power Automate',
    'Data Structures & Algorithms','Artificial Intelligence','Claude Design'
  ];

  const Site = {
    DISCIPLINES, COURSES, PROJECTS, POSTS, SKILLS,
    disc(key){ return DISCIPLINES.find(d=>d.key===key); },
    discBySlug(slug){ return DISCIPLINES.find(d=>d.slug===slug); },
    countFor(key){ return COURSES.filter(c=>c.disc.includes(key)).length; },
    totalCourses(){ return COURSES.length; },
    totalCredits(){ return COURSES.reduce((s,c)=>s+(c.credits||0),0); },
    project(id){ return PROJECTS.find(p=>p.id===id); },
    post(id){ return POSTS.find(p=>p.id===id); },
    projectsForDiscipline(key){ return PROJECTS.filter(p=>p.disc.includes(key)); },
    coursesForDiscipline(key){ return COURSES.filter(c=>c.disc.includes(key)); },
    esc(s){ return (s==null?'':String(s)).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m])); },
    param(name){ return new URLSearchParams(location.search).get(name); },
    discChips(keys){ return (keys||[]).map(k=>{ const d=this.disc(k); if(!d) return ''; return `<span class="dchip" style="--tc:var(${d.cssvar})">${d.label}</span>`; }).join(' '); },
    fmtDate(iso){ const d=new Date(iso+(iso.length===10?'T00:00:00':'')); return d.toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'}); },
    fmtMonth(ym){ const [y,m]=ym.split('-'); return new Date(y, m-1, 1).toLocaleDateString('en-US',{month:'short',year:'numeric'}); },
    semesters(order){ // returns [{label, sem, year, key, courses[]}] ordered
      const map={};
      COURSES.forEach(c=>{ const key=c.year*10+(SEM_ORDER[c.sem]||0); (map[key] ||= {label:`${c.sem} ${c.year}`, sem:c.sem, year:c.year, key, courses:[]}).courses.push(c); });
      const arr=Object.values(map).sort((a,b)=> order==='oldest' ? a.key-b.key : b.key-a.key);
      return arr;
    },
    // ---- chrome ----
    mountChrome(active){
      const bar = document.createElement('div');
      bar.className='bar';
      bar.innerHTML = `
        <a class="brand" href="../Homepage.html"><span class="dot"></span><span class="bn">dominic ross</span> <span class="sub">· michigan</span></a>
        <div style="display:flex;align-items:center">
          <nav class="nav">
            <a href="../Homepage.html" data-page="home" class="hide-sm">home</a>
            <a href="timeline.html" data-page="timeline">timeline</a>
            <a href="projects.html" data-page="projects">projects</a>
            <a href="blog.html" data-page="writing">writing</a>
          </nav>
          <button class="theme-btn" id="themeBtn"><span id="themeIcon">◐</span> <span id="themeLabel">dark</span></button>
        </div>`;
      document.body.insertBefore(bar, document.body.firstChild);
      const link = bar.querySelector(`[data-page="${active}"]`);
      if(link) link.setAttribute('aria-current','page');

      const foot = document.createElement('footer');
      foot.className='site';
      foot.innerHTML = `<div class="wrap wrap-wide">
        <div class="fnav"><a href="../Homepage.html">home</a><a href="timeline.html">timeline</a><a href="projects.html">projects</a><a href="blog.html">writing</a><a href="mailto:michros@umich.edu">email</a><a href="https://www.linkedin.com/in/dom-ross" target="_blank" rel="noopener">linkedin ↗</a></div>
        <div class="sig">Dominic Ross · University of Michigan · EECS</div>
      </div>`;
      document.body.appendChild(foot);

      this.initTheme();
    },
    initTheme(){
      const root=document.documentElement;
      const set=(t)=>{ root.classList.add('no-trans'); root.setAttribute('data-theme',t);
        const lbl=document.getElementById('themeLabel'), ic=document.getElementById('themeIcon');
        if(lbl) lbl.textContent=t; if(ic) ic.textContent=t==='dark'?'◐':'○';
        try{ localStorage.setItem('v2-theme',t); }catch(e){}
        requestAnimationFrame(()=>requestAnimationFrame(()=>root.classList.remove('no-trans'))); };
      try{ const s=localStorage.getItem('v2-theme'); if(s) set(s); }catch(e){}
      const btn=document.getElementById('themeBtn');
      if(btn) btn.addEventListener('click',()=> set(root.getAttribute('data-theme')==='dark'?'light':'dark'));
    }
  };
  window.Site = Site;
})();
