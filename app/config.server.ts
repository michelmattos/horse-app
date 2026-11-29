// Base URL of the backend API (firstaml/horse-test). Only read from server
// code (loaders/actions) so the API never has to be exposed to browsers.
export const API_URL = process.env.API_URL ?? "http://localhost:3016";
