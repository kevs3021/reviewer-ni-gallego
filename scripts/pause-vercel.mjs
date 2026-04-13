#!/usr/bin/env node

const args = new Set(process.argv.slice(2));
const simulateOnly = args.has('--simulate') || args.has('--dry-run');

const projectId = process.env.VERCEL_PROJECT_ID;
const teamId = process.env.VERCEL_TEAM_ID;
const slug = process.env.VERCEL_SLUG;
const accessToken = process.env.VERCEL_ACCESS_TOKEN;

const canPause =
  Boolean(projectId) &&
  Boolean(teamId) &&
  Boolean(slug) &&
  Boolean(accessToken) &&
  accessToken !== 'YOUR_ACCESS_TOKEN';

const buildPauseUrl = () => {
  const url = new URL(`https://api.vercel.com/v1/projects/${encodeURIComponent(projectId || 'projectId')}/pause`);
  url.searchParams.set('teamId', teamId || 'string');
  url.searchParams.set('slug', slug || 'string');
  return url.toString();
};

if (simulateOnly || !canPause) {
  console.log(
    JSON.stringify(
      {
        simulated: true,
        reason: simulateOnly ? 'simulate flag provided' : 'missing Vercel env vars',
        request: {
          method: 'POST',
          url: buildPauseUrl(),
          headers: {
            Authorization: 'Bearer YOUR_ACCESS_TOKEN',
            'Content-Type': 'application/json'
          }
        },
        requiredEnv: ['VERCEL_ACCESS_TOKEN', 'VERCEL_PROJECT_ID', 'VERCEL_TEAM_ID', 'VERCEL_SLUG']
      },
      null,
      2
    )
  );
  process.exit(0);
}

try {
  const response = await fetch(buildPauseUrl(), {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    }
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    console.error(`Failed to pause Vercel project: ${response.status} ${response.statusText}`);
    if (data) {
      console.error(JSON.stringify(data, null, 2));
    }
    process.exit(1);
  }

  console.log(JSON.stringify(data, null, 2));
} catch (error) {
  console.error('Failed to pause Vercel project:', error);
  process.exit(1);
}
