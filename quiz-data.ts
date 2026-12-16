// ─────────────────────────────────────────────────────────────────────────────
// Know India Quiz 2027 — shared data, types & helpers
// HOST PASSCODE (host-only, never shown in public UI): ABHINAV2027
// ─────────────────────────────────────────────────────────────────────────────

export const HOST_PASSCODE = "ABHINAV2027";

// January 3, 2027, 00:00 IST  ==  January 2, 2027, 18:30 UTC
export const LAUNCH_TS = Date.UTC(2027, 0, 2, 18, 30, 0);
export const QUIZ_DURATION_SEC = 15 * 60;
export const QUIZ_QUESTION_COUNT = 20;

export type Category =
  | "History"
  | "Polity & Constitution"
  | "Geography"
  | "Science & Space"
  | "Economy"
  | "Culture & Literature";

export const CATEGORIES: Category[] = [
  "History",
  "Polity & Constitution",
  "Geography",
  "Science & Space",
  "Economy",
  "Culture & Literature",
];

export interface QuizQuestion {
  id: string;
  category: Category;
  question: string;
  options: string[];
  correctIndex: number;
}

export interface Participant {
  id: string;
  regId: string;
  fullName: string;
  school: string;
  classCategory: string;
  city: string;
  state: string;
  email: string;
  phone: string;
  username: string;
  password: string;
  createdAt: string;
  status: "Not Started" | "Completed";
  assignedQuestionIds?: string[];
}

export interface AttemptAnswer {
  questionId: string;
  question: string;
  category: string;
  options: string[];
  correctIndex: number;
  selectedIndex: number | null;
}

export interface Attempt {
  id: string;
  participantId: string;
  regId: string;
  participantName: string;
  username: string;
  answers: AttemptAnswer[];
  score: number;
  total: number;
  timeTakenSec: number;
  tabSwitchWarnings: number;
  submittedAt: string;
  autoSubmitted: boolean;
  isHostPreview?: boolean;
}

// ── The 100-question bank ────────────────────────────────────────────────────
// Format: [category, question, [4 options], correctIndex]
const RAW: [Category, string, string[], number][] = [
  // History (18)
  ["History", "Who was the first President of India?", ["Dr. Rajendra Prasad", "Dr. S. Radhakrishnan", "Dr. A. P. J. Abdul Kalam", "Dr. Zakir Husain"], 0],
  ["History", "In which year did India gain independence?", ["1942", "1947", "1950", "1952"], 1],
  ["History", "Who founded the Indian National Congress in 1885?", ["A. O. Hume", "Dadabhai Naoroji", "Surendranath Banerjee", "William Wedderburn"], 0],
  ["History", "The Battle of Plassey was fought in which year?", ["1757", "1764", "1772", "1782"], 0],
  ["History", "Who built the Taj Mahal?", ["Shah Jahan", "Akbar", "Jahangir", "Aurangzeb"], 0],
  ["History", "The Jallianwala Bagh massacre took place in which year?", ["1919", "1920", "1921", "1918"], 0],
  ["History", "Who was the first woman Prime Minister of India?", ["Indira Gandhi", "Sarojini Naidu", "Vijaya Lakshmi Pandit", "Sucheta Kripalani"], 0],
  ["History", "The Quit India Movement was launched in which year?", ["1942", "1940", "1944", "1946"], 0],
  ["History", "Who was the first Governor-General of independent India?", ["Lord Mountbatten", "C. Rajagopalachari", "Dr. Rajendra Prasad", "Lord Wavell"], 0],
  ["History", "Who is known as the Iron Man of India?", ["Sardar Vallabhbhai Patel", "Subhas Chandra Bose", "Bhagat Singh", "Lala Lajpat Rai"], 0],
  ["History", "Who was the founder of the Maurya Empire?", ["Chandragupta Maurya", "Ashoka", "Bindusara", "Chanakya"], 0],
  ["History", "The Ajanta and Ellora caves are located in which state?", ["Maharashtra", "Madhya Pradesh", "Karnataka", "Gujarat"], 0],
  ["History", "Who wrote the Arthashastra?", ["Kautilya (Chanakya)", "Kalidasa", "Aryabhata", "Varahamihira"], 0],
  ["History", "The First Battle of Panipat (1526) was fought between Babur and:", ["Ibrahim Lodi", "Hemu", "Sher Shah Suri", "Rana Sanga"], 0],
  ["History", "Who was the first Indian woman to win an Olympic medal?", ["Karnam Malleswari", "Mary Kom", "Saina Nehwal", "P. T. Usha"], 0],
  ["History", "The Non-Cooperation Movement was launched in which year?", ["1920", "1921", "1922", "1919"], 0],
  ["History", "Who is known as the Father of the Indian Constitution?", ["Dr. B. R. Ambedkar", "Dr. Rajendra Prasad", "Jawaharlal Nehru", "Sardar Patel"], 0],
  ["History", "The Red Fort in Delhi was built by:", ["Shah Jahan", "Akbar", "Humayun", "Bahadur Shah Zafar"], 0],
  // Polity & Constitution (17)
  ["Polity & Constitution", "When did the Constitution of India come into effect?", ["26 January 1950", "15 August 1947", "26 November 1949", "2 October 1950"], 0],
  ["Polity & Constitution", "Who was the Chairman of the Drafting Committee of the Constitution?", ["Dr. B. R. Ambedkar", "Dr. Rajendra Prasad", "Pandit Nehru", "K. M. Munshi"], 0],
  ["Polity & Constitution", "The Constitution of India originally had how many Articles?", ["395", "448", "370", "512"], 0],
  ["Polity & Constitution", "Who is the head of the Panchayat at the village level?", ["Sarpanch", "Mayor", "Collector", "Tehsildar"], 0],
  ["Polity & Constitution", "The Vice President of India is elected by:", ["Members of both Houses of Parliament", "Members of Lok Sabha only", "Members of Rajya Sabha only", "All citizens by direct vote"], 0],
  ["Polity & Constitution", "What is the term of a Lok Sabha member?", ["5 years", "6 years", "4 years", "3 years"], 0],
  ["Polity & Constitution", "Who appoints the Prime Minister of India?", ["President of India", "Chief Justice of India", "Vice President of India", "Governor"], 0],
  ["Polity & Constitution", "Which Article guarantees the Right to Equality?", ["Article 14", "Article 19", "Article 21", "Article 32"], 0],
  ["Polity & Constitution", "The Rajya Sabha is also known as:", ["Council of States", "House of the People", "Upper Assembly", "Legislative Council"], 0],
  ["Polity & Constitution", "Who is the ex-officio Chairman of the Rajya Sabha?", ["Vice President of India", "President of India", "Prime Minister of India", "Chief Justice of India"], 0],
  ["Polity & Constitution", "How many members are there in the Lok Sabha?", ["543", "545", "550", "530"], 0],
  ["Polity & Constitution", "The Fundamental Rights are enshrined in which Part of the Constitution?", ["Part III", "Part IV", "Part II", "Part V"], 0],
  ["Polity & Constitution", "Who can remove the President of India from office?", ["Parliament through impeachment", "Supreme Court", "Prime Minister", "Election Commission"], 0],
  ["Polity & Constitution", "What is the minimum age to become President of India?", ["35 years", "30 years", "25 years", "40 years"], 0],
  ["Polity & Constitution", "Which body conducts elections in India?", ["Election Commission of India", "Supreme Court", "Parliament", "Union Public Service Commission"], 0],
  ["Polity & Constitution", "The Directive Principles of State Policy are contained in which Part?", ["Part IV", "Part III", "Part V", "Part VI"], 0],
  ["Polity & Constitution", "Who is regarded as the first citizen of India?", ["President of India", "Prime Minister of India", "Vice President of India", "Chief Justice of India"], 0],
  // Geography (17)
  ["Geography", "What is the capital of India?", ["New Delhi", "Mumbai", "Kolkata", "Chennai"], 0],
  ["Geography", "Which is the longest river of India?", ["Ganga", "Godavari", "Yamuna", "Narmada"], 0],
  ["Geography", "The Thar Desert is located in which state?", ["Rajasthan", "Gujarat", "Haryana", "Punjab"], 0],
  ["Geography", "Which is the largest state of India by area?", ["Rajasthan", "Madhya Pradesh", "Maharashtra", "Uttar Pradesh"], 0],
  ["Geography", "Mount Everest is located in which mountain range?", ["Himalayas", "Karakoram", "Aravalli", "Vindhya"], 0],
  ["Geography", "The Andaman and Nicobar Islands are located in which body of water?", ["Bay of Bengal", "Arabian Sea", "Indian Ocean", "Gulf of Mannar"], 0],
  ["Geography", "Which is the smallest state of India?", ["Goa", "Sikkim", "Manipur", "Tripura"], 0],
  ["Geography", "The Western Ghats are also known as:", ["Sahyadri", "Nilgiri", "Shivalik", "Annamalai"], 0],
  ["Geography", "Which river is known as the Dakshina Ganga (Ganga of the South)?", ["Godavari", "Krishna", "Kaveri", "Mahanadi"], 0],
  ["Geography", "What is the capital of Arunachal Pradesh?", ["Itanagar", "Dispur", "Imphal", "Aizawl"], 0],
  ["Geography", "Which is the largest Union Territory of India by area?", ["Ladakh", "Jammu and Kashmir", "Andaman and Nicobar Islands", "Delhi"], 0],
  ["Geography", "Which state has the longest coastline in India?", ["Gujarat", "Tamil Nadu", "Maharashtra", "Andhra Pradesh"], 0],
  ["Geography", "The Sundarbans delta is formed by which rivers?", ["Ganga and Brahmaputra", "Ganga and Yamuna", "Godavari and Krishna", "Narmada and Tapi"], 0],
  ["Geography", "Which is the highest peak in India (excluding PoK)?", ["Kangchenjunga", "Nanda Devi", "K2", "Anai Mudi"], 0],
  ["Geography", "The Palk Strait separates India from which country?", ["Sri Lanka", "Myanmar", "Bangladesh", "Pakistan"], 0],
  ["Geography", "Which is the second longest river of India?", ["Godavari", "Krishna", "Yamuna", "Narmada"], 0],
  ["Geography", "The Konkan Coast lies along which sea?", ["Arabian Sea", "Bay of Bengal", "Indian Ocean", "Laccadive Sea"], 0],
  // Science & Space (16)
  ["Science & Space", "Who is known as the Missile Man of India?", ["Dr. A. P. J. Abdul Kalam", "Dr. Vikram Sarabhai", "Dr. Homi Bhabha", "Dr. C. V. Raman"], 0],
  ["Science & Space", "ISRO was established in which year?", ["1969", "1961", "1972", "1958"], 0],
  ["Science & Space", "India's first satellite Aryabhata was launched in which year?", ["1975", "1971", "1980", "1969"], 0],
  ["Science & Space", "Which was India's first interplanetary mission?", ["Mars Orbiter Mission (Mangalyaan)", "Chandrayaan-1", "Gaganyaan", "Aditya-L1"], 0],
  ["Science & Space", "What is the chemical symbol for Gold?", ["Au", "Ag", "Gd", "Go"], 0],
  ["Science & Space", "Which organelle is known as the powerhouse of the cell?", ["Mitochondria", "Nucleus", "Ribosome", "Golgi body"], 0],
  ["Science & Space", "Which planet is known as the Red Planet?", ["Mars", "Venus", "Jupiter", "Mercury"], 0],
  ["Science & Space", "Who was the first Indian to travel into space?", ["Rakesh Sharma", "Kalpana Chawla", "Ravish Malhotra", "Sunita Williams"], 0],
  ["Science & Space", "Which gas do plants absorb from the atmosphere for photosynthesis?", ["Carbon dioxide", "Oxygen", "Nitrogen", "Hydrogen"], 0],
  ["Science & Space", "The speed of light in vacuum is approximately:", ["3,00,000 km/s", "1,50,000 km/s", "3,00,000 m/s", "1,00,000 km/s"], 0],
  ["Science & Space", "Which Indian scientist discovered the Raman Effect and won the Nobel Prize in Physics?", ["C. V. Raman", "Homi Bhabha", "Vikram Sarabhai", "Satyendra Nath Bose"], 0],
  ["Science & Space", "Who was the first Indian woman to go into space?", ["Kalpana Chawla", "Sunita Williams", "Rakesh Sharma", "Shubhanshu Shukla"], 0],
  ["Science & Space", "Which is the largest planet in our solar system?", ["Jupiter", "Saturn", "Neptune", "Earth"], 0],
  ["Science & Space", "Chandrayaan-3 landed near which pole of the Moon?", ["South Pole", "North Pole", "Equator", "Dark side"], 0],
  ["Science & Space", "What is the SI unit of electrical resistance?", ["Ohm", "Volt", "Ampere", "Watt"], 0],
  ["Science & Space", "Which organ in the human body produces insulin?", ["Pancreas", "Liver", "Kidney", "Spleen"], 0],
  // Economy (16)
  ["Economy", "The Green Revolution in India is most closely associated with:", ["M. S. Swaminathan", "Vikram Sarabhai", "P. C. Mahalanobis", "Verghese Kurien"], 0],
  ["Economy", "Which sector contributes the largest share to India's GDP?", ["Services", "Agriculture", "Industry", "Mining"], 0],
  ["Economy", "The Reserve Bank of India was established in which year?", ["1935", "1949", "1951", "1947"], 0],
  ["Economy", "What is the currency of India?", ["Indian Rupee", "Indian Dollar", "Rupee (old)", "Bharat Rupee"], 0],
  ["Economy", "NABARD was established in which year?", ["1982", "1975", "1991", "1969"], 0],
  ["Economy", "Which state is the largest producer of wheat in India?", ["Uttar Pradesh", "Punjab", "Haryana", "Madhya Pradesh"], 0],
  ["Economy", "What is the base year for India's current GDP series?", ["2011-12", "2004-05", "1993-94", "1980-81"], 0],
  ["Economy", "Who is the regulator of stock markets in India?", ["SEBI", "RBI", "IRDAI", "NABARD"], 0],
  ["Economy", "The First Five Year Plan of India focused mainly on:", ["Agriculture and Irrigation", "Heavy Industry", "Information Technology", "Defence"], 0],
  ["Economy", "The headquarters of the Reserve Bank of India is located in:", ["Mumbai", "New Delhi", "Kolkata", "Chennai"], 0],
  ["Economy", "GST was launched in India on:", ["1 July 2017", "1 April 2016", "1 July 2015", "15 August 2017"], 0],
  ["Economy", "Which city is known as the Silicon Valley of India?", ["Bengaluru", "Hyderabad", "Pune", "Chennai"], 0],
  ["Economy", "The Green Revolution in India first succeeded in which crop?", ["Wheat", "Rice", "Cotton", "Maize"], 0],
  ["Economy", "What does GDP stand for?", ["Gross Domestic Product", "General Domestic Price", "Gross Development Plan", "Global Domestic Product"], 0],
  ["Economy", "Which institution is known as the Banker's Bank in India?", ["Reserve Bank of India", "State Bank of India", "NABARD", "SEBI"], 0],
  ["Economy", "Who issues currency notes of ₹2 and above in India?", ["Reserve Bank of India", "Government of India", "State Bank of India", "NITI Aayog"], 0],
  // Culture & Literature (16)
  ["Culture & Literature", "Who wrote the national anthem of India, Jana Gana Mana?", ["Rabindranath Tagore", "Bankim Chandra Chatterjee", "Sarojini Naidu", "Subramania Bharati"], 0],
  ["Culture & Literature", "The national song of India, Vande Mataram, was written by:", ["Bankim Chandra Chatterjee", "Rabindranath Tagore", "Iqbal", "Premchand"], 0],
  ["Culture & Literature", "Who wrote the epic Ramayana?", ["Valmiki", "Vyasa", "Tulsidas", "Kalidasa"], 0],
  ["Culture & Literature", "The Mahabharata was written by:", ["Vyasa", "Valmiki", "Bharata", "Panini"], 0],
  ["Culture & Literature", "Who is known as the Shakespeare of India?", ["Kalidasa", "Bhasa", "Sudraka", "Harsha"], 0],
  ["Culture & Literature", "Bharatanatyam is the classical dance form of which state?", ["Tamil Nadu", "Kerala", "Andhra Pradesh", "Karnataka"], 0],
  ["Culture & Literature", "Kuchipudi is the classical dance form of which state?", ["Andhra Pradesh", "Tamil Nadu", "Odisha", "Assam"], 0],
  ["Culture & Literature", "Who painted the famous painting Bharat Mata?", ["Abanindranath Tagore", "Nandalal Bose", "Raja Ravi Varma", "Jamini Roy"], 0],
  ["Culture & Literature", "Who was the first Indian to win the Nobel Prize in Literature?", ["Rabindranath Tagore", "R. K. Narayan", "Sarojini Naidu", "V. S. Naipaul"], 0],
  ["Culture & Literature", "Who wrote the novel Godan?", ["Premchand", "Bhagwati Charan Verma", "Yashpal", "Amritlal Nagar"], 0],
  ["Culture & Literature", "Mohiniyattam is the classical dance form of which state?", ["Kerala", "Tamil Nadu", "Karnataka", "Goa"], 0],
  ["Culture & Literature", "Which festival is known as the Festival of Lights?", ["Diwali", "Holi", "Eid", "Pongal"], 0],
  ["Culture & Literature", "The Konark Sun Temple is located in which state?", ["Odisha", "West Bengal", "Bihar", "Assam"], 0],
  ["Culture & Literature", "Who wrote the book My Experiments with Truth?", ["Mahatma Gandhi", "Jawaharlal Nehru", "Sardar Patel", "Dr. B. R. Ambedkar"], 0],
  ["Culture & Literature", "The famous novel Guide was written by:", ["R. K. Narayan", "Ruskin Bond", "Khushwant Singh", "Mulk Raj Anand"], 0],
  ["Culture & Literature", "Sattriya is the classical dance form of which state?", ["Assam", "Manipur", "Odisha", "Tripura"], 0],
];

export const DEFAULT_QUESTIONS: QuizQuestion[] = RAW.map((r, i) => ({
  id: `q${i + 1}`,
  category: r[0],
  question: r[1],
  options: r[2],
  correctIndex: r[3],
}));

// ── Sample registrants (includes 2 demo login accounts for testing) ─────────
export const SAMPLE_PARTICIPANTS: Participant[] = [
  {
    id: "p-demo-1",
    regId: "KIQ27-1001",
    fullName: "Aarav Sharma",
    school: "Delhi Public School, R.K. Puram",
    classCategory: "Class 10",
    city: "New Delhi",
    state: "Delhi",
    email: "aarav.sharma@example.com",
    phone: "9812345678",
    username: "aarav27",
    password: "india2027",
    createdAt: "2026-11-02T10:15:00.000Z",
    status: "Not Started",
  },
  {
    id: "p-demo-2",
    regId: "KIQ27-1002",
    fullName: "Priya Patel",
    school: "St. Xavier's Collegiate School",
    classCategory: "Class 12",
    city: "Ahmedabad",
    state: "Gujarat",
    email: "priya.patel@example.com",
    phone: "9876543210",
    username: "priya27",
    password: "know2027",
    createdAt: "2026-11-05T14:40:00.000Z",
    status: "Not Started",
  },
  {
    id: "p-sample-3",
    regId: "KIQ27-1003",
    fullName: "Kabir Singh",
    school: "Army Public School, Cantt",
    classCategory: "Class 9",
    city: "Jaipur",
    state: "Rajasthan",
    email: "kabir.singh@example.com",
    phone: "9829012345",
    username: "kabir27",
    password: "kabir2027",
    createdAt: "2026-11-08T09:05:00.000Z",
    status: "Not Started",
  },
  {
    id: "p-sample-4",
    regId: "KIQ27-1004",
    fullName: "Ananya Iyer",
    school: "National Public School, Indiranagar",
    classCategory: "Class 11",
    city: "Bengaluru",
    state: "Karnataka",
    email: "ananya.iyer@example.com",
    phone: "9886012345",
    username: "ananya27",
    password: "ananya2027",
    createdAt: "2026-11-10T16:22:00.000Z",
    status: "Not Started",
  },
  {
    id: "p-sample-5",
    regId: "KIQ27-1005",
    fullName: "Rohan Verma",
    school: "City Montessori School",
    classCategory: "Class 8",
    city: "Lucknow",
    state: "Uttar Pradesh",
    email: "rohan.verma@example.com",
    phone: "9839012345",
    username: "rohan27",
    password: "rohan2027",
    createdAt: "2026-11-12T11:48:00.000Z",
    status: "Not Started",
  },
  {
    id: "p-sample-6",
    regId: "KIQ27-1006",
    fullName: "Meera Nair",
    school: "Kendriya Vidyalaya, Kochi",
    classCategory: "Class 12",
    city: "Kochi",
    state: "Kerala",
    email: "meera.nair@example.com",
    phone: "9847012345",
    username: "meera27",
    password: "meera2027",
    createdAt: "2026-11-15T08:30:00.000Z",
    status: "Not Started",
  },
];

// ── Helpers ──────────────────────────────────────────────────────────────────
export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function generateRegId(existing: Participant[]): string {
  const used = new Set(existing.map((p) => p.regId));
  let id = "";
  do {
    id = `KIQ27-${Math.floor(1000 + Math.random() * 9000)}`;
  } while (used.has(id));
  return id;
}

export function drawUnique20(bank: QuizQuestion[]): QuizQuestion[] {
  return shuffle(bank).slice(0, QUIZ_QUESTION_COUNT);
}

export function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function downloadCSV(filename: string, rows: string[][]) {
  const escape = (v: string) => {
    const s = String(v ?? "");
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const csv = rows.map((r) => r.map(escape).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

// localStorage keys
export const LS = {
  participants: "kiq27_participants",
  questions: "kiq27_questions",
  attempts: "kiq27_attempts",
  session: "kiq27_session",
  host: "kiq27_host",
  simulate: "kiq27_simulate",
} as const;

export function loadJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function saveJSON(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full — ignore */
  }
}
