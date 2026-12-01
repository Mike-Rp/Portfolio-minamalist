export { experience } from './content/experience';

import { selectedProjects, getProjectShortDescription } from './projectData';
export const projects = selectedProjects
  .map(project => ({ id: project.id, title: project.name, description: getProjectShortDescription(project), thumbnailImage: project.thumbnailImage, detailPageUrl: project.detailPageUrl! }));

export { stack } from './content/skills';
