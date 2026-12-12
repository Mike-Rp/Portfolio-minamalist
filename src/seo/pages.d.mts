export const site: {description:string;origin:string;name:string;roles:string[];profileImage:string;sharingImage:string;contactEmail:string;sameAs:string[];skills:string[]};
export const publicPages: {path:string;title:string;description:string;name:string;image:string}[];
export function getSeo(path:string): {path:string;title:string;description:string;name:string;image:string;openGraphTitle?:string;imageDimensions?:{width:number;height:number};noindex:boolean;schema:Record<string,unknown>};
