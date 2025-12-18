export async function loadConfig(url) {
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) throw new Error('Failed to load levels');
  return res.json();
}