// Único lugar que "fala" com o back-end. Cada função = uma rota da API.
export async function getDashboard() {
  const response = await fetch('/api/dashboard');
  if (!response.ok) throw new Error('Falha ao buscar dados do dashboard');
  return response.json();
}
