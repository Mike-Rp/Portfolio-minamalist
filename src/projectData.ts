import content from './content/projects.json';
export type PortfolioProject = { id: string; name: string; category: string; description: string; about: string; role: string; technologies: string[]; imagePath: string | null; imageFit: string; imagePosition: string; gallery: string[]; projectUrl: string | null; repositoryUrl: string | null; detailPageUrl?: string | null; placeholder: boolean; featured: boolean; credits?: string | null; source: string };
export const softwareProjects: PortfolioProject[] = content.software;
export const creativeProjects: PortfolioProject[] = content.creative;
export const featuredSoftwareProjects = softwareProjects.filter(project => project.featured);
export const reservedCreativeProject = content.reservedCreativeProject;
