import { actions } from 'acde:actions';

const error = (code, message) => ({ error: { code, message } });
const success = (output) => ({ ok: true, output });

function fileUrl(path, allowRoot = false) {
  if (allowRoot && path === '/') return '/api/v1/fs/';
  if (typeof path !== 'string' || !path.startsWith('/')) return null;
  const parts = path.slice(1).split('/');
  if (parts.some((part) => !part || /^\.{1,2}$/.test(part) || /[\\:<>|?*"\u0000-\u001f]/.test(part) || /[. ]$/.test(part))) return null;
  return '/api/v1/fs/' + parts.map(encodeURIComponent).join('/');
}

actions.handle('list_directory', async ({ path }, { signal }) => {
  const url = fileUrl(path, true);
  if (!url) return error('invalid_path', 'Use an absolute path inside Cloud Commander.');
  const response = await fetch(url, { signal });
  if (!response.ok) return error('list_failed', 'Could not list the directory.');
  const listing = await response.json().catch(() => null);
  if (!Array.isArray(listing?.files)) return error('not_directory', 'Choose a directory.');
  return success({ path, files: listing.files });
});

actions.handle('create_directory', async ({ path }, { signal }) => {
  const url = fileUrl(path);
  if (!url) return error('invalid_path', 'Use an absolute folder path inside Cloud Commander.');
  const response = await fetch(url + '?dir', { method: 'PUT', signal });
  if (!response.ok) return error('create_failed', await response.text());
  return success({ path });
});

actions.handle('save_text', async ({ path, text }, { signal }) => {
  const url = fileUrl(path);
  if (!url || typeof text !== 'string') return error('invalid_input', 'Provide a file path and replacement text.');
  const current = await fetch(url, { method: 'HEAD', signal });
  if (!current.ok || !current.headers.get('content-type')?.startsWith('text/')) {
    return error('not_text_file', 'Choose an existing text file, such as a .txt file.');
  }
  const response = await fetch(url, { method: 'PUT', body: text, signal });
  if (!response.ok) return error('save_failed', await response.text());
  return success({ path });
});
