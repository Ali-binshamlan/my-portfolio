import { firstOf, LAST } from "./route";

const work = firstOf("projects");
const jobs = firstOf("experience");
// محطات الجولة، وكم يقف علي عند كل واحدة. المجموع أقل من دقيقة
export const TOUR = [jobs, jobs + 2, work, work + 1, work + 2, firstOf("skills"), LAST];
export const STAY = 5000;
