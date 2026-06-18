import type { Move, GameRecord } from '../types';

export interface ShareGameData {
  moves: Move[];
  winner: number | null;
  createdAt: string;
  duration: number;
}

function encodeBase64Url(str: string): string {
  const encoded = btoa(encodeURIComponent(str).replace(/%([0-9A-F]{2})/g, (_, p1) =>
    String.fromCharCode(parseInt(p1, 16))
  ));
  return encoded.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function decodeBase64Url(str: string): string {
  let encoded = str.replace(/-/g, '+').replace(/_/g, '/');
  while (encoded.length % 4) encoded += '=';
  try {
    const decoded = atob(encoded);
    return decodeURIComponent(decoded.split('').map(c =>
      '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)
    ).join(''));
  } catch {
    return '';
  }
}

export function generateShareLink(record: GameRecord | ShareGameData): string {
  const data: ShareGameData = {
    moves: record.moves.map(m => ({
      row: m.row,
      col: m.col,
      player: m.player,
      timestamp: m.timestamp,
    })),
    winner: record.winner,
    createdAt: record.createdAt,
    duration: record.duration,
  };

  const jsonStr = JSON.stringify(data);
  const encoded = encodeBase64Url(jsonStr);

  const baseUrl = window.location.origin + window.location.pathname;
  return `${baseUrl}#/share/${encoded}`;
}

export function parseShareLink(hash: string): ShareGameData | null {
  try {
    const match = hash.match(/^#\/share\/(.+)$/);
    if (!match) return null;

    const encoded = match[1];
    const jsonStr = decodeBase64Url(encoded);
    const data = JSON.parse(jsonStr) as ShareGameData;

    if (!data.moves || !Array.isArray(data.moves)) return null;

    return data;
  } catch {
    return null;
  }
}

export function isShareRoute(hash: string): boolean {
  return hash.startsWith('#/share/');
}

export function copyToClipboard(text: string): Promise<boolean> {
  return navigator.clipboard.writeText(text)
    .then(() => true)
    .catch(() => {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        document.body.removeChild(textarea);
        return true;
      } catch {
        document.body.removeChild(textarea);
        return false;
      }
    });
}
