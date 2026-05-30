import { a as api } from "../../chunks/api.js";
const load = async () => {
  try {
    const coaches = await api.getCoaches();
    return { coaches };
  } catch {
    return { coaches: [] };
  }
};
export {
  load
};
