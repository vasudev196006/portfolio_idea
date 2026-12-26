// Everything you are likely to edit lives here: words, links, tools, projects.
import { BookOpen, CodeXml, Coffee, FlaskConical, GraduationCap, Heart, Laptop, MapPin, Music, Palette, Pencil, Search, Target } from 'lucide-react';

export const me = {
  brand: 'My Portfolio',
  hello: 'Hi, I’m',
  name: 'Your Name',
  lede: 'I study IT in Kerala. I design interfaces and build web apps.',
  thought: 'helloworld("print")', // what the wizard types and thinks
  email: 'hello@yourname.dev',
  allProjects: 'https://github.com/yourname',
};

export const sections = [
  ['home', 'Home'], ['about', 'About'], ['skills', 'Skills'], ['projects', 'Projects'], ['process', 'Process'], ['contact', 'Contact'],
];

export const about = {
  story: 'I’m a BTech IT student from Kerala. I design interfaces and build web apps, and I enjoy both halves of that. I also like trying new tools, usually with a coffee and some Frank Ocean on.',
  roles: [[Laptop, 'Developer'], [Palette, 'Designer'], [BookOpen, 'IT student']],
  facts: [[MapPin, 'Kerala, India'], [GraduationCap, 'BTech in IT'], [Heart, 'UI/UX, web dev, AI'], [Music, 'Tame Impala, Frank Ocean, Anuv Jain'], [Coffee, 'Coffee and cozy rooms']],
};

// [file in public/assets/icons without .svg, label]; any SVG works, the page redraws it as ink
export const kits = [
  ['Frontend', [['react', 'React'], ['tailwindcss', 'Tailwind'], ['html5', 'HTML'], ['css3', 'CSS']]],
  ['Backend', [['nodejs', 'Node.js'], ['express', 'Express'], ['mongodb', 'MongoDB']]],
  ['Tools & Design', [['figma', 'Figma'], ['github', 'GitHub'], ['vscode', 'VS Code']]],
  ['Other', [['python', 'Python'], ['brain', 'AI'], ['database', 'Databases']]],
];

export const projects = [
  { art: 'p-filmq', kind: 'Full-stack app', title: 'FILMQ', text: 'A movie app where you can read reviews and keep a watchlist.', href: 'https://github.com/yourname' },
  { art: 'p-playlist', kind: 'UX case study', title: 'Playlist Insertion', text: 'A UX case study on making it easier to add songs to a playlist.', href: 'https://dribbble.com/yourname' },
  { art: 'p-chess', kind: 'Web app', title: 'Deception Chess', text: 'Chess with hidden roles, so you have to bluff.', href: 'https://github.com/yourname' },
];

export const steps = [
  [Search, 'Discover', 'Find out who it’s for and what they need.'],
  [Target, 'Define', 'Pick the one problem to solve.'],
  [Pencil, 'Design', 'Sketch it, then draw the screens.'],
  [CodeXml, 'Build', 'Turn the screens into working code.'],
  [FlaskConical, 'Test', 'Watch people use it and fix what trips them up.'],
];

export const social = [
  ['github', 'github.com/yourname', 'https://github.com/yourname'],
  ['linkedin', 'linkedin.com/in/yourname', 'https://linkedin.com/in/yourname'],
  ['dribbble', 'dribbble.com/yourname', 'https://dribbble.com/yourname'],
  [null, 'yourname.dev', 'https://yourname.dev'],
];
