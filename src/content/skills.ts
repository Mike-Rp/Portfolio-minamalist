// Original preview labels/order remain intact for the homepage.
export const stack = [
  { category: 'Design Software', skills: ['Adobe Photoshop', 'Adobe Illustrator', 'Figma', 'Adobe Premiere Pro', 'Capcut', 'Adobe After Effects', 'Canva'] },
  { category: 'Specializations', skills: ['Web Designer', 'Sports Poster', 'Social Media Design', 'Print Design', 'UI Designer', 'Front End Developer', 'Web Developer'] },
  { category: 'Frontend', skills: ['CSS3', 'HTML5', 'Tailwind CSS', 'JavaScript', 'React', 'Next.js', 'Styled Components'] },
  { category: 'Backend', skills: ['Java', 'PHP', 'Laravel', 'MySQL', 'MongoDB'] },
  { category: 'Developer Tools', skills: ['Git', 'Github', 'VS Code', 'Slack', 'Discord', 'Teams', 'Typex', 'VS Code 2021'] },
];

export type Skill = { name: string; icon?: string; ink?: boolean };
const aliases: Record<string, string> = {
 'Capcut': 'CapCut', 'Github': 'GitHub', 'VS Code': 'Visual Studio Code', 'Teams': 'Microsoft Teams',
 'Web Designer': 'Web Design', 'Sports Poster': 'Sports Poster Design', 'UI Designer': 'UI Design',
 'Front End Developer': 'Frontend Development', 'Web Developer': 'Web Development',
};
const icons: Record<string, string> = {
 'HTML5':'html5','CSS3':'css3','JavaScript':'javascript','React':'react','Next.js':'nextjs','Tailwind CSS':'tailwindcss',
 'Java':'java','PHP':'php','Laravel':'laravel','MySQL':'mysql','MongoDB':'mongodb',
 'Adobe Photoshop':'photoshop','Adobe Illustrator':'illustrator','Adobe Premiere Pro':'premierepro','Adobe After Effects':'aftereffects','Canva':'canva',
 'Git':'git','GitHub':'github','Visual Studio Code':'vscode','Slack':'slack',
};
const local: Record<string,string> = { 'Figma':'figma.svg','ChatGPT':'chatgpt.svg','OpenAI Codex':'codex.svg','Claude':'claude.svg','Claude Code':'claude-code.png','Gemini':'gemini.svg' };
function merge(names: string[]): Skill[] {
 const seen = new Set<string>();
 return names.map(name => aliases[name] || name).filter(name => { const key = name.toLowerCase(); if (seen.has(key)) return false; seen.add(key); return true; }).map(name => ({ name, icon: local[name] ? '/icons/' + local[name] : icons[name] ? '/icons/stack/' + icons[name] + '.svg' : undefined, ink: ['Next.js', 'GitHub', 'OpenAI Codex', 'ChatGPT', 'Claude', 'Gemini'].includes(name) }));
}
// Evidence: historical viewallskills.html, resume.html, index.html and project
// detail pages; current homepage AI logos, About biography, and experience data.
export const skillGroups = [
 { category: 'Frontend Development', skills: merge(stack[2].skills) },
 { category: 'Backend & Databases', skills: merge([...stack[3].skills, 'SQL']) },
 { category: 'Design & Creative Tools', skills: merge(stack[0].skills) },
 { category: 'AI & Development Assistants', skills: merge(['ChatGPT','OpenAI Codex','Claude','Claude Code','Gemini']) },
 { category: 'Developer Tools & Collaboration', skills: merge(stack[4].skills.filter(name => !['Typex','VS Code 2021'].includes(name))) },
 { category: 'Creative & Technical Specializations', skills: merge([...stack[1].skills,'UI/UX Design','Graphic Design','Motion Design','Video Editing','Stream Branding','Wireframing','Prototyping','Full Stack Development','Public Speaking']) },
];
export const ambiguousSkills = [
 { name: 'Typex', reason: 'Listed without product identity or context in viewallskills.html.' },
 { name: 'VS Code 2021', reason: 'Listed separately from VS Code without clarification; not assumed to mean Visual Studio 2021.' },
];
