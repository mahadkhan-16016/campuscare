// constants.js - fixed lists used in many places (same values as the backend model)
export const CATEGORIES = ["Electrical", "Plumbing", "Furniture", "Internet", "Cleaning", "Other"];
export const BLOCKS = ["A", "B", "Hostel"];
export const STATUSES = ["Submitted", "Assigned", "In Progress", "Resolved"];

// the real buildings of Air University Kharian Campus
export const BUILDINGS = {
  A: { name: "Academic Block A", about: "BBA and CS faculty, Labs 1, 2, 5, 6, library, auditorium, admin block",
    places: ["Classroom", "Lab 1", "Lab 2", "Lab 5", "Lab 6", "Library", "Auditorium", "Admin Block", "BBA Faculty", "CS Faculty", "Boys Common Room", "Washroom"] },
  B: { name: "Academic Block B", about: "Classrooms, CS faculty, Labs 3 and 4",
    places: ["Classroom", "Lab 3", "Lab 4", "CS Faculty", "Washroom"] },
  Hostel: { name: "Hostel & Auditorium", about: "Hostel rooms and the big auditorium",
    places: ["Hostel Room", "Big Auditorium", "Common Area", "Washroom"] },
};

export function blockName(block) {
  return BUILDINGS[block]?.name || block;
}
