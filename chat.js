// =========================================================
// "Ask about Kaknika": a small FAQ chatbot
// ---------------------------------------------------------
// No AI and no outside service: every answer below is written
// ahead of time from what's on this portfolio, so it can never
// make something up. It picks the answer whose keywords best
// match the question.
//
// TO EDIT: change an answer's text, add words to its "keys",
// or copy a block to add a new question. "chip" is the short
// button label shown as a suggestion (leave it out to hide it).
// Answers can use simple HTML like <a href="...">links</a>.
// =========================================================

const CHAT_FAQ = [
  {
    id: 'who', chip: 'Who is Kaknika?',
    keys: 'who kaknika amy herself introduce introduction name background student school cia first grade class 2027 old cambodian',
    answer: `Kaknika (most people call her Amy) is a Cambodian high school student in the Class of 2027 at CIA First International School, where she's been since 2012. She's into computer science and software engineering, and she likes to build things, lead, run and make content. <a href="about.html">More about her →</a>`,
  },
  {
    id: 'study', chip: 'What does she want to study?',
    keys: 'study studying studies major university college degree career field software engineering computer science interests explore artificial intelligence space',
    answer: `She wants to study <b>Software Engineering</b>. The areas she most wants to explore are artificial intelligence, human-centered technology, entrepreneurship, and space and science (astrophysics especially). <a href="about.html">See her interests →</a>`,
  },
  {
    id: 'doctor',
    keys: 'doctor medicine medical change direction why not hospital switch pre med',
    answer: `For a long time she planned to become a doctor. During a two-week internship at Kantha Bopha Hospital she realized she wasn't as keen on it as she'd thought, so she changed direction, and that's how she ended up wanting to study Software Engineering. <a href="about.html">Read the story →</a>`,
  },
  {
    id: 'projects', chip: 'What has she built?',
    keys: 'projects project built build made work portfolio apps things created',
    answer: `Here's everything on the Projects page:<ul>
      <li><a href="projects.html#kirishield">KiriShield</a>: Prototype</li>
      <li><a href="projects.html#scamsafe">ScamSafe</a>: Competition Winner</li>
      <li><a href="projects.html#twenty1-studio">Twenty1 Studio</a>: Active business</li>
      <li><a href="projects.html#eagle-bookings">Eagle Bookings</a>: Published</li>
      <li><a href="projects.html#techfoundation">TechFoundation</a>: Active</li>
      <li><a href="projects.html#go2uni">Go2Uni</a>: Academic Project</li>
      <li><a href="projects.html#stuco-platform">STUCO Opportunity Platform</a>: Idea</li></ul>`,
  },
  {
    id: 'kirishield', chip: 'What is KiriShield?',
    keys: 'kirishield kiri shield telegram bot chatbot elders elderly grandmother khmer scam check gemini python',
    answer: `<b>KiriShield</b> is an AI chatbot on Telegram that helps Cambodian elders check suspicious messages, in Khmer. She built it in Python with the Gemini API, and it was inspired by her grandmother. You forward it something suspicious and it replies with a risk level, a percentage, the reason and what to do next. It's a tested prototype, not a public product yet. <a href="projects.html#kirishield">Full story →</a>`,
  },
  {
    id: 'scamsafe',
    keys: 'scamsafe scam safe youth founders summit yfs pitch competition won first place 1st cybersecurity singapore young 4tech team scarf prize nespresso',
    answer: `<b>ScamSafe</b> is a 3-in-1 digital safety app (an AI automation system, an AI chatbot and technology courses) for checking suspicious messages. Kaknika's team, 4tech, built and pitched it in one day and won <b>1st Place at Young Founders Summit Cambodia 2026</b>. She built the demo app and explained it in the pitch. She was later offered a 50% scholarship to YFS Singapore. You can try the demo and see the pitch deck on the <a href="projects.html#scamsafe">Projects page</a>.`,
  },
  {
    id: 'twenty1', chip: 'Tell me about Twenty1 Studio',
    keys: 'twenty1 twenty one studio business shop store needoh squishies pokemon pop mart sales sell money revenue earn earned profit entrepreneur',
    answer: `<b>Twenty1 Studio</b> is a small business she co-founded in April 2026, after her sister asked her to order NeeDoh Nice Cubes from Taobao. She ordered 21, gave her sister one and sold the other 20 to friends at school. It now sells squishies, Pokémon cards and Pop Mart collectibles, with about US$5,000 in sales in its first four months. She did the branding and social media and built the shop website, which sends orders straight to Telegram. You can try the live site on the <a href="projects.html#twenty1-studio">Projects page →</a>`,
  },
  {
    id: 'eagle',
    keys: 'eagle bookings booking rooms room reserve club clubs meeting clash calendar',
    answer: `<b>Eagle Bookings</b> is a room-booking platform she built as Student Council President, so the around 40 clubs at her school can reserve meeting spaces more easily. It's published for schoolwide use, and you can try it on the <a href="projects.html#eagle-bookings">Projects page →</a>`,
  },
  {
    id: 'techfoundation',
    keys: 'techfoundation tech foundation classes workshop workshops teaching elderly seniors digital literacy canva capcut free weekly teach chromebook chromebooks laptops donate',
    answer: `<b>TechFoundation</b> is a digital literacy initiative she co-founded with friends in August 2026. They post free tips and tutorials on Canva, CapCut, AI and staying safe online, and answer questions in a Telegram group. Next, they want to start weekly online workshops, and later donate around 15 Chromebooks to kids in the provinces. You can look through some of the posts on the <a href="projects.html#techfoundation">Projects page →</a>`,
  },
  {
    id: 'go2uni',
    keys: 'go2uni uni applications application preparation concept pricing price subscribers break even interviews mentors portfolio builder ap business',
    answer: `<b>Go2Uni</b> is an app idea for organizing university applications: discover and compare universities, track deadlines, build a portfolio and talk to verified university students. She interviewed two seniors, compared competitors and priced it at $12 for 3 months, so it would need 6 subscribers to break even. It's a class project for AP Business with Personal Finance, not a launched business. <a href="projects.html#go2uni">More →</a>`,
  },
  {
    id: 'stucoplatform',
    keys: 'opportunity platform stuco opportunities events board idea',
    answer: `The <b>STUCO Opportunity Platform</b> is an idea she has for her school: one place for every event and opportunity. Students could scroll through competitions, volunteering and internships that match their major. Anyone could paste in a link, a bot would find the details, and an admin would approve it before it goes live. Nothing is built yet; she hopes to start in 2027. <a href="projects.html#stuco-platform">More →</a>`,
  },
  {
    id: 'stuco', chip: 'Her leadership roles',
    keys: 'student council stuco president vice treasurer leadership lead leader roles role positions mentor events',
    answer: `She's been on Student Council for four years:<ul>
      <li>G8: Middle School President</li>
      <li>G10: High School Treasurer &amp; Student Council Mentor</li>
      <li>G11: High School Vice President</li>
      <li>G12: Student Council President (now)</li></ul>
      She's helped run 40+ school events and initiatives, and she's been a Class Representative for English and Khmer classes for 6+ years. <a href="leadership.html">See Leadership →</a>`,
  },
  {
    id: 'voi',
    keys: 'voices of insight voi public speaking championship speech speakers kampong cham',
    answer: `She co-founded <b>Voices of Insight</b>, a national public speaking initiative for Cambodian youth aged 8 to 18, and she's its Public Speaking President. Their first championship had 40 speakers from 12 schools and 100+ attendees, and community contributions supported 200+ children in Kampong Cham with books and school supplies. <a href="leadership.html#voi">More →</a>`,
  },
  {
    id: 'msm',
    keys: 'math science mystery stem competition msm organized',
    answer: `She co-founded <b>Math &amp; Science Mystery</b> and is its Vice President. It's a STEM competition for Grades 1 to 10 from all over Cambodia, with 300+ participants. She helped organize both the online and final rounds. <a href="leadership.html#msm">More →</a>`,
  },
  {
    id: 'ted',
    keys: 'ted ed tedx talk speaker speech',
    answer: `She was Lead Organizer of her school's first <b>TED-Ed Club</b>, a space for public speaking, discussion and critical thinking. She also spoke at CIA FIRST’s TED-Ed event, about building a future without losing yourself along the way. <a href="leadership.html#ted-ed">More →</a>`,
  },
  {
    id: 'clubs',
    keys: 'clubs club extracurricular activities computer news interact think bulb mock trial environmental',
    answer: `Besides Student Council she helps run Computer Club, LIVE ON! News Club, Interact Club, Think Bulb Club, Business Club, Mock Trial Club and Environmental Club. <a href="leadership.html#clubs">See them →</a>`,
  },
  {
    id: 'ap', chip: 'Academics',
    keys: 'ap courses classes academics grades gpa school subjects ap scholar calculus physics computer science exams academic',
    answer: `She's taking <b>11 AP courses</b> across Grades 10 to 12, including AP Calculus AB and BC, AP Computer Science A, AP Physics, AP Research and AP Seminar. She earned <b>AP Scholar with Distinction</b> (2025) and the Academic Achiever Award in G9 and G10 for the highest cumulative GPA in her grade. <a href="achievements.html">See Achievements →</a>`,
  },
  {
    id: 'awards', chip: 'Top achievements',
    keys: 'awards achievements won win competitions highlights proud best olympiad medals prizes accomplishments',
    answer: `A few highlights:<ul>
      <li>1st Place, Young Founders Summit Cambodia 2026 (ScamSafe)</li>
      <li>AP Scholar with Distinction (2025)</li>
      <li>Academic Achiever Award, G9 and G10</li>
      <li>Copernicus Physics &amp; Astronomy Olympiad: Silver medal, No. 7 on the Cambodia medal list, qualified for the Global Round</li>
      <li>World Scholar's Cup: Top 10, qualified for the Global Round</li>
      <li>7 Model UN conferences, including Best Delegate</li>
      <li>Qualified for the Cambodian National Youth Running Team (2025)</li></ul>
      <a href="achievements.html#awards">See them all →</a>`,
  },
  {
    id: 'mun',
    keys: 'model un mun yale yalemun debate delegate chair diplomacy debating',
    answer: `She's done <b>7 Model UN conferences</b> (2023–25), six as a delegate and one as chair, with a Best Delegate award and several Honorable Mentions. In 2026 she was a delegate at <b>YaleMUN Singapore</b>. She's also debated at EXPODebate, Voice of the Youth Debate and the Cambodian Debate League. <a href="achievements.html">More →</a>`,
  },
  {
    id: 'running', chip: 'Does she run?',
    keys: 'run running runner races race marathon 5k 10k athletics athlete athletic sport sports sporty aquathlon national team pb personal best fitness swim time times pace fast',
    answer: `A lot! She qualified for the <b>Cambodian National Youth Running Team</b> in 2025, and her personal bests are <b>22:21</b> for 5K and <b>50:51</b> for 10K. She also does aquathlons (Top 3 in her age category in 2026) and is training for a new 10K and 21K personal best. <a href="beyond.html">See her races →</a>`,
  },
  {
    id: 'music', chip: 'What is the music?',
    keys: 'music songs song playlist spotify soundtrack listen playing race day',
    answer: `Those are songs that keep her going: ones she relates to, ones that inspire her, and ones that feel like her. Each one is paired with a race in her <a href="beyond.html#playlist">Race Day Highlights playlist →</a> Press play and it keeps going while you look around.`,
  },
  {
    id: 'fun',
    keys: 'fun hobbies hobby free time spare weekends enjoy likes outside',
    answer: `Outside class she runs (a lot), makes TikToks about student life and productivity, and builds things like the projects on this site. <a href="beyond.html">See Beyond the Classroom →</a>`,
  },
  {
    id: 'content',
    keys: 'tiktok content videos video editing social media creator collanote campaign durian',
    answer: `She makes TikToks about student life, productivity and personal growth. She also manages TikTok and Facebook content for her uncle's durian business, and she made a promotional video campaign for CollaNote that got 9,057 views and 5 sales. <a href="beyond.html">More →</a>`,
  },
  {
    id: 'service',
    keys: 'volunteer volunteering community service giving back charity fundraising donate donation help',
    answer: `Some of the ways she gives back: books and supplies for 200+ students in Kampong Cham through Voices of Insight, Student Council fundraising for people affected by the Cambodia–Thailand border conflict, gifts for children at CCF with Interact Club, and free tech tutorials through TechFoundation. <a href="beyond.html">More →</a>`,
  },
  {
    id: 'skills', chip: 'Her skills',
    keys: 'skills skill tools toolkit languages programming code coding python javascript html css figma tech stack',
    answer: `Her toolkit: <b>Python</b>, <b>HTML/CSS</b> and <b>JavaScript</b>; FlutterFlow, Firebase and Telegram bots; Gemini API integration and prompt engineering; Figma and Canva for design; and CapCut for video. <a href="about.html">See her toolkit →</a>`,
  },
  {
    id: 'experience',
    keys: 'internship internships experience work hospital kantha bopha job nasa space apps hackathon organizing',
    answer: `She did a two-week internship at <b>Kantha Bopha Hospital</b> (2025) and a two-month summer internship at a private hospital (2023). Since August 2026 she's also been an intern on the organizing team of the <b>NASA Space Apps Challenge Phnom Penh</b>, helping with marketing, event operations and participant support. <a href="achievements.html">More →</a>`,
  },
  {
    id: 'strength',
    keys: 'strength strengths best quality personality describe herself adaptable adaptability',
    answer: `If she had to pick one strength, it's <b>adaptability</b>. She tries things, notices how they feel, and changes direction when something isn't right. <a href="about.html">More about her →</a>`,
  },
  {
    id: 'future',
    keys: 'five years future goal goals dream plans later company',
    answer: `In five years: a morning run, the gym, a matcha and breakfast, then off to her own tech company, building things that help the people around her and make a real difference in her community. <a href="about.html">More →</a>`,
  },
  {
    id: 'contact', chip: 'How do I contact her?',
    keys: 'contact email reach message hire linkedin github resume cv talk connect get in touch',
    answer: `The links to her email, GitHub, TikTok and résumé are in the <a href="#contact">"Say hi" section</a> at the bottom of every page.`,
  },
  {
    id: 'bot',
    keys: 'you ai bot robot chatgpt real human made you',
    answer: `I'm a simple bot built into this portfolio. I'm not an AI: every answer was written ahead of time from what's on this site, so I only know what's here.`,
  },
  {
    id: 'hi',
    keys: 'hi hello hey yo hiya good morning afternoon',
    answer: `Hi! Ask me anything about Kaknika, or tap one of the suggestions.`,
  },
  {
    id: 'thanks',
    keys: 'thanks thank you thx ty cool great nice awesome bye',
    answer: `You're welcome! Enjoy looking around.`,
  },
];

(() => {
  const STORE = 'chatHistory';
  const STOP = new Set('a an the is are was were be do does did i you me my her she he his of to in on for and or with what whats how about tell can could would will please there this that it its at from has have had as so s any some much many why where when which'.split(' '));
  const norm = (w) => w.replace(/[’']s$/, '').replace(/(ies)$/, 'y').replace(/(es|s)$/, '');
  const words = (t) => t.toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter(Boolean);
  const index = CHAT_FAQ.map((f) => ({ f, keys: new Set(words(f.keys).map(norm)), phrase: ` ${words(f.keys).join(' ')} ` }));
  // words that appear in fewer answers count for more ("twenty1" beats "make")
  const df = new Map();
  index.forEach(({ keys }) => keys.forEach((k) => df.set(k, (df.get(k) || 0) + 1)));

  const match = (q) => {
    const qw = words(q);
    const tokens = qw.map(norm);
    const content = tokens.filter((t) => !STOP.has(t));
    let best = null, bestScore = 0;
    index.forEach(({ f, keys, phrase }) => {
      let score = 0;
      content.forEach((t) => { if (keys.has(t)) score += 2 / df.get(t); });
      // bonus for two-word phrases like "student council" or "model un"
      for (let i = 0; i < qw.length - 1; i++) {
        if (STOP.has(norm(qw[i])) || STOP.has(norm(qw[i + 1]))) continue;
        if (phrase.includes(` ${qw[i]} ${qw[i + 1]} `)) score += 2;
      }
      // greetings and thanks only win when there's nothing else
      if ((f.id === 'hi' || f.id === 'thanks') && content.length > 2) score = Math.min(score, 1);
      if (score > bestScore) { best = f; bestScore = score; }
    });
    return bestScore >= 1 ? best : null;
  };

  const fallback = `I don't have an answer for that one. Try one of the suggestions below, or reach Kaknika directly through the <a href="#contact">"Say hi" section</a>.`;

  // ----- build the widget -----
  const root = document.createElement('div');
  root.className = 'chatbot';
  root.innerHTML = `
    <button class="chatbot__open" type="button" aria-expanded="false" aria-controls="chatPanel" aria-label="Ask about Kaknika">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-5 4v-4H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm3 6.5a1.5 1.5 0 1 0 0 .01zm5 0a1.5 1.5 0 1 0 0 .01zm5 0a1.5 1.5 0 1 0 0 .01z"/></svg>
      <span>Ask me</span>
    </button>
    <div class="chatbot__panel" id="chatPanel" role="dialog" aria-label="Ask about Kaknika" hidden>
      <header class="chatbot__head">
        <span class="chatbot__dot" aria-hidden="true"></span>
        <div><b>Ask about Kaknika</b><small>Answers come from this portfolio</small></div>
        <button class="chatbot__close" type="button" aria-label="Close chat"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.4 5 12 10.6 17.6 5 19 6.4 13.4 12 19 17.6 17.6 19 12 13.4 6.4 19 5 17.6 10.6 12 5 6.4z"/></svg></button>
      </header>
      <div class="chatbot__log" aria-live="polite"></div>
      <div class="chatbot__chips"></div>
      <form class="chatbot__form">
        <label class="sr-only" for="chatInput">Your question</label>
        <input id="chatInput" type="text" autocomplete="off" maxlength="200" placeholder="Ask a question…">
        <button type="submit" aria-label="Send"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 20.5 21 12 3 3.5v6.6l12 1.9-12 1.9z"/></svg></button>
      </form>
    </div>`;
  document.body.appendChild(root);

  const openBtn = root.querySelector('.chatbot__open');
  const panel = root.querySelector('.chatbot__panel');
  const log = root.querySelector('.chatbot__log');
  const chips = root.querySelector('.chatbot__chips');
  const form = root.querySelector('.chatbot__form');
  const input = root.querySelector('#chatInput');

  // keep the conversation while visitors move between pages
  let history = [];
  try { history = JSON.parse(sessionStorage.getItem(STORE) || '[]'); } catch (e) { history = []; }
  const save = () => { try { sessionStorage.setItem(STORE, JSON.stringify(history.slice(-30))); } catch (e) { /* fine */ } };

  const add = (who, html, animate = true) => {
    const m = document.createElement('div');
    m.className = `chatbot__msg chatbot__msg--${who}${animate ? ' is-new' : ''}`;
    if (who === 'me') m.textContent = html; else m.innerHTML = html;
    log.appendChild(m);
    log.scrollTop = log.scrollHeight;
    return m;
  };

  const askedIds = () => new Set(history.filter((h) => h.id).map((h) => h.id));
  const renderChips = () => {
    const asked = askedIds();
    chips.innerHTML = '';
    CHAT_FAQ.filter((f) => f.chip && !asked.has(f.id)).slice(0, 4).forEach((f) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = f.chip;
      b.addEventListener('click', () => ask(f.chip, f));
      chips.appendChild(b);
    });
  };

  const ask = (q, forced) => {
    q = q.trim();
    if (!q) return;
    add('me', q);
    history.push({ who: 'me', text: q });
    const f = forced || match(q);
    const answer = f ? f.answer : fallback;
    const typing = add('bot', '<span class="chatbot__typing"><i></i><i></i><i></i></span>');
    chips.innerHTML = '';
    setTimeout(() => {
      typing.innerHTML = answer;
      // show the start of the answer (long ones scroll down from there)
      log.scrollTop = Math.max(0, typing.offsetTop - log.offsetTop - 60);
      history.push({ who: 'bot', id: f ? f.id : null });
      save();
      renderChips();
    }, 450);
  };

  const greet = `Hi! I can answer questions about Kaknika: her projects, leadership, achievements, running and more. What would you like to know?`;
  add('bot', greet, false);
  history.forEach((h) => {
    if (h.who === 'me') add('me', h.text, false);
    else add('bot', (CHAT_FAQ.find((f) => f.id === h.id) || {}).answer || fallback, false);
  });
  renderChips();

  const setOpen = (open) => {
    panel.hidden = !open;
    root.classList.toggle('is-open', open);
    openBtn.setAttribute('aria-expanded', String(open));
    try { sessionStorage.setItem('chatOpen', open ? '1' : ''); } catch (e) { /* fine */ }
    if (open) { log.scrollTop = log.scrollHeight; if (window.matchMedia('(hover: hover)').matches) input.focus(); }
  };
  openBtn.addEventListener('click', () => setOpen(panel.hidden));
  root.querySelector('.chatbot__close').addEventListener('click', () => { setOpen(false); openBtn.focus(); });
  root.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) { setOpen(false); openBtn.focus(); } });
  form.addEventListener('submit', (e) => { e.preventDefault(); ask(input.value); input.value = ''; });
  // close after following a link to another page section
  log.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (a && window.matchMedia('(max-width: 600px)').matches) setOpen(false);
  });
  try { if (sessionStorage.getItem('chatOpen')) setOpen(true); } catch (e) { /* fine */ }
})();
