// Server side only: where the backend is. The browser uses /api on this origin instead
export const apiUrl = process.env.API_URL ?? "http://localhost:5000";
