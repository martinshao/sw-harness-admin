const configuredTitle: unknown = import.meta.env.VITE_APP_TITLE;
export const appConfig = {
  title:
    typeof configuredTitle === 'string' && configuredTitle.trim()
      ? configuredTitle.trim()
      : 'SaaS Hub',
} as const;
