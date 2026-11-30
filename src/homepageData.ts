export { experience } from './content/experience';

import { softwarePreviewProjects, creativePreviewProjects } from './projectData';
// Each category preview is capped at six without duplicating the project records.
export const projects = [...softwarePreviewProjects, ...creativePreviewProjects]
  .map(project => ({ title: project.name, category: project.category }));

export { stack } from './content/skills';
