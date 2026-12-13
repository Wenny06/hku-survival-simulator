import {createLeaderboardHandler,createSupabaseLeaderboardStore} from './handler.ts';

const allowedOrigins=(Deno.env.get('LEADERBOARD_ALLOWED_ORIGINS')||'').split(',').map(origin=>origin.trim()).filter(Boolean);
const serverKey=Deno.env.get('LEADERBOARD_SERVER_SECRET_KEY')||Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')||'';
const supabaseUrl=Deno.env.get('SUPABASE_URL')||'';
// Keep a misconfigured deployment closed rather than starting an unprotected API.
if(!allowedOrigins.length||!serverKey||!supabaseUrl)throw new Error('Leaderboard server configuration is incomplete');
const handler=createLeaderboardHandler({allowedOrigins,store:createSupabaseLeaderboardStore({supabaseUrl,serverKey})});
Deno.serve(handler);
