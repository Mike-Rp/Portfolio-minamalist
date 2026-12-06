import content from './content/projects.json';
export type ProjectCaseStudy = {
  title: string; fullTitle: string; summary: string;
  information: { label: string; value: string }[];
  highlights: { value: string; label: string }[];
  overview: string[]; challenge: string[]; solution: string[]; objectives: string[];
  interfaces: { title: string; description: string; items: string[] }[];
  roles: { title: string; description: string }[];
  workflow: { stages: string[]; description: string };
  documents: string[];
  technology: { category: string; items: { name: string; icon?: string }[] }[];
  methodology: string[]; limitations: string[]; team: string[];
  galleryCategories: string[];
};
export type ProjectClient = { name: string; subtitle?: string; logo?: string; url?: string };
export type ProjectDetailContent = { overview?: string[]; features?: string[]; highlights?: string[]; builtWithLabel?: string; builtWith?: { name: string; icon?: string; ink?: boolean }[] };
export type ProjectDetails = { purpose: string; problem: string; solution: string; year: string | null; contributions: string[]; features: string[]; process: string[]; tools: string[]; deliverables: string[]; prototypeUrl: string | null };
export type ProjectJourney = { label: string; heading: string; subtitle: string; milestones: { title: string; label: string; organizer?: string; status?: string; tone: string; image: string; original: string; width: number; height: number; alt: string; paragraphs: string[] }[] };
export type PortfolioProject = { fullTitle?: string; year?: string; status?: string; detailSections?: { title: string; paragraphs: string[] }[]; journey?: ProjectJourney; iceaMedia?: { screens: {title:string;image:string;width?:number;height?:number}[]; boards: {title:string;image:string;width?:number;height?:number}[]; video:string }; id: string; slug?: string; details?: ProjectDetails; caseStudy?: ProjectCaseStudy; detailContent?: ProjectDetailContent; client?: ProjectClient; interactiveGallery?: { image: string; title: string; href: string }[]; lanyard?: { frontImage: string; backImage: string; strapImage: string }; projectType?: string; productName?: string; name: string; navigationLabel: string; logo: string | null; coverImage: string | null; thumbnailImage?: string | null; videoCover?: { src: string; poster: string; hasAudio: boolean }; category: string; description: string; shortDescription?: string; about: string; role: string; technologies: string[]; imagePath: string | null; plannedImagePath?: string; imageFit: string; imagePosition: string; gallery: string[]; projectUrl: string | null; repositoryUrl: string | null; detailPageUrl?: string | null; placeholder: boolean; featured: boolean; credits?: string | null; source: string };
// Keep historical records independently of the explicitly ordered public showcases.
export const allSoftwareProjects: PortfolioProject[] = content.software;
export const allCreativeProjects: PortfolioProject[] = content.creative;
function selectProjects(records: PortfolioProject[], ids: string[]) {
  return ids.map(id => {
    const project = records.find(record => record.id === id);
    if (!project) throw new Error(`Missing project record: ${id}`);
    return project;
  });
}
export const softwareProjects = selectProjects(allSoftwareProjects, content.softwareShowcaseIds);
export const creativeProjects = selectProjects(allCreativeProjects, content.creativeShowcaseIds);
export const selectedProjects = [...softwareProjects, ...creativeProjects];
export const getProjectBySlug = (slug: string) => selectedProjects.find(project => project.slug === slug || project.id === slug);
export const softwarePreviewProjects = softwareProjects.slice(0, 6);
export const creativePreviewProjects = creativeProjects.slice(0, 6);
export const selectedProjectCount = softwareProjects.length + creativeProjects.length;
export const featuredSoftwareProjects = softwareProjects.filter(project => project.featured);
export const reservedCreativeProject = content.reservedCreativeProject;

export const getProjectShortDescription = (project: PortfolioProject) => project.shortDescription ?? project.caseStudy?.summary ?? project.description;
