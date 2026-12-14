const publicUrl = process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`);

export const siteUrl = publicUrl?.replace(/\/$/, '') ?? 'http://localhost:3000';
export const indexable = Boolean(publicUrl && (process.env.VERCEL_ENV ?? 'production') === 'production');
