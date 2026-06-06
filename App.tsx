import { StatusBar, StyleSheet, useWindowDimensions, View } from 'react-native';
import Svg, { Line, Polygon, Rect, Text as SvgText, TSpan } from 'react-native-svg';

import { BOARD_HEIGHT, BOARD_WIDTH, dxfLines, dxfPolylines, dxfTexts } from './src/qualityDxf';

type Bounds = {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
};

const EPSILON = 0.5;
const STATUS_BAR_HEIGHT = 30;
const TITLE_AREA_HEIGHT = 30;
const AD_AREA_TOP = STATUS_BAR_HEIGHT + TITLE_AREA_HEIGHT;
const ORIGINAL_AD_AREA_TOP = 49.571;
const AD_AREA_OFFSET = AD_AREA_TOP - ORIGINAL_AD_AREA_TOP;
const AD_AREA_HEIGHT = 60;
const SCREEN_TITLE_TOP = AD_AREA_TOP + AD_AREA_HEIGHT;
const SCREEN_TITLE_HEIGHT = 30;
const ORIGINAL_SCREEN_TITLE_Y = 130.323;
const SCREEN_TITLE_Y = SCREEN_TITLE_TOP + SCREEN_TITLE_HEIGHT / 2;
const CONTENT_OFFSET_Y = SCREEN_TITLE_TOP + SCREEN_TITLE_HEIGHT - 139.571;
const ORIGINAL_TABLE_ROW_Y = [139.571, 169.571, 199.571, 229.571, 259.571, 289.571, 319.571];
const TABLE_ROW_Y = [
  SCREEN_TITLE_TOP + SCREEN_TITLE_HEIGHT,
  SCREEN_TITLE_TOP + SCREEN_TITLE_HEIGHT + 30,
  SCREEN_TITLE_TOP + SCREEN_TITLE_HEIGHT + 55,
  SCREEN_TITLE_TOP + SCREEN_TITLE_HEIGHT + 80,
  SCREEN_TITLE_TOP + SCREEN_TITLE_HEIGHT + 105,
  SCREEN_TITLE_TOP + SCREEN_TITLE_HEIGHT + 130,
  SCREEN_TITLE_TOP + SCREEN_TITLE_HEIGHT + 180,
];
const HORIZONTAL_REBAR_SPLIT_Y = TABLE_ROW_Y[5] + 25;
const ORIGINAL_CAMERA_AREA_TOP = 424.571;
const ORIGINAL_CAMERA_AREA_BOTTOM = 694.571;
const CAMERA_AREA_HEIGHT = ORIGINAL_CAMERA_AREA_BOTTOM - ORIGINAL_CAMERA_AREA_TOP;
const CAMERA_AREA_TOP = (BOARD_HEIGHT - CAMERA_AREA_HEIGHT) / 2;
const CAMERA_AREA_BOTTOM = CAMERA_AREA_TOP + CAMERA_AREA_HEIGHT;
const TABLE_SCALE = 0.5;
const TABLE_SCALE_ORIGIN_X = 15;
const TABLE_SCALE_ORIGIN_Y = TABLE_ROW_Y[0];
const TABLE_TARGET_X = 5;
const TABLE_TARGET_Y = CAMERA_AREA_BOTTOM - 5 - (TABLE_ROW_Y[6] - TABLE_ROW_Y[0]) * TABLE_SCALE;
const TABLE_SCALE_TRANSFORM = `translate(${TABLE_TARGET_X}, ${TABLE_TARGET_Y}) scale(${TABLE_SCALE}) translate(${-TABLE_SCALE_ORIGIN_X}, ${-TABLE_SCALE_ORIGIN_Y})`;
const DOCUMENT_TABLE_BOTTOM = getShiftedY(319.571);
const HELPER_TEXT_Y = DOCUMENT_TABLE_BOTTOM + 10;
const ALBUM_BUTTON = {
  x: 20,
  y: DOCUMENT_TABLE_BOTTOM + 10,
  width: 90,
  height: 35,
};
const SYMBOL_SAVE_BUTTON = {
  x: ALBUM_BUTTON.x,
  y: ALBUM_BUTTON.y + ALBUM_BUTTON.height + 10,
  width: ALBUM_BUTTON.width,
  height: ALBUM_BUTTON.height,
};
const PHOTO_BUTTON = {
  x: (BOARD_WIDTH - 90) / 2,
  y: CAMERA_AREA_BOTTOM + 70,
  width: 90,
  height: 35,
};
const RECENT_BUTTON = {
  x: BOARD_WIDTH - 20 - 90,
  y: DOCUMENT_TABLE_BOTTOM + 10,
  width: 90,
  height: 35,
};
const SYMBOL_LIST_BUTTON = {
  x: RECENT_BUTTON.x,
  y: RECENT_BUTTON.y + RECENT_BUTTON.height + 10,
  width: RECENT_BUTTON.width,
  height: RECENT_BUTTON.height,
};
const PHOTO_AREA_BOTTOM = getShiftedY(694.571);
const BOTTOM_BUTTON_Y = PHOTO_AREA_BOTTOM + 10;
const GUIDE_BUTTON = {
  x: 20,
  y: BOTTOM_BUTTON_Y,
  width: 90,
  height: 30,
};
const SHARE_BUTTON = {
  x: (BOARD_WIDTH - 90) / 2,
  y: BOTTOM_BUTTON_Y,
  width: 90,
  height: 30,
};
const AD_BUTTON = {
  x: BOARD_WIDTH - 20 - 90,
  y: BOTTOM_BUTTON_Y,
  width: 90,
  height: 30,
};
const PHOTO_SHARE_BUTTON = {
  x: BOARD_WIDTH - 20 - 70 - 10,
  y: getShiftedY(654.571) - 10,
  width: 70,
  height: 25,
};
const MEASUREMENT_HEADER_TOP = getShiftedY(229.571);
const MEASUREMENT_HEADER_BOTTOM = getShiftedY(259.571);
const MEASUREMENT_INPUT_BOTTOM = getShiftedY(289.571);
const MEASUREMENT_LABEL_SIZE = 12;
const TABLE_TEXT_SIZE = 16;
const SIGN_INPUT_CELL = {
  x: 70,
  y: MEASUREMENT_HEADER_TOP,
  width: 275,
  height: MEASUREMENT_INPUT_BOTTOM - MEASUREMENT_HEADER_TOP,
};
const SIGN_ROW_Y = (MEASUREMENT_HEADER_TOP + MEASUREMENT_HEADER_BOTTOM) / 2;
const SIGN_FIRST_INPUT = {
  x: SIGN_INPUT_CELL.x,
  width: 110,
};
const SIGN_SPEC_CELL = {
  x: SIGN_FIRST_INPUT.x + SIGN_FIRST_INPUT.width,
  width: 55,
};
const SIGN_SECOND_INPUT = {
  x: SIGN_SPEC_CELL.x + SIGN_SPEC_CELL.width,
  width: 110,
};
const screens = {
  quality: {
    id: 'quality',
    title: '\ucf58\ud06c\ub9ac\ud2b8 \ud488\uc9c8\uc2dc\ud5d8',
  },
  foundationRebar: {
    id: 'foundationRebar',
    title: '\ucca0\uadfc(\uae30\ucd08)',
  },
  foundationSlabRebar: {
    id: 'foundationSlabRebar',
    title: '\ucca0\uadfc(\uc2a4\ub77c\ube0c)',
  },
  wallRebar: {
    id: 'wallRebar',
    title: '\ucca0\uadfc(\ubcbd\uccb4)',
  },
  columnRebar: {
    id: 'columnRebar',
    title: '\ucca0\uadfc(\uae30\ub465)',
  },
  beamRebar: {
    id: 'beamRebar',
    title: '\ucca0\uadfc(\ubcf4)',
  },
  beamRebarPhoto: {
    id: 'beamRebarPhoto',
    title: '\uCCA0\uADFC(\uBCF4)\uCD2C\uC601',
  },
  qualityPhoto: {
    id: 'qualityPhoto',
    title: '\uD488\uC9C8\uC2DC\uD5D8\uCD2C\uC601',
  },
};
const activeScreen = screens.qualityPhoto;
const SHOW_DOCUMENT_TABLE = false;

const measurementLabels = [
  { x: 42.5, y: (MEASUREMENT_HEADER_TOP + MEASUREMENT_HEADER_BOTTOM) / 2, size: 16, lines: ['부  호'] },
];

const measurementTextParts = new Set([
  '콘크리트',
  '온도',
  '대기온도',
  '슬럼프',
  '공기량',
  '염화물',
  '단위수량',
  '(℃)',
  '(mm)',
  '(%)',
  '(kg/m3)',
]);

function isAlbumButtonBounds(bounds: Bounds) {
  return Math.abs(bounds.minX - 37.079) < 2
    && Math.abs(bounds.maxX - 92.36) < 2
    && Math.abs(bounds.minY - getShiftedY(354.071)) < 2
    && Math.abs(bounds.maxY - getShiftedY(389.071)) < 2;
}

function isPhotoButtonBounds(bounds: Bounds) {
  return Math.abs(bounds.minX - 152.36) < 2
    && Math.abs(bounds.maxX - 207.64) < 2
    && Math.abs(bounds.minY - getShiftedY(354.071)) < 2
    && Math.abs(bounds.maxY - getShiftedY(389.071)) < 2;
}

function isRecentButtonBounds(bounds: Bounds) {
  return Math.abs(bounds.minX - 267.64) < 2
    && Math.abs(bounds.maxX - 322.921) < 2
    && Math.abs(bounds.minY - getShiftedY(354.071)) < 2
    && Math.abs(bounds.maxY - getShiftedY(389.071)) < 2;
}

function isPhotoShareButtonBounds(bounds: Bounds) {
  return Math.abs(bounds.minX - 262.64) < 2
    && Math.abs(bounds.maxX - 327.921) < 2
    && Math.abs(bounds.minY - getShiftedY(654.571)) < 2
    && Math.abs(bounds.maxY - getShiftedY(679.571)) < 2;
}

function isGuideButtonBounds(bounds: Bounds) {
  return Math.abs(bounds.minX - 37.08) < 2
    && Math.abs(bounds.maxX - 92.36) < 2
    && Math.abs(bounds.minY - getShiftedY(704.571)) < 2
    && Math.abs(bounds.maxY - getShiftedY(739.571)) < 2;
}

function isShareButtonBounds(bounds: Bounds) {
  return Math.abs(bounds.minX - 152.36) < 2
    && Math.abs(bounds.maxX - 207.64) < 2
    && Math.abs(bounds.minY - getShiftedY(704.571)) < 2
    && Math.abs(bounds.maxY - getShiftedY(739.571)) < 2;
}

function isAdButtonBounds(bounds: Bounds) {
  return Math.abs(bounds.minX - 267.64) < 2
    && Math.abs(bounds.maxX - 322.921) < 2
    && Math.abs(bounds.minY - getShiftedY(704.571)) < 2
    && Math.abs(bounds.maxY - getShiftedY(739.571)) < 2;
}

function getCustomButtonBounds(bounds: Bounds) {
  if (isPhotoButtonBounds(bounds)) {
    return PHOTO_BUTTON;
  }

  if (isShareButtonBounds(bounds)) {
    return SHARE_BUTTON;
  }

  return null;
}

function isHiddenButtonBounds(bounds: Bounds) {
  return isAlbumButtonBounds(bounds)
    || isRecentButtonBounds(bounds)
    || isPhotoShareButtonBounds(bounds)
    || isGuideButtonBounds(bounds)
    || isAdButtonBounds(bounds);
}

function getBounds(points: number[][]): Bounds {
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);

  return {
    minX: Math.min(...xs),
    maxX: Math.max(...xs),
    minY: Math.min(...ys),
    maxY: Math.max(...ys),
  };
}

function containsPoint(bounds: Bounds, x: number, y: number) {
  return x >= bounds.minX - EPSILON
    && x <= bounds.maxX + EPSILON
    && y >= bounds.minY - EPSILON
    && y <= bounds.maxY + EPSILON;
}

function area(bounds: Bounds) {
  return (bounds.maxX - bounds.minX) * (bounds.maxY - bounds.minY);
}

const capsuleBounds = dxfPolylines
  .filter((shape) => shape.closed && shape.layer === '2')
  .map((shape) => getBounds(getShapePoints(shape)));

function isTradeSelectTriangle(polyline: (typeof dxfPolylines)[number]) {
  if (!polyline.closed || polyline.layer !== '6' || polyline.points.length !== 3) {
    return false;
  }

  const bounds = getBounds(polyline.points);

  return Math.abs(bounds.minX - 207.503) < 2
    && Math.abs(bounds.maxX - 225.834) < 2
    && Math.abs(bounds.minY - 176.939) < 2
    && Math.abs(bounds.maxY - 192.815) < 2;
}

const horizontalLines = dxfLines
  .map((line) => getLinePosition(line))
  .filter((line) => Math.abs(line.y1 - line.y2) < EPSILON)
  .map((line) => ({
    y: line.y1,
    minX: Math.min(line.x1, line.x2),
    maxX: Math.max(line.x1, line.x2),
  }));

const verticalLines = dxfLines
  .map((line) => getLinePosition(line))
  .filter((line) => Math.abs(line.x1 - line.x2) < EPSILON)
  .map((line) => ({
    x: line.x1,
    minY: Math.min(line.y1, line.y2),
    maxY: Math.max(line.y1, line.y2),
    }));

function findCapsuleCenter(item: (typeof dxfTexts)[number]) {
  const { x, y } = item;

  if (isAlbumText(item)) {
    return {
      x: ALBUM_BUTTON.x + ALBUM_BUTTON.width / 2,
      y: ALBUM_BUTTON.y + ALBUM_BUTTON.height / 2,
    };
  }

  if (isPhotoText(item)) {
    return {
      x: PHOTO_BUTTON.x + PHOTO_BUTTON.width / 2,
      y: PHOTO_BUTTON.y + PHOTO_BUTTON.height / 2,
    };
  }

  if (isRecentText(item)) {
    return {
      x: RECENT_BUTTON.x + RECENT_BUTTON.width / 2,
      y: RECENT_BUTTON.y + RECENT_BUTTON.height / 2,
    };
  }

  if (isGuideText(item)) {
    return {
      x: GUIDE_BUTTON.x + GUIDE_BUTTON.width / 2,
      y: GUIDE_BUTTON.y + GUIDE_BUTTON.height / 2,
    };
  }

  if (isShareText(item)) {
    return {
      x: SHARE_BUTTON.x + SHARE_BUTTON.width / 2,
      y: SHARE_BUTTON.y + SHARE_BUTTON.height / 2,
    };
  }

  if (isAdText(item)) {
    return {
      x: AD_BUTTON.x + AD_BUTTON.width / 2,
      y: AD_BUTTON.y + AD_BUTTON.height / 2,
    };
  }

  if (isPhotoShareText(item)) {
    return {
      x: PHOTO_SHARE_BUTTON.x + PHOTO_SHARE_BUTTON.width / 2,
      y: PHOTO_SHARE_BUTTON.y + PHOTO_SHARE_BUTTON.height / 2,
    };
  }

  const hit = capsuleBounds
    .filter((bounds) => containsPoint(bounds, x, y))
    .sort((a, b) => area(a) - area(b))[0];

  if (!hit) {
    return null;
  }

  return {
    x: (hit.minX + hit.maxX) / 2,
    y: (hit.minY + hit.maxY) / 2,
  };
}

function findTableCellCenter(x: number, y: number) {
  const left = verticalLines
    .filter((line) => line.x <= x + EPSILON && y >= line.minY - EPSILON && y <= line.maxY + EPSILON)
    .sort((a, b) => b.x - a.x)[0];
  const right = verticalLines
    .filter((line) => line.x >= x - EPSILON && y >= line.minY - EPSILON && y <= line.maxY + EPSILON)
    .sort((a, b) => a.x - b.x)[0];
  const top = horizontalLines
    .filter((line) => line.y <= y + EPSILON && x >= line.minX - EPSILON && x <= line.maxX + EPSILON)
    .sort((a, b) => b.y - a.y)[0];
  const bottom = horizontalLines
    .filter((line) => line.y >= y - EPSILON && x >= line.minX - EPSILON && x <= line.maxX + EPSILON)
    .sort((a, b) => a.y - b.y)[0];

  if (!left || !right || !top || !bottom || left.x === right.x || top.y === bottom.y) {
    return null;
  }

  return {
    x: (left.x + right.x) / 2,
    y: (top.y + bottom.y) / 2,
  };
}

function getDisplayText(item: (typeof dxfTexts)[number]) {
  if (item.layer === '7' && Math.abs(item.y - ORIGINAL_SCREEN_TITLE_Y) < 2) {
    if (activeScreen.id === 'qualityPhoto') {
      return '';
    }

    return activeScreen.title;
  }

  if (isLeftAlignedTradeValue(item)) {
    if (activeScreen.id === 'qualityPhoto') {
      return '';
    }

    return activeScreen.title;
  }

  if (isSpecLabel(item)) {
    return '\uC704  \uCE58';
  }

  if (item.layer === '6' && item.text === '\uD68C\uC0AC\uBA85') {
    return '\uD558\uBD80\uADFC';
  }

  if (isShareText(item)) {
    return '\uD648';
  }

  return item.text;
}

function getTextPlacement(item: (typeof dxfTexts)[number]) {
  if (item.layer === '5') {
    return {
      x: BOARD_WIDTH / 2,
      y: STATUS_BAR_HEIGHT + TITLE_AREA_HEIGHT / 2,
    };
  }

  if (item.layer === '7' && item.y < 120) {
    return {
      x: item.x,
      y: item.y + AD_AREA_OFFSET,
    };
  }

  if (item.layer === '7' && Math.abs(item.y - ORIGINAL_SCREEN_TITLE_Y) < 2) {
    return {
      x: 20,
      y: SCREEN_TITLE_Y,
    };
  }

  if (isHelperText(item)) {
    return {
      x: BOARD_WIDTH / 2,
      y: HELPER_TEXT_Y,
    };
  }

  if (isHorizontalRebarLabel(item)) {
    return {
      x: 42.5,
      y: (TABLE_ROW_Y[5] + HORIZONTAL_REBAR_SPLIT_Y) / 2,
    };
  }

  if (isHorizontalRebarInput(item)) {
    return {
      x: 76,
      y: (TABLE_ROW_Y[5] + HORIZONTAL_REBAR_SPLIT_Y) / 2,
    };
  }

  if (item.layer === '2') {
    const capsuleCenter = findCapsuleCenter(item);

    if (capsuleCenter) {
      return capsuleCenter;
    }
  }

  if (item.layer === '6') {
    const cellCenter = findTableCellCenter(item.x, item.y);

    if (cellCenter) {
      return cellCenter;
    }
  }

  return {
    x: item.x,
    y: getShiftedY(item.y),
  };
}

function isMeasurementHeaderPart(item: (typeof dxfTexts)[number]) {
  return item.layer === '6'
    && measurementTextParts.has(item.text)
    && item.y >= 240
    && item.y <= 256;
}

function isHelperText(item: (typeof dxfTexts)[number]) {
  return item.layer === '7'
    && item.text === '공종칸을 선택하면 보드판 종류를 선택할수 있습니다.';
}

function isAlbumText(item: (typeof dxfTexts)[number]) {
  return item.layer === '2' && item.text === '앨범보기';
}

function isPhotoText(item: (typeof dxfTexts)[number]) {
  return item.layer === '2' && item.text === '사진찍기';
}

function isRecentText(item: (typeof dxfTexts)[number]) {
  return item.layer === '2' && item.text === '최근기록';
}

function isGuideText(item: (typeof dxfTexts)[number]) {
  return item.layer === '2' && item.text === '안내사항';
}

function isShareText(item: (typeof dxfTexts)[number]) {
  return item.layer === '2' && item.text === '앱 공유';
}

function isAdText(item: (typeof dxfTexts)[number]) {
  return item.layer === '2' && item.text === 'AD제거';
}

function isPhotoShareText(item: (typeof dxfTexts)[number]) {
  return item.layer === '2' && item.text === '사진공유';
}

function isHiddenButtonText(item: (typeof dxfTexts)[number]) {
  return isAlbumText(item)
    || isRecentText(item)
    || isPhotoShareText(item)
    || isGuideText(item)
    || isAdText(item);
}

function isLeftAlignedTableValue(item: (typeof dxfTexts)[number]) {
  return item.layer === '6'
    && item.text === '입력'
    && (
      Math.abs(item.y - 159.859) < 2
      || Math.abs(item.y - 309.961) < 2
    );
}

function isHorizontalRebarLabel(item: (typeof dxfTexts)[number]) {
  return item.layer === '6'
    && item.text === '회사명';
}

function isHorizontalRebarInput(item: (typeof dxfTexts)[number]) {
  return item.layer === '6'
    && item.text === '입력'
    && Math.abs(item.y - 309.961) < 2;
}

function isLeftAlignedTradeValue(item: (typeof dxfTexts)[number]) {
  return item.layer === '6'
    && item.text === '콘크리트 품질시험'
    && Math.abs(item.y - 190.347) < 2;
}

function isSpecLabel(item: (typeof dxfTexts)[number]) {
  return item.layer === '6'
    && item.text === '규  격'
    && Math.abs(item.y - 219.726) < 2;
}

function isCountInputValue(item: (typeof dxfTexts)[number]) {
  return item.layer === '6'
    && item.text === '입력'
    && Math.abs(item.x - 257.901) < 2
    && Math.abs(item.y - 219.565) < 2;
}

function isCountUnitText(item: (typeof dxfTexts)[number]) {
  return item.layer === '6'
    && item.text === '회'
    && Math.abs(item.y - 219.565) < 2;
}

function isLocationInputValue(item: (typeof dxfTexts)[number]) {
  return item.layer === '6'
    && item.text === '입력'
    && Math.abs(item.x - 135.691) < 2
    && Math.abs(item.y - 219.726) < 2;
}

function isMeasurementInputValue(item: (typeof dxfTexts)[number]) {
  return item.layer === '6'
    && item.text === '입력'
    && Math.abs(item.y - 279.565) < 2;
}

function getShiftedY(y: number) {
  if (y >= ORIGINAL_TABLE_ROW_Y[0] && y <= ORIGINAL_TABLE_ROW_Y[ORIGINAL_TABLE_ROW_Y.length - 1]) {
    for (let index = 0; index < ORIGINAL_TABLE_ROW_Y.length - 1; index += 1) {
      const originalTop = ORIGINAL_TABLE_ROW_Y[index];
      const originalBottom = ORIGINAL_TABLE_ROW_Y[index + 1];

      if (y >= originalTop - EPSILON && y <= originalBottom + EPSILON) {
        const progress = (y - originalTop) / (originalBottom - originalTop);

        return TABLE_ROW_Y[index] + progress * (TABLE_ROW_Y[index + 1] - TABLE_ROW_Y[index]);
      }
    }
  }

  if (y >= 139.571) {
    return y + CONTENT_OFFSET_Y;
  }

  return y;
}

function getShapePoints(polyline: (typeof dxfPolylines)[number]) {
  if (polyline.layer === '9') {
    return polyline.points.map(([x, y]) => [x, y + AD_AREA_OFFSET]);
  }

  if (polyline.layer === '4') {
    return polyline.points.map(([x, y]) => [x, CAMERA_AREA_TOP + (y - ORIGINAL_CAMERA_AREA_TOP)]);
  }

  return polyline.points.map(([x, y]) => [x, getShiftedY(y)]);
}

function getLinePosition(line: (typeof dxfLines)[number]) {
  return {
    ...line,
    y1: getShiftedY(line.y1),
    y2: getShiftedY(line.y2),
  };
}

function isHiddenLine(line: (typeof dxfLines)[number]) {
  const positionedLine = getLinePosition(line);

  return (Math.abs(positionedLine.x1 - 290) < EPSILON
    && Math.abs(positionedLine.x2 - 290) < EPSILON
    && positionedLine.y1 >= getShiftedY(199.571) - EPSILON
    && positionedLine.y2 <= getShiftedY(229.571) + EPSILON)
    || isLocationMergeLine(line)
    || isMergedSignInputDivider(line)
    || isMergedSignInputMiddleLine(line);
}

function isLocationMergeLine(line: (typeof dxfLines)[number]) {
  const positionedLine = getLinePosition(line);

  return Math.abs(positionedLine.x1 - 235) < EPSILON
    && Math.abs(positionedLine.x2 - 235) < EPSILON
    && positionedLine.y1 >= getShiftedY(199.571) - EPSILON
    && positionedLine.y2 <= getShiftedY(289.571) + EPSILON;
}

function isMergedSignInputDivider(line: (typeof dxfLines)[number]) {
  const positionedLine = getLinePosition(line);
  const hiddenXs = [125, 180, 235, 290];
  const minY = Math.min(positionedLine.y1, positionedLine.y2);
  const maxY = Math.max(positionedLine.y1, positionedLine.y2);

  return hiddenXs.some((x) => Math.abs(positionedLine.x1 - x) < EPSILON && Math.abs(positionedLine.x2 - x) < EPSILON)
    && minY >= MEASUREMENT_HEADER_TOP - EPSILON
    && maxY <= MEASUREMENT_INPUT_BOTTOM + EPSILON;
}

function isMergedSignInputMiddleLine(line: (typeof dxfLines)[number]) {
  const positionedLine = getLinePosition(line);

  return Math.abs(positionedLine.y1 - MEASUREMENT_HEADER_BOTTOM) < EPSILON
    && Math.abs(positionedLine.y2 - MEASUREMENT_HEADER_BOTTOM) < EPSILON
    && positionedLine.x1 <= 15 + EPSILON
    && positionedLine.x2 >= 345 - EPSILON;
}

export default function App() {
  const { width, height } = useWindowDimensions();
  const scale = Math.min(width / BOARD_WIDTH, height / BOARD_HEIGHT);

  return (
    <View style={styles.screen}>
      <StatusBar hidden />
      <View style={{ width: BOARD_WIDTH * scale, height: BOARD_HEIGHT * scale }}>
        <Svg
          width="100%"
          height="100%"
          viewBox={`0 0 ${BOARD_WIDTH} ${BOARD_HEIGHT}`}
          preserveAspectRatio="xMidYMid meet">
          <Rect x={0} y={0} width={BOARD_WIDTH} height={BOARD_HEIGHT} fill="#ffffff" />

          {dxfPolylines
            .filter((polyline) => polyline.layer !== '9')
            .filter((polyline) => !isTradeSelectTriangle(polyline))
            .map((polyline, index) => {
            const points = getShapePoints(polyline);
            const bounds = getBounds(points);

            if (polyline.closed && polyline.layer === '2') {
              if (isHiddenButtonBounds(bounds)) {
                return null;
              }

              const customButton = getCustomButtonBounds(bounds);

              if (customButton) {
                return (
                  <Rect
                    key={`capsule-${index}`}
                    x={customButton.x}
                    y={customButton.y}
                    width={customButton.width}
                    height={customButton.height}
                    rx={customButton.height / 2}
                    ry={customButton.height / 2}
                    fill="none"
                    stroke="#000000"
                    strokeWidth={1}
                  />
                );
              }

              const rectWidth = bounds.maxX - bounds.minX;
              const rectHeight = bounds.maxY - bounds.minY;

              return (
                <Rect
                  key={`capsule-${index}`}
                  x={bounds.minX}
                  y={bounds.minY}
                  width={rectWidth}
                  height={rectHeight}
                  rx={rectHeight / 2}
                  ry={rectHeight / 2}
                  fill="none"
                  stroke="#000000"
                  strokeWidth={1}
                />
              );
            }

            if (polyline.layer === '6' && !SHOW_DOCUMENT_TABLE) {
              return null;
            }

            return (
              <Polygon
                key={`polyline-${index}`}
                points={points.map(([x, y]) => `${x},${y}`).join(' ')}
                fill="none"
                stroke="#000000"
                strokeWidth={1}
                transform={polyline.layer === '6' ? TABLE_SCALE_TRANSFORM : undefined}
              />
            );
          })}

          {SHOW_DOCUMENT_TABLE && dxfLines.filter((line) => !isHiddenLine(line)).map((line, index) => {
            const positionedLine = getLinePosition(line);

            if (isLocationMergeLine(line)) {
              return (
                <Line
                  key={`line-${index}`}
                  x1={positionedLine.x1}
                  y1={getShiftedY(229.571)}
                  x2={positionedLine.x2}
                  y2={positionedLine.y2}
                  stroke="#000000"
                  strokeWidth={1}
                  transform={TABLE_SCALE_TRANSFORM}
                />
              );
            }

            return (
              <Line
                key={`line-${index}`}
                x1={positionedLine.x1}
                y1={positionedLine.y1}
                x2={positionedLine.x2}
                y2={positionedLine.y2}
                stroke="#000000"
                strokeWidth={1}
                transform={TABLE_SCALE_TRANSFORM}
              />
            );
          })}

          {SHOW_DOCUMENT_TABLE && (
            <>
              <Line
                x1={15}
                y1={MEASUREMENT_HEADER_BOTTOM}
                x2={70}
                y2={MEASUREMENT_HEADER_BOTTOM}
                stroke="#000000"
                strokeWidth={1}
                transform={TABLE_SCALE_TRANSFORM}
              />

              <Line
                x1={SIGN_SPEC_CELL.x}
                y1={MEASUREMENT_HEADER_TOP}
                x2={SIGN_SPEC_CELL.x}
                y2={MEASUREMENT_HEADER_BOTTOM}
                stroke="#000000"
                strokeWidth={1}
                transform={TABLE_SCALE_TRANSFORM}
              />

              <Line
                x1={SIGN_SECOND_INPUT.x}
                y1={MEASUREMENT_HEADER_TOP}
                x2={SIGN_SECOND_INPUT.x}
                y2={MEASUREMENT_HEADER_BOTTOM}
                stroke="#000000"
                strokeWidth={1}
                transform={TABLE_SCALE_TRANSFORM}
              />

              <Line
                x1={15}
                y1={HORIZONTAL_REBAR_SPLIT_Y}
                x2={345}
                y2={HORIZONTAL_REBAR_SPLIT_Y}
                stroke="#000000"
                strokeWidth={1}
                transform={TABLE_SCALE_TRANSFORM}
              />
            </>
          )}

          {SHOW_DOCUMENT_TABLE && dxfTexts
            .filter((item) => item.layer !== '5')
            .filter((item) => !(item.layer === '7' && item.y < 120))
            .filter((item) => !isHiddenButtonText(item))
            .filter((item) => !isMeasurementHeaderPart(item))
            .filter((item) => !isHelperText(item))
            .filter((item) => item.text !== '입력')
            .filter((item) => !isCountInputValue(item) && !isCountUnitText(item))
            .filter((item) => !isMeasurementInputValue(item))
            .map((item, index) => {
            const placement = getTextPlacement(item);
            const isTitle = item.layer === '5';
            const isScreenTitle = item.layer === '7' && Math.abs(item.y - ORIGINAL_SCREEN_TITLE_Y) < 2;
            const helperText = isHelperText(item);
            const albumText = isAlbumText(item);
            const photoText = isPhotoText(item);
            const recentText = isRecentText(item);
            const bottomButtonText = isGuideText(item) || isShareText(item) || isAdText(item);
            const photoShareText = isPhotoShareText(item);
            const shouldLeftAlign = isLeftAlignedTableValue(item)
              || isLeftAlignedTradeValue(item)
              || isLocationInputValue(item);
            const shouldRightAlign = isCountInputValue(item);
            const shouldUnitLeftAlign = isCountUnitText(item);
            const isCentered = isTitle
              || helperText
              || item.layer === '2'
              || (item.layer === '6' && !shouldLeftAlign && !shouldRightAlign && !shouldUnitLeftAlign);
            const isTableText = item.layer === '6';
            const x = shouldLeftAlign
              ? 76
              : shouldRightAlign
                ? 284
                : shouldUnitLeftAlign
                  ? 296
                  : placement.x;

            return (
              <SvgText
                key={`text-${index}`}
                x={x}
                y={placement.y}
                fill="#000000"
                fontSize={isTitle ? 18 : isScreenTitle ? 16 : helperText ? 12 : photoShareText ? 14 : albumText || photoText || recentText || bottomButtonText ? 16 : isTableText ? TABLE_TEXT_SIZE : item.size}
                fontWeight={item.layer === '2' || item.layer === '5' ? '700' : '400'}
                textAnchor={isCentered ? 'middle' : shouldRightAlign ? 'end' : 'start'}
                alignmentBaseline={
                  isCentered || isScreenTitle || shouldLeftAlign || shouldRightAlign || shouldUnitLeftAlign
                    ? 'central'
                    : 'baseline'
                }
                rotation={-item.rotate}
                originX={placement.x}
                originY={placement.y}
                transform={item.layer === '6' ? TABLE_SCALE_TRANSFORM : undefined}>
                {getDisplayText(item)}
              </SvgText>
            );
          })}

          {SHOW_DOCUMENT_TABLE && measurementLabels.map((label, index) => (
            <SvgText
              key={`measurement-label-${index}`}
              x={label.x}
              y={label.y}
              fill="#000000"
              fontSize={label.size}
              textAnchor="middle"
              alignmentBaseline="central"
              transform={TABLE_SCALE_TRANSFORM}>
              {label.lines.length === 1 ? (
                <TSpan x={label.x} dy={0}>
                  {label.lines[0]}
                </TSpan>
              ) : (
                <>
                  <TSpan x={label.x} dy={-6}>
                    {label.lines[0]}
                  </TSpan>
                  <TSpan x={label.x} dy={12}>
                    {label.lines[1]}
                  </TSpan>
                </>
              )}
            </SvgText>
          ))}

          {SHOW_DOCUMENT_TABLE && (
            <>
              <SvgText
                x={SIGN_SPEC_CELL.x + SIGN_SPEC_CELL.width / 2}
                y={SIGN_ROW_Y}
                fill="#000000"
                fontSize={16}
                textAnchor="middle"
                alignmentBaseline="central"
                transform={TABLE_SCALE_TRANSFORM}>
                규격
              </SvgText>

              <SvgText
                x={42.5}
                y={(MEASUREMENT_HEADER_BOTTOM + MEASUREMENT_INPUT_BOTTOM) / 2}
                fill="#000000"
                fontSize={16}
                textAnchor="middle"
                alignmentBaseline="central"
                transform={TABLE_SCALE_TRANSFORM}>
                상부근
              </SvgText>

              <SvgText
                x={42.5}
                y={(HORIZONTAL_REBAR_SPLIT_Y + TABLE_ROW_Y[6]) / 2}
                fill="#000000"
                fontSize={16}
                textAnchor="middle"
                alignmentBaseline="central"
                transform={TABLE_SCALE_TRANSFORM}>
                전단근
              </SvgText>
            </>
          )}

          <SvgText
            x={PHOTO_BUTTON.x + PHOTO_BUTTON.width / 2}
            y={PHOTO_BUTTON.y + PHOTO_BUTTON.height / 2}
            fill="#000000"
            fontSize={16}
            fontWeight="700"
            textAnchor="middle"
            alignmentBaseline="central">
            사진찍기
          </SvgText>

          <SvgText
            x={SHARE_BUTTON.x + SHARE_BUTTON.width / 2}
            y={SHARE_BUTTON.y + SHARE_BUTTON.height / 2}
            fill="#000000"
            fontSize={16}
            fontWeight="700"
            textAnchor="middle"
            alignmentBaseline="central">
            홈
          </SvgText>

        </Svg>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
  },
});
