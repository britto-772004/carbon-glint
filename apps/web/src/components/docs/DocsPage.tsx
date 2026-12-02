import ContentCopy from '@mui/icons-material/ContentCopyOutlined';
import Alert from '@mui/material/Alert';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Link from '@mui/material/Link';
import MenuItem from '@mui/material/MenuItem';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Tab from '@mui/material/Tab';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Tabs from '@mui/material/Tabs';
import TextField from '@mui/material/TextField';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import { Link as RouterLink } from 'react-router';
import { BrandMark } from '../common/BrandMark';
import type { DocsBlock, DocsSection } from './docsContent';

export interface DocsPageProps {
  sections: DocsSection[];
  activeId: string;
  copied?: string;
  onCopy: (code: string) => void;
  /** Section picked from the small-screen menu. */
  onSelect: (id: string) => void;
}

function Block({ block, copied, onCopy }: { block: DocsBlock } & Pick<DocsPageProps, 'copied' | 'onCopy'>) {
  switch (block.type) {
    case 'text':
      return <Typography sx={{ overflowWrap: 'anywhere' }}>{block.text}</Typography>;
    case 'heading':
      return (
        <Typography variant="h6" component="h2" sx={{ pt: 1 }}>
          {block.text}
        </Typography>
      );
    case 'note':
      return <Alert severity={block.severity}>{block.text}</Alert>;
    case 'steps':
      return (
        <Box component="ol" sx={{ m: 0, pl: { xs: 2.5, sm: 3 }, overflowWrap: 'anywhere' }}>
          {block.items.map((item) => (
            <Typography component="li" key={item} sx={{ mb: 1 }}>
              {item}
            </Typography>
          ))}
        </Box>
      );
    case 'code':
      return (
        <Paper variant="outlined" sx={{ overflow: 'hidden' }}>
          <Stack
            direction="row"
            sx={{ justifyContent: 'space-between', alignItems: 'center', px: 2, py: 0.5, bgcolor: 'action.hover' }}
          >
            <Typography variant="subtitle2">{block.title}</Typography>
            <Button
              size="small"
              startIcon={<ContentCopy fontSize="small" />}
              onClick={() => onCopy(block.code)}
              aria-label={`Copy ${block.title}`}
            >
              {copied === block.code ? 'Copied' : 'Copy'}
            </Button>
          </Stack>
          <Box
            component="pre"
            tabIndex={0}
            sx={{ m: 0, p: { xs: 1.5, sm: 2 }, overflow: 'auto', maxHeight: 420, fontSize: { xs: 12, sm: 13 } }}
          >
            <code>{block.code}</code>
          </Box>
        </Paper>
      );
    case 'table':
      return (
        <TableContainer component={Paper} variant="outlined">
          <Table
            size="small"
            aria-label={block.label}
            // Phones: each row becomes a small card instead of three cramped columns.
            sx={{
              display: { xs: 'block', sm: 'table' },
              '& thead': { display: { xs: 'none', sm: 'table-header-group' } },
              '& tbody': { display: { xs: 'block', sm: 'table-row-group' } },
              '& tr': { display: { xs: 'block', sm: 'table-row' }, py: { xs: 1, sm: 0 } },
              '& tbody tr': { borderBottom: { xs: 1, sm: 0 }, borderColor: { xs: 'divider' } },
              '& tbody tr:last-of-type': { borderBottom: 0 },
              '& td': { display: { xs: 'block', sm: 'table-cell' } },
              '& tbody td': { borderBottomWidth: { xs: 0, sm: 1 }, py: { xs: 0.25, sm: 0.75 } },
            }}
          >
            <TableHead>
              <TableRow>
                {block.head.map((h) => (
                  <TableCell key={h}>{h}</TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {block.rows.map((row) => (
                <TableRow key={row[0]}>
                  {row.map((cell, i) => (
                    <TableCell key={i} sx={{ fontWeight: i === 0 ? 600 : 400, overflowWrap: 'anywhere' }}>
                      {cell}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      );
  }
}

export function DocsPage({ sections, activeId, copied, onCopy, onSelect }: DocsPageProps) {
  const section = sections.find((s) => s.id === activeId) ?? sections[0]!;
  const next = sections[sections.indexOf(section) + 1];
  return (
    <Box sx={{ minHeight: '100vh' }}>
      <AppBar position="static" color="default" elevation={0} sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Toolbar sx={{ justifyContent: 'space-between' }}>
          <Link component={RouterLink} to="/" underline="none" aria-label="Carbon Glint home">
            <BrandMark />
          </Link>
          <Button component={RouterLink} to="/">
            Back to home
          </Button>
        </Toolbar>
      </AppBar>
      <Container maxWidth="lg" sx={{ py: { xs: 3, md: 5 } }}>
        <Typography variant="h4" component="h1" sx={{ mb: { xs: 2, md: 3 }, fontSize: { xs: 24, sm: 30, md: 34 } }}>
          Run Carbon Glint with Docker
        </Typography>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={{ xs: 2, md: 4 }} sx={{ alignItems: 'flex-start' }}>
          {/* Phones and tablets: a sticky menu instead of the side tabs. */}
          <Box
            sx={{
              display: { xs: 'block', md: 'none' },
              position: 'sticky',
              top: 0,
              zIndex: 2,
              width: '100%',
              py: 1,
              bgcolor: 'background.default',
            }}
          >
            <TextField
              select
              fullWidth
              size="small"
              label="Section"
              value={section.id}
              onChange={(e) => onSelect(e.target.value)}
            >
              {sections.map((s) => (
                <MenuItem key={s.id} value={s.id}>
                  {s.label}
                </MenuItem>
              ))}
            </TextField>
          </Box>
          <Tabs
            orientation="vertical"
            value={section.id}
            aria-label="Documentation sections"
            sx={{
              display: { xs: 'none', md: 'flex' },
              width: 240,
              flexShrink: 0,
              position: 'sticky',
              top: 16,
              borderRight: 1,
              borderColor: 'divider',
            }}
          >
            {sections.map((s) => (
              <Tab
                key={s.id}
                value={s.id}
                label={s.label}
                component={RouterLink}
                to={`/docs/${s.id}`}
                id={`docs-tab-${s.id}`}
                aria-controls="docs-panel"
                sx={{ alignItems: 'flex-start', textAlign: 'left', minHeight: 42 }}
              />
            ))}
          </Tabs>
          <Stack
            role="tabpanel"
            id="docs-panel"
            aria-labelledby={`docs-tab-${section.id}`}
            spacing={2}
            sx={{ flex: 1, minWidth: 0, width: '100%' }}
          >
            <Typography variant="h5" component="p" sx={{ fontWeight: 700 }}>
              {section.label}
            </Typography>
            {section.blocks.map((block, i) => (
              <Block key={`${section.id}-${i}`} block={block} copied={copied} onCopy={onCopy} />
            ))}
            {next && (
              <Button
                component={RouterLink}
                to={`/docs/${next.id}`}
                variant="outlined"
                sx={{ alignSelf: { xs: 'stretch', sm: 'flex-end' } }}
              >
                Next: {next.label}
              </Button>
            )}
          </Stack>
        </Stack>
      </Container>
    </Box>
  );
}
