export const getImageUrl = (
  path: string | undefined,
  size: 'w92' | 'w154' | 'w185' | 'w300' | 'w500' | 'w780' | 'w1280' | 'original' = 'w500'
): string | null => {
  if (!path) return null;
  
  const baseUrl = import.meta.env.VITE_TMDB_IMAGE_BASE_URL || 'https://image.tmdb.org/t/p/';
  return `${baseUrl}${size}${path}`;
};

export const getPosterUrl = (posterPath: string | undefined, size: 'sm' | 'md' | 'lg' = 'md'): string | null => {
  const sizeMap = {
    sm: 'w300',
    md: 'w500',
    lg: 'w780',
  } as const;
  
  return getImageUrl(posterPath, sizeMap[size]);
};

export const getBackdropUrl = (backdropPath: string | undefined, size: 'sm' | 'md' | 'lg' = 'lg'): string | null => {
  const sizeMap = {
    sm: 'w780',
    md: 'w1280',
    lg: 'original',
  } as const;
  
  return getImageUrl(backdropPath, sizeMap[size]);
};

export const getProfileUrl = (profilePath: string | undefined): string | null => {
  return getImageUrl(profilePath, 'w185');
};
