import { useEffect, useState } from 'react';
import {
  Image,
  Modal,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import Svg, {
  Defs,
  G,
  Image as SvgImage,
  LinearGradient,
  Line,
  Polygon,
  Rect,
  Stop,
  Text as SvgText,
  TSpan,
} from 'react-native-svg';

const loadingLogo = require('./assets/loading-logo.png');
const changeIcon = require('./assets/change-icon.png');

import {
  dxfLines as qualityLines,
  dxfPolylines as qualityPolylines,
  dxfTexts as qualityTexts,
} from './src/qualityDxf';
import {
  dxfLines as foundationRebarLines,
  dxfPolylines as foundationRebarPolylines,
  dxfTexts as foundationRebarTexts,
  foundationRebarScreenTitle,
} from './src/foundationRebarDxf';
import {
  dxfLines as foundationSlabRebarLines,
  dxfPolylines as foundationSlabRebarPolylines,
  dxfTexts as foundationSlabRebarTexts,
  foundationSlabRebarScreenTitle,
} from './src/foundationSlabRebarDxf';
import {
  dxfLines as wallRebarLines,
  dxfPolylines as wallRebarPolylines,
  dxfTexts as wallRebarTexts,
  wallRebarScreenTitle,
} from './src/wallRebarDxf';
import {
  dxfLines as columnRebarLines,
  dxfPolylines as columnRebarPolylines,
  dxfTexts as columnRebarTexts,
  columnRebarScreenTitle,
} from './src/columnRebarDxf';
import {
  dxfLines as beamRebarLines,
  dxfPolylines as beamRebarPolylines,
  dxfTexts as beamRebarTexts,
  beamRebarScreenTitle,
} from './src/beamRebarDxf';
import { qualityPhotoScreenTitle } from './src/qualityPhotoDxf';
import { foundationRebarPhotoScreenTitle } from './src/foundationRebarPhotoDxf';
import { foundationSlabRebarPhotoScreenTitle } from './src/foundationSlabRebarPhotoDxf';
import { wallRebarPhotoScreenTitle } from './src/wallRebarPhotoDxf';
import { columnRebarPhotoScreenTitle } from './src/columnRebarPhotoDxf';
import { beamRebarPhotoScreenTitle } from './src/beamRebarPhotoDxf';
import {
  loadBoardDraft,
  saveBoardDraft,
  updateBoardDraftValue,
  type BoardDraftValues,
  type BoardFieldKey,
} from './src/storage/boardDrafts';
import { initializeAppDatabase } from './src/storage/database';
import {
  deleteRecentRecords,
  loadRecentRecords,
  saveRecentRecord,
  type RecentRecord,
} from './src/storage/recentRecords';
import {
  deleteSymbolRecords,
  loadSymbolRecords,
  saveSymbolRecord,
  type SymbolRecord,
} from './src/storage/symbolRecords';

const BOARD_WIDTH = 360;
const BOARD_HEIGHT = 800;
const INITIAL_SCREEN: ActiveScreenKey = 'loading';
const AFTER_LOADING_SCREEN: DocumentScreenKey = 'quality';
const LOADING_MIN_DURATION_MS = 1500;
const LOADING_LOGO_WIDTH = 200;
const LOADING_LOGO_HEIGHT = (LOADING_LOGO_WIDTH * 244) / 826;
const WORK_TYPE_ICON_RIGHT_X = 235;
const WORK_TYPE_ICON_RIGHT_PADDING = 8;
const WORK_TYPE_ICON_MAX_SIZE = 20;
const CAPSULE_FILL_GRADIENT_ID = 'capsule-fill-gradient';
const CAPSULE_STROKE_GRADIENT_ID = 'capsule-stroke-gradient';
const CAPSULE_FILL = `url(#${CAPSULE_FILL_GRADIENT_ID})`;
const CAPSULE_STROKE = `url(#${CAPSULE_STROKE_GRADIENT_ID})`;
const CAPSULE_STROKE_WIDTH = 3;
const INPUT_TEXT_COLOR = '#B5C7C2';
const TITLE_AREA_TOP = 30;
const TITLE_AREA_HEIGHT = 30;
const TITLE_FONT_SIZE = 18;
const TITLE_CENTER_Y = TITLE_AREA_TOP + TITLE_AREA_HEIGHT / 2;
const AD_AREA_TOP = TITLE_AREA_TOP + TITLE_AREA_HEIGHT;
const AD_AREA_HEIGHT = 60;
const BOARD_NAME_AREA_TOP = AD_AREA_TOP + 60;
const BOARD_NAME_AREA_HEIGHT = 30;
const BOARD_NAME_FONT_SIZE = 16;
const BOARD_NAME_X = 20;
const BOARD_NAME_CENTER_Y = BOARD_NAME_AREA_TOP + BOARD_NAME_AREA_HEIGHT / 2;
const ORIGINAL_AD_AREA_TOP = 49.571;
const DOCUMENT_Y_OFFSET = AD_AREA_TOP - ORIGINAL_AD_AREA_TOP;
const DOCUMENT_TABLE_BOTTOM_Y = documentY(319.571);
const PRIMARY_ACTION_BUTTON_WIDTH = 90;
const PRIMARY_ACTION_BUTTON_HEIGHT = 30;
const PRIMARY_ACTION_BUTTON_TOP = DOCUMENT_TABLE_BOTTOM_Y + 10;
const PRIMARY_ACTION_BUTTONS = [
  { key: 'album', label: '앨범보기', x: 20 },
  { key: 'camera', label: '사진찍기', x: (BOARD_WIDTH - PRIMARY_ACTION_BUTTON_WIDTH) / 2 },
  { key: 'recent', label: '최근기록', x: BOARD_WIDTH - 20 - PRIMARY_ACTION_BUTTON_WIDTH },
];
const SYMBOL_ACTION_BUTTON_TOP = PRIMARY_ACTION_BUTTON_TOP + PRIMARY_ACTION_BUTTON_HEIGHT + 10;
const SYMBOL_ACTION_BUTTONS = [
  { key: 'save-symbol', label: '부호저장', x: 20 },
  { key: 'symbol-list', label: '부호목록', x: BOARD_WIDTH - 20 - PRIMARY_ACTION_BUTTON_WIDTH },
];
const RECENT_IMAGE_AREA_TOP = DOCUMENT_TABLE_BOTTOM_Y + 90;
const RECENT_IMAGE_AREA_HEIGHT = 270;
const SHARE_BUTTON_WIDTH = 90;
const SHARE_BUTTON_HEIGHT = 25;
const SHARE_BUTTON_X = BOARD_WIDTH - 20 - SHARE_BUTTON_WIDTH;
const SHARE_BUTTON_Y = RECENT_IMAGE_AREA_TOP + RECENT_IMAGE_AREA_HEIGHT - 20 - SHARE_BUTTON_HEIGHT;
const BOARD_TYPE_HINT_Y = (PRIMARY_ACTION_BUTTON_TOP + PRIMARY_ACTION_BUTTON_HEIGHT + RECENT_IMAGE_AREA_TOP) / 2;
const FOOTER_ACTION_BUTTON_TOP = RECENT_IMAGE_AREA_TOP + RECENT_IMAGE_AREA_HEIGHT + 10;
const FOOTER_ACTION_BUTTONS = [
  { key: 'notice', label: '안내사항', x: 20 },
  { key: 'app-share', label: '앱공유', x: (BOARD_WIDTH - PRIMARY_ACTION_BUTTON_WIDTH) / 2 },
  { key: 'remove-ad', label: 'AD제거', x: BOARD_WIDTH - 20 - PRIMARY_ACTION_BUTTON_WIDTH },
];
const WALL_REBAR_ROW_Y = [139.571, 169.571, 194.571, 219.571, 244.571, 269.571, 294.571, 319.571];
const WALL_REBAR_HORIZONTAL_SPLIT_Y = 294.571;
const COMPACT_REBAR_ROW_Y = [139.571, 169.571, 194.571, 219.571, 244.571, 269.571, 294.571, 319.571];
const SYMBOL_SPEC_X = 180;
const SYMBOL_SECOND_INPUT_X = 235;

type DocumentScreenKey = 'quality' | 'foundationRebar' | 'foundationSlabRebar' | 'wallRebar' | 'columnRebar' | 'beamRebar';
type PhotoScreenKey =
  | 'qualityPhoto'
  | 'foundationRebarPhoto'
  | 'foundationSlabRebarPhoto'
  | 'wallRebarPhoto'
  | 'columnRebarPhoto'
  | 'beamRebarPhoto';
type BoardSelectScreenKey = 'boardSelect';
type SiteSelectScreenKey = 'siteSelect';
type RecentRecordsScreenKey = 'recentRecords';
type SymbolListScreenKey = 'symbolList';
type NoticeScreenKey = 'notice';
type AlbumScreenKey = 'album';
type DetailViewScreenKey = 'detailView';
type LoadingScreenKey = 'loading';
type ActiveScreenKey =
  | DocumentScreenKey
  | PhotoScreenKey
  | BoardSelectScreenKey
  | SiteSelectScreenKey
  | RecentRecordsScreenKey
  | SymbolListScreenKey
  | NoticeScreenKey
  | AlbumScreenKey
  | DetailViewScreenKey
  | LoadingScreenKey;

const DOCUMENT_SCREENS = {
  quality: {
    title: '콘크리트 품질시험',
    lines: qualityLines,
    polylines: qualityPolylines,
    texts: qualityTexts,
  },
  foundationRebar: {
    title: foundationRebarScreenTitle,
    lines: foundationRebarLines,
    polylines: foundationRebarPolylines,
    texts: foundationRebarTexts,
  },
  foundationSlabRebar: {
    title: foundationSlabRebarScreenTitle,
    lines: foundationSlabRebarLines,
    polylines: foundationSlabRebarPolylines,
    texts: foundationSlabRebarTexts,
  },
  wallRebar: {
    title: wallRebarScreenTitle,
    lines: wallRebarLines,
    polylines: wallRebarPolylines,
    texts: wallRebarTexts,
  },
  columnRebar: {
    title: columnRebarScreenTitle,
    lines: columnRebarLines,
    polylines: columnRebarPolylines,
    texts: columnRebarTexts,
  },
  beamRebar: {
    title: beamRebarScreenTitle,
    lines: beamRebarLines,
    polylines: beamRebarPolylines,
    texts: beamRebarTexts,
  },
};

const PHOTO_SCREENS: Record<PhotoScreenKey, { title: string; showDocumentTable: boolean }> = {
  qualityPhoto: {
    title: qualityPhotoScreenTitle,
    showDocumentTable: true,
  },
  foundationRebarPhoto: {
    title: foundationRebarPhotoScreenTitle,
    showDocumentTable: false,
  },
  foundationSlabRebarPhoto: {
    title: foundationSlabRebarPhotoScreenTitle,
    showDocumentTable: false,
  },
  wallRebarPhoto: {
    title: wallRebarPhotoScreenTitle,
    showDocumentTable: false,
  },
  columnRebarPhoto: {
    title: columnRebarPhotoScreenTitle,
    showDocumentTable: false,
  },
  beamRebarPhoto: {
    title: beamRebarPhotoScreenTitle,
    showDocumentTable: false,
  },
};
const PHOTO_SCREEN_BY_DOCUMENT: Record<DocumentScreenKey, PhotoScreenKey> = {
  quality: 'qualityPhoto',
  foundationRebar: 'foundationRebarPhoto',
  foundationSlabRebar: 'foundationSlabRebarPhoto',
  wallRebar: 'wallRebarPhoto',
  columnRebar: 'columnRebarPhoto',
  beamRebar: 'beamRebarPhoto',
};
const DOCUMENT_SCREEN_BY_PHOTO: Record<PhotoScreenKey, DocumentScreenKey> = {
  qualityPhoto: 'quality',
  foundationRebarPhoto: 'foundationRebar',
  foundationSlabRebarPhoto: 'foundationSlabRebar',
  wallRebarPhoto: 'wallRebar',
  columnRebarPhoto: 'columnRebar',
  beamRebarPhoto: 'beamRebar',
};

type TableText = {
  x: number;
  y: number;
  size: number;
  rotate: number;
  text: string;
};

type TableCellText = {
  key: string;
  label: string | string[];
  x: number;
  y: number;
  fontSize: number;
  anchor: 'start' | 'middle' | 'end';
};

type DxfLine = typeof qualityLines[number];

type DocumentInputFieldTarget = {
  key: string;
  fieldKey: BoardFieldKey;
  left: number;
  top: number;
  right: number;
  bottom: number;
};

const COMMON_REBAR_INPUT_TARGETS: DocumentInputFieldTarget[] = [
  { key: 'site-name', fieldKey: 'siteName', left: 70, top: 139.571, right: 345, bottom: 169.571 },
  { key: 'location', fieldKey: 'location', left: 70, top: 199.571, right: 345, bottom: 229.571 },
  { key: 'symbol', fieldKey: 'symbol', left: 70, top: 229.571, right: 345, bottom: 259.571 },
  { key: 'long-rebar', fieldKey: 'longRebar', left: 70, top: 259.571, right: 345, bottom: 289.571 },
  { key: 'short-rebar', fieldKey: 'shortRebar', left: 70, top: 289.571, right: 345, bottom: 319.571 },
];

const DOCUMENT_INPUT_FIELD_TARGETS: Record<DocumentScreenKey, DocumentInputFieldTarget[]> = {
  quality: [
    { key: 'site-name', fieldKey: 'siteName', left: 70, top: 139.571, right: 345, bottom: 169.571 },
    { key: 'spec', fieldKey: 'spec', left: 70, top: 199.571, right: 235, bottom: 229.571 },
    { key: 'count', fieldKey: 'count', left: 235, top: 199.571, right: 345, bottom: 229.571 },
    { key: 'concrete-temperature', fieldKey: 'concreteTemperature', left: 15, top: 259.571, right: 70, bottom: 289.571 },
    { key: 'air-temperature', fieldKey: 'airTemperature', left: 70, top: 259.571, right: 125, bottom: 289.571 },
    { key: 'slump', fieldKey: 'slump', left: 125, top: 259.571, right: 180, bottom: 289.571 },
    { key: 'air-content', fieldKey: 'airContent', left: 180, top: 259.571, right: 235, bottom: 289.571 },
    { key: 'chloride', fieldKey: 'chloride', left: 235, top: 259.571, right: 290, bottom: 289.571 },
    { key: 'unit-water', fieldKey: 'unitWater', left: 290, top: 259.571, right: 345, bottom: 289.571 },
    { key: 'company-name', fieldKey: 'companyName', left: 70, top: 289.571, right: 345, bottom: 319.571 },
  ],
  foundationRebar: COMMON_REBAR_INPUT_TARGETS,
  foundationSlabRebar: COMMON_REBAR_INPUT_TARGETS,
  wallRebar: [
    { key: 'site-name', fieldKey: 'siteName', left: 70, top: 139.571, right: 345, bottom: 169.571 },
    { key: 'location', fieldKey: 'location', left: 70, top: 194.571, right: 345, bottom: 219.571 },
    { key: 'symbol', fieldKey: 'symbol', left: 70, top: 219.571, right: 345, bottom: 244.571 },
    { key: 'vertical-rebar', fieldKey: 'verticalRebar', left: 70, top: 244.571, right: 345, bottom: 269.571 },
    { key: 'horizontal-rebar', fieldKey: 'horizontalRebar', left: 70, top: 269.571, right: 345, bottom: 294.571 },
    { key: 'reinforcing-rebar', fieldKey: 'reinforcingRebar', left: 70, top: 294.571, right: 345, bottom: 319.571 },
  ],
  columnRebar: [
    { key: 'site-name', fieldKey: 'siteName', left: 70, top: 139.571, right: 345, bottom: 169.571 },
    { key: 'location', fieldKey: 'location', left: 70, top: 194.571, right: 345, bottom: 219.571 },
    { key: 'symbol', fieldKey: 'symbol', left: 70, top: 219.571, right: 180, bottom: 244.571 },
    { key: 'spec', fieldKey: 'spec', left: 235, top: 219.571, right: 345, bottom: 244.571 },
    { key: 'main-rebar', fieldKey: 'mainRebar', left: 70, top: 244.571, right: 345, bottom: 269.571 },
    { key: 'tie-rebar', fieldKey: 'tieRebar', left: 70, top: 269.571, right: 345, bottom: 294.571 },
    { key: 'sub-rebar', fieldKey: 'subRebar', left: 70, top: 294.571, right: 345, bottom: 319.571 },
  ],
  beamRebar: [
    { key: 'site-name', fieldKey: 'siteName', left: 70, top: 139.571, right: 345, bottom: 169.571 },
    { key: 'location', fieldKey: 'location', left: 70, top: 194.571, right: 345, bottom: 219.571 },
    { key: 'symbol', fieldKey: 'symbol', left: 70, top: 219.571, right: 180, bottom: 244.571 },
    { key: 'spec', fieldKey: 'spec', left: 235, top: 219.571, right: 345, bottom: 244.571 },
    { key: 'top-rebar', fieldKey: 'topRebar', left: 70, top: 244.571, right: 345, bottom: 269.571 },
    { key: 'bottom-rebar', fieldKey: 'bottomRebar', left: 70, top: 269.571, right: 345, bottom: 294.571 },
    { key: 'shear-rebar', fieldKey: 'shearRebar', left: 70, top: 294.571, right: 345, bottom: 319.571 },
  ],
};

const CAMERA_AREA = {
  x: 0,
  y: 200,
  width: BOARD_WIDTH,
  height: 270,
};

const DOCUMENT_TABLE = {
  x: 15,
  y: 139.571,
  width: 330,
  height: 180,
};

const DOCUMENT_TABLE_OFFSET = {
  x: CAMERA_AREA.x + 5 - DOCUMENT_TABLE.x,
  y: CAMERA_AREA.y + CAMERA_AREA.height - 5 - DOCUMENT_TABLE.height - DOCUMENT_TABLE.y,
};
const DOCUMENT_TABLE_SCALE = 0.5;
const DOCUMENT_TABLE_SCALE_ORIGIN = {
  x: DOCUMENT_TABLE.x + DOCUMENT_TABLE_OFFSET.x,
  y: DOCUMENT_TABLE.y + DOCUMENT_TABLE.height + DOCUMENT_TABLE_OFFSET.y,
};
const DOCUMENT_TABLE_SCALE_TRANSFORM = `translate(${DOCUMENT_TABLE_SCALE_ORIGIN.x}, ${DOCUMENT_TABLE_SCALE_ORIGIN.y}) scale(${DOCUMENT_TABLE_SCALE}) translate(${-DOCUMENT_TABLE_SCALE_ORIGIN.x}, ${-DOCUMENT_TABLE_SCALE_ORIGIN.y})`;
const FOUNDATION_REBAR_PHOTO_TABLE_SCALE = 0.5;
const FOUNDATION_REBAR_PHOTO_TABLE_LEFT = CAMERA_AREA.x + 5;
const FOUNDATION_REBAR_PHOTO_TABLE_BOTTOM = CAMERA_AREA.y + CAMERA_AREA.height - 5;
const FOUNDATION_REBAR_PHOTO_TABLE_SOURCE_LEFT = DOCUMENT_TABLE.x;
const FOUNDATION_REBAR_PHOTO_TABLE_SOURCE_BOTTOM = DOCUMENT_TABLE_BOTTOM_Y;
const FOUNDATION_SLAB_REBAR_PHOTO_TABLE_SCALE = 0.5;
const FOUNDATION_SLAB_REBAR_PHOTO_TABLE_LEFT = CAMERA_AREA.x + 5;
const FOUNDATION_SLAB_REBAR_PHOTO_TABLE_BOTTOM = CAMERA_AREA.y + CAMERA_AREA.height - 5;
const FOUNDATION_SLAB_REBAR_PHOTO_TABLE_SOURCE_LEFT = DOCUMENT_TABLE.x;
const FOUNDATION_SLAB_REBAR_PHOTO_TABLE_SOURCE_BOTTOM = DOCUMENT_TABLE_BOTTOM_Y;
const WALL_REBAR_PHOTO_TABLE_SCALE = 0.5;
const WALL_REBAR_PHOTO_TABLE_LEFT = CAMERA_AREA.x + 5;
const WALL_REBAR_PHOTO_TABLE_BOTTOM = CAMERA_AREA.y + CAMERA_AREA.height - 5;
const WALL_REBAR_PHOTO_TABLE_SOURCE_LEFT = DOCUMENT_TABLE.x;
const WALL_REBAR_PHOTO_TABLE_SOURCE_BOTTOM = DOCUMENT_TABLE_BOTTOM_Y;
const COLUMN_REBAR_PHOTO_TABLE_SCALE = 0.5;
const COLUMN_REBAR_PHOTO_TABLE_LEFT = CAMERA_AREA.x + 5;
const COLUMN_REBAR_PHOTO_TABLE_BOTTOM = CAMERA_AREA.y + CAMERA_AREA.height - 5;
const COLUMN_REBAR_PHOTO_TABLE_SOURCE_LEFT = DOCUMENT_TABLE.x;
const COLUMN_REBAR_PHOTO_TABLE_SOURCE_BOTTOM = DOCUMENT_TABLE_BOTTOM_Y;
const BEAM_REBAR_PHOTO_TABLE_SCALE = 0.5;
const BEAM_REBAR_PHOTO_TABLE_LEFT = CAMERA_AREA.x + 5;
const BEAM_REBAR_PHOTO_TABLE_BOTTOM = CAMERA_AREA.y + CAMERA_AREA.height - 5;
const BEAM_REBAR_PHOTO_TABLE_SOURCE_LEFT = DOCUMENT_TABLE.x;
const BEAM_REBAR_PHOTO_TABLE_SOURCE_BOTTOM = DOCUMENT_TABLE_BOTTOM_Y;
const BOARD_SELECT_TITLE_AREA_TOP = AD_AREA_TOP + AD_AREA_HEIGHT;
const BOARD_SELECT_TITLE_AREA_HEIGHT = 50;
const BOARD_SELECT_TITLE_AREA_BOTTOM = BOARD_SELECT_TITLE_AREA_TOP + BOARD_SELECT_TITLE_AREA_HEIGHT;
const BOARD_SELECT_TITLE_CENTER_Y = BOARD_SELECT_TITLE_AREA_TOP + BOARD_SELECT_TITLE_AREA_HEIGHT / 2;
const BOARD_SELECT_BUTTON_WIDTH = 200;
const BOARD_SELECT_BUTTON_HEIGHT = 35;
const BOARD_SELECT_BUTTON_X = (BOARD_WIDTH - BOARD_SELECT_BUTTON_WIDTH) / 2;
const BOARD_SELECT_BUTTON_TOP = BOARD_SELECT_TITLE_AREA_BOTTOM + 60;
const BOARD_SELECT_BUTTON_GAP = 20;
const BOARD_SELECT_BUTTONS = [
  '콘크리트 품질시험',
  '철근검측 - 기초',
  '철근검측 - 스라브',
  '철근검측 - 벽체',
  '철근검측 - 기둥',
  '철근검측 - 보',
];
const BOARD_SELECT_SCREEN_KEYS: DocumentScreenKey[] = [
  'quality',
  'foundationRebar',
  'foundationSlabRebar',
  'wallRebar',
  'columnRebar',
  'beamRebar',
];
const BOARD_SELECT_HOME_DIVIDER_Y = FOOTER_ACTION_BUTTON_TOP - 10;
const SITE_SELECT_FILTER_BUTTON = {
  x: 20,
  y: BOARD_SELECT_TITLE_AREA_BOTTOM + 10,
  width: 100,
  height: 30,
};
const ALBUM_SITE_CAPSULE = {
  x: (BOARD_WIDTH - 320) / 2,
  y: 70,
  width: 320,
  height: 40,
};
const ALBUM_SITE_SELECT_CAPSULE = {
  x: ALBUM_SITE_CAPSULE.x + ALBUM_SITE_CAPSULE.width - 5 - 80,
  y: ALBUM_SITE_CAPSULE.y + (ALBUM_SITE_CAPSULE.height - 30) / 2,
  width: 80,
  height: 30,
};

const PHOTO_BUTTON = {
  x: (BOARD_WIDTH - 70) / 2,
  y: CAMERA_AREA.y + CAMERA_AREA.height + 70,
  width: 70,
  height: 70,
  radius: 10,
};
const DETAIL_SWIPE_AREA_TOP = CAMERA_AREA.y + CAMERA_AREA.height + 30;
const DETAIL_SWIPE_AREA_HEIGHT = 40;
const DETAIL_SWIPE_AREA_BOTTOM = DETAIL_SWIPE_AREA_TOP + DETAIL_SWIPE_AREA_HEIGHT;

const HOME_BUTTON = {
  x: (BOARD_WIDTH - 90) / 2,
  y: 715,
  width: 90,
  height: 30,
};

function getPolylineBounds(points: number[][]) {
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);

  return {
    minX: Math.min(...xs),
    maxX: Math.max(...xs),
    minY: Math.min(...ys),
    maxY: Math.max(...ys),
  };
}




function isRebarDocumentScreen(screenKey: DocumentScreenKey) {
  return screenKey !== 'quality';
}

function isPhotoScreenKey(screenKey: ActiveScreenKey): screenKey is PhotoScreenKey {
  return Object.prototype.hasOwnProperty.call(PHOTO_SCREENS, screenKey);
}

function isBoardSelectScreenKey(screenKey: ActiveScreenKey): screenKey is BoardSelectScreenKey {
  return screenKey === 'boardSelect';
}

function isSiteSelectScreenKey(screenKey: ActiveScreenKey): screenKey is SiteSelectScreenKey {
  return screenKey === 'siteSelect';
}

function isRecentRecordsScreenKey(screenKey: ActiveScreenKey): screenKey is RecentRecordsScreenKey {
  return screenKey === 'recentRecords';
}

function isSymbolListScreenKey(screenKey: ActiveScreenKey): screenKey is SymbolListScreenKey {
  return screenKey === 'symbolList';
}

function isNoticeScreenKey(screenKey: ActiveScreenKey): screenKey is NoticeScreenKey {
  return screenKey === 'notice';
}

function isAlbumScreenKey(screenKey: ActiveScreenKey): screenKey is AlbumScreenKey {
  return screenKey === 'album';
}

function isDetailViewScreenKey(screenKey: ActiveScreenKey): screenKey is DetailViewScreenKey {
  return screenKey === 'detailView';
}

function isLoadingScreenKey(screenKey: ActiveScreenKey): screenKey is LoadingScreenKey {
  return screenKey === 'loading';
}

function isDocumentScreenKey(screenKey: ActiveScreenKey): screenKey is DocumentScreenKey {
  return !isPhotoScreenKey(screenKey)
    && !isBoardSelectScreenKey(screenKey)
    && !isSiteSelectScreenKey(screenKey)
    && !isRecentRecordsScreenKey(screenKey)
    && !isSymbolListScreenKey(screenKey)
    && !isNoticeScreenKey(screenKey)
    && !isAlbumScreenKey(screenKey)
    && !isDetailViewScreenKey(screenKey)
    && !isLoadingScreenKey(screenKey);
}

function isQualityCountDividerLine(line: { x1: number; y1: number; x2: number; y2: number }) {
  return line.x1 === 290 && line.x2 === 290 && line.y1 === 229.571 && line.y2 === 199.571;
}

function isFoundationTypeRebarExcludedLine(line: { x1: number; y1: number; x2: number; y2: number }) {
  const minY = Math.min(line.y1, line.y2);
  const maxY = Math.max(line.y1, line.y2);

  if (line.x1 !== line.x2) {
    return false;
  }

  const mergedInputRows = [
    { top: 199.571, bottom: 229.571, hiddenX: [235, 290] },
    { top: 229.571, bottom: 259.571, hiddenX: [125, 180, 235, 290] },
    { top: 259.571, bottom: 289.571, hiddenX: [125, 180, 235, 290] },
  ];

  return mergedInputRows.some((row) => (
    minY <= row.top
    && maxY >= row.bottom
    && row.hiddenX.includes(line.x1)
  ));
}

function isWallRebarExcludedLine(line: { x1: number; y1: number; x2: number; y2: number }) {
  const minY = Math.min(line.y1, line.y2);
  const maxY = Math.max(line.y1, line.y2);

  if (line.x1 !== line.x2) {
    return false;
  }

  const mergedInputRows = [
    { top: 199.571, bottom: 229.571, hiddenX: [235, 290] },
    { top: 229.571, bottom: 259.571, hiddenX: [125, 180, 235, 290] },
    { top: 259.571, bottom: 289.571, hiddenX: [125, 180, 235, 290] },
    { top: 289.571, bottom: 319.571, hiddenX: [125, 180, 235, 290] },
  ];

  return mergedInputRows.some((row) => (
    minY <= row.top
    && maxY >= row.bottom
    && row.hiddenX.includes(line.x1)
  ));
}

function isColumnTypeRebarExcludedLine(line: { x1: number; y1: number; x2: number; y2: number }) {
  const minY = Math.min(line.y1, line.y2);
  const maxY = Math.max(line.y1, line.y2);

  if (line.x1 !== line.x2) {
    return false;
  }

  const mergedInputRows = [
    { top: 199.571, bottom: 229.571, hiddenX: [235, 290] },
    { top: 229.571, bottom: 259.571, hiddenX: [125, 180, 235, 290] },
    { top: 259.571, bottom: 289.571, hiddenX: [125, 180, 235, 290] },
    { top: 289.571, bottom: 319.571, hiddenX: [125, 180, 235, 290] },
  ];

  return mergedInputRows.some((row) => (
    minY <= row.top
    && maxY >= row.bottom
    && row.hiddenX.includes(line.x1)
  ));
}

function getDocumentLines(screenKey: DocumentScreenKey, lines: DxfLine[]) {
  if (screenKey === 'quality') {
    return lines.filter((line) => !isQualityCountDividerLine(line));
  }

  if (screenKey === 'foundationRebar' || screenKey === 'foundationSlabRebar') {
    return lines.filter((line) => !isFoundationTypeRebarExcludedLine(line));
  }

  if (screenKey === 'wallRebar') {
    return lines.filter((line) => !isWallRebarExcludedLine(line));
  }

  if (screenKey === 'columnRebar' || screenKey === 'beamRebar') {
    return lines.filter((line) => !isColumnTypeRebarExcludedLine(line));
  }

  return lines;
}


function documentY(y: number) {
  return y + DOCUMENT_Y_OFFSET;
}

function compactRebarTableY(y: number) {
  const originalRows = [139.571, 169.571, 199.571, 229.571, 259.571, 289.571, 319.571];

  if (y < originalRows[0] || y > originalRows[originalRows.length - 1]) {
    return y;
  }

  for (let index = 0; index < originalRows.length - 1; index += 1) {
    const originalTop = originalRows[index];
    const originalBottom = originalRows[index + 1];

    if (y >= originalTop && y <= originalBottom) {
      const progress = (y - originalTop) / (originalBottom - originalTop);
      return COMPACT_REBAR_ROW_Y[index] + progress * (COMPACT_REBAR_ROW_Y[index + 1] - COMPACT_REBAR_ROW_Y[index]);
    }
  }

  return y;
}

function documentTableY(y: number, screenKey: DocumentScreenKey) {
  return documentY(
    screenKey === 'wallRebar' || screenKey === 'columnRebar' || screenKey === 'beamRebar'
      ? compactRebarTableY(y)
      : y
  );
}

function documentPointY(y: number, layer: string, screenKey: DocumentScreenKey = 'quality') {
  return layer === '8' ? y : documentTableY(y, screenKey);
}

function documentTextY(y: number, layer: string) {
  if (layer === '7' && y > 110) {
    return BOARD_NAME_CENTER_Y;
  }

  return layer === '5' ? TITLE_CENTER_Y : documentY(y);
}

function isBoardNameText(layer: string, y: number) {
  return layer === '7' && y > 110;
}

function getDocumentTextLabel(text: string, screenTitle: string) {
  return text === '콘크리트 품질시험' ? screenTitle : text;
}

function isInputText(label: string | string[]) {
  return label === '\uC785\uB825';
}

function getTextFill(label: string | string[]) {
  return isInputText(label) ? INPUT_TEXT_COLOR : '#000000';
}

function getTableTextFieldKey(screenKey: DocumentScreenKey, textKey: string): BoardFieldKey | undefined {
  const commonFields: Record<string, BoardFieldKey> = {
    'site-input': 'siteName',
    'location-input': 'location',
    'symbol-input': 'symbol',
    'long-input': 'longRebar',
    'short-input': 'shortRebar',
  };

  if (screenKey === 'quality') {
    const qualityFields: Record<string, BoardFieldKey> = {
      'site-input': 'siteName',
      'spec-input': 'spec',
      'count-input': 'count',
      'metric-input-0': 'concreteTemperature',
      'metric-input-1': 'airTemperature',
      'metric-input-2': 'slump',
      'metric-input-3': 'airContent',
      'metric-input-4': 'chloride',
      'metric-input-5': 'unitWater',
      'company-input': 'companyName',
    };

    return qualityFields[textKey];
  }

  if (screenKey === 'wallRebar') {
    const wallFields: Record<string, BoardFieldKey> = {
      'site-input': 'siteName',
      'location-input': 'location',
      'symbol-input': 'symbol',
      'vertical-input': 'verticalRebar',
      'horizontal-input': 'horizontalRebar',
      'reinforcing-input': 'reinforcingRebar',
    };

    return wallFields[textKey];
  }

  if (screenKey === 'columnRebar') {
    const columnFields: Record<string, BoardFieldKey> = {
      'site-input': 'siteName',
      'location-input': 'location',
      'symbol-input-a': 'symbol',
      'symbol-input-b': 'spec',
      'main-input': 'mainRebar',
      'second-input': 'tieRebar',
      'third-input': 'subRebar',
    };

    return columnFields[textKey];
  }

  if (screenKey === 'beamRebar') {
    const beamFields: Record<string, BoardFieldKey> = {
      'site-input': 'siteName',
      'location-input': 'location',
      'symbol-input-a': 'symbol',
      'symbol-input-b': 'spec',
      'main-input': 'topRebar',
      'second-input': 'bottomRebar',
      'third-input': 'shearRebar',
    };

    return beamFields[textKey];
  }

  return commonFields[textKey];
}

function getDisplayTableLabel(
  text: TableCellText,
  screenKey: DocumentScreenKey,
  values: BoardDraftValues | undefined,
) {
  const fieldKey = getTableTextFieldKey(screenKey, text.key);
  const value = fieldKey ? values?.[fieldKey]?.trim() : undefined;
  return value || text.label;
}

const FIELD_LABELS: Record<BoardFieldKey, string> = {
  siteName: '현장명',
  workType: '공종',
  date: '날짜',
  spec: '규격',
  count: '회',
  companyName: '회사명',
  location: '위치',
  symbol: '부호',
  longRebar: '장변',
  shortRebar: '단변',
  verticalRebar: '수직근',
  horizontalRebar: '수평근',
  reinforcingRebar: '보강근',
  mainRebar: '주철근',
  tieRebar: '띠철근',
  subRebar: '보조근',
  topRebar: '상부근',
  bottomRebar: '하부근',
  shearRebar: '전단근',
  concreteTemperature: '콘크리트온도',
  airTemperature: '대기온도',
  slump: '슬럼프',
  airContent: '공기량',
  chloride: '염화물',
  unitWater: '단위수량',
};


function tableCellCenter(left: number, top: number, right: number, bottom: number, screenKey: DocumentScreenKey = 'quality') {
  return {
    x: (left + right) / 2,
    y: documentTableY((top + bottom) / 2, screenKey),
  };
}

function tableCellLeft(left: number, top: number, bottom: number, padding = 6, screenKey: DocumentScreenKey = 'quality') {
  return {
    x: left + padding,
    y: documentTableY((top + bottom) / 2, screenKey),
  };
}

function tableCellRight(right: number, top: number, bottom: number, padding = 6, screenKey: DocumentScreenKey = 'quality') {
  return {
    x: right - padding,
    y: documentTableY((top + bottom) / 2, screenKey),
  };
}

function wallCellCenter(left: number, top: number, right: number, bottom: number) {
  return {
    x: (left + right) / 2,
    y: documentY((top + bottom) / 2),
  };
}

function wallCellLeft(left: number, top: number, bottom: number, padding = 6) {
  return {
    x: left + padding,
    y: documentY((top + bottom) / 2),
  };
}

function getFoundationRebarTableTexts(screenTitle: string): TableCellText[] {
  return [
    { key: 'site-label', label: '현장명', fontSize: 16, anchor: 'middle', ...tableCellCenter(15, 139.571, 70, 169.571) },
    { key: 'site-input', label: '입력', fontSize: 16, anchor: 'start', ...tableCellLeft(70, 139.571, 169.571) },
    { key: 'work-label', label: '공  종', fontSize: 16, anchor: 'middle', ...tableCellCenter(15, 169.571, 70, 199.571) },
    { key: 'work-name', label: screenTitle, fontSize: 16, anchor: 'start', ...tableCellLeft(70, 169.571, 199.571) },
    { key: 'date', label: '26.26.03 수', fontSize: 16, anchor: 'middle', ...tableCellCenter(235, 169.571, 345, 199.571) },
    { key: 'location-label', label: '위  치', fontSize: 16, anchor: 'middle', ...tableCellCenter(15, 199.571, 70, 229.571) },
    { key: 'location-input', label: '입력', fontSize: 16, anchor: 'start', ...tableCellLeft(70, 199.571, 229.571) },
    { key: 'symbol-label', label: '부  호', fontSize: 16, anchor: 'middle', ...tableCellCenter(15, 229.571, 70, 259.571) },
    { key: 'symbol-input', label: '입력', fontSize: 16, anchor: 'start', ...tableCellLeft(70, 229.571, 259.571) },
    { key: 'long-label', label: '장  변', fontSize: 16, anchor: 'middle', ...tableCellCenter(15, 259.571, 70, 289.571) },
    { key: 'long-input', label: '입력', fontSize: 16, anchor: 'start', ...tableCellLeft(70, 259.571, 289.571) },
    { key: 'short-label', label: '단  변', fontSize: 16, anchor: 'middle', ...tableCellCenter(15, 289.571, 70, 319.571) },
    { key: 'short-input', label: '입력', fontSize: 16, anchor: 'start', ...tableCellLeft(70, 289.571, 319.571) },
  ];
}

function getFoundationSlabRebarTableTexts(screenTitle: string): TableCellText[] {
  return [
    { key: 'site-label', label: '현장명', fontSize: 16, anchor: 'middle', ...tableCellCenter(15, 139.571, 70, 169.571) },
    { key: 'site-input', label: '입력', fontSize: 16, anchor: 'start', ...tableCellLeft(70, 139.571, 169.571) },
    { key: 'work-label', label: '공  종', fontSize: 16, anchor: 'middle', ...tableCellCenter(15, 169.571, 70, 199.571) },
    { key: 'work-name', label: screenTitle, fontSize: 16, anchor: 'start', ...tableCellLeft(70, 169.571, 199.571) },
    { key: 'date', label: '26.26.03 수', fontSize: 16, anchor: 'middle', ...tableCellCenter(235, 169.571, 345, 199.571) },
    { key: 'location-label', label: '위  치', fontSize: 16, anchor: 'middle', ...tableCellCenter(15, 199.571, 70, 229.571) },
    { key: 'location-input', label: '입력', fontSize: 16, anchor: 'start', ...tableCellLeft(70, 199.571, 229.571) },
    { key: 'symbol-label', label: '부  호', fontSize: 16, anchor: 'middle', ...tableCellCenter(15, 229.571, 70, 259.571) },
    { key: 'symbol-input', label: '입력', fontSize: 16, anchor: 'start', ...tableCellLeft(70, 229.571, 259.571) },
    { key: 'long-label', label: '장  변', fontSize: 16, anchor: 'middle', ...tableCellCenter(15, 259.571, 70, 289.571) },
    { key: 'long-input', label: '입력', fontSize: 16, anchor: 'start', ...tableCellLeft(70, 259.571, 289.571) },
    { key: 'short-label', label: '단  변', fontSize: 16, anchor: 'middle', ...tableCellCenter(15, 289.571, 70, 319.571) },
    { key: 'short-input', label: '입력', fontSize: 16, anchor: 'start', ...tableCellLeft(70, 289.571, 319.571) },
  ];
}

function getWallRebarTableTexts(screenTitle: string): TableCellText[] {
  return [
    { key: 'site-label', label: '현장명', fontSize: 16, anchor: 'middle', ...wallCellCenter(15, 139.571, 70, 169.571) },
    { key: 'site-input', label: '입력', fontSize: 16, anchor: 'start', ...wallCellLeft(70, 139.571, 169.571) },
    { key: 'work-label', label: '공  종', fontSize: 16, anchor: 'middle', ...wallCellCenter(15, 169.571, 70, 194.571) },
    { key: 'work-name', label: screenTitle, fontSize: 16, anchor: 'start', ...wallCellLeft(70, 169.571, 194.571) },
    { key: 'date', label: '26.26.03 수', fontSize: 16, anchor: 'middle', ...wallCellCenter(235, 169.571, 345, 194.571) },
    { key: 'location-label', label: '위  치', fontSize: 16, anchor: 'middle', ...wallCellCenter(15, 194.571, 70, 219.571) },
    { key: 'location-input', label: '입력', fontSize: 16, anchor: 'start', ...wallCellLeft(70, 194.571, 219.571) },
    { key: 'symbol-label', label: '부  호', fontSize: 16, anchor: 'middle', ...wallCellCenter(15, 219.571, 70, 244.571) },
    { key: 'symbol-input', label: '입력', fontSize: 16, anchor: 'start', ...wallCellLeft(70, 219.571, 244.571) },
    { key: 'vertical-label', label: '수직근', fontSize: 16, anchor: 'middle', ...wallCellCenter(15, 244.571, 70, 269.571) },
    { key: 'vertical-input', label: '입력', fontSize: 16, anchor: 'start', ...wallCellLeft(70, 244.571, 269.571) },
    { key: 'horizontal-label', label: '수평근', fontSize: 16, anchor: 'middle', ...wallCellCenter(15, 269.571, 70, 294.571) },
    { key: 'horizontal-input', label: '입력', fontSize: 16, anchor: 'start', ...wallCellLeft(70, 269.571, 294.571) },
    { key: 'reinforcing-label', label: '보강근', fontSize: 16, anchor: 'middle', ...wallCellCenter(15, 294.571, 70, 319.571) },
    { key: 'reinforcing-input', label: '입력', fontSize: 16, anchor: 'start', ...wallCellLeft(70, 294.571, 319.571) },
  ];
}

function getColumnTypeRebarTableTexts(screenTitle: string, labels: { main: string; second: string; third: string }): TableCellText[] {
  return [
    { key: 'site-label', label: '현장명', fontSize: 16, anchor: 'middle', ...wallCellCenter(15, 139.571, 70, 169.571) },
    { key: 'site-input', label: '입력', fontSize: 16, anchor: 'start', ...wallCellLeft(70, 139.571, 169.571) },
    { key: 'work-label', label: '공  종', fontSize: 16, anchor: 'middle', ...wallCellCenter(15, 169.571, 70, 194.571) },
    { key: 'work-name', label: screenTitle, fontSize: 16, anchor: 'start', ...wallCellLeft(70, 169.571, 194.571) },
    { key: 'date', label: '26.26.03 수', fontSize: 16, anchor: 'middle', ...wallCellCenter(235, 169.571, 345, 194.571) },
    { key: 'location-label', label: '위  치', fontSize: 16, anchor: 'middle', ...wallCellCenter(15, 194.571, 70, 219.571) },
    { key: 'location-input', label: '입력', fontSize: 16, anchor: 'start', ...wallCellLeft(70, 194.571, 219.571) },
    { key: 'symbol-label', label: '부  호', fontSize: 16, anchor: 'middle', ...wallCellCenter(15, 219.571, 70, 244.571) },
    { key: 'symbol-input-a', label: '입력', fontSize: 16, anchor: 'start', ...wallCellLeft(70, 219.571, 244.571) },
    { key: 'symbol-spec', label: '규격', fontSize: 16, anchor: 'middle', ...wallCellCenter(SYMBOL_SPEC_X, 219.571, SYMBOL_SECOND_INPUT_X, 244.571) },
    { key: 'symbol-input-b', label: '입력', fontSize: 16, anchor: 'middle', ...wallCellCenter(SYMBOL_SECOND_INPUT_X, 219.571, 345, 244.571) },
    { key: 'main-label', label: labels.main, fontSize: 16, anchor: 'middle', ...wallCellCenter(15, 244.571, 70, 269.571) },
    { key: 'main-input', label: '입력', fontSize: 16, anchor: 'start', ...wallCellLeft(70, 244.571, 269.571) },
    { key: 'second-label', label: labels.second, fontSize: 16, anchor: 'middle', ...wallCellCenter(15, 269.571, 70, 294.571) },
    { key: 'second-input', label: '입력', fontSize: 16, anchor: 'start', ...wallCellLeft(70, 269.571, 294.571) },
    { key: 'third-label', label: labels.third, fontSize: 16, anchor: 'middle', ...wallCellCenter(15, 294.571, 70, 319.571) },
    { key: 'third-input', label: '입력', fontSize: 16, anchor: 'start', ...wallCellLeft(70, 294.571, 319.571) },
  ];
}

function getQualityTableTexts(screenTitle: string, screenKey: DocumentScreenKey): TableCellText[] {
  const metricLabels = [
    { key: 'concrete-temp', label: ['콘크리트', '온도(℃)'], left: 15, right: 70 },
    { key: 'air-temp', label: ['대기온도', '(℃)'], left: 70, right: 125 },
    { key: 'slump', label: ['슬럼프', '(mm)'], left: 125, right: 180 },
    { key: 'air-volume', label: ['공기량', '(%)'], left: 180, right: 235 },
    { key: 'chloride', label: ['염화물', '(kg/m3)'], left: 235, right: 290 },
    { key: 'unit-water', label: ['단위수량', '(kg/m3)'], left: 290, right: 345 },
  ];

  return [
    { key: 'site-label', label: '현장명', fontSize: 16, anchor: 'middle', ...tableCellCenter(15, 139.571, 70, 169.571) },
    { key: 'site-input', label: '입력', fontSize: 16, anchor: 'start', ...tableCellLeft(70, 139.571, 169.571) },
    { key: 'work-label', label: '공  종', fontSize: 16, anchor: 'middle', ...tableCellCenter(15, 169.571, 70, 199.571) },
    { key: 'work-name', label: screenTitle, fontSize: 16, anchor: 'start', ...tableCellLeft(70, 169.571, 199.571) },
    { key: 'date', label: '26.26.03 수', fontSize: 16, anchor: 'middle', ...tableCellCenter(235, 169.571, 345, 199.571) },
    { key: 'spec-label', label: '규  격', fontSize: 16, anchor: 'middle', ...tableCellCenter(15, 199.571, 70, 229.571) },
    { key: 'spec-input', label: '입력', fontSize: 16, anchor: 'middle', ...tableCellCenter(70, 199.571, 235, 229.571) },
    {
      key: 'count-input',
      label: '입력',
      fontSize: 16,
      anchor: screenKey === 'quality' ? 'end' : 'middle',
      ...(screenKey === 'quality'
        ? tableCellRight(290, 199.571, 229.571)
        : tableCellCenter(235, 199.571, 290, 229.571)),
    },
    {
      key: 'count-unit',
      label: '회',
      fontSize: 16,
      anchor: 'start',
      ...tableCellLeft(290, 199.571, 229.571),
    },
    ...metricLabels.map(({ key, label, left, right }) => ({
      key,
      label,
      fontSize: 12,
      anchor: 'middle' as const,
      ...tableCellCenter(left, 229.571, right, 259.571),
    })),
    ...[15, 70, 125, 180, 235, 290].map((left, index) => ({
      key: `metric-input-${index}`,
      label: '입력',
      fontSize: 16,
      anchor: 'middle' as const,
      ...tableCellCenter(left, 259.571, left + 55, 289.571),
    })),
    { key: 'company-label', label: '회사명', fontSize: 16, anchor: 'middle', ...tableCellCenter(15, 289.571, 70, 319.571) },
    { key: 'company-input', label: '입력', fontSize: 16, anchor: 'start', ...tableCellLeft(70, 289.571, 319.571) },
  ];
}

function getDocumentTableTexts(screenTitle: string, screenKey: DocumentScreenKey): TableCellText[] {
  if (screenKey === 'foundationRebar') {
    return getFoundationRebarTableTexts(screenTitle);
  }

  if (screenKey === 'foundationSlabRebar') {
    return getFoundationSlabRebarTableTexts(screenTitle);
  }

  if (screenKey === 'wallRebar') {
    return getWallRebarTableTexts(screenTitle);
  }

  if (screenKey === 'columnRebar') {
    return getColumnTypeRebarTableTexts(screenTitle, {
      main: '주철근',
      second: '띠철근',
      third: '보조근',
    });
  }

  if (screenKey === 'beamRebar') {
    return getColumnTypeRebarTableTexts(screenTitle, {
      main: '상부근',
      second: '하부근',
      third: '전단근',
    });
  }

  return getQualityTableTexts(screenTitle, screenKey);
}
const tablePolylines = [
  { points: [[15, 139.571], [345, 139.571], [345, 319.571], [15, 319.571]] },
  { points: [[15, 139.571], [70, 139.571], [70, 169.571], [15, 169.571]] },
];

const tableLines = [
  { x1: 15, y1: 319.571, x2: 345, y2: 319.571 },
  { x1: 15, y1: 289.571, x2: 345, y2: 289.571 },
  { x1: 345, y1: 319.571, x2: 345, y2: 139.571 },
  { x1: 345, y1: 139.571, x2: 15, y2: 139.571 },
  { x1: 345, y1: 169.571, x2: 15, y2: 169.571 },
  { x1: 345, y1: 199.571, x2: 15, y2: 199.571 },
  { x1: 345, y1: 229.571, x2: 15, y2: 229.571 },
  { x1: 345, y1: 259.571, x2: 15, y2: 259.571 },
  { x1: 15, y1: 139.571, x2: 15, y2: 319.571 },
  { x1: 290, y1: 229.571, x2: 290, y2: 289.571 },
  { x1: 235, y1: 199.571, x2: 235, y2: 289.571 },
  { x1: 180, y1: 229.571, x2: 180, y2: 289.571 },
  { x1: 125, y1: 229.571, x2: 125, y2: 289.571 },
  { x1: 70, y1: 139.571, x2: 70, y2: 319.571 },
  { x1: 235, y1: 169.571, x2: 235, y2: 199.571 },
];

const tableTexts: TableText[] = [
  { x: 23.552, y: 219.726, size: 10.285, rotate: 0, text: '규  격' },
  { x: 23.552, y: 191.702, size: 10.285, rotate: 0, text: '공  종' },
  { x: 21.485, y: 159.859, size: 10.285, rotate: 0, text: '현장명' },
  { x: 21.81, y: 309.869, size: 10.285, rotate: 0, text: '회사명' },
  { x: 45.099, y: 255.26, size: 7.763, rotate: 0, text: '(℃)' },
  { x: 21.421, y: 241.244, size: 7.763, rotate: 0, text: '콘크리트' },
  { x: 77.185, y: 241.244, size: 7.763, rotate: 0, text: '대기온도' },
  { x: 89.31, y: 255.26, size: 7.763, rotate: 0, text: '(℃)' },
  { x: 134.736, y: 241.069, size: 7.763, rotate: 0, text: '슬럼프' },
  { x: 137.498, y: 255.085, size: 7.763, rotate: 0, text: '(mm)' },
  { x: 190.87, y: 241.069, size: 7.763, rotate: 0, text: '공기량' },
  { x: 196.819, y: 255.39, size: 7.763, rotate: 0, text: '(%)' },
  { x: 246.867, y: 241.069, size: 7.763, rotate: 0, text: '염화물' },
  { x: 241.141, y: 255.39, size: 7.763, rotate: 0, text: '(kg/m3)' },
  { x: 296.185, y: 241.069, size: 7.763, rotate: 0, text: '단위수량' },
  { x: 297.414, y: 255.39, size: 7.763, rotate: 0, text: '(kg/m3)' },
  { x: 72.568, y: 190.347, size: 10.285, rotate: 0, text: '콘크리트 품질시험' },
  { x: 22.048, y: 255.373, size: 7.763, rotate: 0, text: '온도' },
  { x: 252.908, y: 189.32, size: 10.285, rotate: 0, text: '26.26.03 수' },
  { x: 293.91, y: 219.565, size: 10.285, rotate: 0, text: '회' },
];

function CapsuleButton({
  label,
  x,
  y,
  width,
  height,
  radius,
  onPress,
}: {
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
  radius?: number;
  onPress?: () => void;
}) {
  return (
    <G onPress={onPress}>
      <CapsuleRect x={x} y={y} width={width} height={height} radius={radius} />
      <SvgText
        x={x + width / 2}
        y={y + height / 2}
        fill="#000000"
        fontSize={16}
        fontWeight="700"
        textAnchor="middle"
        alignmentBaseline="central">
        {label}
      </SvgText>
    </G>
  );
}

function CapsuleGradients() {
  return (
    <Defs>
      <LinearGradient id={CAPSULE_FILL_GRADIENT_ID} x1="0" y1="0" x2="0" y2="1">
        <Stop offset="0" stopColor="#ffffff" stopOpacity="1" />
        <Stop offset="1" stopColor="#999999" stopOpacity="1" />
      </LinearGradient>
      <LinearGradient id={CAPSULE_STROKE_GRADIENT_ID} x1="0" y1="0" x2="0" y2="1">
        <Stop offset="0" stopColor="#ffffff" stopOpacity="1" />
        <Stop offset="1" stopColor="#999999" stopOpacity="1" />
      </LinearGradient>
    </Defs>
  );
}

function CapsuleRect({
  x,
  y,
  width,
  height,
  radius,
}: {
  x: number;
  y: number;
  width: number;
  height: number;
  radius?: number;
}) {
  return (
    <>
      <CapsuleGradients />
      <Rect
        x={x}
        y={y}
        width={width}
        height={height}
        rx={radius ?? height / 2}
        ry={radius ?? height / 2}
        fill={CAPSULE_FILL}
        stroke={CAPSULE_STROKE}
        strokeWidth={CAPSULE_STROKE_WIDTH}
      />
    </>
  );
}

function moveTableX(x: number) {
  return x + DOCUMENT_TABLE_OFFSET.x;
}

function moveTableY(y: number) {
  return y + DOCUMENT_TABLE_OFFSET.y;
}

function cellCenter(left: number, top: number, right: number, bottom: number) {
  return {
    x: moveTableX((left + right) / 2),
    y: moveTableY((top + bottom) / 2),
  };
}

function getTableTextPlacement(text: TableText) {
  const tableText = text.text;

  if (tableText === '현장명') {
    return { ...cellCenter(15, 139.571, 70, 169.571), anchor: 'middle' as const };
  }

  if (tableText === '공  종') {
    return { ...cellCenter(15, 169.571, 70, 199.571), anchor: 'middle' as const };
  }

  if (tableText === '규  격') {
    return { ...cellCenter(15, 199.571, 70, 229.571), anchor: 'middle' as const };
  }

  if (tableText === '회사명') {
    return { ...cellCenter(15, 289.571, 70, 319.571), anchor: 'middle' as const };
  }

  if (tableText === '콘크리트 품질시험') {
    return { x: moveTableX(76), y: cellCenter(70, 169.571, 235, 199.571).y, anchor: 'start' as const };
  }

  if (tableText === '26.26.03 수') {
    return { ...cellCenter(235, 169.571, 345, 199.571), anchor: 'middle' as const };
  }

  if (tableText === '회') {
    return { x: moveTableX(296), y: cellCenter(290, 199.571, 345, 229.571).y, anchor: 'start' as const };
  }

  const headerTopY = moveTableY(239.571);
  const headerBottomY = moveTableY(252.571);

  if (tableText === '온도') {
    return { x: moveTableX(34), y: headerBottomY, anchor: 'middle' as const };
  }

  if (tableText === '(℃)' && text.x < 70) {
    return { x: moveTableX(53), y: headerBottomY, anchor: 'middle' as const };
  }

  const headerY = text.y < 249 ? headerTopY : headerBottomY;

  if (
    tableText === '콘크리트'
    || tableText === '온도'
    || tableText === '대기온도'
    || tableText === '슬럼프'
    || tableText === '공기량'
    || tableText === '염화물'
    || tableText === '단위수량'
    || tableText.startsWith('(')
  ) {
    const centers = [42.5, 97.5, 152.5, 207.5, 262.5, 317.5];
    const nearestX = centers.reduce((nearest, current) => (
      Math.abs(current - text.x) < Math.abs(nearest - text.x) ? current : nearest
    ), centers[0]);

    return { x: moveTableX(nearestX), y: headerY, anchor: 'middle' as const };
  }

  return { x: moveTableX(text.x), y: moveTableY(text.y), anchor: 'start' as const };
}

function getTableTextSize(text: TableText) {
  if (
    text.text === '콘크리트'
    || text.text === '온도'
    || text.text === '대기온도'
    || text.text === '슬럼프'
    || text.text === '공기량'
    || text.text === '염화물'
    || text.text === '단위수량'
    || text.text.startsWith('(')
  ) {
    return 12;
  }

  return 16;
}

function foundationRebarPhotoTableX(x: number) {
  return FOUNDATION_REBAR_PHOTO_TABLE_LEFT
    + (x - FOUNDATION_REBAR_PHOTO_TABLE_SOURCE_LEFT) * FOUNDATION_REBAR_PHOTO_TABLE_SCALE;
}

function foundationRebarPhotoTableY(y: number) {
  return FOUNDATION_REBAR_PHOTO_TABLE_BOTTOM
    + (y - FOUNDATION_REBAR_PHOTO_TABLE_SOURCE_BOTTOM) * FOUNDATION_REBAR_PHOTO_TABLE_SCALE;
}

function foundationRebarPhotoTableDocumentY(y: number) {
  return foundationRebarPhotoTableY(documentTableY(y, 'foundationRebar'));
}

function isWorkTypeTrianglePolyline(polyline: { points: number[][]; layer: string }) {
  return polyline.layer === '6'
    && polyline.points.length === 3
    && polyline.points.some(([x, y]) => x === 216.669 && y === 192.815)
    && polyline.points.some(([x, y]) => x === 225.834 && y === 176.939)
    && polyline.points.some(([x, y]) => x === 207.503 && y === 176.939);
}

function WorkTypeChangeIcon({ screenKey }: { screenKey: DocumentScreenKey }) {
  const top = documentTableY(169.571, screenKey);
  const bottom = documentTableY(199.571, screenKey);
  const rowHeight = bottom - top;
  const iconSize = Math.min(WORK_TYPE_ICON_MAX_SIZE, rowHeight - 4);

  return (
    <SvgImage
      href={changeIcon}
      x={WORK_TYPE_ICON_RIGHT_X - WORK_TYPE_ICON_RIGHT_PADDING - iconSize}
      y={top + (rowHeight - iconSize) / 2}
      width={iconSize}
      height={iconSize}
      preserveAspectRatio="xMidYMid meet"
    />
  );
}

function FoundationRebarPhotoDocumentTable() {
  const photoTablePolylines = foundationRebarPolylines.filter((polyline) => (
    polyline.layer === '6' && !isWorkTypeTrianglePolyline(polyline)
  ));
  const photoTableLines = getDocumentLines('foundationRebar', foundationRebarLines);
  const photoTableTexts = getFoundationRebarTableTexts(foundationRebarScreenTitle);

  return (
    <G>
      {photoTablePolylines.map((polyline, index) => (
        <Polygon
          key={`foundation-rebar-photo-polyline-${index}`}
          points={polyline.points
            .map(([x, y]) => `${foundationRebarPhotoTableX(x)},${foundationRebarPhotoTableDocumentY(y)}`)
            .join(' ')}
          fill="none"
          stroke="#000000"
          strokeWidth={1}
        />
      ))}

      {photoTableLines.map((line, index) => (
        <Line
          key={`foundation-rebar-photo-line-${index}`}
          x1={foundationRebarPhotoTableX(line.x1)}
          y1={foundationRebarPhotoTableDocumentY(line.y1)}
          x2={foundationRebarPhotoTableX(line.x2)}
          y2={foundationRebarPhotoTableDocumentY(line.y2)}
          stroke="#000000"
          strokeWidth={1}
        />
      ))}

      {photoTableTexts.map((text) => (
        <SvgText
          key={`foundation-rebar-photo-text-${text.key}`}
          x={foundationRebarPhotoTableX(text.x)}
          y={foundationRebarPhotoTableY(text.y)}
          fill={getTextFill(text.label)}
          fontSize={text.fontSize * FOUNDATION_REBAR_PHOTO_TABLE_SCALE}
          fontWeight="700"
          textAnchor={text.anchor}
          alignmentBaseline="central">
          {text.label}
        </SvgText>
      ))}
    </G>
  );
}

function foundationSlabRebarPhotoTableX(x: number) {
  return FOUNDATION_SLAB_REBAR_PHOTO_TABLE_LEFT
    + (x - FOUNDATION_SLAB_REBAR_PHOTO_TABLE_SOURCE_LEFT) * FOUNDATION_SLAB_REBAR_PHOTO_TABLE_SCALE;
}

function foundationSlabRebarPhotoTableY(y: number) {
  return FOUNDATION_SLAB_REBAR_PHOTO_TABLE_BOTTOM
    + (y - FOUNDATION_SLAB_REBAR_PHOTO_TABLE_SOURCE_BOTTOM) * FOUNDATION_SLAB_REBAR_PHOTO_TABLE_SCALE;
}

function foundationSlabRebarPhotoTableDocumentY(y: number) {
  return foundationSlabRebarPhotoTableY(documentTableY(y, 'foundationSlabRebar'));
}

function FoundationSlabRebarPhotoDocumentTable() {
  const photoTablePolylines = foundationSlabRebarPolylines.filter((polyline) => (
    polyline.layer === '6' && !isWorkTypeTrianglePolyline(polyline)
  ));
  const photoTableLines = getDocumentLines('foundationSlabRebar', foundationSlabRebarLines);
  const photoTableTexts = getFoundationSlabRebarTableTexts(foundationSlabRebarScreenTitle);

  return (
    <G>
      {photoTablePolylines.map((polyline, index) => (
        <Polygon
          key={`foundation-slab-rebar-photo-polyline-${index}`}
          points={polyline.points
            .map(([x, y]) => `${foundationSlabRebarPhotoTableX(x)},${foundationSlabRebarPhotoTableDocumentY(y)}`)
            .join(' ')}
          fill="none"
          stroke="#000000"
          strokeWidth={1}
        />
      ))}

      {photoTableLines.map((line, index) => (
        <Line
          key={`foundation-slab-rebar-photo-line-${index}`}
          x1={foundationSlabRebarPhotoTableX(line.x1)}
          y1={foundationSlabRebarPhotoTableDocumentY(line.y1)}
          x2={foundationSlabRebarPhotoTableX(line.x2)}
          y2={foundationSlabRebarPhotoTableDocumentY(line.y2)}
          stroke="#000000"
          strokeWidth={1}
        />
      ))}

      {photoTableTexts.map((text) => (
        <SvgText
          key={`foundation-slab-rebar-photo-text-${text.key}`}
          x={foundationSlabRebarPhotoTableX(text.x)}
          y={foundationSlabRebarPhotoTableY(text.y)}
          fill={getTextFill(text.label)}
          fontSize={text.fontSize * FOUNDATION_SLAB_REBAR_PHOTO_TABLE_SCALE}
          fontWeight="700"
          textAnchor={text.anchor}
          alignmentBaseline="central">
          {text.label}
        </SvgText>
      ))}
    </G>
  );
}

function wallRebarPhotoTableX(x: number) {
  return WALL_REBAR_PHOTO_TABLE_LEFT
    + (x - WALL_REBAR_PHOTO_TABLE_SOURCE_LEFT) * WALL_REBAR_PHOTO_TABLE_SCALE;
}

function wallRebarPhotoTableY(y: number) {
  return WALL_REBAR_PHOTO_TABLE_BOTTOM
    + (y - WALL_REBAR_PHOTO_TABLE_SOURCE_BOTTOM) * WALL_REBAR_PHOTO_TABLE_SCALE;
}

function wallRebarPhotoTableDocumentY(y: number) {
  return wallRebarPhotoTableY(documentTableY(y, 'wallRebar'));
}

function WallRebarPhotoDocumentTable() {
  const photoTablePolylines = wallRebarPolylines.filter((polyline) => (
    polyline.layer === '6' && !isWorkTypeTrianglePolyline(polyline)
  ));
  const photoTableLines = getDocumentLines('wallRebar', wallRebarLines);
  const photoTableTexts = getWallRebarTableTexts(wallRebarScreenTitle);
  const reinforcingTop = documentY(WALL_REBAR_HORIZONTAL_SPLIT_Y);
  const reinforcingBottom = documentY(319.571);

  return (
    <G>
      {photoTablePolylines.map((polyline, index) => (
        <Polygon
          key={`wall-rebar-photo-polyline-${index}`}
          points={polyline.points
            .map(([x, y]) => `${wallRebarPhotoTableX(x)},${wallRebarPhotoTableDocumentY(y)}`)
            .join(' ')}
          fill="none"
          stroke="#000000"
          strokeWidth={1}
        />
      ))}

      {photoTableLines.map((line, index) => (
        <Line
          key={`wall-rebar-photo-line-${index}`}
          x1={wallRebarPhotoTableX(line.x1)}
          y1={wallRebarPhotoTableDocumentY(line.y1)}
          x2={wallRebarPhotoTableX(line.x2)}
          y2={wallRebarPhotoTableDocumentY(line.y2)}
          stroke="#000000"
          strokeWidth={1}
        />
      ))}

      <Rect
        x={wallRebarPhotoTableX(15)}
        y={wallRebarPhotoTableY(reinforcingTop)}
        width={(70 - 15) * WALL_REBAR_PHOTO_TABLE_SCALE}
        height={(reinforcingBottom - reinforcingTop) * WALL_REBAR_PHOTO_TABLE_SCALE}
        fill="none"
        stroke="#000000"
        strokeWidth={1}
      />
      <Rect
        x={wallRebarPhotoTableX(70)}
        y={wallRebarPhotoTableY(reinforcingTop)}
        width={(345 - 70) * WALL_REBAR_PHOTO_TABLE_SCALE}
        height={(reinforcingBottom - reinforcingTop) * WALL_REBAR_PHOTO_TABLE_SCALE}
        fill="none"
        stroke="#000000"
        strokeWidth={1}
      />

      {photoTableTexts.map((text) => (
        <SvgText
          key={`wall-rebar-photo-text-${text.key}`}
          x={wallRebarPhotoTableX(text.x)}
          y={wallRebarPhotoTableY(text.y)}
          fill={getTextFill(text.label)}
          fontSize={text.fontSize * WALL_REBAR_PHOTO_TABLE_SCALE}
          fontWeight="700"
          textAnchor={text.anchor}
          alignmentBaseline="central">
          {text.label}
        </SvgText>
      ))}
    </G>
  );
}

function columnRebarPhotoTableX(x: number) {
  return COLUMN_REBAR_PHOTO_TABLE_LEFT
    + (x - COLUMN_REBAR_PHOTO_TABLE_SOURCE_LEFT) * COLUMN_REBAR_PHOTO_TABLE_SCALE;
}

function columnRebarPhotoTableY(y: number) {
  return COLUMN_REBAR_PHOTO_TABLE_BOTTOM
    + (y - COLUMN_REBAR_PHOTO_TABLE_SOURCE_BOTTOM) * COLUMN_REBAR_PHOTO_TABLE_SCALE;
}

function columnRebarPhotoTableDocumentY(y: number) {
  return columnRebarPhotoTableY(documentTableY(y, 'columnRebar'));
}

function ColumnRebarPhotoDocumentTable() {
  const photoTablePolylines = columnRebarPolylines.filter((polyline) => (
    polyline.layer === '6' && !isWorkTypeTrianglePolyline(polyline)
  ));
  const photoTableLines = getDocumentLines('columnRebar', columnRebarLines);
  const photoTableTexts = getColumnTypeRebarTableTexts(columnRebarScreenTitle, {
    main: '주철근',
    second: '띠철근',
    third: '보조근',
  });
  const bottomRowTop = documentY(294.571);
  const bottomRowBottom = documentY(319.571);

  return (
    <G>
      {photoTablePolylines.map((polyline, index) => (
        <Polygon
          key={`column-rebar-photo-polyline-${index}`}
          points={polyline.points
            .map(([x, y]) => `${columnRebarPhotoTableX(x)},${columnRebarPhotoTableDocumentY(y)}`)
            .join(' ')}
          fill="none"
          stroke="#000000"
          strokeWidth={1}
        />
      ))}

      {photoTableLines.map((line, index) => (
        <Line
          key={`column-rebar-photo-line-${index}`}
          x1={columnRebarPhotoTableX(line.x1)}
          y1={columnRebarPhotoTableDocumentY(line.y1)}
          x2={columnRebarPhotoTableX(line.x2)}
          y2={columnRebarPhotoTableDocumentY(line.y2)}
          stroke="#000000"
          strokeWidth={1}
        />
      ))}

      <Line
        x1={columnRebarPhotoTableX(SYMBOL_SPEC_X)}
        y1={columnRebarPhotoTableY(documentY(219.571))}
        x2={columnRebarPhotoTableX(SYMBOL_SPEC_X)}
        y2={columnRebarPhotoTableY(documentY(244.571))}
        stroke="#000000"
        strokeWidth={1}
      />
      <Line
        x1={columnRebarPhotoTableX(SYMBOL_SECOND_INPUT_X)}
        y1={columnRebarPhotoTableY(documentY(219.571))}
        x2={columnRebarPhotoTableX(SYMBOL_SECOND_INPUT_X)}
        y2={columnRebarPhotoTableY(documentY(244.571))}
        stroke="#000000"
        strokeWidth={1}
      />
      <Rect
        x={columnRebarPhotoTableX(15)}
        y={columnRebarPhotoTableY(bottomRowTop)}
        width={(70 - 15) * COLUMN_REBAR_PHOTO_TABLE_SCALE}
        height={(bottomRowBottom - bottomRowTop) * COLUMN_REBAR_PHOTO_TABLE_SCALE}
        fill="none"
        stroke="#000000"
        strokeWidth={1}
      />
      <Rect
        x={columnRebarPhotoTableX(70)}
        y={columnRebarPhotoTableY(bottomRowTop)}
        width={(345 - 70) * COLUMN_REBAR_PHOTO_TABLE_SCALE}
        height={(bottomRowBottom - bottomRowTop) * COLUMN_REBAR_PHOTO_TABLE_SCALE}
        fill="none"
        stroke="#000000"
        strokeWidth={1}
      />

      {photoTableTexts.map((text) => (
        <SvgText
          key={`column-rebar-photo-text-${text.key}`}
          x={columnRebarPhotoTableX(text.x)}
          y={columnRebarPhotoTableY(text.y)}
          fill={getTextFill(text.label)}
          fontSize={text.fontSize * COLUMN_REBAR_PHOTO_TABLE_SCALE}
          fontWeight="700"
          textAnchor={text.anchor}
          alignmentBaseline="central">
          {text.label}
        </SvgText>
      ))}
    </G>
  );
}

function beamRebarPhotoTableX(x: number) {
  return BEAM_REBAR_PHOTO_TABLE_LEFT
    + (x - BEAM_REBAR_PHOTO_TABLE_SOURCE_LEFT) * BEAM_REBAR_PHOTO_TABLE_SCALE;
}

function beamRebarPhotoTableY(y: number) {
  return BEAM_REBAR_PHOTO_TABLE_BOTTOM
    + (y - BEAM_REBAR_PHOTO_TABLE_SOURCE_BOTTOM) * BEAM_REBAR_PHOTO_TABLE_SCALE;
}

function beamRebarPhotoTableDocumentY(y: number) {
  return beamRebarPhotoTableY(documentTableY(y, 'beamRebar'));
}

function BeamRebarPhotoDocumentTable() {
  const photoTablePolylines = beamRebarPolylines.filter((polyline) => (
    polyline.layer === '6' && !isWorkTypeTrianglePolyline(polyline)
  ));
  const photoTableLines = getDocumentLines('beamRebar', beamRebarLines);
  const photoTableTexts = getColumnTypeRebarTableTexts(beamRebarScreenTitle, {
    main: '상부근',
    second: '하부근',
    third: '전단근',
  });
  const bottomRowTop = documentY(294.571);
  const bottomRowBottom = documentY(319.571);

  return (
    <G>
      {photoTablePolylines.map((polyline, index) => (
        <Polygon
          key={`beam-rebar-photo-polyline-${index}`}
          points={polyline.points
            .map(([x, y]) => `${beamRebarPhotoTableX(x)},${beamRebarPhotoTableDocumentY(y)}`)
            .join(' ')}
          fill="none"
          stroke="#000000"
          strokeWidth={1}
        />
      ))}

      {photoTableLines.map((line, index) => (
        <Line
          key={`beam-rebar-photo-line-${index}`}
          x1={beamRebarPhotoTableX(line.x1)}
          y1={beamRebarPhotoTableDocumentY(line.y1)}
          x2={beamRebarPhotoTableX(line.x2)}
          y2={beamRebarPhotoTableDocumentY(line.y2)}
          stroke="#000000"
          strokeWidth={1}
        />
      ))}

      <Line
        x1={beamRebarPhotoTableX(SYMBOL_SPEC_X)}
        y1={beamRebarPhotoTableY(documentY(219.571))}
        x2={beamRebarPhotoTableX(SYMBOL_SPEC_X)}
        y2={beamRebarPhotoTableY(documentY(244.571))}
        stroke="#000000"
        strokeWidth={1}
      />
      <Line
        x1={beamRebarPhotoTableX(SYMBOL_SECOND_INPUT_X)}
        y1={beamRebarPhotoTableY(documentY(219.571))}
        x2={beamRebarPhotoTableX(SYMBOL_SECOND_INPUT_X)}
        y2={beamRebarPhotoTableY(documentY(244.571))}
        stroke="#000000"
        strokeWidth={1}
      />
      <Rect
        x={beamRebarPhotoTableX(15)}
        y={beamRebarPhotoTableY(bottomRowTop)}
        width={(70 - 15) * BEAM_REBAR_PHOTO_TABLE_SCALE}
        height={(bottomRowBottom - bottomRowTop) * BEAM_REBAR_PHOTO_TABLE_SCALE}
        fill="none"
        stroke="#000000"
        strokeWidth={1}
      />
      <Rect
        x={beamRebarPhotoTableX(70)}
        y={beamRebarPhotoTableY(bottomRowTop)}
        width={(345 - 70) * BEAM_REBAR_PHOTO_TABLE_SCALE}
        height={(bottomRowBottom - bottomRowTop) * BEAM_REBAR_PHOTO_TABLE_SCALE}
        fill="none"
        stroke="#000000"
        strokeWidth={1}
      />

      {photoTableTexts.map((text) => (
        <SvgText
          key={`beam-rebar-photo-text-${text.key}`}
          x={beamRebarPhotoTableX(text.x)}
          y={beamRebarPhotoTableY(text.y)}
          fill={getTextFill(text.label)}
          fontSize={text.fontSize * BEAM_REBAR_PHOTO_TABLE_SCALE}
          fontWeight="700"
          textAnchor={text.anchor}
          alignmentBaseline="central">
          {text.label}
        </SvgText>
      ))}
    </G>
  );
}

export default function App() {
  const [activeScreen, setActiveScreen] = useState<ActiveScreenKey>(INITIAL_SCREEN);
  const [lastDocumentScreen, setLastDocumentScreen] = useState<DocumentScreenKey>(AFTER_LOADING_SCREEN);
  const [selectedInputField, setSelectedInputField] = useState<{
    screenKey: DocumentScreenKey;
    fieldKey: BoardFieldKey;
  } | null>(null);
  const [draftValuesByScreen, setDraftValuesByScreen] = useState<Partial<Record<DocumentScreenKey, BoardDraftValues>>>({});
  const [recentRecords, setRecentRecords] = useState<RecentRecord[]>([]);
  const [recentRecordSelectionMode, setRecentRecordSelectionMode] = useState(false);
  const [selectedRecentRecordIds, setSelectedRecentRecordIds] = useState<number[]>([]);
  const [symbolRecords, setSymbolRecords] = useState<SymbolRecord[]>([]);
  const [symbolRecordSelectionMode, setSymbolRecordSelectionMode] = useState(false);
  const [selectedSymbolRecordIds, setSelectedSymbolRecordIds] = useState<number[]>([]);
  const [inputValue, setInputValue] = useState('');
  const { width, height } = useWindowDimensions();

  useEffect(() => {
    if (activeScreen !== 'loading') {
      return undefined;
    }

    let isMounted = true;
    const minimumLoading = new Promise((resolve) => {
      setTimeout(resolve, LOADING_MIN_DURATION_MS);
    });

    Promise.all([minimumLoading, initializeAppDatabase()])
      .catch((error: unknown) => {
        console.error('Failed to initialize app database.', error);
      })
      .finally(() => {
        if (isMounted) {
          setActiveScreen(AFTER_LOADING_SCREEN);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [activeScreen]);

  const qualityScale = width / BOARD_WIDTH;
  const scale = Math.min(width / BOARD_WIDTH, height / BOARD_HEIGHT);
  const activeDocumentScreen = isDocumentScreenKey(activeScreen) ? activeScreen : undefined;
  const documentScreen = activeDocumentScreen ? DOCUMENT_SCREENS[activeDocumentScreen] : undefined;
  const documentLines = activeDocumentScreen && documentScreen
    ? getDocumentLines(activeDocumentScreen, documentScreen.lines)
    : [];

  useEffect(() => {
    if (!activeDocumentScreen) {
      return undefined;
    }

    let isMounted = true;

    loadBoardDraft(activeDocumentScreen)
      .then((draft) => {
        if (isMounted) {
          setDraftValuesByScreen((previous) => ({
            ...previous,
            [activeDocumentScreen]: draft.values,
          }));
        }
      })
      .catch((error: unknown) => {
        console.error('Failed to load board draft.', error);
      });

    return () => {
      isMounted = false;
    };
  }, [activeDocumentScreen]);

  useEffect(() => {
    if (activeScreen !== 'recentRecords') {
      setRecentRecordSelectionMode(false);
      setSelectedRecentRecordIds([]);
      return undefined;
    }

    let isMounted = true;

    loadRecentRecords(lastDocumentScreen)
      .then((records) => {
        if (isMounted) {
          setRecentRecords(records);
          setSelectedRecentRecordIds([]);
        }
      })
      .catch((error: unknown) => {
        console.error('Failed to load recent records.', error);
      });

    return () => {
      isMounted = false;
    };
  }, [activeScreen, lastDocumentScreen]);

  useEffect(() => {
    if (activeScreen !== 'symbolList') {
      setSymbolRecordSelectionMode(false);
      setSelectedSymbolRecordIds([]);
      return undefined;
    }

    let isMounted = true;

    loadSymbolRecords(lastDocumentScreen)
      .then((records) => {
        if (isMounted) {
          setSymbolRecords(records);
          setSelectedSymbolRecordIds([]);
        }
      })
      .catch((error: unknown) => {
        console.error('Failed to load symbol records.', error);
      });

    return () => {
      isMounted = false;
    };
  }, [activeScreen, lastDocumentScreen]);


  const goHome = () => setActiveScreen(lastDocumentScreen);
  const openScreenFromDocument = (screenKey: ActiveScreenKey) => {
    if (activeDocumentScreen) {
      setLastDocumentScreen(activeDocumentScreen);
    }
    setActiveScreen(screenKey);
  };
  const openPhotoScreen = (screenKey: DocumentScreenKey) => {
    setLastDocumentScreen(screenKey);
    setActiveScreen(PHOTO_SCREEN_BY_DOCUMENT[screenKey]);
  };
  const selectDocumentInputField = (screenKey: DocumentScreenKey, fieldKey: BoardFieldKey) => {
    setSelectedInputField({ screenKey, fieldKey });
    setInputValue(draftValuesByScreen[screenKey]?.[fieldKey] ?? '');
    void loadBoardDraft(screenKey)
      .then((draft) => {
        setDraftValuesByScreen((previous) => ({
          ...previous,
          [screenKey]: draft.values,
        }));
        setInputValue(draft.values[fieldKey] ?? '');
        return saveBoardDraft(screenKey, draft.values, fieldKey);
      })
      .catch((error: unknown) => {
        console.error('Failed to select document input field.', error);
      });
  };
  const closeInputEditor = () => {
    setSelectedInputField(null);
    setInputValue('');
  };
  const saveSelectedInputValue = () => {
    if (!selectedInputField) {
      return;
    }

    const { screenKey, fieldKey } = selectedInputField;
    const nextValue = inputValue.trim();

    setDraftValuesByScreen((previous) => ({
      ...previous,
      [screenKey]: {
        ...previous[screenKey],
        [fieldKey]: nextValue,
      },
    }));

    void updateBoardDraftValue(screenKey, fieldKey, nextValue)
      .then(() => saveRecentRecord(screenKey, fieldKey, nextValue))
      .catch((error: unknown) => {
        console.error('Failed to save document input value.', error);
      });

    closeInputEditor();
  };
  const toggleRecentRecordSelectionMode = () => {
    setRecentRecordSelectionMode((previous) => {
      if (previous) {
        setSelectedRecentRecordIds([]);
      }
      return !previous;
    });
  };
  const toggleRecentRecordSelection = (recordId: number) => {
    if (!recentRecordSelectionMode) {
      return;
    }

    setSelectedRecentRecordIds((previous) => (
      previous.includes(recordId)
        ? previous.filter((selectedId) => selectedId !== recordId)
        : [...previous, recordId]
    ));
  };
  const applyRecentRecord = (record: RecentRecord) => {
    if (recentRecordSelectionMode) {
      toggleRecentRecordSelection(record.id);
      return;
    }

    setDraftValuesByScreen((previous) => ({
      ...previous,
      [record.boardKey]: {
        ...previous[record.boardKey],
        [record.fieldKey]: record.value,
      },
    }));
    setLastDocumentScreen(record.boardKey);
    setActiveScreen(record.boardKey);

    void updateBoardDraftValue(record.boardKey, record.fieldKey, record.value)
      .then(() => saveRecentRecord(record.boardKey, record.fieldKey, record.value))
      .catch((error: unknown) => {
        console.error('Failed to apply recent record.', error);
      });
  };
  const deleteSelectedRecentRecords = () => {
    if (selectedRecentRecordIds.length === 0) {
      return;
    }

    const idsToDelete = [...selectedRecentRecordIds];

    setRecentRecords((previous) => previous.filter((record) => !idsToDelete.includes(record.id)));
    setSelectedRecentRecordIds([]);

    void deleteRecentRecords(idsToDelete)
      .catch((error: unknown) => {
        console.error('Failed to delete recent records.', error);
      });
  };
  const saveCurrentSymbol = (screenKey: DocumentScreenKey) => {
    const values = draftValuesByScreen[screenKey] ?? {};
    const symbolName = values.symbol?.trim();

    if (!symbolName) {
      return;
    }

    void saveSymbolRecord(screenKey, symbolName, values)
      .catch((error: unknown) => {
        console.error('Failed to save symbol record.', error);
      });
  };
  const toggleSymbolRecordSelectionMode = () => {
    setSymbolRecordSelectionMode((previous) => {
      if (previous) {
        setSelectedSymbolRecordIds([]);
      }
      return !previous;
    });
  };
  const toggleSymbolRecordSelection = (recordId: number) => {
    if (!symbolRecordSelectionMode) {
      return;
    }

    setSelectedSymbolRecordIds((previous) => (
      previous.includes(recordId)
        ? previous.filter((selectedId) => selectedId !== recordId)
        : [...previous, recordId]
    ));
  };
  const applySymbolRecord = (record: SymbolRecord) => {
    if (symbolRecordSelectionMode) {
      toggleSymbolRecordSelection(record.id);
      return;
    }

    setDraftValuesByScreen((previous) => ({
      ...previous,
      [record.boardKey]: record.values,
    }));
    setLastDocumentScreen(record.boardKey);
    setActiveScreen(record.boardKey);

    void saveBoardDraft(record.boardKey, record.values, 'symbol')
      .catch((error: unknown) => {
        console.error('Failed to apply symbol record.', error);
      });
  };
  const deleteSelectedSymbolRecords = () => {
    if (selectedSymbolRecordIds.length === 0) {
      return;
    }

    const idsToDelete = [...selectedSymbolRecordIds];

    setSymbolRecords((previous) => previous.filter((record) => !idsToDelete.includes(record.id)));
    setSelectedSymbolRecordIds([]);

    void deleteSymbolRecords(idsToDelete)
      .catch((error: unknown) => {
        console.error('Failed to delete symbol records.', error);
      });
  };

  if (activeScreen === 'boardSelect') {
    const appShareButton = FOOTER_ACTION_BUTTONS.find((button) => button.key === 'app-share');

    return (
      <View style={styles.qualityScreen}>
        <StatusBar hidden />
        <View style={{ width: BOARD_WIDTH * qualityScale, height: BOARD_HEIGHT * qualityScale }}>
          <Svg
            width="100%"
            height="100%"
            viewBox={`0 0 ${BOARD_WIDTH} ${BOARD_HEIGHT}`}
            preserveAspectRatio="xMidYMid meet">
            <Rect x={0} y={0} width={BOARD_WIDTH} height={BOARD_HEIGHT} fill="#ffffff" />
            <Rect
              x={0}
              y={0}
              width={BOARD_WIDTH}
              height={BOARD_HEIGHT}
              fill="none"
              stroke="#000000"
              strokeWidth={1}
            />
            <Rect
              x={0}
              y={AD_AREA_TOP}
              width={BOARD_WIDTH}
              height={AD_AREA_HEIGHT}
              fill="none"
              stroke="#000000"
              strokeWidth={1}
            />
            <Line
              x1={0}
              y1={BOARD_SELECT_TITLE_AREA_BOTTOM}
              x2={BOARD_WIDTH}
              y2={BOARD_SELECT_TITLE_AREA_BOTTOM}
              stroke="#000000"
              strokeWidth={1}
            />
            <SvgText
              x={BOARD_WIDTH / 2}
              y={BOARD_SELECT_TITLE_CENTER_Y}
              fill="#000000"
              fontSize={22}
              fontWeight="700"
              textAnchor="middle"
              alignmentBaseline="central">
              보드판 선택
            </SvgText>
            <SvgText
              x={18.306}
              y={documentY(66.305)}
              fill="#000000"
              fontSize={7.86}
              textAnchor="start"
              alignmentBaseline="central">
              [광고영역 PLaceholder]
            </SvgText>
            <SvgText
              x={18.306}
              y={documentY(93.885)}
              fill="#000000"
              fontSize={7.86}
              textAnchor="start"
              alignmentBaseline="central">
              Admob banner
            </SvgText>

            {BOARD_SELECT_BUTTONS.map((label, index) => {
              const y = BOARD_SELECT_BUTTON_TOP + index * (BOARD_SELECT_BUTTON_HEIGHT + BOARD_SELECT_BUTTON_GAP);
              const targetScreen = BOARD_SELECT_SCREEN_KEYS[index];

              return (
                <G
                  key={`board-select-button-${label}`}
                  onPress={() => {
                    setLastDocumentScreen(targetScreen);
                    setActiveScreen(targetScreen);
                  }}>
                  <CapsuleRect x={BOARD_SELECT_BUTTON_X} y={y} width={BOARD_SELECT_BUTTON_WIDTH} height={BOARD_SELECT_BUTTON_HEIGHT} radius={BOARD_SELECT_BUTTON_HEIGHT / 2} />
                  <SvgText
                    x={BOARD_SELECT_BUTTON_X + BOARD_SELECT_BUTTON_WIDTH / 2}
                    y={y + BOARD_SELECT_BUTTON_HEIGHT / 2}
                    fill="#000000"
                    fontSize={18}
                    fontWeight="700"
                    textAnchor="middle"
                    alignmentBaseline="central">
                    {label}
                  </SvgText>
                </G>
              );
            })}

            <Line
              x1={0}
              y1={BOARD_SELECT_HOME_DIVIDER_Y}
              x2={BOARD_WIDTH}
              y2={BOARD_SELECT_HOME_DIVIDER_Y}
              stroke="#000000"
              strokeWidth={1}
            />

            {appShareButton ? (
              <G onPress={goHome}>
                <CapsuleRect x={appShareButton.x} y={FOOTER_ACTION_BUTTON_TOP} width={PRIMARY_ACTION_BUTTON_WIDTH} height={PRIMARY_ACTION_BUTTON_HEIGHT} radius={PRIMARY_ACTION_BUTTON_HEIGHT / 2} />
                <SvgText
                  x={appShareButton.x + PRIMARY_ACTION_BUTTON_WIDTH / 2}
                  y={FOOTER_ACTION_BUTTON_TOP + PRIMARY_ACTION_BUTTON_HEIGHT / 2}
                  fill="#000000"
                  fontSize={16}
                  fontWeight="700"
                  textAnchor="middle"
                  alignmentBaseline="central">
                  홈
                </SvgText>
              </G>
            ) : null}
          </Svg>
        </View>
        <Modal
          transparent
          visible={selectedInputField?.screenKey === activeDocumentScreen}
          animationType="fade"
          onRequestClose={closeInputEditor}>
          <View style={styles.inputModalBackdrop}>
            <View style={styles.inputModalCard}>
              <Text style={styles.inputModalTitle}>입력</Text>
              <TextInput
                value={inputValue}
                onChangeText={setInputValue}
                autoFocus
                selectTextOnFocus
                style={styles.inputModalTextInput}
                placeholder="내용을 입력하세요"
                placeholderTextColor="#888888"
              />
              <View style={styles.inputModalActions}>
                <Pressable style={styles.inputModalButton} onPress={closeInputEditor}>
                  <Text style={styles.inputModalButtonText}>취소</Text>
                </Pressable>
                <Pressable style={styles.inputModalButton} onPress={saveSelectedInputValue}>
                  <Text style={styles.inputModalButtonText}>저장</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>
      </View>
    );
  }

  if (activeScreen === 'siteSelect') {
    const appShareButton = FOOTER_ACTION_BUTTONS.find((button) => button.key === 'app-share');

    return (
      <View style={styles.qualityScreen}>
        <StatusBar hidden />
        <View style={{ width: BOARD_WIDTH * qualityScale, height: BOARD_HEIGHT * qualityScale }}>
          <Svg
            width="100%"
            height="100%"
            viewBox={`0 0 ${BOARD_WIDTH} ${BOARD_HEIGHT}`}
            preserveAspectRatio="xMidYMid meet">
            <Rect x={0} y={0} width={BOARD_WIDTH} height={BOARD_HEIGHT} fill="#ffffff" />
            <Rect
              x={0}
              y={0}
              width={BOARD_WIDTH}
              height={BOARD_HEIGHT}
              fill="none"
              stroke="#000000"
              strokeWidth={1}
            />
            <Rect
              x={0}
              y={AD_AREA_TOP}
              width={BOARD_WIDTH}
              height={AD_AREA_HEIGHT}
              fill="none"
              stroke="#000000"
              strokeWidth={1}
            />
            <Line
              x1={0}
              y1={BOARD_SELECT_TITLE_AREA_BOTTOM}
              x2={BOARD_WIDTH}
              y2={BOARD_SELECT_TITLE_AREA_BOTTOM}
              stroke="#000000"
              strokeWidth={1}
            />
            <SvgText
              x={BOARD_WIDTH / 2}
              y={BOARD_SELECT_TITLE_CENTER_Y}
              fill="#000000"
              fontSize={22}
              fontWeight="700"
              textAnchor="middle"
              alignmentBaseline="central">
              현장선택
            </SvgText>
            <SvgText
              x={18.306}
              y={documentY(66.305)}
              fill="#000000"
              fontSize={7.86}
              textAnchor="start"
              alignmentBaseline="central">
              [광고영역 PLaceholder]
            </SvgText>
            <SvgText
              x={18.306}
              y={documentY(93.885)}
              fill="#000000"
              fontSize={7.86}
              textAnchor="start"
              alignmentBaseline="central">
              Admob banner
            </SvgText>
            <G>
              <CapsuleRect x={SITE_SELECT_FILTER_BUTTON.x} y={SITE_SELECT_FILTER_BUTTON.y} width={SITE_SELECT_FILTER_BUTTON.width} height={SITE_SELECT_FILTER_BUTTON.height} radius={SITE_SELECT_FILTER_BUTTON.height / 2} />
              <SvgText
                x={SITE_SELECT_FILTER_BUTTON.x + SITE_SELECT_FILTER_BUTTON.width / 2}
                y={SITE_SELECT_FILTER_BUTTON.y + SITE_SELECT_FILTER_BUTTON.height / 2}
                fill="#000000"
                fontSize={16}
                fontWeight="700"
                textAnchor="middle"
                alignmentBaseline="central">
                전체보기
              </SvgText>
            </G>
            <Line
              x1={0}
              y1={BOARD_SELECT_HOME_DIVIDER_Y}
              x2={BOARD_WIDTH}
              y2={BOARD_SELECT_HOME_DIVIDER_Y}
              stroke="#000000"
              strokeWidth={1}
            />

            {appShareButton ? (
              <G onPress={() => setActiveScreen('album')}>
                <CapsuleRect x={appShareButton.x} y={FOOTER_ACTION_BUTTON_TOP} width={PRIMARY_ACTION_BUTTON_WIDTH} height={PRIMARY_ACTION_BUTTON_HEIGHT} radius={PRIMARY_ACTION_BUTTON_HEIGHT / 2} />
                <SvgText
                  x={appShareButton.x + PRIMARY_ACTION_BUTTON_WIDTH / 2}
                  y={FOOTER_ACTION_BUTTON_TOP + PRIMARY_ACTION_BUTTON_HEIGHT / 2}
                  fill="#000000"
                  fontSize={16}
                  fontWeight="700"
                  textAnchor="middle"
                  alignmentBaseline="central">
                  앨범보기
                </SvgText>
              </G>
            ) : null}
          </Svg>
        </View>
      </View>
    );
  }

  if (activeScreen === 'recentRecords') {
    const appShareButton = FOOTER_ACTION_BUTTONS.find((button) => button.key === 'app-share');

    return (
      <View style={styles.qualityScreen}>
        <StatusBar hidden />
        <View style={{ width: BOARD_WIDTH * qualityScale, height: BOARD_HEIGHT * qualityScale }}>
          <Svg
            width="100%"
            height="100%"
            viewBox={`0 0 ${BOARD_WIDTH} ${BOARD_HEIGHT}`}
            preserveAspectRatio="xMidYMid meet">
            <Rect x={0} y={0} width={BOARD_WIDTH} height={BOARD_HEIGHT} fill="#ffffff" />
            <Rect
              x={0}
              y={0}
              width={BOARD_WIDTH}
              height={BOARD_HEIGHT}
              fill="none"
              stroke="#000000"
              strokeWidth={1}
            />
            <SvgText
              x={BOARD_WIDTH / 2}
              y={TITLE_CENTER_Y}
              fill="#000000"
              fontSize={18}
              fontWeight="700"
              textAnchor="middle"
              alignmentBaseline="central">
              최근기록
            </SvgText>
            <Rect
              x={0}
              y={AD_AREA_TOP}
              width={BOARD_WIDTH}
              height={AD_AREA_HEIGHT}
              fill="none"
              stroke="#000000"
              strokeWidth={1}
            />
            <Line
              x1={0}
              y1={BOARD_SELECT_TITLE_AREA_BOTTOM}
              x2={BOARD_WIDTH}
              y2={BOARD_SELECT_TITLE_AREA_BOTTOM}
              stroke="#000000"
              strokeWidth={1}
            />
            <SvgText
              x={20}
              y={BOARD_SELECT_TITLE_CENTER_Y}
              fill="#000000"
              fontSize={18}
              fontWeight="700"
              textAnchor="start"
              alignmentBaseline="central">
              품목명
            </SvgText>
            <SvgText
              x={BOARD_WIDTH - 20}
              y={BOARD_SELECT_TITLE_CENTER_Y}
              fill="#000000"
              fontSize={18}
              fontWeight="700"
              textAnchor="end"
              alignmentBaseline="central">
              보드판명
            </SvgText>
            <SvgText
              x={18.306}
              y={documentY(66.305)}
              fill="#000000"
              fontSize={7.86}
              textAnchor="start"
              alignmentBaseline="central">
              [광고영역 PLaceholder]
            </SvgText>
            <SvgText
              x={18.306}
              y={documentY(93.885)}
              fill="#000000"
              fontSize={7.86}
              textAnchor="start"
              alignmentBaseline="central">
              Admob banner
            </SvgText>
            <Line
              x1={0}
              y1={BOARD_SELECT_HOME_DIVIDER_Y}
              x2={BOARD_WIDTH}
              y2={BOARD_SELECT_HOME_DIVIDER_Y}
              stroke="#000000"
              strokeWidth={1}
            />

            {recentRecords.slice(0, 12).map((record, index) => {
              const rowY = BOARD_SELECT_TITLE_AREA_BOTTOM + 24 + index * 28;
              const isSelected = selectedRecentRecordIds.includes(record.id);

              return (
                <G
                  key={`recent-record-row-${record.id}`}
                  onPress={() => applyRecentRecord(record)}>
                  <Rect
                    x={12}
                    y={rowY - 13}
                    width={BOARD_WIDTH - 24}
                    height={26}
                    fill={isSelected ? '#E9E9E9' : '#FFFFFF'}
                    opacity={recentRecordSelectionMode ? 1 : 0.01}
                  />
                  {recentRecordSelectionMode ? (
                    <SvgText
                      x={20}
                      y={rowY}
                      fill="#000000"
                      fontSize={14}
                      fontWeight="700"
                      textAnchor="start"
                      alignmentBaseline="central">
                      {isSelected ? '✓' : '□'}
                    </SvgText>
                  ) : null}
                  <SvgText
                    x={recentRecordSelectionMode ? 42 : 20}
                    y={rowY}
                    fill="#000000"
                    fontSize={14}
                    textAnchor="start"
                    alignmentBaseline="central">
                    {`${FIELD_LABELS[record.fieldKey]}: ${record.value}`}
                  </SvgText>
                  <SvgText
                    x={BOARD_WIDTH - 20}
                    y={rowY}
                    fill="#000000"
                    fontSize={14}
                    textAnchor="end"
                    alignmentBaseline="central">
                    {DOCUMENT_SCREENS[record.boardKey].title}
                  </SvgText>
                </G>
              );
            })}

            {[
              { key: 'select-mode', label: '선택모드', x: 20 },
              { key: 'home', label: '홈', x: appShareButton?.x ?? (BOARD_WIDTH - PRIMARY_ACTION_BUTTON_WIDTH) / 2 },
              { key: 'delete-selected', label: '선택삭제', x: BOARD_WIDTH - 20 - PRIMARY_ACTION_BUTTON_WIDTH },
            ].map((button) => (
              <G
                key={`recent-records-action-${button.key}`}
                onPress={
                  button.key === 'home'
                    ? goHome
                    : button.key === 'select-mode'
                      ? toggleRecentRecordSelectionMode
                      : deleteSelectedRecentRecords
                }>
                <CapsuleRect x={button.x} y={FOOTER_ACTION_BUTTON_TOP} width={PRIMARY_ACTION_BUTTON_WIDTH} height={PRIMARY_ACTION_BUTTON_HEIGHT} radius={PRIMARY_ACTION_BUTTON_HEIGHT / 2} />
                <SvgText
                  x={button.x + PRIMARY_ACTION_BUTTON_WIDTH / 2}
                  y={FOOTER_ACTION_BUTTON_TOP + PRIMARY_ACTION_BUTTON_HEIGHT / 2}
                  fill="#000000"
                  fontSize={16}
                  fontWeight="700"
                  textAnchor="middle"
                  alignmentBaseline="central">
                  {button.label}
                </SvgText>
              </G>
            ))}
          </Svg>
        </View>
      </View>
    );
  }

  if (activeScreen === 'symbolList') {
    const appShareButton = FOOTER_ACTION_BUTTONS.find((button) => button.key === 'app-share');

    return (
      <View style={styles.qualityScreen}>
        <StatusBar hidden />
        <View style={{ width: BOARD_WIDTH * qualityScale, height: BOARD_HEIGHT * qualityScale }}>
          <Svg
            width="100%"
            height="100%"
            viewBox={`0 0 ${BOARD_WIDTH} ${BOARD_HEIGHT}`}
            preserveAspectRatio="xMidYMid meet">
            <Rect x={0} y={0} width={BOARD_WIDTH} height={BOARD_HEIGHT} fill="#ffffff" />
            <Rect
              x={0}
              y={0}
              width={BOARD_WIDTH}
              height={BOARD_HEIGHT}
              fill="none"
              stroke="#000000"
              strokeWidth={1}
            />
            <Rect
              x={0}
              y={AD_AREA_TOP}
              width={BOARD_WIDTH}
              height={AD_AREA_HEIGHT}
              fill="none"
              stroke="#000000"
              strokeWidth={1}
            />
            <Line
              x1={0}
              y1={BOARD_SELECT_TITLE_AREA_BOTTOM}
              x2={BOARD_WIDTH}
              y2={BOARD_SELECT_TITLE_AREA_BOTTOM}
              stroke="#000000"
              strokeWidth={1}
            />
            <SvgText
              x={20}
              y={BOARD_SELECT_TITLE_CENTER_Y}
              fill="#000000"
              fontSize={18}
              fontWeight="700"
              textAnchor="start"
              alignmentBaseline="central">
              부호목록
            </SvgText>
            <SvgText
              x={BOARD_WIDTH - 20}
              y={BOARD_SELECT_TITLE_CENTER_Y}
              fill="#000000"
              fontSize={18}
              fontWeight="700"
              textAnchor="end"
              alignmentBaseline="central">
              보드판명
            </SvgText>
            <SvgText
              x={18.306}
              y={documentY(66.305)}
              fill="#000000"
              fontSize={7.86}
              textAnchor="start"
              alignmentBaseline="central">
              [광고영역 PLaceholder]
            </SvgText>
            <SvgText
              x={18.306}
              y={documentY(93.885)}
              fill="#000000"
              fontSize={7.86}
              textAnchor="start"
              alignmentBaseline="central">
              Admob banner
            </SvgText>
            <Line
              x1={0}
              y1={BOARD_SELECT_HOME_DIVIDER_Y}
              x2={BOARD_WIDTH}
              y2={BOARD_SELECT_HOME_DIVIDER_Y}
              stroke="#000000"
              strokeWidth={1}
            />

            {symbolRecords.slice(0, 12).map((record, index) => {
              const rowY = BOARD_SELECT_TITLE_AREA_BOTTOM + 24 + index * 28;
              const isSelected = selectedSymbolRecordIds.includes(record.id);

              return (
                <G
                  key={`symbol-record-row-${record.id}`}
                  onPress={() => applySymbolRecord(record)}>
                  <Rect
                    x={12}
                    y={rowY - 13}
                    width={BOARD_WIDTH - 24}
                    height={26}
                    fill={isSelected ? '#E9E9E9' : '#FFFFFF'}
                    opacity={symbolRecordSelectionMode ? 1 : 0.01}
                  />
                  {symbolRecordSelectionMode ? (
                    <SvgText
                      x={20}
                      y={rowY}
                      fill="#000000"
                      fontSize={14}
                      fontWeight="700"
                      textAnchor="start"
                      alignmentBaseline="central">
                      {isSelected ? '✓' : '□'}
                    </SvgText>
                  ) : null}
                  <SvgText
                    x={symbolRecordSelectionMode ? 42 : 20}
                    y={rowY}
                    fill="#000000"
                    fontSize={14}
                    textAnchor="start"
                    alignmentBaseline="central">
                    {record.symbolName}
                  </SvgText>
                  <SvgText
                    x={BOARD_WIDTH - 20}
                    y={rowY}
                    fill="#000000"
                    fontSize={14}
                    textAnchor="end"
                    alignmentBaseline="central">
                    {DOCUMENT_SCREENS[record.boardKey].title}
                  </SvgText>
                </G>
              );
            })}

            {[
              { key: 'select-mode', label: '선택모드', x: 20 },
              { key: 'home', label: '홈', x: appShareButton?.x ?? (BOARD_WIDTH - PRIMARY_ACTION_BUTTON_WIDTH) / 2 },
              { key: 'delete-selected', label: '선택삭제', x: BOARD_WIDTH - 20 - PRIMARY_ACTION_BUTTON_WIDTH },
            ].map((button) => (
              <G
                key={`symbol-list-action-${button.key}`}
                onPress={
                  button.key === 'home'
                    ? goHome
                    : button.key === 'select-mode'
                      ? toggleSymbolRecordSelectionMode
                      : deleteSelectedSymbolRecords
                }>
                <CapsuleRect x={button.x} y={FOOTER_ACTION_BUTTON_TOP} width={PRIMARY_ACTION_BUTTON_WIDTH} height={PRIMARY_ACTION_BUTTON_HEIGHT} radius={PRIMARY_ACTION_BUTTON_HEIGHT / 2} />
                <SvgText
                  x={button.x + PRIMARY_ACTION_BUTTON_WIDTH / 2}
                  y={FOOTER_ACTION_BUTTON_TOP + PRIMARY_ACTION_BUTTON_HEIGHT / 2}
                  fill="#000000"
                  fontSize={16}
                  fontWeight="700"
                  textAnchor="middle"
                  alignmentBaseline="central">
                  {button.label}
                </SvgText>
              </G>
            ))}
          </Svg>
        </View>
      </View>
    );
  }

  if (activeScreen === 'notice') {
    const appShareButton = FOOTER_ACTION_BUTTONS.find((button) => button.key === 'app-share');

    return (
      <View style={styles.qualityScreen}>
        <StatusBar hidden />
        <View style={{ width: BOARD_WIDTH * qualityScale, height: BOARD_HEIGHT * qualityScale }}>
          <Svg
            width="100%"
            height="100%"
            viewBox={`0 0 ${BOARD_WIDTH} ${BOARD_HEIGHT}`}
            preserveAspectRatio="xMidYMid meet">
            <Rect x={0} y={0} width={BOARD_WIDTH} height={BOARD_HEIGHT} fill="#ffffff" />
            <Rect
              x={0}
              y={0}
              width={BOARD_WIDTH}
              height={BOARD_HEIGHT}
              fill="none"
              stroke="#000000"
              strokeWidth={1}
            />
            <Rect
              x={0}
              y={AD_AREA_TOP}
              width={BOARD_WIDTH}
              height={AD_AREA_HEIGHT}
              fill="none"
              stroke="#000000"
              strokeWidth={1}
            />
            <Line
              x1={0}
              y1={BOARD_SELECT_TITLE_AREA_BOTTOM}
              x2={BOARD_WIDTH}
              y2={BOARD_SELECT_TITLE_AREA_BOTTOM}
              stroke="#000000"
              strokeWidth={1}
            />
            <SvgText
              x={BOARD_WIDTH / 2}
              y={BOARD_SELECT_TITLE_CENTER_Y}
              fill="#000000"
              fontSize={18}
              fontWeight="700"
              textAnchor="middle"
              alignmentBaseline="central">
              개인정보보호 및 앱권한 등 안내사항
            </SvgText>
            <SvgText
              x={18.306}
              y={documentY(66.305)}
              fill="#000000"
              fontSize={7.86}
              textAnchor="start"
              alignmentBaseline="central">
              [광고영역 PLaceholder]
            </SvgText>
            <SvgText
              x={18.306}
              y={documentY(93.885)}
              fill="#000000"
              fontSize={7.86}
              textAnchor="start"
              alignmentBaseline="central">
              Admob banner
            </SvgText>
            <Line
              x1={0}
              y1={BOARD_SELECT_HOME_DIVIDER_Y}
              x2={BOARD_WIDTH}
              y2={BOARD_SELECT_HOME_DIVIDER_Y}
              stroke="#000000"
              strokeWidth={1}
            />

            {[
              { key: 'home', label: '홈', x: appShareButton?.x ?? (BOARD_WIDTH - PRIMARY_ACTION_BUTTON_WIDTH) / 2 },
            ].map((button) => (
              <G key={`notice-action-${button.key}`} onPress={goHome}>
                <CapsuleRect x={button.x} y={FOOTER_ACTION_BUTTON_TOP} width={PRIMARY_ACTION_BUTTON_WIDTH} height={PRIMARY_ACTION_BUTTON_HEIGHT} radius={PRIMARY_ACTION_BUTTON_HEIGHT / 2} />
                <SvgText
                  x={button.x + PRIMARY_ACTION_BUTTON_WIDTH / 2}
                  y={FOOTER_ACTION_BUTTON_TOP + PRIMARY_ACTION_BUTTON_HEIGHT / 2}
                  fill="#000000"
                  fontSize={16}
                  fontWeight="700"
                  textAnchor="middle"
                  alignmentBaseline="central">
                  {button.label}
                </SvgText>
              </G>
            ))}
          </Svg>
        </View>
      </View>
    );
  }

  if (activeScreen === 'album') {
    return (
      <View style={styles.qualityScreen}>
        <StatusBar hidden />
        <View style={{ width: BOARD_WIDTH * qualityScale, height: BOARD_HEIGHT * qualityScale }}>
          <Svg
            width="100%"
            height="100%"
            viewBox={`0 0 ${BOARD_WIDTH} ${BOARD_HEIGHT}`}
            preserveAspectRatio="xMidYMid meet">
            <Rect x={0} y={0} width={BOARD_WIDTH} height={BOARD_HEIGHT} fill="#ffffff" />
            <Rect
              x={0}
              y={0}
              width={BOARD_WIDTH}
              height={BOARD_HEIGHT}
              fill="none"
              stroke="#000000"
              strokeWidth={1}
            />

            <G>
              <CapsuleRect x={ALBUM_SITE_CAPSULE.x} y={ALBUM_SITE_CAPSULE.y} width={ALBUM_SITE_CAPSULE.width} height={ALBUM_SITE_CAPSULE.height} radius={ALBUM_SITE_CAPSULE.height / 2} />
              <SvgText
                x={ALBUM_SITE_CAPSULE.x + 20}
                y={ALBUM_SITE_CAPSULE.y + ALBUM_SITE_CAPSULE.height / 2}
                fill="#000000"
                fontSize={16}
                fontWeight="700"
                textAnchor="start"
                alignmentBaseline="central">
                현장명
              </SvgText>
              <G onPress={() => setActiveScreen('siteSelect')}>
                <CapsuleRect x={ALBUM_SITE_SELECT_CAPSULE.x} y={ALBUM_SITE_SELECT_CAPSULE.y} width={ALBUM_SITE_SELECT_CAPSULE.width} height={ALBUM_SITE_SELECT_CAPSULE.height} radius={ALBUM_SITE_SELECT_CAPSULE.height / 2} />
              </G>
              <SvgText
                x={ALBUM_SITE_SELECT_CAPSULE.x + 8}
                y={ALBUM_SITE_SELECT_CAPSULE.y + ALBUM_SITE_SELECT_CAPSULE.height / 2}
                fill="#000000"
                fontSize={16}
                fontWeight="700"
                textAnchor="start"
                alignmentBaseline="central">
                현장선택
              </SvgText>
            </G>

            <G>
              <CapsuleRect x={SHARE_BUTTON_X} y={SHARE_BUTTON_Y} width={SHARE_BUTTON_WIDTH} height={SHARE_BUTTON_HEIGHT} radius={SHARE_BUTTON_HEIGHT / 2} />
              <SvgText
                x={SHARE_BUTTON_X + SHARE_BUTTON_WIDTH / 2}
                y={SHARE_BUTTON_Y + SHARE_BUTTON_HEIGHT / 2}
                fill="#000000"
                fontSize={16}
                fontWeight="700"
                textAnchor="middle"
                alignmentBaseline="central">
                사진공유
              </SvgText>
            </G>

            {FOOTER_ACTION_BUTTONS.map((button) => (
              <G
                key={`album-footer-action-${button.key}`}
                onPress={
                  button.key === 'notice'
                    ? () => setActiveScreen('notice')
                    : button.key === 'app-share'
                      ? goHome
                      : undefined
                }>
                <CapsuleRect x={button.x} y={FOOTER_ACTION_BUTTON_TOP} width={PRIMARY_ACTION_BUTTON_WIDTH} height={PRIMARY_ACTION_BUTTON_HEIGHT} radius={PRIMARY_ACTION_BUTTON_HEIGHT / 2} />
                <SvgText
                  x={button.x + PRIMARY_ACTION_BUTTON_WIDTH / 2}
                  y={FOOTER_ACTION_BUTTON_TOP + PRIMARY_ACTION_BUTTON_HEIGHT / 2}
                  fill="#000000"
                  fontSize={16}
                  fontWeight="700"
                  textAnchor="middle"
                  alignmentBaseline="central">
                  {button.key === 'app-share' ? '홈' : button.label}
                </SvgText>
              </G>
            ))}
          </Svg>
        </View>
      </View>
    );
  }

  if (activeScreen === 'detailView') {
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
            <Rect
              x={0}
              y={0}
              width={BOARD_WIDTH}
              height={BOARD_HEIGHT}
              fill="none"
              stroke="#000000"
              strokeWidth={1}
            />
            <Rect
              x={CAMERA_AREA.x}
              y={CAMERA_AREA.y}
              width={CAMERA_AREA.width}
              height={CAMERA_AREA.height}
              fill="none"
              stroke="#000000"
              strokeWidth={1}
            />
            <Line
              x1={0}
              y1={DETAIL_SWIPE_AREA_TOP}
              x2={BOARD_WIDTH}
              y2={DETAIL_SWIPE_AREA_TOP}
              stroke="#000000"
              strokeWidth={1}
            />
            <Line
              x1={0}
              y1={DETAIL_SWIPE_AREA_BOTTOM}
              x2={BOARD_WIDTH}
              y2={DETAIL_SWIPE_AREA_BOTTOM}
              stroke="#000000"
              strokeWidth={1}
            />

            <CapsuleButton label="삭제하기" {...HOME_BUTTON} x={20} />
            <CapsuleButton label="닫기" {...HOME_BUTTON} onPress={() => setActiveScreen('album')} />
            <CapsuleButton label="사진공유" {...HOME_BUTTON} x={BOARD_WIDTH - 20 - HOME_BUTTON.width} />
          </Svg>
        </View>
      </View>
    );
  }

  if (activeScreen === 'loading') {
    return (
      <View style={styles.qualityScreen}>
        <StatusBar hidden />
        <View style={{ width: BOARD_WIDTH * qualityScale, height: BOARD_HEIGHT * qualityScale }}>
          <Svg
            width="100%"
            height="100%"
            viewBox={`0 0 ${BOARD_WIDTH} ${BOARD_HEIGHT}`}
            preserveAspectRatio="xMidYMid meet">
            <Rect x={0} y={0} width={BOARD_WIDTH} height={BOARD_HEIGHT} fill="#ffffff" />
            <Rect
              x={0}
              y={0}
              width={BOARD_WIDTH}
              height={BOARD_HEIGHT}
              fill="none"
              stroke="#000000"
              strokeWidth={1}
            />
          </Svg>
          <Image
            source={loadingLogo}
            resizeMode="contain"
            style={{
              position: 'absolute',
              left: ((BOARD_WIDTH - LOADING_LOGO_WIDTH) / 2) * qualityScale,
              top: (((BOARD_HEIGHT - LOADING_LOGO_HEIGHT) / 2) - 60) * qualityScale,
              width: LOADING_LOGO_WIDTH * qualityScale,
              height: LOADING_LOGO_HEIGHT * qualityScale,
            }}
          />
        </View>
      </View>
    );
  }

  if (documentScreen && activeDocumentScreen) {
    return (
      <View style={styles.qualityScreen}>
        <StatusBar hidden />
        <View style={{ width: BOARD_WIDTH * qualityScale, height: BOARD_HEIGHT * qualityScale }}>
          <Svg
            width="100%"
            height="100%"
            viewBox={`0 0 ${BOARD_WIDTH} ${BOARD_HEIGHT}`}
            preserveAspectRatio="xMidYMid meet">
            <Rect x={0} y={0} width={BOARD_WIDTH} height={BOARD_HEIGHT} fill="#ffffff" />

            {documentScreen.polylines.map((polyline, index) => {
              if (isWorkTypeTrianglePolyline(polyline)) {
                return null;
              }

              if (polyline.closed && polyline.layer === '2') {
                const bounds = getPolylineBounds(
                  polyline.points.map(([x, y]) => [x, documentPointY(y, polyline.layer, activeDocumentScreen)])
                );
                const rectWidth = bounds.maxX - bounds.minX;
                const rectHeight = bounds.maxY - bounds.minY;

                return (
                  <CapsuleRect
                    key={`quality-capsule-${index}`}
                    x={bounds.minX}
                    y={bounds.minY}
                    width={rectWidth}
                    height={rectHeight}
                    radius={rectHeight / 2}
                  />
                );
              }

              return (
                <Polygon
                  key={`quality-polyline-${index}`}
                  points={polyline.points
                    .map(([x, y]) => `${x},${documentPointY(y, polyline.layer, activeDocumentScreen)}`)
                    .join(' ')}
                  fill="none"
                  stroke="#000000"
                  strokeWidth={1}
                />
              );
            })}

            {documentLines.map((line, index) => (
              <Line
                key={`quality-line-${index}`}
                x1={line.x1}
                y1={documentTableY(line.y1, activeDocumentScreen)}
                x2={line.x2}
                y2={documentTableY(line.y2, activeDocumentScreen)}
                stroke="#000000"
                strokeWidth={1}
              />
            ))}

            <WorkTypeChangeIcon screenKey={activeDocumentScreen} />

            {activeScreen === 'wallRebar' ? (
              <>
                <Rect
                  x={15}
                  y={documentY(WALL_REBAR_HORIZONTAL_SPLIT_Y)}
                  width={55}
                  height={documentY(319.571) - documentY(WALL_REBAR_HORIZONTAL_SPLIT_Y)}
                  fill="none"
                  stroke="#000000"
                  strokeWidth={1}
                />
                <Rect
                  x={70}
                  y={documentY(WALL_REBAR_HORIZONTAL_SPLIT_Y)}
                  width={275}
                  height={documentY(319.571) - documentY(WALL_REBAR_HORIZONTAL_SPLIT_Y)}
                  fill="none"
                  stroke="#000000"
                  strokeWidth={1}
                />
              </>
            ) : null}

            {activeScreen === 'columnRebar' || activeScreen === 'beamRebar' ? (
              <>
                <Line
                  x1={SYMBOL_SPEC_X}
                  y1={documentY(219.571)}
                  x2={SYMBOL_SPEC_X}
                  y2={documentY(244.571)}
                  stroke="#000000"
                  strokeWidth={1}
                />
                <Line
                  x1={SYMBOL_SECOND_INPUT_X}
                  y1={documentY(219.571)}
                  x2={SYMBOL_SECOND_INPUT_X}
                  y2={documentY(244.571)}
                  stroke="#000000"
                  strokeWidth={1}
                />
                <Rect
                  x={15}
                  y={documentY(294.571)}
                  width={55}
                  height={25}
                  fill="none"
                  stroke="#000000"
                  strokeWidth={1}
                />
                <Rect
                  x={70}
                  y={documentY(294.571)}
                  width={275}
                  height={25}
                  fill="none"
                  stroke="#000000"
                  strokeWidth={1}
                />
              </>
            ) : null}

            <Rect
              x={0}
              y={RECENT_IMAGE_AREA_TOP}
              width={BOARD_WIDTH}
              height={RECENT_IMAGE_AREA_HEIGHT}
              fill="none"
              stroke="#000000"
              strokeWidth={1}
            />

            {documentScreen.texts.map((text, index) => (
                <SvgText
                  key={`quality-text-${index}`}
                  x={
                    isBoardNameText(text.layer, text.y) ? BOARD_NAME_X : text.layer === '5' ? BOARD_WIDTH / 2 : text.x
                  }
                  y={documentTextY(text.y, text.layer)}
                  fill="#000000"
                  fontSize={
                    isBoardNameText(text.layer, text.y)
                      ? BOARD_NAME_FONT_SIZE
                      : text.layer === '5'
                        ? TITLE_FONT_SIZE
                        : text.size
                  }
                  textAnchor={text.layer === '5' ? 'middle' : 'start'}
                  alignmentBaseline={text.layer === '5' || isBoardNameText(text.layer, text.y) ? 'central' : undefined}
                  rotation={-text.rotate}
                  originX={
                    isBoardNameText(text.layer, text.y) ? BOARD_NAME_X : text.layer === '5' ? BOARD_WIDTH / 2 : text.x
                  }
                  originY={documentTextY(text.y, text.layer)}>
                  {getDocumentTextLabel(text.text, documentScreen.title)}
                </SvgText>
              ))}

            {getDocumentTableTexts(documentScreen.title, activeDocumentScreen).map((text) => {
              const displayLabel = getDisplayTableLabel(
                text,
                activeDocumentScreen,
                draftValuesByScreen[activeDocumentScreen],
              );

              return (
                <SvgText
                  key={`document-table-text-${text.key}`}
                  x={text.x}
                  y={text.y}
                  fill={getTextFill(displayLabel)}
                  fontSize={text.fontSize}
                  textAnchor={text.anchor}
                  alignmentBaseline="central">
                  {Array.isArray(displayLabel)
                    ? displayLabel.map((line, lineIndex) => (
                        <TSpan key={`${text.key}-${lineIndex}`} x={text.x} dy={lineIndex === 0 ? -6 : 12}>
                          {line}
                        </TSpan>
                      ))
                    : displayLabel}
                </SvgText>
              );
            })}

            {DOCUMENT_INPUT_FIELD_TARGETS[activeDocumentScreen].map((target) => {
              const top = documentTableY(target.top, activeDocumentScreen);
              const bottom = documentTableY(target.bottom, activeDocumentScreen);

              return (
                <Rect
                  key={`document-input-target-${target.key}`}
                  x={target.left}
                  y={top}
                  width={target.right - target.left}
                  height={bottom - top}
                  fill="#FFFFFF"
                  opacity={0.01}
                  onPress={() => selectDocumentInputField(activeDocumentScreen, target.fieldKey)}
                />
              );
            })}

            {activeScreen === 'quality' ? (
              <SvgText
                x={BOARD_WIDTH / 2}
                y={BOARD_TYPE_HINT_Y}
                fill="#000000"
                fontSize={14}
                textAnchor="middle"
                alignmentBaseline="central">
                공종칸을 선택하면 보드판 종류를 선택할수 있습니다.
              </SvgText>
            ) : null}

            {PRIMARY_ACTION_BUTTONS.map((button) => (
              <G
                key={`primary-action-${button.key}`}
                onPress={
                  button.key === 'album'
                    ? () => openScreenFromDocument('album')
                    : button.key === 'camera'
                      ? () => openPhotoScreen(activeDocumentScreen)
                      : () => openScreenFromDocument('recentRecords')
                }>
                <CapsuleRect x={button.x} y={PRIMARY_ACTION_BUTTON_TOP} width={PRIMARY_ACTION_BUTTON_WIDTH} height={PRIMARY_ACTION_BUTTON_HEIGHT} radius={PRIMARY_ACTION_BUTTON_HEIGHT / 2} />
                <SvgText
                  x={button.x + PRIMARY_ACTION_BUTTON_WIDTH / 2}
                  y={PRIMARY_ACTION_BUTTON_TOP + PRIMARY_ACTION_BUTTON_HEIGHT / 2}
                  fill="#000000"
                  fontSize={16}
                  fontWeight="700"
                  textAnchor="middle"
                  alignmentBaseline="central">
                  {button.label}
                </SvgText>
              </G>
            ))}

            {isRebarDocumentScreen(activeDocumentScreen)
              ? SYMBOL_ACTION_BUTTONS.map((button) => (
                  <G
                    key={`symbol-action-${button.key}`}
                    onPress={
                      button.key === 'symbol-list'
                        ? () => openScreenFromDocument('symbolList')
                        : () => saveCurrentSymbol(activeDocumentScreen)
                    }>
                    <CapsuleRect x={button.x} y={SYMBOL_ACTION_BUTTON_TOP} width={PRIMARY_ACTION_BUTTON_WIDTH} height={PRIMARY_ACTION_BUTTON_HEIGHT} radius={PRIMARY_ACTION_BUTTON_HEIGHT / 2} />
                    <SvgText
                      x={button.x + PRIMARY_ACTION_BUTTON_WIDTH / 2}
                      y={SYMBOL_ACTION_BUTTON_TOP + PRIMARY_ACTION_BUTTON_HEIGHT / 2}
                      fill="#000000"
                      fontSize={16}
                      fontWeight="700"
                      textAnchor="middle"
                      alignmentBaseline="central">
                      {button.label}
                    </SvgText>
                  </G>
                ))
              : null}

            <G>
              <CapsuleRect x={SHARE_BUTTON_X} y={SHARE_BUTTON_Y} width={SHARE_BUTTON_WIDTH} height={SHARE_BUTTON_HEIGHT} radius={SHARE_BUTTON_HEIGHT / 2} />
              <SvgText
                x={SHARE_BUTTON_X + SHARE_BUTTON_WIDTH / 2}
                y={SHARE_BUTTON_Y + SHARE_BUTTON_HEIGHT / 2}
                fill="#000000"
                fontSize={16}
                fontWeight="700"
                textAnchor="middle"
                alignmentBaseline="central">
                공유하기
              </SvgText>
            </G>

            {FOOTER_ACTION_BUTTONS.map((button) => (
              <G
                key={`footer-action-${button.key}`}
                onPress={button.key === 'notice' ? () => openScreenFromDocument('notice') : undefined}>
                <CapsuleRect x={button.x} y={FOOTER_ACTION_BUTTON_TOP} width={PRIMARY_ACTION_BUTTON_WIDTH} height={PRIMARY_ACTION_BUTTON_HEIGHT} radius={PRIMARY_ACTION_BUTTON_HEIGHT / 2} />
                <SvgText
                  x={button.x + PRIMARY_ACTION_BUTTON_WIDTH / 2}
                  y={FOOTER_ACTION_BUTTON_TOP + PRIMARY_ACTION_BUTTON_HEIGHT / 2}
                  fill="#000000"
                  fontSize={16}
                  fontWeight="700"
                  textAnchor="middle"
                  alignmentBaseline="central">
                  {button.label}
                </SvgText>
              </G>
            ))}
          </Svg>
        </View>
      </View>
    );
  }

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
          <Rect
            x={0}
            y={0}
            width={BOARD_WIDTH}
            height={BOARD_HEIGHT}
            fill="none"
            stroke="#000000"
            strokeWidth={1}
          />
          <Rect
            x={CAMERA_AREA.x}
            y={CAMERA_AREA.y}
            width={CAMERA_AREA.width}
            height={CAMERA_AREA.height}
            fill="none"
            stroke="#000000"
            strokeWidth={1}
          />

          {isPhotoScreenKey(activeScreen) && PHOTO_SCREENS[activeScreen].showDocumentTable ? (
            <G transform={DOCUMENT_TABLE_SCALE_TRANSFORM}>
              {tablePolylines.map((polyline, index) => (
                <Polygon
                  key={`table-polyline-${index}`}
                  points={polyline.points
                    .map(([x, y]) => `${moveTableX(x)},${moveTableY(y)}`)
                    .join(' ')}
                  fill="none"
                  stroke="#000000"
                  strokeWidth={1}
                />
              ))}

              {tableLines.map((line, index) => (
                <Line
                  key={`table-line-${index}`}
                  x1={moveTableX(line.x1)}
                  y1={moveTableY(line.y1)}
                  x2={moveTableX(line.x2)}
                  y2={moveTableY(line.y2)}
                  stroke="#000000"
                  strokeWidth={1}
                />
              ))}

              {tableTexts.map((text, index) => {
                const placement = getTableTextPlacement(text);

                return (
                  <SvgText
                    key={`table-text-${index}`}
                    x={placement.x}
                    y={placement.y}
                    fill={getTextFill(text.text)}
                    fontSize={getTableTextSize(text)}
                    textAnchor={placement.anchor}
                    alignmentBaseline="central"
                    rotation={-text.rotate}
                    originX={placement.x}
                    originY={placement.y}>
                    {text.text}
                  </SvgText>
                );
              })}
            </G>
          ) : null}

          {activeScreen === 'foundationRebarPhoto' ? <FoundationRebarPhotoDocumentTable /> : null}
          {activeScreen === 'foundationSlabRebarPhoto' ? <FoundationSlabRebarPhotoDocumentTable /> : null}
          {activeScreen === 'wallRebarPhoto' ? <WallRebarPhotoDocumentTable /> : null}
          {activeScreen === 'columnRebarPhoto' ? <ColumnRebarPhotoDocumentTable /> : null}
          {activeScreen === 'beamRebarPhoto' ? <BeamRebarPhotoDocumentTable /> : null}

          <CapsuleButton label="사진찍기" {...PHOTO_BUTTON} />
          <CapsuleButton
            label="홈"
            {...HOME_BUTTON}
            onPress={
              isPhotoScreenKey(activeScreen)
                ? () => {
                    setLastDocumentScreen(DOCUMENT_SCREEN_BY_PHOTO[activeScreen]);
                    setActiveScreen(DOCUMENT_SCREEN_BY_PHOTO[activeScreen]);
                  }
                : undefined
            }
          />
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
  qualityScreen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-start',
    backgroundColor: '#ffffff',
  },
  inputModalBackdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.25)',
  },
  inputModalCard: {
    width: 280,
    borderWidth: 1,
    borderColor: '#000000',
    borderRadius: 8,
    backgroundColor: '#ffffff',
    padding: 16,
  },
  inputModalTitle: {
    color: '#000000',
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 12,
  },
  inputModalTextInput: {
    height: 42,
    borderWidth: 1,
    borderColor: '#000000',
    borderRadius: 4,
    color: '#000000',
    fontSize: 16,
    paddingHorizontal: 10,
  },
  inputModalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 14,
  },
  inputModalButton: {
    flex: 1,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#000000',
    borderRadius: 18,
    backgroundColor: '#ffffff',
  },
  inputModalButtonText: {
    color: '#000000',
    fontSize: 16,
    fontWeight: '700',
  },
});
