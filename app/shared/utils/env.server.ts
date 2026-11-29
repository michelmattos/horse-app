function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `Missing environment variable ${name}. Copy .env.example to .env or set it in the environment.`,
    );
  }
  return value;
}

export const env = {
  API_URL: required("API_URL"),
};
