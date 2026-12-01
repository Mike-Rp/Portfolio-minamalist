export { experience } from './content/experience';

import { softwarePreviewProjects, creativePreviewProjects } from './projectData';
// Each category preview is capped at six without duplicating the project records.
export const projects = [...softwarePreviewProjects, ...creativePreviewProjects]
  .map(project => ({ id: project.id, title: project.name, category: project.category, detailPageUrl: project.detailPageUrl! }));

export { stack } from './content/skills';
