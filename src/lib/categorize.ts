import { DevCategory } from './types';

export function categorizeOffer(text: string): {
  category: DevCategory;
  categoryLabel: string;
  defaultSkills: string[];
} {
  const lower = text.toLowerCase();

  if (lower.includes('flutter') || lower.includes('flutterflow') || lower.includes('dart')) {
    return {
      category: 'flutter',
      categoryLabel: 'Mobile Flutter',
      defaultSkills: ['Flutter', 'Dart', 'Mobile'],
    };
  }

  if (
    lower.includes('mobile') ||
    lower.includes('ios') ||
    lower.includes('android') ||
    lower.includes('react native') ||
    lower.includes('swift') ||
    lower.includes('kotlin') ||
    lower.includes('appli')
  ) {
    return {
      category: 'mobile',
      categoryLabel: 'Mobile App',
      defaultSkills: ['Mobile', 'iOS/Android'],
    };
  }

  if (
    lower.includes('api') ||
    lower.includes('backend') ||
    lower.includes('node') ||
    lower.includes('nest') ||
    lower.includes('fastapi') ||
    lower.includes('graphql') ||
    lower.includes('python') ||
    lower.includes('scraper')
  ) {
    return {
      category: 'api',
      categoryLabel: 'API & Backend',
      defaultSkills: ['API', 'Backend'],
    };
  }

  return {
    category: 'web',
    categoryLabel: 'Web Dev',
    defaultSkills: ['Web', 'Développement'],
  };
}

export function formatRelativeFr(date: Date): string {
  const diffMs = Date.now() - date.getTime();
  const diffHours = Math.max(0, Math.round(diffMs / (1000 * 3600)));
  if (diffHours <= 1) return "À l'instant";
  if (diffHours < 24) return `Il y a ${diffHours} h`;
  const diffDays = Math.round(diffHours / 24);
  return `Il y a ${diffDays} j`;
}
