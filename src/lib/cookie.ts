/** نام کوکی؛ در production با پیشوند __Host- (نیازمند Secure و path=/ و بدون domain). */
export const sessionCookieName = (nodeEnv = process.env.NODE_ENV) => (nodeEnv === "production" ? "__Host-sil_session" : "sil_session");
