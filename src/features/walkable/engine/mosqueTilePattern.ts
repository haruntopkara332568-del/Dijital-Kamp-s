import { MOSQUE_TILE } from '@/src/data/mosque';

export const MOSQUE_TILE_PIECES = ['star', 'diamond', 'petals'] as const;
export type MosqueTilePiece = (typeof MOSQUE_TILE_PIECES)[number];

const designs: Record<MosqueTilePiece, string> = {
  star: '<path d="M32 7 39 19 50 14 46 26 57 32 46 39 50 50 38 46 32 57 25 46 14 50 18 38 7 32 18 25 14 14 25 18Z" />',
  diamond: '<path d="M32 7 57 32 32 57 7 32ZM32 17 47 32 32 47 17 32Z" fill-rule="evenodd" />',
  petals: '<path d="M32 13C42 7 52 14 50 24C61 29 57 43 46 45C44 56 29 60 24 50C14 52 7 42 13 32C7 22 17 12 32 13Z" />',
};

function tile(piece: MosqueTilePiece, quarterTurns: number) {
  return '<rect width="64" height="64" fill="#093c52"/>' +
    '<path d="M1 17 17 1M47 1l16 16m0 30L47 63M17 63 1 47" fill="none" stroke="#4caea8" opacity=".7"/>' +
    '<rect x="1" y="1" width="62" height="62" rx="2" fill="none" stroke="#347886"/>' +
    '<g transform="rotate(' + quarterTurns * 90 + ' 32 32)">' +
    '<g fill="#159990" stroke="#b6daca" stroke-width="1.25">' + designs[piece] + '</g>' +
    '<path d="M32 19 43 32 32 45 21 32Z" fill="#164768" stroke="#9bd9c8"/>' +
    '<circle cx="32" cy="32" r="3" fill="#d8bc86"/>' +
    '<path d="M32 5 36 10 32 15 28 10Z" fill="#fff1bb" stroke="#695133" stroke-width="1"/></g>';
}

function svgImage(size: number, body: string) {
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + size + '" height="' + size +
    '" viewBox="0 0 ' + size + ' ' + size + '">' + body + '</svg>';
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

export function mosqueTilePieceImage(piece: MosqueTilePiece) {
  return svgImage(64, tile(piece, 0));
}

export function mosqueTileBoardImage(piece: MosqueTilePiece | null, quarterTurns = 0) {
  const border = '<rect width="200" height="200" fill="#c4a66d"/><rect x="2" y="2" width="196" height="196" fill="#0a2b48"/>';
  const completeTile = tile(MOSQUE_TILE.correctPiece, MOSQUE_TILE.quarterTurns);
  const cells = Array.from({ length: 9 }, (_, index) => {
    const x = 4 + index % 3 * 64;
    const y = 4 + Math.floor(index / 3) * 64;
    const content = index !== 4 ? completeTile : piece ? tile(piece, quarterTurns) : '';
    const guide = index === 4 && !piece ? '<rect x="3" y="3" width="58" height="58" rx="3" fill="none" stroke="#fff1bb" stroke-width="2" stroke-dasharray="4 4"/>' : '';
    return '<g transform="translate(' + x + ' ' + y + ')">' + content + guide + '</g>';
  });
  return svgImage(200, border + cells.join(''));
}
