/**
 * The projects the site starts with, in the order they are shown. From the first save in the admin panel on,
 * they are read from storage/projects.json and these files are no longer used.
 */
import { drNazirjonov } from "./dr-nazirjonov";
import { headwayClassroom } from "./headway-classroom";
import { koreaCosmetics } from "./korea-cosmetics";
import { mySchool } from "./myschool";
import { smeta } from "./smeta";
import { timeManagement } from "./time-management";
import type { ProjectFile } from "./types";

export const projects: ProjectFile[] = [drNazirjonov, koreaCosmetics, mySchool, headwayClassroom, timeManagement, smeta];
