import type { UserProfileSummary } from '../../types/content';

/**
 * A photo for the stories and tests.
 *
 * `Image` builds its `src` as `<base_path>/<download>`, so pointing
 * `base_path` at a fixed picsum.photos id gives the same picture every time.
 * The stories need network access to show it.
 *
 * @param picsumId The picsum.photos image id.
 * @returns The `image_scales` of a summary with that photo.
 */
function photo(picsumId: number): UserProfileSummary['image_scales'] {
  return {
    image: [
      {
        'content-type': 'image/jpeg',
        base_path: `https://picsum.photos/id/${picsumId}`,
        download: '240/240',
        filename: `${picsumId}.jpg`,
        height: 240,
        width: 240,
        size: 0,
        scales: {},
      } as never,
    ],
  };
}

/**
 * Build a profile summary.
 *
 * @param id The profile id, which is the userid.
 * @param title The person's name.
 * @param description What the person wrote about themselves.
 * @param picsumId A picsum.photos id for the photo, or nothing for none.
 * @returns The summary, as the REST API sends it inside `affiliated_profiles`.
 */
export function profile(
  id: string,
  title: string,
  description = '',
  picsumId?: number,
): UserProfileSummary {
  return {
    '@id': `https://plone.org.br/membros/${id}`,
    '@type': 'UserProfile',
    title,
    description,
    image_field: null,
    image_scales: picsumId ? photo(picsumId) : {},
  };
}

/** Ten people, some with a photo, some with a description, some with neither. */
export const TEN_PROFILES: UserProfileSummary[] = [
  profile('ana', 'Ana Lima', 'Desenvolvedora Plone', 64),
  profile('bruno', 'Bruno Souza', '', 91),
  profile('carla', 'Carla Mendes', 'Gestora de conteúdo'),
  profile('daniel', 'Daniel Oliveira', 'Arquiteto de soluções', 1005),
  profile('eduarda', 'Eduarda Costa'),
  profile('fabio', 'Fábio Pereira', 'Consultor em acessibilidade', 1012),
  profile('gabriela', 'Gabriela Rocha', 'Designer de interfaces'),
  profile(
    'heitor',
    'Heitor Nascimento de Albuquerque',
    'Coordenador de projetos de governo digital em secretarias estaduais',
    177,
  ),
  profile('isabela', 'Isabela Martins'),
  profile('joao', 'João Ribeiro', 'Analista de sistemas', 338),
];
