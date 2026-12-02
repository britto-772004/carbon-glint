/** Text of the /docs page. The compose file and .env sample are the exact files that were run against the images. */
import composeFile from './files/compose.yaml?raw';
import envFile from './files/env.example?raw';

export type DocsBlock =
  | { type: 'text'; text: string }
  | { type: 'heading'; text: string }
  | { type: 'steps'; items: string[] }
  | { type: 'code'; title: string; code: string }
  | { type: 'note'; severity: 'info' | 'warning'; text: string }
  | { type: 'table'; label: string; head: string[]; rows: string[][] };

export interface DocsSection {
  id: string;
  label: string;
  blocks: DocsBlock[];
}

const text = (t: string): DocsBlock => ({ type: 'text', text: t });
const heading = (t: string): DocsBlock => ({ type: 'heading', text: t });
const code = (title: string, c: string): DocsBlock => ({ type: 'code', title, code: c.trim() });
const info = (t: string): DocsBlock => ({ type: 'note', severity: 'info', text: t });
const warn = (t: string): DocsBlock => ({ type: 'note', severity: 'warning', text: t });
const steps = (...items: string[]): DocsBlock => ({ type: 'steps', items });
const envTable = (label: string, rows: string[][]): DocsBlock => ({
  type: 'table',
  label,
  head: ['Variable', 'Required?', 'What it is'],
  rows,
});

const RUN_ENVS = '--network carbon-glint-net --env-file .env';

export const DOCS_SECTIONS: DocsSection[] = [
  {
    id: 'overview',
    label: 'Overview',
    blocks: [
      text(
        'Carbon Glint measures an organisation’s greenhouse-gas emissions (Scope 1, 2 and 3). You upload activity data such as fuel, electricity or travel; it matches each row to a published emission factor, calculates CO₂e and produces reports.',
      ),
      text('Both parts are published on Docker Hub, so you do not need the source code or Node.js to run it.'),
      {
        type: 'table',
        label: 'Containers',
        head: ['Container', 'Image', 'Job'],
        rows: [
          ['web', 'swsai2026/carbon-glint-web', 'The website. Forwards /api requests to the API.'],
          ['api', 'swsai2026/carbon-glint-api', 'The backend.'],
          ['worker', 'swsai2026/carbon-glint-api', 'Same image, runs background jobs (matching, reports, email).'],
          ['setup', 'swsai2026/carbon-glint-api', 'Same image, runs once: tables, emission factors, first admin.'],
          ['postgres', 'pgvector/pgvector', 'Database. It must have the pgvector extension.'],
          ['redis', 'redis', 'Job queue.'],
        ],
      },
      info('New here? Read Before you start, then follow Quick start. It takes about 10 minutes.'),
    ],
  },
  {
    id: 'prerequisites',
    label: 'Before you start',
    blocks: [
      steps(
        'Install Docker Desktop (Windows, macOS) or Docker Engine with the Compose plugin (Linux): https://docs.docker.com/get-docker/',
        'Start Docker, then open a terminal and run the two commands below. Both should print a version.',
        'Keep ports 8080 (website) and 8025 (test email inbox) free.',
        'Have an internet connection: the first start downloads the images and the emission factors.',
      ),
      code('Check Docker', 'docker --version\ndocker compose version'),
      info('The images are built for linux/amd64. On Apple Silicon Macs Docker runs them through emulation.'),
    ],
  },
  {
    id: 'quick-start',
    label: 'Quick start',
    blocks: [
      text('This runs everything, including the database and Redis, with Docker Compose.'),
      heading('1. Create a folder'),
      code('Terminal', 'mkdir carbon-glint\ncd carbon-glint'),
      heading('2. Save this as compose.yaml in that folder'),
      code('compose.yaml', composeFile),
      heading('3. Save this as .env in the same folder'),
      code('.env', envFile),
      warn(
        'Before real use, change POSTGRES_PASSWORD (and the same password inside DATABASE_URL), SESSION_SECRET and SUPERADMIN_PASSWORD. Set them before the first start.',
      ),
      heading('4. Start it'),
      code('Terminal', 'docker compose up -d'),
      text('The first start takes a few minutes. When it finishes, check that everything is healthy:'),
      code('Terminal', 'docker compose ps\ncurl http://localhost:8080/api/health'),
      text(
        'The health check should answer with "status":"ok". Now open http://localhost:8080 and continue with First steps.',
      ),
    ],
  },
  {
    id: 'docker-run',
    label: 'Pull and run manually',
    blocks: [
      text(
        'Use this if you prefer plain docker commands, for example because you already have PostgreSQL (with pgvector) and Redis. Run them in a folder that contains your .env file.',
      ),
      heading('1. Pull the images'),
      code('Terminal', 'docker pull swsai2026/carbon-glint-api:latest\ndocker pull swsai2026/carbon-glint-web:latest'),
      heading('2. Edit .env'),
      text(
        'Start from the .env in Quick start and point DATABASE_URL and REDIS_URL at your servers. Inside a container, localhost means the container itself: use the server’s host name. For a database on the same computer use host.docker.internal (on Linux also add --add-host=host.docker.internal:host-gateway to each command below).',
      ),
      info('Write values without quotes: docker run --env-file keeps quote characters as part of the value.'),
      info(
        'Without your own mail server, either set SMTP_HOST= (empty), which writes emails to the worker log, or keep the Quick start setup that includes a local inbox.',
      ),
      heading('3. Create a network and run the one-time setup'),
      code(
        'Terminal',
        `docker network create carbon-glint-net\ndocker run --rm ${RUN_ENVS} swsai2026/carbon-glint-api:latest node dist/setup.js`,
      ),
      text('Wait for "Setup complete."'),
      heading('4. Start the API, the worker and the website'),
      code(
        'Terminal',
        [
          `docker run -d --name cg-api --network-alias api ${RUN_ENVS} -v cg-files:/data swsai2026/carbon-glint-api:latest`,
          `docker run -d --name cg-worker ${RUN_ENVS} -v cg-files:/data --no-healthcheck swsai2026/carbon-glint-api:latest node --enable-source-maps dist/worker.js`,
          'docker run -d --name cg-web --network carbon-glint-net -p 8080:80 swsai2026/carbon-glint-web:latest',
        ].join('\n'),
      ),
      info(
        'The website looks for the backend at api:8080, which is why the API gets the network alias "api". To use another address, add -e API_UPSTREAM=host:port to the web command.',
      ),
    ],
  },
  {
    id: 'environment',
    label: 'Environment variables',
    blocks: [
      text('The API, worker and setup containers read these from .env.'),
      heading('Core'),
      envTable('Core variables', [
        ['DATABASE_URL', 'Required', 'postgres://user:password@host:5432/carbon_glint (needs pgvector)'],
        ['REDIS_URL', 'Required', 'redis://host:6379'],
        ['SESSION_SECRET', 'Required', 'Long random text. Generate with: openssl rand -hex 32'],
        ['APP_URL', 'Required', 'Address users open, e.g. http://localhost:8080. Used in email links.'],
        ['NODE_ENV', 'Recommended', 'production'],
        ['POSTGRES_PASSWORD', 'Compose only', 'Password for the bundled database. Must match DATABASE_URL.'],
        ['HTTP_PORT', 'Compose only', 'Website port. Default 8080.'],
        ['LOG_LEVEL', 'Optional', 'info (default), debug, warn, error'],
        ['CORS_ORIGINS', 'Optional', 'Leave empty unless another website calls the API.'],
      ]),
      heading('First administrator'),
      envTable('Administrator variables', [
        ['SUPERADMIN_EMAIL', 'Recommended', 'Email of the platform administrator, created by setup.'],
        ['SUPERADMIN_PASSWORD', 'Recommended', 'At least 10 characters with a letter and a number.'],
        ['DEFRA_YEAR', 'Optional', 'Emission factor year to load, e.g. 2026.'],
        ['EF_SYNC_INTERVAL_HOURS', 'Optional', 'How often to check for new factors. Default 168; 0 turns it off.'],
      ]),
      heading('Email (verification links, invitations)'),
      envTable('Email variables', [
        ['SMTP_HOST', 'Recommended', 'SMTP server. Empty = emails are only written to the log.'],
        ['SMTP_PORT', 'Optional', '587 (default) or 465.'],
        ['SMTP_USER', 'If needed', 'SMTP user name.'],
        ['SMTP_PASS', 'If needed', 'SMTP password.'],
        ['MAIL_FROM', 'Recommended', 'Sender, e.g. Carbon Glint <no-reply@yourcompany.com>'],
      ]),
      heading('AI (optional)'),
      text(
        'Without a key the app still runs and calculates: column mapping and factor matching fall back to simpler search, so review the matches. The AI assistant needs a key.',
      ),
      envTable('AI variables', [
        ['LLM_PROVIDER', 'Optional', 'gemini (default) or openai'],
        ['LLM_MODEL', 'Optional', 'Overrides the provider’s chat model.'],
        ['GEMINI_API_KEY', 'If gemini', 'Google AI Studio key.'],
        ['GEMINI_MODEL', 'Optional', 'Gemini model name.'],
        ['OPENAI_API_KEY', 'If openai', 'OpenAI or Azure key.'],
        ['OPENAI_MODEL', 'Optional', 'Chat model or Azure deployment name.'],
        ['OPENAI_EMBEDDING_MODEL', 'Optional', 'Embedding model. Default text-embedding-3-small.'],
        ['OPENAI_BASE_URL', 'Optional', 'For Azure or any OpenAI-compatible server.'],
        ['OPENAI_EMBEDDING_BASE_URL', 'Optional', 'Only if embeddings use a different endpoint.'],
      ]),
      heading('Website container'),
      envTable('Website variables', [['API_UPSTREAM', 'Optional', 'Backend address. Default api:8080.']]),
    ],
  },
  {
    id: 'first-steps',
    label: 'First steps',
    blocks: [
      heading('Just look around'),
      text(
        'Open http://localhost:8080/login and choose "Try the live demo". It shows a sample company, with no sign-up.',
      ),
      heading('Create your company account'),
      steps(
        'Open http://localhost:8080/signup. Use a company email address: Gmail, Outlook and other personal providers are rejected. For local testing any made-up company domain works, e.g. you@acme-demo.com.',
        'Open the test inbox at http://localhost:8025 (Quick start setup) and click the verification link.',
        'Complete the short onboarding (company name, industry, size).',
        'Add your sites under Org Units.',
        'Under Activity Definitions, create a definition, upload a CSV or Excel file (a template is provided), check the column mapping, import and publish.',
        'See results on Dashboard. Click any figure to trace it to the source row and emission factor.',
        'Create a PDF under Reports.',
      ),
      heading('Platform administrator'),
      text(
        'Sign in at http://localhost:8080/login with SUPERADMIN_EMAIL and SUPERADMIN_PASSWORD to see and manage all companies.',
      ),
    ],
  },
  {
    id: 'maintenance',
    label: 'Stop and update',
    blocks: [
      heading('Docker Compose'),
      code(
        'Terminal',
        '# stop (data is kept)\ndocker compose down\n\n# start again\ndocker compose up -d\n\n# update to the newest images\ndocker compose pull && docker compose up -d\n\n# delete everything, including all data\ndocker compose down -v',
      ),
      heading('Manual containers'),
      code(
        'Terminal',
        'docker rm -f cg-web cg-worker cg-api\n# to update: pull the images again, run setup again, then start the containers',
      ),
      info('For a specific release use a version tag such as :1.0 instead of :latest.'),
    ],
  },
  {
    id: 'troubleshooting',
    label: 'Troubleshooting',
    blocks: [
      {
        type: 'table',
        label: 'Common problems',
        head: ['Problem', 'What to do'],
        rows: [
          ['"port is already allocated"', 'Change HTTP_PORT (and APP_URL) in .env, e.g. 8088.'],
          ['The website says it cannot reach the server', 'Run docker compose logs api setup and read the last lines.'],
          [
            '"password authentication failed"',
            'POSTGRES_PASSWORD and DATABASE_URL differ, or the password was changed after the first start.',
          ],
          ['No verification email', 'Check the worker is running: docker compose logs worker. Local inbox: port 8025.'],
          [
            'setup fails on "extension vector"',
            'Your PostgreSQL lacks pgvector. Install it or use the bundled database.',
          ],
          ['No emission factors', 'The download needs internet. Run: docker compose run --rm setup'],
          [
            'Cannot stay signed in over http',
            'APP_URL must match the address you open. Use https:// only when you really serve HTTPS.',
          ],
        ],
      },
      warn(
        'To put this on the internet, serve it over HTTPS, change every sample password and use a real mail server.',
      ),
    ],
  },
];
