// Everything you are likely to edit lives here: words, links, tools, projects.
import { BookOpen, Brain, CodeXml, Coffee, Database, FlaskConical, GraduationCap, Heart, Laptop, MapPin, Music, Palette, Pencil, Search, Target } from 'lucide-react';

export const me = {
  brand: 'My Portfolio',
  hello: 'Hi, I’m',
  name: 'Your Name',
  lede: 'A developer & designer who crafts magical, thoughtful digital experiences.',
  thought: 'helloworld("print")', // what the wizard types and thinks
  email: 'hello@yourname.dev',
  allProjects: 'https://github.com/yourname',
};

export const sections = [
  ['home', 'Home'], ['about', 'About'], ['skills', 'Skills'], ['projects', 'Projects'], ['process', 'Process'], ['contact', 'Contact'],
];

export const about = {
  story: 'I’m a BTech IT student, a developer, and a UI/UX enthusiast who loves turning ideas into enchanting digital experiences. I enjoy building web apps, exploring new tools, and creating interfaces that feel intuitive, aesthetic, and a little magical.',
  roles: [[Laptop, 'Developer'], [Palette, 'Designer'], [BookOpen, 'Lifelong Learner']],
  facts: [[MapPin, 'Kerala, India'], [GraduationCap, 'BTech in IT'], [Heart, 'UI/UX, Web Dev, AI'], [Music, 'Tame Impala, Frank Ocean, Anuv Jain'], [Coffee, 'Coffee, Code, Cozy Spaces']],
};

// a string is a file in public/assets/icons, a component is a Lucide icon
export const kits = [
  ['Frontend', [['react', 'React'], ['tailwindcss', 'Tailwind'], ['html5', 'HTML'], ['css3', 'CSS']]],
  ['Backend', [['nodejs', 'Node.js'], ['express', 'Express'], ['mongodb', 'MongoDB']]],
  ['Tools & Design', [['figma', 'Figma'], ['github', 'GitHub'], ['vscode', 'VS Code']]],
  ['Other', [['python', 'Python'], [Brain, 'AI'], [Database, 'Databases']]],
];

export const projects = [
  { art: 'p-filmq', kind: 'Full-Stack', title: 'FILMQ', text: 'A modern movie app with reviews, watchlists, and a cinematic UI.', href: 'https://github.com/yourname' },
  { art: 'p-playlist', kind: 'UI/UX Case Study', title: 'Playlist Insertion', text: 'A UX case study on improving playlist management with song insertion.', href: 'https://dribbble.com/yourname' },
  { art: 'p-chess', kind: 'Web App', title: 'Deception Chess', text: 'A tactical chess variant with hidden roles and mind games.', href: 'https://github.com/yourname' },
];

export const steps = [
  [Search, 'Discover', 'Understand the problem and users.'],
  [Target, 'Define', 'Turn insights into a clear direction.'],
  [Pencil, 'Design', 'Create intuitive & beautiful experiences.'],
  [CodeXml, 'Build', 'Bring it to life with clean code.'],
  [FlaskConical, 'Test', 'Get feedback, iterate, and improve.'],
];

export const social = [
  ['github', 'github.com/yourname', 'https://github.com/yourname'],
  ['linkedin', 'linkedin.com/in/yourname', 'https://linkedin.com/in/yourname'],
  ['dribbble', 'dribbble.com/yourname', 'https://dribbble.com/yourname'],
  [null, 'yourname.dev', 'https://yourname.dev'],
];
