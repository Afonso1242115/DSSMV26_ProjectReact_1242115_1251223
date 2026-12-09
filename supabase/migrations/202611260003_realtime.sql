-- Sincronização opcional entre telemóveis ligados à mesma clínica.
-- Executar uma única vez, depois dos ficheiros 001 e 002.
-- Realtime respeita as politicas RLS nos clientes autenticados.
alter publication supabase_realtime add table public.animals;
alter publication supabase_realtime add table public.consultations;
alter publication supabase_realtime add table public.veterinarians;
