// Static export: the app is plain files, so any static host can serve it.
// BASE_PATH is set by GitHub Pages builds, where the app lives at /repository-name.
export default { output: 'export', trailingSlash: true, basePath: process.env.BASE_PATH || '' };
