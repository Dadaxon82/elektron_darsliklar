// Single place for the textbook websites. Each textbook is its own GitHub repository
// published with GitHub Pages at https://dadaxon82.github.io/<repo>/.
// To add or rename a textbook site, edit only this map, then run `npm run sync`.
export const GITHUB_USER = 'Dadaxon82'
export const PAGES_ROOT = 'https://dadaxon82.github.io'

export const textbookRepos: Record<string, string> = {
  'fizika-6': '6-Fizika',
  'fizika-7': '7-Fizika',
  'fizika-8': '8-Fizika',
  'fizika-9': '9-Fizika',
  'fizika-10': '10-Fizika',
  'fizika-11': '11-Fizika',
  'astronomiya-11': '11-Astranomiya', // the repository name is spelled this way on GitHub
}

export const repoUrl = (repo: string) => `https://github.com/${GITHUB_USER}/${repo}`
export const siteUrl = (repo: string) => `${PAGES_ROOT}/${repo}/`
