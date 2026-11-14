const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');

const dataDir = path.join(__dirname, '../data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'profilix.db');
const db = new DatabaseSync(dbPath);

// Enable foreign keys
db.exec('PRAGMA foreign_keys = ON;');

// Initialize schema
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    fullname TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    avatar TEXT DEFAULT '',
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS bookmarks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    url TEXT NOT NULL,
    category TEXT DEFAULT '',
    notes TEXT DEFAULT '',
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    page_url TEXT NOT NULL,
    hero_class TEXT DEFAULT ''
  );

  CREATE TABLE IF NOT EXISTS people (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    category_slug TEXT NOT NULL,
    name TEXT NOT NULL,
    origin TEXT DEFAULT '',
    description TEXT NOT NULL,
    image_url TEXT DEFAULT '',
    official_url TEXT NOT NULL,
    FOREIGN KEY (category_slug) REFERENCES categories(slug)
  );
`);

// Seed categories if empty
const catCount = db.prepare('SELECT COUNT(*) as count FROM categories').get().count;
if (catCount === 0) {
  const insertCat = db.prepare(`
    INSERT INTO categories (slug, name, description, page_url, hero_class)
    VALUES (?, ?, ?, ?, ?)
  `);

  const initialCategories = [
    ['ai', 'AI Tools', "Explore the world's leading AI services, models, and platforms.", 'ai.html', 'ai-hero'],
    ['company', 'Companies', 'Global technology leaders, enterprises, and innovators.', 'company.html', 'company-hero'],
    ['scientists', 'Scientists', 'Groundbreaking pioneers in physics, biology, and chemistry.', 'scientists.html', 'scientist-hero'],
    ['ecommerce', 'E-Commerce', 'Leading global marketplaces and retail platforms.', 'ecommerce.html', 'company-hero'],
    ['writers', 'Writers', 'Acclaimed novelists, playwrights, and literary icons.', 'writers.html', 'writer-hero'],
    ['athletes', 'Athletes', 'World champions, Olympic legends, and sporting icons.', 'athletes.html', 'athlete-hero'],
    ['politicians', 'Politicians', 'Influential statesmen, diplomats, and global leaders.', 'politicians.html', 'politician-hero'],
    ['vloggers', 'Vloggers', 'Top digital creators, storytellers, and streaming stars.', 'vloggers.html', 'vlogger-hero'],
    ['actors', 'Actors', 'Iconic cinema stars from Hollywood, Bollywood, and world cinema.', 'actor.html', 'actor-hero'],
    ['actresses', 'Actresses', 'Leading actresses, awards winners, and screen legends.', 'actress.html', 'actress-hero'],
    ['musicians', 'Musicians', 'Chart-topping artists, composers, and music labels.', 'musicians.html', 'musician-hero']
  ];

  for (const cat of initialCategories) {
    insertCat.run(...cat);
  }
}

// Seed sample people if empty
const peopleCount = db.prepare('SELECT COUNT(*) as count FROM people').get().count;
if (peopleCount === 0) {
  const insertPerson = db.prepare(`
    INSERT INTO people (category_slug, name, origin, description, image_url, official_url)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const sampleProfiles = [
    // AI
    ['ai', 'ChatGPT', 'OpenAI (USA)', 'State-of-the-art conversational AI developed by OpenAI.', 'https://upload.wikimedia.org/wikipedia/commons/0/04/ChatGPT_logo.svg', 'https://chat.openai.com'],
    ['ai', 'Claude', 'Anthropic (USA)', 'Next-generation AI assistant built by Anthropic with constitutional safety.', 'https://upload.wikimedia.org/wikipedia/commons/7/78/Anthropic_logo.svg', 'https://claude.ai'],
    ['ai', 'Gemini', 'Google (USA)', 'Multimodal AI model family built by Google DeepMind.', 'https://upload.wikimedia.org/wikipedia/commons/8/8a/Google_Gemini_logo.svg', 'https://gemini.google.com'],
    ['ai', 'Midjourney', 'Midjourney (USA)', 'Generative artificial intelligence program generating images from prompts.', 'https://upload.wikimedia.org/wikipedia/commons/e/e6/Midjourney_Emblem.png', 'https://www.midjourney.com'],
    
    // Scientists
    ['scientists', 'Albert Einstein', 'Germany / USA', 'Theoretical physicist who developed the theory of relativity and won the Nobel Prize in Physics.', '', 'https://en.wikipedia.org/wiki/Albert_Einstein'],
    ['scientists', 'Marie Curie', 'Poland / France', 'Physicist and chemist who conducted pioneering research on radioactivity; first person to win two Nobel Prizes.', '', 'https://en.wikipedia.org/wiki/Marie_Curie'],
    ['scientists', 'Isaac Newton', 'United Kingdom', 'Mathematician and physicist who formulated the laws of motion and universal gravitation.', '', 'https://en.wikipedia.org/wiki/Isaac_Newton'],
    ['scientists', 'Nikola Tesla', 'Serbia / USA', 'Inventor, electrical engineer, and futurist best known for alternating current electricity.', '', 'https://en.wikipedia.org/wiki/Nikola_Tesla'],

    // Athletes
    ['athletes', 'Usain Bolt', 'Jamaica', 'Eight-time Olympic gold medalist and world record holder in the 100m, 200m and 4x100m relay.', '', 'https://www.usainbolt.com'],
    ['athletes', 'Lionel Messi', 'Argentina', 'Record eight-time Ballon d\'Or winner and FIFA World Cup champion.', '', 'https://en.wikipedia.org/wiki/Lionel_Messi'],
    ['athletes', 'Michael Jordan', 'USA', 'Six-time NBA champion and widely regarded as the greatest basketball player of all time.', '', 'https://www.nike.com/jordan'],
    ['athletes', 'Serena Williams', 'USA', 'Winner of 23 Grand Slam singles titles and Olympic gold medalist.', '', 'https://www.serenawilliams.com'],

    // Actors
    ['actors', 'Leonardo DiCaprio', 'USA', 'Academy Award-winning actor known for Titanic, Inception, and The Revenant.', '', 'https://en.wikipedia.org/wiki/Leonardo_DiCaprio'],
    ['actors', 'Shah Rukh Khan', 'India', 'Global icon and one of the most successful Indian film actors, known as the Badshah of Bollywood.', '', 'https://en.wikipedia.org/wiki/Shah_Rukh_Khan'],
    ['actors', 'Kim Soo Hyun', 'South Korea', 'Acclaimed South Korean actor starring in My Love from the Star and It\'s Okay to Not Be Okay.', '', 'https://en.wikipedia.org/wiki/Kim_Soo-hyun'],
    ['actors', 'Xiao Zhan', 'China', 'Popular Chinese actor and singer celebrated for The Untamed and The Youth Memories.', '', 'https://en.wikipedia.org/wiki/Xiao_Zhan'],

    // Actresses
    ['actresses', 'Deepika Padukone', 'India', 'Top Indian actress, producer, and Time 100 honoree.', '', 'https://en.wikipedia.org/wiki/Deepika_Padukone'],
    ['actresses', 'Scarlett Johansson', 'USA', 'Highest-grossing actress in cinema history, acclaimed for Marvel Cinematic Universe and Marriage Story.', '', 'https://en.wikipedia.org/wiki/Scarlett_Johansson'],
    ['actresses', 'Song Hye-kyo', 'South Korea', 'Celebrated South Korean actress starring in Descendants of the Sun and The Glory.', '', 'https://en.wikipedia.org/wiki/Song_Hye-kyo'],

    // Writers
    ['writers', 'William Shakespeare', 'England', 'World-renowned playwright and poet, author of Hamlet, Romeo and Juliet, and Macbeth.', '', 'https://en.wikipedia.org/wiki/William_Shakespeare'],
    ['writers', 'George Orwell', 'United Kingdom', 'Novelist and essayist known for 1984 and Animal Farm.', '', 'https://en.wikipedia.org/wiki/George_Orwell'],
    ['writers', 'J.K. Rowling', 'United Kingdom', 'Creator of the iconic Harry Potter fantasy franchise.', '', 'https://www.jkrowling.com'],

    // Companies
    ['company', 'Google', 'USA', 'Multinational technology leader specializing in search, cloud, AI, and operating systems.', 'https://upload.wikimedia.org/wikipedia/commons/2/2f/Google_2015_logo.svg', 'https://www.google.com'],
    ['company', 'Apple', 'USA', 'Consumer electronics, software, and services pioneer behind iPhone, Mac, and iOS.', 'https://upload.wikimedia.org/wikipedia/commons/f/fa/Apple_logo_black.svg', 'https://www.apple.com'],
    ['company', 'NVIDIA', 'USA', 'Global leader in GPU architecture, high-performance computing, and AI acceleration.', 'https://upload.wikimedia.org/wikipedia/commons/2/21/Nvidia_logo.svg', 'https://www.nvidia.com'],

    // E-Commerce
    ['ecommerce', 'Amazon', 'USA', 'World\'s largest e-commerce and cloud computing corporation founded by Jeff Bezos.', '', 'https://www.amazon.com'],
    ['ecommerce', 'Shopify', 'Canada', 'Global commerce platform powering millions of online businesses.', '', 'https://www.shopify.com'],

    // Musicians
    ['musicians', 'Taylor Swift', 'USA', 'Record-breaking singer-songwriter and 14-time Grammy Award winner.', '', 'https://www.taylorswift.com'],
    ['musicians', 'A.R. Rahman', 'India', 'Two-time Academy Award and Grammy-winning composer and music producer.', '', 'https://www.arrahman.com'],

    // Politicians
    ['politicians', 'Barack Obama', 'USA', '44th President of the United States and Nobel Peace Prize laureate.', '', 'https://barackobama.com'],
    ['politicians', 'Nelson Mandela', 'South Africa', 'Anti-apartheid revolutionary, political leader, and Nobel Peace Prize laureate.', '', 'https://en.wikipedia.org/wiki/Nelson_Mandela'],

    // Vloggers
    ['vloggers', 'MrBeast', 'USA', 'Pioneering creator with the most subscribers on YouTube, famous for high-production challenges.', '', 'https://www.youtube.com/@MrBeast'],
    ['vloggers', 'Mark Rober', 'USA', 'Former NASA and Apple engineer creating engaging popular science and engineering videos.', '', 'https://www.youtube.com/@MarkRober']
  ];

  for (const p of sampleProfiles) {
    insertPerson.run(...p);
  }
}

module.exports = db;
