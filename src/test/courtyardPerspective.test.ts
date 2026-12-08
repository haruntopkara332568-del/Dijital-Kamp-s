import { describe, expect, it } from 'vitest';
import {
  COURTYARD_BG_CONFIG,
  COURTYARD_PERSPECTIVE_QUAD,
  WORKSHOP_PLAQUE_ANCHOR,
} from '@/src/data/softwareEngineerStageConfig';
import {
  createQuadHomography,
  projectCellCenterAndScale,
  projectCellQuad,
  projectCoverAnchor,
  projectNormalized,
} from '@/src/features/walkable/engine/courtyardPerspective';

describe('courtyardPerspective homography projection', () => {
  const matrix = createQuadHomography(COURTYARD_PERSPECTIVE_QUAD);

  it('maps all 4 unit-square corners accurately to the perspective quad corners', () => {
    const tl = projectNormalized(matrix, 0, 0);
    const tr = projectNormalized(matrix, 1, 0);
    const br = projectNormalized(matrix, 1, 1);
    const bl = projectNormalized(matrix, 0, 1);

    expect(tl.x).toBeCloseTo(COURTYARD_PERSPECTIVE_QUAD.topLeft.x, 6);
    expect(tl.y).toBeCloseTo(COURTYARD_PERSPECTIVE_QUAD.topLeft.y, 6);
    expect(tr.x).toBeCloseTo(COURTYARD_PERSPECTIVE_QUAD.topRight.x, 6);
    expect(tr.y).toBeCloseTo(COURTYARD_PERSPECTIVE_QUAD.topRight.y, 6);
    expect(br.x).toBeCloseTo(COURTYARD_PERSPECTIVE_QUAD.bottomRight.x, 6);
    expect(br.y).toBeCloseTo(COURTYARD_PERSPECTIVE_QUAD.bottomRight.y, 6);
    expect(bl.x).toBeCloseTo(COURTYARD_PERSPECTIVE_QUAD.bottomLeft.x, 6);
    expect(bl.y).toBeCloseTo(COURTYARD_PERSPECTIVE_QUAD.bottomLeft.y, 6);
  });

  it('scales cell width and height strictly monotonically with row depth', () => {
    for (let col = 0; col < 5; col += 1) {
      let prevWidth = 0;
      let prevHeight = 0;
      let prevY = 0;

      for (let row = 0; row < 5; row += 1) {
        const metrics = projectCellCenterAndScale(matrix, col, row, 5, 5);
        expect(metrics.cellWidth).toBeGreaterThan(prevWidth);
        expect(metrics.cellHeight).toBeGreaterThan(prevHeight);
        expect(metrics.y).toBeGreaterThan(prevY);

        prevWidth = metrics.cellWidth;
        prevHeight = metrics.cellHeight;
        prevY = metrics.y;
      }
    }
  });

  it('projects contiguous adjacent cell corners seamlessly with zero gaps', () => {
    const upper = projectCellQuad(matrix, 2, 1, 5, 5);
    const lower = projectCellQuad(matrix, 2, 2, 5, 5);
    const right = projectCellQuad(matrix, 3, 1, 5, 5);

    // upper bottom-left === lower top-left; upper bottom-right === lower top-right
    expect(upper[3].x).toBeCloseTo(lower[0].x, 6);
    expect(upper[3].y).toBeCloseTo(lower[0].y, 6);
    expect(upper[2].x).toBeCloseTo(lower[1].x, 6);
    expect(upper[2].y).toBeCloseTo(lower[1].y, 6);

    // upper top-right === right top-left; upper bottom-right === right bottom-left
    expect(upper[1].x).toBeCloseTo(right[0].x, 6);
    expect(upper[1].y).toBeCloseTo(right[0].y, 6);
    expect(upper[2].x).toBeCloseTo(right[3].x, 6);
    expect(upper[2].y).toBeCloseTo(right[3].y, 6);
  });

  it('keeps the Tasarım Atölyesi plaque anchor inside visible bounds on 16:9 smartboard and 390px phone', () => {
    const smartboard = projectCoverAnchor(
      1920,
      780,
      COURTYARD_BG_CONFIG.naturalWidth,
      COURTYARD_BG_CONFIG.naturalHeight,
      COURTYARD_BG_CONFIG.focalX,
      COURTYARD_BG_CONFIG.focalY,
      WORKSHOP_PLAQUE_ANCHOR.u,
      WORKSHOP_PLAQUE_ANCHOR.v,
      WORKSHOP_PLAQUE_ANCHOR.widthFraction,
    );
    const phone = projectCoverAnchor(
      390,
      430,
      COURTYARD_BG_CONFIG.naturalWidth,
      COURTYARD_BG_CONFIG.naturalHeight,
      COURTYARD_BG_CONFIG.focalX,
      COURTYARD_BG_CONFIG.focalY,
      WORKSHOP_PLAQUE_ANCHOR.u,
      WORKSHOP_PLAQUE_ANCHOR.v,
      WORKSHOP_PLAQUE_ANCHOR.widthFraction,
    );

    expect(smartboard.left).toBeGreaterThan(0);
    expect(smartboard.left).toBeLessThan(1920);
    expect(smartboard.top).toBeGreaterThan(0);
    expect(smartboard.top).toBeLessThan(780);

    expect(phone.left).toBeGreaterThan(0);
    expect(phone.left).toBeLessThan(390);
    expect(phone.top).toBeGreaterThan(0);
    expect(phone.top).toBeLessThan(430);
  });
});
