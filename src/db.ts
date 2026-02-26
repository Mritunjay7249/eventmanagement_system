import Database from 'better-sqlite3';

const db = new Database('events_v4.db');

// Initialize tables
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT NOT NULL,
    status TEXT DEFAULT 'Active',
    joined_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS events (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    date DATETIME NOT NULL,
    location TEXT,
    category TEXT,
    status TEXT DEFAULT 'Pending',
    capacity INTEGER DEFAULT 100,
    price REAL DEFAULT 0,
    organizer_id TEXT,
    image TEXT,
    needs_volunteers BOOLEAN DEFAULT 0,
    needs_workers BOOLEAN DEFAULT 0,
    FOREIGN KEY (organizer_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS registrations (
    id TEXT PRIMARY KEY,
    event_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    status TEXT DEFAULT 'Confirmed',
    registered_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    qr_code_data TEXT,
    FOREIGN KEY (event_id) REFERENCES events(id),
    FOREIGN KEY (user_id) REFERENCES users(id)
  );
`);

// Seed Users
const insertUser = db.prepare('INSERT OR IGNORE INTO users (id, name, email, password, role) VALUES (?, ?, ?, ?, ?)');
insertUser.run('u1', 'Admin User', 'admin@eventhub.pro', 'admin123', 'Admin');
insertUser.run('u2', 'John Organizer', 'organizer@eventhub.pro', 'organizer123', 'Organizer');
insertUser.run('u3', 'Sarah Attendee', 'user@eventhub.pro', 'user123', 'User');

// Helper to seed events safely
const seedEvent = (data: any) => {
  try {
    const stmt = db.prepare(`
      INSERT OR IGNORE INTO events (id, title, description, date, location, category, status, capacity, price, organizer_id, image, needs_volunteers, needs_workers)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    stmt.run(
      data.id,
      data.title,
      data.description || 'No description provided.',
      data.date,
      data.location || 'TBD',
      data.category || 'Other',
      data.status || 'Published',
      data.capacity || 100,
      data.price || 0,
      data.organizer_id || 'u2',
      data.image || 'https://picsum.photos/seed/event/800/400',
      data.needs_volunteers ? 1 : 0,
      data.needs_workers ? 1 : 0
    );
  } catch (e) {
    console.error(`Failed to seed event ${data.id}:`, e);
  }
};

const today = new Date();
const formatDate = (days: number) => {
  const d = new Date(today);
  d.setDate(today.getDate() + days);
  return d.toISOString();
};

// Seed multiple events
const eventsToSeed = [
  { id: 'e1', title: 'Global Tech Summit 2024', description: 'The premier conference for technology leaders.', date: formatDate(10), location: 'San Francisco, CA', category: 'Conference', price: 299 },
  { id: 'e2', title: 'Diwali Festival of Lights', description: 'Grand celebration of Diwali with music, dance and food.', date: formatDate(2), location: 'Mumbai, India', category: 'Social', price: 0 },
  { id: 'e3', title: 'Holi Color Run', description: 'Experience the joy of colors in this 5k run.', date: formatDate(5), location: 'Delhi, India', category: 'Social', price: 500 },
  { id: 'e4', title: 'Classical Music Concert', description: 'Evening of Indian classical music featuring renowned artists.', date: formatDate(12), location: 'Bangalore, India', category: 'Social', price: 1200 },
  { id: 'e5', title: 'Tech Startup Expo', description: 'Showcasing the best of Indian tech startups.', date: formatDate(15), location: 'Hyderabad, India', category: 'Conference', price: 1500 },
  { id: 'e6', title: 'Navratri Garba Night', description: 'Experience the vibrant energy of Garba dance.', date: formatDate(3), location: 'Ahmedabad, India', category: 'Social', price: 200 },
  { id: 'e7', title: 'Jaipur Literature Festival', description: 'The worlds largest free literary festival.', date: formatDate(12), location: 'Jaipur, India', category: 'Conference', price: 0 },
  { id: 'e8', title: 'Sunburn Festival Goa', description: 'Asias biggest Electronic Dance Music festival.', date: formatDate(20), location: 'Goa, India', category: 'Social', price: 5000 },
  { id: 'e9', title: 'Ganesha Chaturthi', description: 'Grand celebration of Lord Ganesha.', date: formatDate(30), location: 'Mumbai, India', category: 'Social', price: 0 },
  { id: 'e10', title: 'PCACS Education Fair', description: 'Annual education fair for career guidance.', date: formatDate(40), location: 'Panvel, PCACS', category: 'Conference', price: 0 },
  { id: 'e11', title: 'AI Debug: Final Test', description: 'System verification event.', date: formatDate(1), location: 'Online', category: 'Other', price: 0 }
];

eventsToSeed.forEach(seedEvent);

export default db;
