// Independent public REST API (the optional second API).
// https://dog.ceo/dog-api/documentation/
const DOG_API = 'https://dog.ceo/api';

async function dogRequest<T>(path: string): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch(`${DOG_API}${path}`, { signal: controller.signal });
    if (!response.ok) throw new Error('Dog API indisponivel');
    const payload = (await response.json()) as { status: string; message: T };
    if (payload.status !== 'success') throw new Error('Dog API devolveu um erro');
    return payload.message;
  } finally {
    clearTimeout(timeout);
  }
}

export async function fetchBreeds(): Promise<string[]> {
  const breeds = await dogRequest<Record<string, string[]>>('/breeds/list/all');
  return Object.entries(breeds)
    .flatMap(([breed, subs]) => subs.length ? [breed, ...subs.map((sub) => `${sub} ${breed}`)] : [breed])
    .sort((a, b) => a.localeCompare(b));
}

export function fetchBreedImage(breed: string): Promise<string> {
  const parts = breed.split(' ');
  const path = parts.length === 2
    ? `/breed/${encodeURIComponent(parts[1])}/${encodeURIComponent(parts[0])}/images/random`
    : `/breed/${encodeURIComponent(breed)}/images/random`;
  return dogRequest<string>(path);
}
