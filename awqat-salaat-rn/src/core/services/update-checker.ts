import {Platform, Linking} from 'react-native';

const GITHUB_API_URL = 'https://api.github.com/repos/IbrahimDev04/Awqat-Salaat/releases/latest';
const CURRENT_VERSION = '1.0.0';

interface ReleaseInfo {
  version: string;
  name: string;
  body: string;
  htmlUrl: string;
  publishedAt: string;
  assets: Array<{
    name: string;
    downloadUrl: string;
    size: number;
  }>;
}

export async function checkForUpdates(): Promise<{hasUpdate: boolean; release?: ReleaseInfo}> {
  try {
    const response = await fetch(GITHUB_API_URL, {
      headers: {'Accept': 'application/vnd.github.v3+json'},
    });

    if (!response.ok) {
      throw new Error(`GitHub API error: ${response.status}`);
    }

    const data = await response.json();
    const latestVersion = (data.tag_name ?? '').replace(/^v/, '');

    const hasUpdate = compareVersions(latestVersion, CURRENT_VERSION) > 0;

    return {
      hasUpdate,
      release: {
        version: latestVersion,
        name: data.name,
        body: data.body,
        htmlUrl: data.html_url,
        publishedAt: data.published_at,
        assets: (data.assets ?? []).map((a: any) => ({
          name: a.name,
          downloadUrl: a.browser_download_url,
          size: a.size,
        })),
      },
    };
  } catch (error) {
    throw new Error('Could not check for updates');
  }
}

export async function openDownloadPage(url: string): Promise<void> {
  await Linking.openURL(url);
}

function compareVersions(a: string, b: string): number {
  const partsA = a.split('.').map(Number);
  const partsB = b.split('.').map(Number);

  for (let i = 0; i < Math.max(partsA.length, partsB.length); i++) {
    const numA = partsA[i] ?? 0;
    const numB = partsB[i] ?? 0;
    if (numA > numB) return 1;
    if (numA < numB) return -1;
  }
  return 0;
}
