import designTokens from '../config/design-tokens.json';

export const getStatusColor = (status: string) => {
  const colors = designTokens.statusColors as Record<string, string>;
  return colors[status] || designTokens.colors.secondary;
};

export const getDesignTokens = () => {
  return designTokens;
};
