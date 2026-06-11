import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  BackHandler,
  Image as RNImage,
  type ImageSourcePropType,
  Keyboard,
  Pressable,
  ScrollView,
  Share,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { CameraView } from 'expo-camera';
import { Image as ExpoImage } from 'expo-image';
import { WebView } from 'react-native-webview';
import { captureRef } from 'react-native-view-shot';
import * as FileSystem from 'expo-file-system/legacy';
import * as MediaLibrary from 'expo-media-library';
import * as Sharing from 'expo-sharing';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Reanimated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { runOnJS } from 'react-native-worklets';
import Svg, {
  ClipPath,
  Defs,
  G,
  Image as SvgImage,
  LinearGradient,
  Line,
  Path,
  Polygon,
  Rect,
  Stop,
  Text as SvgText,
  TSpan,
} from 'react-native-svg';
const loadingLogo = require('./assets/loading-logo.png');
const changeIcon = require('./assets/change-icon.png');
const topBannerDefaultImage = require('./assets/top-banner-default.png');
const albumTestImages = [
  require('./assets/album-test-0.png'),
  require('./assets/album-test-1.png'),
  require('./assets/album-test-2.png'),
  require('./assets/album-test-3.png'),
  require('./assets/album-test-4.png'),
  require('./assets/album-test-5.png'),
];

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
  seedDefaultRecentRecordsIfNeeded,
  type RecentRecord,
} from './src/storage/recentRecords';
import {
  deleteSymbolRecords,
  hasSymbolRecord,
  loadSymbolRecords,
  saveSymbolRecord,
  type SymbolRecord,
} from './src/storage/symbolRecords';
import {
  createPhotoFileName,
  deletePhotoRecords,
  loadPhotoRecords,
  savePhotoRecord,
  type PhotoRecord,
} from './src/storage/photos';
import {
  getCapturePermissions,
  hasRequiredCapturePermissions,
  requestCameraPermission,
  requestMediaLibraryPermission,
} from './src/storage/permissions';
import { loadSelectedSiteName, saveSelectedSiteName } from './src/storage/sites';
import { loadAppSetting, saveAppSetting } from './src/storage/settings';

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
const TITLE_AREA_TOP = 35;
const TITLE_AREA_HEIGHT = 30;
const TITLE_FONT_SIZE = 18;
const TITLE_CENTER_Y = TITLE_AREA_TOP + TITLE_AREA_HEIGHT / 2;
const AD_AREA_TOP = TITLE_AREA_TOP + TITLE_AREA_HEIGHT;
const AD_AREA_HEIGHT = 60;
const BOARD_NAME_AREA_TOP = AD_AREA_TOP + AD_AREA_HEIGHT;
const BOARD_NAME_AREA_HEIGHT = 35;
const BOARD_NAME_FONT_SIZE = 16;
const BOARD_NAME_X = 15;
const BOARD_NAME_CENTER_Y = BOARD_NAME_AREA_TOP + BOARD_NAME_AREA_HEIGHT / 2;
const BOARD_NAME_VISUAL_OFFSET_Y = 2;
const ORIGINAL_AD_AREA_TOP = 49.571;
const ORIGINAL_DOCUMENT_TABLE_TOP = 139.571;
const DOCUMENT_Y_OFFSET = BOARD_NAME_AREA_TOP + BOARD_NAME_AREA_HEIGHT - ORIGINAL_DOCUMENT_TABLE_TOP;
const DOCUMENT_TABLE_BOTTOM_Y = documentY(319.571);
const HOME_TOP_SECTION_HEIGHT = 420;
const HOME_TOP_SECTION_RADIUS = 50;
const DOCUMENT_ACTION_BUTTON_TOP = DOCUMENT_TABLE_BOTTOM_Y + 15;
const PRIMARY_ACTION_BUTTON_WIDTH = 90;
const PRIMARY_ACTION_BUTTON_HEIGHT = 30;
const PRIMARY_ACTION_BUTTON_TOP = HOME_TOP_SECTION_HEIGHT + 15;
const PRIMARY_ACTION_BUTTONS = [
  { key: 'camera', label: '\uC0AC\uC9C4\uCC0D\uAE30', x: (BOARD_WIDTH - PRIMARY_ACTION_BUTTON_WIDTH) / 2 },
];
const HOME_RECENT_BUTTON = { key: 'recent', label: '\uCD5C\uADFC\uAE30\uB85D', x: BOARD_WIDTH - 15 - PRIMARY_ACTION_BUTTON_WIDTH };
const SYMBOL_ACTION_BUTTON_TOP = DOCUMENT_ACTION_BUTTON_TOP;
const SYMBOL_ACTION_BUTTONS = [
  { key: 'save-symbol', label: '\uBD80\uD638\uC800\uC7A5', x: 15 },
  { key: 'symbol-list', label: '\uBD80\uD638\uBAA9\uB85D', x: (BOARD_WIDTH - PRIMARY_ACTION_BUTTON_WIDTH) / 2 },
];
const RECENT_IMAGE_AREA_TOP = PRIMARY_ACTION_BUTTON_TOP + PRIMARY_ACTION_BUTTON_HEIGHT + 15;
const RECENT_IMAGE_AREA_X = 15;
const RECENT_IMAGE_AREA_WIDTH = 275;
const RECENT_IMAGE_AREA_HEIGHT = 206;
const DOCUMENT_SWIPE_COMMIT_RATIO = 0.18;
const DOCUMENT_SWIPE_FLING_VELOCITY_DP_PER_SECOND = 550;
const DOCUMENT_SWIPE_EDGE_RESISTANCE = 0.35;
const DOCUMENT_SWIPE_SPRING_TENSION = 100;
const DOCUMENT_SWIPE_SPRING_FRICTION = 15;
const DOCUMENT_SWIPE_VERTICAL_LIMIT = 80;
const DOCUMENT_SWIPE_SCREENS: DocumentScreenKey[] = [
  'quality',
  'foundationRebar',
  'foundationSlabRebar',
  'wallRebar',
  'columnRebar',
  'beamRebar',
];
function isBeigeBlackDocumentScreen(screenKey?: DocumentScreenKey) {
  return screenKey ? DOCUMENT_SWIPE_SCREENS.includes(screenKey) : false;
}
const SHARE_BUTTON_WIDTH = 90;
const SHARE_BUTTON_HEIGHT = 25;
const SHARE_BUTTON_X = RECENT_IMAGE_AREA_X + RECENT_IMAGE_AREA_WIDTH - 15 - SHARE_BUTTON_WIDTH;
const SHARE_BUTTON_Y = RECENT_IMAGE_AREA_TOP + RECENT_IMAGE_AREA_HEIGHT - 15 - SHARE_BUTTON_HEIGHT;
const SHARE_BUTTON_LABEL = '\uC0AC\uC9C4\uACF5\uC720';
const BOARD_TYPE_HINT_LABEL = '\uACF5\uC885\uCE78\uC744 \uC120\uD0DD\uD558\uBA74 \uBCF4\uB4DC\uD310 \uC885\uB958\uB97C \uC120\uD0DD\uD560\uC218 \uC788\uC2B5\uB2C8\uB2E4.';
const SYMBOL_BOARD_HINT_LABEL = '\uBD80\uD638\uBCC4\uB85C \uBCF4\uB4DC\uD310\uC744 \uC800\uC7A5\uD558\uACE0, \uBD88\uB7EC\uC62C \uC218 \uC788\uC2B5\uB2C8\uB2E4.';
const APP_SHARE_MESSAGE = [
  '\uBAA8\uB450\uC758\uACF5\uC0AC - \uBCF4\uB4DC\uD310',
  '\uD604\uC7A5 \uC0AC\uC9C4 \uAE30\uB85D\uC744 \uBE60\uB974\uAC8C \uC791\uC131\uD558\uACE0 \uBCF4\uAD00\uD560 \uC218 \uC788\uB294 \uC571\uC785\uB2C8\uB2E4.',
  '\uC571 \uB2E4\uC6B4\uB85C\uB4DC: \uCD9C\uC2DC \uD6C4 \uB9C1\uD06C \uCD94\uAC00 \uC608\uC815',
].join('\n');
const BOARD_TYPE_HINT_Y = HOME_TOP_SECTION_HEIGHT - 15;
const FOOTER_ACTION_BUTTON_TOP = RECENT_IMAGE_AREA_TOP + RECENT_IMAGE_AREA_HEIGHT + 10;
const FOOTER_ACTION_BUTTONS = [
  { key: 'notice', label: '\uC548\uB0B4\uC0AC\uD56D', x: 20 },
  { key: 'app-share', label: '\uC571\uACF5\uC720', x: (BOARD_WIDTH - PRIMARY_ACTION_BUTTON_WIDTH) / 2 },
  { key: 'remove-ad', label: 'AD\uC81C\uAC70', x: BOARD_WIDTH - 20 - PRIMARY_ACTION_BUTTON_WIDTH },
];
const ALBUM_ACTION_BUTTON_TOP = 685;
const ALBUM_ACTION_BUTTON_WIDTH = 75;
const ALBUM_ACTION_BUTTON_HEIGHT = 30;
const ALBUM_ACTION_BUTTON_GAP = 10;
const ALBUM_ACTION_BUTTON_LEFT = 20;
const ALBUM_ACTION_BUTTONS = [
  { key: 'select-mode', label: '\uC120\uD0DD', x: ALBUM_ACTION_BUTTON_LEFT },
  { key: 'home', label: '\uD648', x: ALBUM_ACTION_BUTTON_LEFT + (ALBUM_ACTION_BUTTON_WIDTH + ALBUM_ACTION_BUTTON_GAP) },
  { key: 'delete', label: '\uC0AD\uC81C', x: ALBUM_ACTION_BUTTON_LEFT + (ALBUM_ACTION_BUTTON_WIDTH + ALBUM_ACTION_BUTTON_GAP) * 2 },
  { key: 'share', label: '\uACF5\uC720', x: ALBUM_ACTION_BUTTON_LEFT + (ALBUM_ACTION_BUTTON_WIDTH + ALBUM_ACTION_BUTTON_GAP) * 3 },
] as const;
const HOME_SIDE_BUTTON_WIDTH = 45;
const HOME_SIDE_BUTTON_HEIGHT = 35;
const HOME_SIDE_BUTTON_RADIUS = 5;
const HOME_SIDE_BUTTON_X = BOARD_WIDTH - 15 - HOME_SIDE_BUTTON_WIDTH;
const HOME_SIDE_BUTTON_TOP = HOME_TOP_SECTION_HEIGHT + 60;
const HOME_SIDE_BUTTON_GAP = 20;
const HOME_SIDE_ACTION_BUTTONS = [
  { key: 'album', label: '\uC568\uBC94', y: HOME_SIDE_BUTTON_TOP },
  { key: 'notice', label: '\uBCF4\uC548', y: HOME_SIDE_BUTTON_TOP + HOME_SIDE_BUTTON_HEIGHT + HOME_SIDE_BUTTON_GAP },
  { key: 'app-share', label: '\uACF5\uC720', y: HOME_SIDE_BUTTON_TOP + (HOME_SIDE_BUTTON_HEIGHT + HOME_SIDE_BUTTON_GAP) * 2 },
  { key: 'remove-ad', label: 'AD', y: HOME_SIDE_BUTTON_TOP + (HOME_SIDE_BUTTON_HEIGHT + HOME_SIDE_BUTTON_GAP) * 3 },
];
const KOREAN_WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];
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

type AlbumDisplayPhoto = {
  key: string;
  slotName: string;
  source: ImageSourcePropType;
  photoRecord: PhotoRecord | null;
  createdAt: string;
  isFixed: boolean;
};
type ScreenRect = {
  x: number;
  y: number;
  width: number;
  height: number;
};
type HeroTransitionState = {
  photo: AlbumDisplayPhoto;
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
    { key: 'count', fieldKey: 'count', left: 235, top: 199.571, right: 290, bottom: 229.571 },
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
const BOARD_PICKER_TITLE_AREA_TOP = AD_AREA_TOP + AD_AREA_HEIGHT;
const BOARD_PICKER_TITLE_AREA_HEIGHT = 60;
const BOARD_PICKER_TITLE_AREA_BOTTOM = BOARD_PICKER_TITLE_AREA_TOP + BOARD_PICKER_TITLE_AREA_HEIGHT;
const BOARD_PICKER_TITLE_CENTER_Y = BOARD_PICKER_TITLE_AREA_TOP + BOARD_PICKER_TITLE_AREA_HEIGHT / 2;
const BOARD_SELECT_SECTION_HEIGHT = 650;
const BOARD_SELECT_SECTION_RADIUS = 50;
const BOARD_SELECT_BUTTON_WIDTH = 200;
const BOARD_SELECT_BUTTON_HEIGHT = 35;
const BOARD_SELECT_BUTTON_X = (BOARD_WIDTH - BOARD_SELECT_BUTTON_WIDTH) / 2;
const BOARD_SELECT_BUTTON_TOP = BOARD_PICKER_TITLE_AREA_BOTTOM + 60;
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
const BOARD_SELECT_HOME_BUTTON_TOP = BOARD_SELECT_SECTION_HEIGHT + 35;
const NOTICE_WEBVIEW_URL = 'https://sites.google.com/view/modoo-akon';
const NOTICE_TITLE_LABEL = '개인정보보호 및 앱권한 등 안내사항';
const NOTICE_HOME_BUTTON_LABEL = '홈';
const NOTICE_WEBVIEW_TOP = BOARD_SELECT_TITLE_AREA_BOTTOM;
const NOTICE_WEBVIEW_BOTTOM = BOARD_SELECT_HOME_DIVIDER_Y;
const NOTICE_WEBVIEW_ERROR_MESSAGE = '안내사항을 불러오지 못했습니다. 인터넷연결을 확인해 주세요';
const PERMISSION_INTRO_SETTING_KEY = 'permission_intro_shown';
const MANAGED_PHOTOS_NOTICE_SETTING_KEY = 'managed_photos_notice_shown';
const PERMISSION_INTRO_MESSAGE = [
  '사진 촬영과 저장을 위해 권한이 필요합니다.',
  '',
  '- 카메라 권한',
  '- 사진/미디어 접근 권한',
  '- 파일 저장 권한',
  '- 갤러리 저장 권한',
  '',
  '권한을 허용하지 않으면 촬영, 앨범, 저장 기능이 제한될 수 있습니다.',
].join('\n');
const PERMISSION_REQUIRED_MESSAGE = '카메라 권한이 필요합니다. 사진/미디어 권한은 갤러리 저장과 앨범 기능에서 필요할 수 있습니다.';
const MODOO_ALBUM_REQUIRED_MESSAGE = '저장할 폴더가 생성되지 않습니다.';
const STARTUP_PERMISSION_INTRO_MESSAGE = '모두의공사(보드판)은 사진 촬영, 저장, 앨범 관리를 위해 권한이 필요합니다.';
const STARTUP_PERMISSION_DENIED_MESSAGE = '권한 거부 시 앱을 실행할 수 없습니다.';
const STARTUP_PERMISSION_BLOCKED_MESSAGE = '필수 권한이 허용되지 않아 앱을 실행할 수 없습니다. 휴대폰 설정에서 권한을 허용한 뒤 다시 실행해 주세요.';
const MANAGED_PHOTOS_NOTICE_MESSAGE = '모두의 공사(보드판) 앱은 앱에서 저장한 사진만 관리합니다.';
const SITE_SELECT_FILTER_BUTTON = {
  x: 20,
  y: BOARD_PICKER_TITLE_AREA_BOTTOM + 10,
  width: 320,
  height: 30,
};
const SITE_SELECT_CAPSULE_GAP = 10;
const SITE_SELECT_CAPSULE_ROW_GAP = 10;
const SITE_SELECT_CAPSULE_LEFT = 20;
const SITE_SELECT_CAPSULE_RIGHT = BOARD_WIDTH - 20;
const SITE_SELECT_CAPSULE_MAX_WIDTH = SITE_SELECT_CAPSULE_RIGHT - SITE_SELECT_CAPSULE_LEFT;
const SITE_SELECT_LIST_TOP = BOARD_PICKER_TITLE_AREA_BOTTOM + 10;
const SITE_SELECT_LIST_BOTTOM = BOARD_SELECT_SECTION_HEIGHT - 10;
const SITE_SELECT_LIST_HEIGHT = SITE_SELECT_LIST_BOTTOM - SITE_SELECT_LIST_TOP;
const SITE_SELECT_FIXED_CAPSULE_WIDTH = 320;
const SITE_SELECT_FIXED_CAPSULE_HEIGHT = 30;
const SITE_SELECT_FIXED_CAPSULE_X = (BOARD_WIDTH - SITE_SELECT_FIXED_CAPSULE_WIDTH) / 2;
const RECENT_LIST_TOP = BOARD_PICKER_TITLE_AREA_BOTTOM + 10;
const RECENT_LIST_BOTTOM = BOARD_SELECT_SECTION_HEIGHT - 10;
const RECENT_LIST_HEIGHT = RECENT_LIST_BOTTOM - RECENT_LIST_TOP;
const RECENT_LIST_CAPSULE_X = 75;
const RECENT_LIST_CAPSULE_WIDTH = 150;
const RECENT_LIST_LOCATION_CAPSULE_X = 55;
const RECENT_LIST_LOCATION_CAPSULE_WIDTH = 190;
const RECENT_LIST_DELETE_GAP = 10;
const RECENT_LIST_DELETE_X = RECENT_LIST_CAPSULE_X + RECENT_LIST_CAPSULE_WIDTH + RECENT_LIST_DELETE_GAP;
const RECENT_LIST_DELETE_WIDTH = 50;
const RECENT_LIST_ROW_HEIGHT = 30;
const RECENT_LIST_ROW_GAP = 10;
const PICKER_LIST_MIN_CAPSULE_WIDTH = 150;
const PICKER_LIST_CAPSULE_PADDING_X = 10;
const PICKER_LIST_DELETE_GAP = 10;
const SYMBOL_LIST_TOP = BOARD_PICKER_TITLE_AREA_BOTTOM + 20;
const SYMBOL_LIST_BOTTOM = BOARD_SELECT_SECTION_HEIGHT - 10;
const SYMBOL_LIST_HEIGHT = SYMBOL_LIST_BOTTOM - SYMBOL_LIST_TOP;
const SYMBOL_LIST_CAPSULE_X = 75;
const SYMBOL_LIST_CAPSULE_WIDTH = 150;
const SYMBOL_LIST_DELETE_GAP = 10;
const SYMBOL_LIST_DELETE_X = SYMBOL_LIST_CAPSULE_X + SYMBOL_LIST_CAPSULE_WIDTH + SYMBOL_LIST_DELETE_GAP;
const SYMBOL_LIST_DELETE_WIDTH = 50;
const SYMBOL_LIST_ROW_HEIGHT = 30;
const SYMBOL_LIST_ROW_GAP = 10;
const RECENT_RECORD_CAPSULE_X = 10;
const RECENT_RECORD_CAPSULE_TOP = BOARD_SELECT_TITLE_AREA_BOTTOM + 20;
const RECENT_RECORD_CAPSULE_HEIGHT = 30;
const RECENT_RECORD_CAPSULE_MIN_WIDTH = 100;
const RECENT_RECORD_CAPSULE_PADDING_X = 10;
const RECENT_RECORD_CAPSULE_TEXT_WIDTH_FACTOR = 12;
const RECENT_RECORD_CAPSULE_GAP = 10;
const RECENT_RECORD_CAPSULE_ROW_GAP = 10;
const RECENT_RECORD_CAPSULE_MAX_WIDTH = BOARD_WIDTH - RECENT_RECORD_CAPSULE_X * 2;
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
const ALBUM_GRID_MARGIN = 4;
const ALBUM_GRID_GAP = 2;
const ALBUM_GRID_COLUMNS = 3;
const ALBUM_GRID_TOP = ALBUM_SITE_CAPSULE.y + ALBUM_SITE_CAPSULE.height + 20;
const ALBUM_GRID_BOTTOM = BOARD_SELECT_HOME_DIVIDER_Y;
const ALBUM_GRID_ITEM_SIZE = (BOARD_WIDTH - ALBUM_GRID_MARGIN * 2 - ALBUM_GRID_GAP * (ALBUM_GRID_COLUMNS - 1)) / ALBUM_GRID_COLUMNS;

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
const DETAIL_THUMB_STRIP_GAP = 6;
const DETAIL_THUMB_WIDTH = 58;
const DETAIL_THUMB_HEIGHT = 44;
const DETAIL_THUMB_STRIP_HEIGHT = 62;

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

function documentInputTargetY(y: number, screenKey: DocumentScreenKey) {
  return screenKey === 'wallRebar' || screenKey === 'columnRebar' || screenKey === 'beamRebar'
    ? documentY(y)
    : documentTableY(y, screenKey);
}

function rebarDetailY(y: number) {
  return documentY(y);
}

function documentPointY(y: number, layer: string, screenKey: DocumentScreenKey = 'quality') {
  return layer === '8' ? y : documentTableY(y, screenKey);
}

function documentTextY(y: number, layer: string) {
  if (layer === '7' && y > 110) {
    return BOARD_NAME_CENTER_Y + BOARD_NAME_VISUAL_OFFSET_Y;
  }

  return layer === '5' ? TITLE_CENTER_Y : documentY(y);
}

function isBoardNameText(layer: string, y: number) {
  return layer === '7' && y > 110;
}

function getDocumentTextLabel(text: string, screenTitle: string) {
  return text === '콘크리트 품질시험' ? screenTitle : text;
}

function isAdAreaDxfText(text: { y: number; layer: string }) {
  const y = documentTextY(text.y, text.layer);

  return y >= AD_AREA_TOP && y <= AD_AREA_TOP + AD_AREA_HEIGHT;
}

function isAdAreaPolyline(points: Array<[number, number]>) {
  if (points.length === 0) {
    return false;
  }

  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const isWideAdLine = maxX - minX >= BOARD_WIDTH - 2 && minY >= AD_AREA_TOP - 1 && maxY <= AD_AREA_TOP + AD_AREA_HEIGHT + 1;
  const isAdRectSide = minX <= 1 && maxX >= BOARD_WIDTH - 1 && minY >= AD_AREA_TOP - 1 && maxY <= AD_AREA_TOP + AD_AREA_HEIGHT + 1;

  return isWideAdLine || isAdRectSide;
}

function isOriginalAdAreaPolyline(polyline: { layer: string; points: number[][] }) {
  if (polyline.layer !== '9') {
    return false;
  }

  const xs = polyline.points.map(([x]) => x);
  const ys = polyline.points.map(([, y]) => y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);

  return minX <= 1
    && maxX >= BOARD_WIDTH - 1
    && Math.abs(minY - ORIGINAL_AD_AREA_TOP) <= 1
    && Math.abs(maxY - (ORIGINAL_AD_AREA_TOP + AD_AREA_HEIGHT)) <= 1;
}

function isHomeTopGuidePolyline(points: Array<[number, number]>) {
  if (points.length === 0) {
    return false;
  }

  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const isHorizontalLine = maxX - minX >= BOARD_WIDTH - 2 && maxY - minY <= 1;
  const isWideTopGuideShape = maxX - minX >= BOARD_WIDTH - 2 && maxY <= BOARD_NAME_AREA_TOP + 1;

  return isWideTopGuideShape || (isHorizontalLine && maxY <= BOARD_NAME_AREA_TOP);
}

function pad2(value: number) {
  return String(value).padStart(2, '0');
}

function getBoardDateLabel(date: Date) {
  return `${pad2(date.getFullYear() % 100)}.${pad2(date.getMonth() + 1)}.${pad2(date.getDate())} ${KOREAN_WEEKDAYS[date.getDay()]}`;
}

function getTodayBoardDateLabel() {
  return getBoardDateLabel(new Date());
}

function getMonthDays(monthDate: Date) {
  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();
  const firstDay = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  return {
    firstWeekday: firstDay.getDay(),
    days: Array.from({ length: daysInMonth }, (_, index) => new Date(year, month, index + 1)),
  };
}

function getDateTarget(screenKey: DocumentScreenKey) {
  return screenKey === 'wallRebar' || screenKey === 'columnRebar' || screenKey === 'beamRebar'
    ? { left: 235, top: 169.571, right: 345, bottom: 194.571 }
    : { left: 235, top: 169.571, right: 345, bottom: 199.571 };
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
  if (text.key === 'date') {
    return values?.date?.trim() || getTodayBoardDateLabel();
  }

  const fieldKey = getTableTextFieldKey(screenKey, text.key);
  const value = fieldKey ? values?.[fieldKey]?.trim() : undefined;
  return value || text.label;
}

function isNumericInputField(fieldKey: BoardFieldKey) {
  return [
    'spec',
    'count',
    'concreteTemperature',
    'airTemperature',
    'slump',
    'airContent',
    'chloride',
    'unitWater',
  ].includes(fieldKey);
}

function sanitizeSignedDecimalInput(value: string, decimalPlaces?: number) {
  const hasLeadingMinus = value.trimStart().startsWith('-');
  const unsigned = value.replace(/-/g, '').replace(/[^0-9.]/g, '');
  const [integerPart, ...decimalParts] = unsigned.split('.');
  const decimalPart = decimalParts.join('');
  const nextDecimalPart = decimalPlaces === undefined ? decimalPart : decimalPart.slice(0, decimalPlaces);
  const decimalText = value.includes('.') && decimalPlaces !== 0 ? `.${nextDecimalPart}` : '';
  return `${hasLeadingMinus ? '-' : ''}${integerPart}${decimalText}`;
}

function sanitizeUnsignedDecimalInput(value: string, decimalPlaces?: number) {
  return sanitizeSignedDecimalInput(value.replace(/-/g, ''), decimalPlaces).replace(/-/g, '');
}

function sanitizeDocumentInputValue(screenKey: DocumentScreenKey, fieldKey: BoardFieldKey, value: string) {
  if (fieldKey === 'count' || fieldKey === 'slump') {
    return value.replace(/\D/g, '').slice(0, 3);
  }

  if (fieldKey === 'concreteTemperature' || fieldKey === 'unitWater') {
    return sanitizeUnsignedDecimalInput(value, 1);
  }

  if (fieldKey === 'airTemperature') {
    return sanitizeSignedDecimalInput(value, 1);
  }

  if (fieldKey === 'airContent') {
    const sanitized = sanitizeUnsignedDecimalInput(value, 1);
    const [integerPart, decimalPart] = sanitized.split('.');
    return `${integerPart.slice(0, 1)}${sanitized.includes('.') ? `.${decimalPart ?? ''}` : ''}`;
  }

  if (fieldKey === 'chloride') {
    return sanitizeUnsignedDecimalInput(value, 3);
  }

  if (fieldKey === 'spec') {
    if (screenKey === 'columnRebar' || screenKey === 'beamRebar') {
      return value.replace(/[A-WYZa-wyzㄱ-ㅎㅏ-ㅣ가-힣]/g, '');
    }

    return value.replace(/[^0-9.-]/g, '');
  }

  return value;
}

function getDocumentInputKeyboardType(fieldKey: BoardFieldKey) {
  return 'default' as const;
}

function allowsMinusInput(fieldKey: BoardFieldKey) {
  return fieldKey === 'spec' || fieldKey === 'airTemperature';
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


const ASCENDING_RECENT_RECORD_FIELDS: Partial<Record<DocumentScreenKey, BoardFieldKey[]>> = {
  quality: [
    'spec',
    'count',
    'concreteTemperature',
    'airTemperature',
    'slump',
    'airContent',
    'chloride',
    'unitWater',
  ],
  columnRebar: ['spec'],
  beamRebar: ['spec'],
};

function compareRecentRecordValues(left: string, right: string) {
  return left.localeCompare(right, 'ko-KR', {
    numeric: true,
    sensitivity: 'base',
  });
}

function shouldSortRecentRecordsByValue(boardKey: DocumentScreenKey, fieldKey: BoardFieldKey | null) {
  if (!fieldKey) {
    return false;
  }

  return ASCENDING_RECENT_RECORD_FIELDS[boardKey]?.includes(fieldKey) ?? false;
}

function sortRecentRecordsForDisplay(
  records: RecentRecord[],
  boardKey: DocumentScreenKey,
  fieldKey: BoardFieldKey | null,
) {
  if (!shouldSortRecentRecordsByValue(boardKey, fieldKey)) {
    return records;
  }

  return [...records].sort((left, right) => {
    const valueComparison = compareRecentRecordValues(left.value, right.value);

    if (valueComparison !== 0) {
      return valueComparison;
    }

    return right.id - left.id;
  });
}

function getRecentRecordDisplayLabel(record: RecentRecord, fieldKey: BoardFieldKey | null) {
  return fieldKey ? record.value : `${FIELD_LABELS[record.fieldKey]}: ${record.value}`;
}

function estimateRecentRecordCapsuleWidth(label: string) {
  const estimatedTextWidth = label.length * RECENT_RECORD_CAPSULE_TEXT_WIDTH_FACTOR;

  return Math.min(
    RECENT_RECORD_CAPSULE_MAX_WIDTH,
    Math.max(
      RECENT_RECORD_CAPSULE_MIN_WIDTH,
      estimatedTextWidth + RECENT_RECORD_CAPSULE_PADDING_X * 2,
    ),
  );
}

function estimatePickerListCapsuleWidth(label: string, maxWidth: number) {
  const estimatedTextWidth = label.length * RECENT_RECORD_CAPSULE_TEXT_WIDTH_FACTOR;

  return Math.min(
    maxWidth,
    Math.max(
      PICKER_LIST_MIN_CAPSULE_WIDTH,
      estimatedTextWidth + PICKER_LIST_CAPSULE_PADDING_X * 2,
    ),
  );
}

function getMaxPickerListCapsuleWidth(labels: string[], maxWidth: number) {
  return labels.reduce(
    (max, label) => Math.max(max, estimatePickerListCapsuleWidth(label, maxWidth)),
    PICKER_LIST_MIN_CAPSULE_WIDTH,
  );
}

function getRecentRecordCapsuleWidth(record: RecentRecord, label: string) {
  if (
    record.fieldKey === 'spec'
    && ['quality', 'columnRebar', 'beamRebar'].includes(record.boardKey)
  ) {
    return RECENT_RECORD_CAPSULE_MIN_WIDTH;
  }

  return estimateRecentRecordCapsuleWidth(label);
}

function isFixedSpecRecentRecord(record: RecentRecord) {
  return (
    record.fieldKey === 'spec'
    && ['quality', 'columnRebar', 'beamRebar'].includes(record.boardKey)
  );
}

function getAutoCapsuleFontSize(label: string, width: number) {
  const usableWidth = Math.max(width - RECENT_RECORD_CAPSULE_PADDING_X * 2, 1);
  const estimatedTextWidth = label.length * RECENT_RECORD_CAPSULE_TEXT_WIDTH_FACTOR;

  if (estimatedTextWidth <= usableWidth) {
    return 14;
  }

  return Math.max(10, Math.floor((14 * usableWidth) / estimatedTextWidth));
}

function getRecentRecordCapsuleFontSize(record: RecentRecord, label: string, width: number) {
  if (isFixedSpecRecentRecord(record)) {
    return 14;
  }

  return getAutoCapsuleFontSize(label, width);
}

function layoutSiteNameCapsules(siteNames: string[]) {
  const firstRowStartX = SITE_SELECT_FILTER_BUTTON.x + SITE_SELECT_FILTER_BUTTON.width + SITE_SELECT_CAPSULE_GAP;
  let x = firstRowStartX;
  let y = SITE_SELECT_FILTER_BUTTON.y;

  return siteNames.reduce<Array<{
    siteName: string;
    x: number;
    y: number;
    width: number;
  }>>((items, siteName) => {
    const width = Math.min(SITE_SELECT_CAPSULE_MAX_WIDTH, estimateRecentRecordCapsuleWidth(siteName));

    if (x + width > SITE_SELECT_CAPSULE_RIGHT) {
      x = SITE_SELECT_CAPSULE_LEFT;
      y += RECENT_RECORD_CAPSULE_HEIGHT + SITE_SELECT_CAPSULE_ROW_GAP;
    }

    if (y + RECENT_RECORD_CAPSULE_HEIGHT > BOARD_SELECT_HOME_DIVIDER_Y - SITE_SELECT_CAPSULE_GAP) {
      return items;
    }

    items.push({
      siteName,
      x,
      y,
      width,
    });
    x += width + SITE_SELECT_CAPSULE_GAP;

    return items;
  }, []);
}

function isModooPhotoFileName(fileName: string) {
  return /^modoo_\d{6}_\d{5}_.+_.+\.(jpe?g|png)$/i.test(fileName);
}

function getSiteNameFromPhotoFileName(fileName: string) {
  if (!isModooPhotoFileName(fileName)) {
    return null;
  }

  const baseName = fileName.replace(/\.(jpe?g|png)$/i, '');
  const parts = baseName.split('_');
  const siteName = parts.slice(4).join('_').trim();

  return siteName || null;
}

function getBoardNameFromPhotoFileName(fileName: string) {
  if (!isModooPhotoFileName(fileName)) {
    return null;
  }

  const baseName = fileName.replace(/\.(jpe?g|png)$/i, '');
  const parts = baseName.split('_');
  const boardName = parts[3]?.trim();

  return boardName || null;
}

function sanitizeGalleryAlbumName(value: string | null | undefined) {
  const normalized = (value || '')
    .trim()
    .replace(/[\\/:*?"<>|]/g, '')
    .replace(/\s+/g, ' ');

  return normalized || '현장명';
}

function sanitizePhotoFileNamePartForLookup(value: string | null | undefined, fallback: string) {
  const normalized = (value || fallback)
    .trim()
    .replace(/[\\/:*?"<>|]/g, '')
    .replace(/\s+/g, '');

  return normalized || fallback;
}

function getDocumentScreenFromPhotoFileName(fileName: string): DocumentScreenKey | null {
  const boardName = getBoardNameFromPhotoFileName(fileName);

  if (!boardName) {
    return null;
  }

  const match = (Object.keys(DOCUMENT_SCREENS) as DocumentScreenKey[]).find((screenKey) => (
    sanitizePhotoFileNamePartForLookup(DOCUMENT_SCREENS[screenKey].title, '') === boardName
  ));

  return match ?? null;
}

function getPhotoRecordSiteName(photo: PhotoRecord) {
  return getSiteNameFromPhotoFileName(photo.fileName) ?? photo.siteName?.trim() ?? null;
}

function getSiteNamesFromPhotoRecords(records: PhotoRecord[]) {
  const seenSiteNames = new Set<string>();
  const siteNamesFromPhotos: string[] = [];

  records
    .filter((photo) => isModooPhotoFileName(photo.fileName))
    .sort((left, right) => right.createdAt.localeCompare(left.createdAt))
    .forEach((photo) => {
      const siteName = getPhotoRecordSiteName(photo);

      if (!siteName || seenSiteNames.has(siteName)) {
        return;
      }

      seenSiteNames.add(siteName);
      siteNamesFromPhotos.push(siteName);
    });

  return siteNamesFromPhotos;
}

function getAlbumDisplayPhotos(records: PhotoRecord[], siteNameFilter: string | null = null): AlbumDisplayPhoto[] {
  const savedPhotos = records
    .filter((photo) => isModooPhotoFileName(photo.fileName))
    .filter((photo) => !siteNameFilter || getPhotoRecordSiteName(photo) === siteNameFilter)
    .sort((left, right) => right.createdAt.localeCompare(left.createdAt))
    .map((photo) => ({
      key: `saved-${photo.id}`,
      slotName: '촬영사진',
      source: { uri: photo.fileUri },
      photoRecord: photo,
      createdAt: photo.createdAt,
      isFixed: false,
    }));
  const fixedPhotos = albumTestImages.map((source, index) => ({
    key: `fixed-${index + 1}`,
    slotName: `고정${index + 1}`,
    source,
    photoRecord: null,
    createdAt: `9999-12-31T23:59:${String(59 - index).padStart(2, '0')}.000Z`,
    isFixed: true,
  }));

  return [...fixedPhotos, ...savedPhotos];
}
function getImageAspectRatio(source: ImageSourcePropType) {
  const resolvedSource = RNImage.resolveAssetSource(source);

  if (resolvedSource?.width && resolvedSource.height) {
    return resolvedSource.width / resolvedSource.height;
  }

  return 4 / 3;
}
function getContainRectForSource(source: ImageSourcePropType, containerWidth: number, containerHeight: number): ScreenRect {
  const aspectRatio = getImageAspectRatio(source);
  let imageWidth = containerWidth;
  let imageHeight = imageWidth / aspectRatio;

  if (imageHeight > containerHeight) {
    imageHeight = containerHeight;
    imageWidth = imageHeight * aspectRatio;
  }

  return {
    x: (containerWidth - imageWidth) / 2,
    y: (containerHeight - imageHeight) / 2,
    width: imageWidth,
    height: imageHeight,
  };
}

function layoutRecentRecordCapsules(records: RecentRecord[], fieldKey: BoardFieldKey | null) {
  let x = RECENT_RECORD_CAPSULE_X;
  let y = RECENT_RECORD_CAPSULE_TOP;

  return records.reduce<Array<{
    record: RecentRecord;
    label: string;
    x: number;
    y: number;
    width: number;
  }>>((items, record) => {
    const label = getRecentRecordDisplayLabel(record, fieldKey);
    const width = getRecentRecordCapsuleWidth(record, label);

    if (x + width > BOARD_WIDTH - RECENT_RECORD_CAPSULE_X) {
      x = RECENT_RECORD_CAPSULE_X;
      y += RECENT_RECORD_CAPSULE_HEIGHT + RECENT_RECORD_CAPSULE_ROW_GAP;
    }

    if (y + RECENT_RECORD_CAPSULE_HEIGHT > BOARD_SELECT_HOME_DIVIDER_Y - RECENT_RECORD_CAPSULE_GAP) {
      return items;
    }

    items.push({
      record,
      label,
      x,
      y,
      width,
    });
    x += width + RECENT_RECORD_CAPSULE_GAP;

    return items;
  }, []);
}

function layoutSymbolRecordCapsules(records: SymbolRecord[]) {
  let x = RECENT_RECORD_CAPSULE_X;
  let y = RECENT_RECORD_CAPSULE_TOP;

  return records.reduce<Array<{
    record: SymbolRecord;
    label: string;
    x: number;
    y: number;
    width: number;
  }>>((items, record) => {
    const label = record.symbolName;
    const width = estimateRecentRecordCapsuleWidth(label);

    if (x + width > BOARD_WIDTH - RECENT_RECORD_CAPSULE_X) {
      x = RECENT_RECORD_CAPSULE_X;
      y += RECENT_RECORD_CAPSULE_HEIGHT + RECENT_RECORD_CAPSULE_ROW_GAP;
    }

    if (y + RECENT_RECORD_CAPSULE_HEIGHT > BOARD_SELECT_HOME_DIVIDER_Y - RECENT_RECORD_CAPSULE_GAP) {
      return items;
    }

    items.push({
      record,
      label,
      x,
      y,
      width,
    });
    x += width + RECENT_RECORD_CAPSULE_GAP;

    return items;
  }, []);
}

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
    <G>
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
      {onPress ? (
        <Rect
          x={x}
          y={y}
          width={width}
          height={height}
          fill="#FFFFFF"
          opacity={0.01}
          onPress={onPress}
        />
      ) : null}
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

function DocumentHomeButtonRect({
  x,
  y,
  width,
  height,
  radius,
  variant,
  screenKey,
}: {
  x: number;
  y: number;
  width: number;
  height: number;
  radius?: number;
  variant: 'outline' | 'camera' | 'share' | 'recent' | 'symbol';
  screenKey?: DocumentScreenKey;
}) {
  const isBeigeBlackHome = isBeigeBlackDocumentScreen(screenKey);
  const isQualityLight = screenKey === 'quality' && !isBeigeBlackHome;

  if (isBeigeBlackHome && (variant === 'recent' || variant === 'symbol' || variant === 'outline')) {
    const underlineColor = variant === 'outline' ? '#FFFFFF' : '#000000';

    return (
      <G>
        <Line
          x1={x + 8}
          y1={y + height - 5}
          x2={x + width - 8}
          y2={y + height - 5}
          stroke={underlineColor}
          strokeWidth={1}
        />
      </G>
    );
  }

  if (variant === 'share') {
    return (
      <Rect
        x={x}
        y={y}
        width={width}
        height={height}
        rx={radius ?? height / 2}
        ry={radius ?? height / 2}
        fill="#FFFFFF"
        fillOpacity={isQualityLight ? 0.92 : 0.5}
        stroke={isQualityLight ? '#C7CDD4' : '#000000'}
        strokeWidth={1}
      />
    );
  }

  if (variant === 'recent' || variant === 'symbol') {
    return (
      <Rect
        x={x}
        y={y}
        width={width}
        height={height}
        rx={radius ?? height / 2}
        ry={radius ?? height / 2}
        fill={isQualityLight ? '#FFFFFF' : 'none'}
        stroke={isQualityLight ? '#C7CDD4' : '#000000'}
        strokeWidth={1}
      />
    );
  }

  return (
    <Rect
      x={x}
      y={y}
      width={width}
      height={height}
      rx={variant === 'camera' ? 15 : (radius ?? height / 2)}
      ry={variant === 'camera' ? 15 : (radius ?? height / 2)}
      fill={variant === 'camera' ? (isQualityLight ? '#1F4E79' : '#F6F2ED') : (isQualityLight ? '#FFFFFF' : 'none')}
      stroke={variant === 'camera' ? (isQualityLight ? '#1F4E79' : '#F6F2ED') : (isQualityLight ? '#C7CDD4' : '#FFFFFF')}
      strokeWidth={variant === 'camera' ? 1 : 2}
    />
  );
}

function getDocumentHomeBackgroundColor(screenKey?: DocumentScreenKey) {
  return isBeigeBlackDocumentScreen(screenKey) ? '#000000' : '#000000';
}

function getHomeTopSectionFill(screenKey?: DocumentScreenKey) {
  if (isBeigeBlackDocumentScreen(screenKey)) {
    return '#F6F2ED';
  }

  return screenKey === 'quality' ? '#FFFFFF' : '#F6F2ED';
}

function getHomeTopSectionStroke(screenKey?: DocumentScreenKey) {
  if (isBeigeBlackDocumentScreen(screenKey)) {
    return '#000000';
  }

  return screenKey === 'quality' ? '#D8DEE6' : '#000000';
}

function getDocumentButtonTextFill(screenKey: DocumentScreenKey, variant: 'outline' | 'camera' | 'share' | 'recent' | 'symbol') {
  if (isBeigeBlackDocumentScreen(screenKey)) {
    return variant === 'outline' ? '#FFFFFF' : '#000000';
  }

  if (screenKey !== 'quality') {
    return variant === 'outline' ? '#FFFFFF' : '#000000';
  }

  return variant === 'camera' ? '#FFFFFF' : '#111111';
}

function HomeTopSectionFrame({ screenKey }: { screenKey?: DocumentScreenKey }) {
  const radius = isBeigeBlackDocumentScreen(screenKey) ? 24 : HOME_TOP_SECTION_RADIUS;
  const bottomCurveTop = HOME_TOP_SECTION_HEIGHT - radius;
  const top = TITLE_AREA_TOP;

  return (
    <G>
      <Path
        d={[
          `M 0 ${top}`,
          `H ${BOARD_WIDTH}`,
          `V ${bottomCurveTop}`,
          `Q ${BOARD_WIDTH} ${HOME_TOP_SECTION_HEIGHT} ${BOARD_WIDTH - radius} ${HOME_TOP_SECTION_HEIGHT}`,
          `H ${radius}`,
          `Q 0 ${HOME_TOP_SECTION_HEIGHT} 0 ${bottomCurveTop}`,
          'Z',
        ].join(' ')}
        fill={getHomeTopSectionFill(screenKey)}
        stroke="none"
      />
      <Path
        d={[
          `M ${BOARD_WIDTH} ${top}`,
          `V ${AD_AREA_TOP}`,
          `M ${BOARD_WIDTH} ${AD_AREA_TOP + AD_AREA_HEIGHT}`,
          `V ${bottomCurveTop}`,
          `Q ${BOARD_WIDTH} ${HOME_TOP_SECTION_HEIGHT} ${BOARD_WIDTH - radius} ${HOME_TOP_SECTION_HEIGHT}`,
          `H ${radius}`,
          `Q 0 ${HOME_TOP_SECTION_HEIGHT} 0 ${bottomCurveTop}`,
          `M 0 ${AD_AREA_TOP + AD_AREA_HEIGHT}`,
          `V ${bottomCurveTop}`,
          `M 0 ${top}`,
          `V ${AD_AREA_TOP}`,
        ].join(' ')}
        fill="none"
        stroke={getHomeTopSectionStroke(screenKey)}
        strokeWidth={1}
      />
    </G>
  );
}

function AdArea({ showBorder = true, labelX = 20 }: { showBorder?: boolean; labelX?: number }) {
  return (
    <G>
      <Defs>
        <ClipPath id="ad-area-clip">
          <Rect
            x={1}
            y={AD_AREA_TOP + 1}
            width={BOARD_WIDTH - 2}
            height={AD_AREA_HEIGHT - 2}
          />
        </ClipPath>
      </Defs>
      <SvgImage
        href={topBannerDefaultImage}
        x={0}
        y={AD_AREA_TOP}
        width={BOARD_WIDTH}
        height={AD_AREA_HEIGHT}
        preserveAspectRatio="xMidYMid meet"
        clipPath="url(#ad-area-clip)"
      />
      {showBorder ? (
        <Rect
          x={0}
          y={AD_AREA_TOP}
          width={BOARD_WIDTH}
          height={AD_AREA_HEIGHT}
          fill="none"
          stroke="#9C8F7F"
          strokeWidth={1}
        />
      ) : null}
      <SvgText
        x={labelX}
        y={AD_AREA_TOP + 10}
        fill="#9C8F7F"
        fontSize={12}
        textAnchor="start"
        alignmentBaseline="hanging">
        {'[AD\uC601\uC5ED]'}
      </SvgText>
    </G>
  );
}

function BoardSelectSectionFrame({ radius = BOARD_SELECT_SECTION_RADIUS }: { radius?: number }) {
  const bottomCurveTop = BOARD_SELECT_SECTION_HEIGHT - radius;
  const top = TITLE_AREA_TOP;

  return (
    <Path
      d={[
        `M 0 ${top}`,
        `H ${BOARD_WIDTH}`,
        `V ${bottomCurveTop}`,
        `Q ${BOARD_WIDTH} ${BOARD_SELECT_SECTION_HEIGHT} ${BOARD_WIDTH - radius} ${BOARD_SELECT_SECTION_HEIGHT}`,
        `H ${radius}`,
        `Q 0 ${BOARD_SELECT_SECTION_HEIGHT} 0 ${bottomCurveTop}`,
        'Z',
      ].join(' ')}
      fill="#F6F2ED"
      stroke="#000000"
      strokeWidth={1}
    />
  );
}

function ListButtonRect({
  width,
  height,
  radius = 5,
  strokeWidth = 2,
}: {
  width: number;
  height: number;
  radius?: number;
  strokeWidth?: number;
}) {
  const inset = strokeWidth / 2;

  return (
    <Rect
      x={inset}
      y={inset}
      width={width - strokeWidth}
      height={height - strokeWidth}
      rx={Math.max(radius - inset, 0)}
      ry={Math.max(radius - inset, 0)}
      fill="none"
      stroke="#000000"
      strokeWidth={strokeWidth}
    />
  );
}

function PickerFooterButtonRect({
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
    <Rect
      x={x}
      y={y}
      width={width}
      height={height}
      rx={radius ?? height / 2}
      ry={radius ?? height / 2}
      fill="#F6F2ED"
      stroke="#F6F2ED"
      strokeWidth={1}
    />
  );
}

function AlbumButtonRect({
  x,
  y,
  width,
  height,
  radius,
  stroke = '#F6F2ED',
}: {
  x: number;
  y: number;
  width: number;
  height: number;
  radius?: number;
  stroke?: string;
}) {
  return (
    <Rect
      x={x}
      y={y}
      width={width}
      height={height}
      rx={radius ?? height / 2}
      ry={radius ?? height / 2}
      fill="#F6F2ED"
      stroke={stroke}
      strokeWidth={1}
    />
  );
}

function PhotoScreenButtonRect({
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
    <Rect
      x={x}
      y={y}
      width={width}
      height={height}
      rx={radius ?? height / 2}
      ry={radius ?? height / 2}
      fill="#F6F2ED"
      stroke="#F6F2ED"
      strokeWidth={1}
    />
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

function renderScaledTableText({
  keyPrefix,
  text,
  screenKey,
  values,
  x,
  y,
  scaleValue,
}: {
  keyPrefix: string;
  text: TableCellText;
  screenKey: DocumentScreenKey;
  values: BoardDraftValues | undefined;
  x: number;
  y: number;
  scaleValue: number;
}) {
  const displayLabel = getDisplayTableLabel(text, screenKey, values);

  return (
    <SvgText
      key={`${keyPrefix}-${text.key}`}
      x={x}
      y={y}
      fill={getTextFill(displayLabel)}
      fontSize={text.fontSize * scaleValue}
      fontWeight="700"
      textAnchor={text.anchor}
      alignmentBaseline="central">
      {Array.isArray(displayLabel)
        ? displayLabel.map((line, lineIndex) => (
            <TSpan key={`${keyPrefix}-${text.key}-${lineIndex}`} x={x} dy={lineIndex === 0 ? -6 * scaleValue : 12 * scaleValue}>
              {line}
            </TSpan>
          ))
        : displayLabel}
    </SvgText>
  );
}

function qualityPhotoTableTextX(x: number) {
  return moveTableX(x);
}

function qualityPhotoTableTextY(y: number) {
  return moveTableY(y - DOCUMENT_Y_OFFSET);
}

function QualityPhotoDocumentTable({ values }: { values: BoardDraftValues | undefined }) {
  return (
    <G transform={DOCUMENT_TABLE_SCALE_TRANSFORM}>
      <Rect
        x={moveTableX(DOCUMENT_TABLE.x)}
        y={moveTableY(DOCUMENT_TABLE.y)}
        width={DOCUMENT_TABLE.width}
        height={DOCUMENT_TABLE.height}
        fill="#ffffff"
      />
      {tablePolylines.map((polyline, index) => (
        <Polygon
          key={`quality-photo-polyline-${index}`}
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
          key={`quality-photo-line-${index}`}
          x1={moveTableX(line.x1)}
          y1={moveTableY(line.y1)}
          x2={moveTableX(line.x2)}
          y2={moveTableY(line.y2)}
          stroke="#000000"
          strokeWidth={1}
        />
      ))}

      {getDocumentTableTexts(DOCUMENT_SCREENS.quality.title, 'quality').map((text) => renderScaledTableText({
        keyPrefix: 'quality-photo-text',
        text,
        screenKey: 'quality',
        values,
        x: qualityPhotoTableTextX(text.x),
        y: qualityPhotoTableTextY(text.y),
        scaleValue: 1,
      }))}
    </G>
  );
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

function FoundationRebarPhotoDocumentTable({ values }: { values: BoardDraftValues | undefined }) {
  const photoTablePolylines = foundationRebarPolylines.filter((polyline) => (
    polyline.layer === '6' && !isWorkTypeTrianglePolyline(polyline)
  ));
  const photoTableLines = getDocumentLines('foundationRebar', foundationRebarLines);
  const photoTableTexts = getFoundationRebarTableTexts(foundationRebarScreenTitle);

  return (
    <G>
      <Rect
        x={foundationRebarPhotoTableX(DOCUMENT_TABLE.x)}
        y={foundationRebarPhotoTableY(documentTableY(DOCUMENT_TABLE.y, 'foundationRebar'))}
        width={DOCUMENT_TABLE.width * FOUNDATION_REBAR_PHOTO_TABLE_SCALE}
        height={DOCUMENT_TABLE.height * FOUNDATION_REBAR_PHOTO_TABLE_SCALE}
        fill="#ffffff"
      />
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

      {photoTableTexts.map((text) => renderScaledTableText({
        keyPrefix: 'foundation-rebar-photo-text',
        text,
        screenKey: 'foundationRebar',
        values,
        x: foundationRebarPhotoTableX(text.x),
        y: foundationRebarPhotoTableY(text.y),
        scaleValue: FOUNDATION_REBAR_PHOTO_TABLE_SCALE,
      }))}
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

function FoundationSlabRebarPhotoDocumentTable({ values }: { values: BoardDraftValues | undefined }) {
  const photoTablePolylines = foundationSlabRebarPolylines.filter((polyline) => (
    polyline.layer === '6' && !isWorkTypeTrianglePolyline(polyline)
  ));
  const photoTableLines = getDocumentLines('foundationSlabRebar', foundationSlabRebarLines);
  const photoTableTexts = getFoundationSlabRebarTableTexts(foundationSlabRebarScreenTitle);

  return (
    <G>
      <Rect
        x={foundationSlabRebarPhotoTableX(DOCUMENT_TABLE.x)}
        y={foundationSlabRebarPhotoTableY(documentTableY(DOCUMENT_TABLE.y, 'foundationSlabRebar'))}
        width={DOCUMENT_TABLE.width * FOUNDATION_SLAB_REBAR_PHOTO_TABLE_SCALE}
        height={DOCUMENT_TABLE.height * FOUNDATION_SLAB_REBAR_PHOTO_TABLE_SCALE}
        fill="#ffffff"
      />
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

      {photoTableTexts.map((text) => renderScaledTableText({
        keyPrefix: 'foundation-slab-rebar-photo-text',
        text,
        screenKey: 'foundationSlabRebar',
        values,
        x: foundationSlabRebarPhotoTableX(text.x),
        y: foundationSlabRebarPhotoTableY(text.y),
        scaleValue: FOUNDATION_SLAB_REBAR_PHOTO_TABLE_SCALE,
      }))}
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

function WallRebarPhotoDocumentTable({ values }: { values: BoardDraftValues | undefined }) {
  const photoTablePolylines = wallRebarPolylines.filter((polyline) => (
    polyline.layer === '6' && !isWorkTypeTrianglePolyline(polyline)
  ));
  const photoTableLines = getDocumentLines('wallRebar', wallRebarLines);
  const photoTableTexts = getWallRebarTableTexts(wallRebarScreenTitle);
  const reinforcingTop = documentY(WALL_REBAR_HORIZONTAL_SPLIT_Y);
  const reinforcingBottom = documentY(319.571);

  return (
    <G>
      <Rect
        x={wallRebarPhotoTableX(DOCUMENT_TABLE.x)}
        y={wallRebarPhotoTableY(documentTableY(DOCUMENT_TABLE.y, 'wallRebar'))}
        width={DOCUMENT_TABLE.width * WALL_REBAR_PHOTO_TABLE_SCALE}
        height={DOCUMENT_TABLE.height * WALL_REBAR_PHOTO_TABLE_SCALE}
        fill="#ffffff"
      />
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

      {photoTableTexts.map((text) => renderScaledTableText({
        keyPrefix: 'wall-rebar-photo-text',
        text,
        screenKey: 'wallRebar',
        values,
        x: wallRebarPhotoTableX(text.x),
        y: wallRebarPhotoTableY(text.y),
        scaleValue: WALL_REBAR_PHOTO_TABLE_SCALE,
      }))}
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

function ColumnRebarPhotoDocumentTable({ values }: { values: BoardDraftValues | undefined }) {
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
      <Rect
        x={columnRebarPhotoTableX(DOCUMENT_TABLE.x)}
        y={columnRebarPhotoTableY(documentTableY(DOCUMENT_TABLE.y, 'columnRebar'))}
        width={DOCUMENT_TABLE.width * COLUMN_REBAR_PHOTO_TABLE_SCALE}
        height={DOCUMENT_TABLE.height * COLUMN_REBAR_PHOTO_TABLE_SCALE}
        fill="#ffffff"
      />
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

      {photoTableTexts.map((text) => renderScaledTableText({
        keyPrefix: 'column-rebar-photo-text',
        text,
        screenKey: 'columnRebar',
        values,
        x: columnRebarPhotoTableX(text.x),
        y: columnRebarPhotoTableY(text.y),
        scaleValue: COLUMN_REBAR_PHOTO_TABLE_SCALE,
      }))}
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

function BeamRebarPhotoDocumentTable({ values }: { values: BoardDraftValues | undefined }) {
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
      <Rect
        x={beamRebarPhotoTableX(DOCUMENT_TABLE.x)}
        y={beamRebarPhotoTableY(documentTableY(DOCUMENT_TABLE.y, 'beamRebar'))}
        width={DOCUMENT_TABLE.width * BEAM_REBAR_PHOTO_TABLE_SCALE}
        height={DOCUMENT_TABLE.height * BEAM_REBAR_PHOTO_TABLE_SCALE}
        fill="#ffffff"
      />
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

      {photoTableTexts.map((text) => renderScaledTableText({
        keyPrefix: 'beam-rebar-photo-text',
        text,
        screenKey: 'beamRebar',
        values,
        x: beamRebarPhotoTableX(text.x),
        y: beamRebarPhotoTableY(text.y),
        scaleValue: BEAM_REBAR_PHOTO_TABLE_SCALE,
      }))}
    </G>
  );
}

function PhotoDocumentOverlay({
  photoScreenKey,
  values,
}: {
  photoScreenKey: PhotoScreenKey;
  values: BoardDraftValues | undefined;
}) {
  if (photoScreenKey === 'qualityPhoto') {
    return <QualityPhotoDocumentTable values={values} />;
  }
  if (photoScreenKey === 'foundationRebarPhoto') {
    return <FoundationRebarPhotoDocumentTable values={values} />;
  }
  if (photoScreenKey === 'foundationSlabRebarPhoto') {
    return <FoundationSlabRebarPhotoDocumentTable values={values} />;
  }
  if (photoScreenKey === 'wallRebarPhoto') {
    return <WallRebarPhotoDocumentTable values={values} />;
  }
  if (photoScreenKey === 'columnRebarPhoto') {
    return <ColumnRebarPhotoDocumentTable values={values} />;
  }
  if (photoScreenKey === 'beamRebarPhoto') {
    return <BeamRebarPhotoDocumentTable values={values} />;
  }

  return null;
}

function getPhotoMediaAssetId(photo: PhotoRecord) {
  const assetId = photo.metadata?.mediaLibraryAssetId;
  return typeof assetId === 'string' && assetId.length > 0 ? assetId : null;
}

async function getAlbumPhotoAssets(album: MediaLibrary.Album) {
  const assets: MediaLibrary.Asset[] = [];
  let after: string | undefined;
  let hasNextPage = true;

  while (hasNextPage) {
    const page = await MediaLibrary.getAssetsAsync({
      album,
      first: 100,
      after,
      mediaType: MediaLibrary.MediaType.photo,
    });

    assets.push(...page.assets);
    hasNextPage = page.hasNextPage;
    after = page.endCursor;
  }

  return assets;
}

async function savePhotoToSiteAlbum(fileUri: string, siteName: string | null | undefined, fileName: string) {
  const albumName = sanitizeGalleryAlbumName(siteName);
  const album = await MediaLibrary.getAlbumAsync(albumName);

  if (album) {
    const asset = await MediaLibrary.createAssetAsync(fileUri, album);
    return asset.id;
  }

  try {
    const createdAlbum = await MediaLibrary.createAlbumAsync(albumName, undefined, false, fileUri);
    const matchingAssetIds = await findMediaLibraryAssetIdsByFileName(fileName, albumName);
    const createdAlbumAssets = await getAlbumPhotoAssets(createdAlbum);
    const assetId = matchingAssetIds[0] ?? createdAlbumAssets.find((asset) => asset.filename === fileName)?.id ?? createdAlbumAssets[0]?.id;

    if (assetId) {
      return assetId;
    }
  } catch (error) {
    console.warn('Failed to create site album with local uri.', error);
  }

  throw new Error('Could not save photo directly to the site album.');
}

async function isMediaLibraryAssetAvailable(assetId: string) {
  try {
    await MediaLibrary.getAssetInfoAsync(assetId);
    return true;
  } catch {
    return false;
  }
}

async function findMediaLibraryAssetIdsByFileName(fileName: string, siteName?: string | null) {
  const albumNames = siteName ? [sanitizeGalleryAlbumName(siteName)] : undefined;
  const albums = albumNames
    ? (await Promise.all(albumNames.map((albumName) => MediaLibrary.getAlbumAsync(albumName).catch(() => null))))
      .filter((album): album is MediaLibrary.Album => Boolean(album))
    : await MediaLibrary.getAlbumsAsync({ includeSmartAlbums: false }).catch(() => []);

  if (albums.length === 0) {
    return [];
  }

  const matchedIds: string[] = [];

  for (const album of albums) {
    const assets = await getAlbumPhotoAssets(album);
    assets.forEach((asset) => {
      if (asset.filename === fileName) {
        matchedIds.push(asset.id);
      }
    });
  }

  return matchedIds;
}

async function getPhotoMediaAssetIdsForDelete(photo: PhotoRecord) {
  const assetIds = new Set<string>();
  const storedAssetId = getPhotoMediaAssetId(photo);

  if (storedAssetId) {
    assetIds.add(storedAssetId);
  }

  const matchedAssetIds = await findMediaLibraryAssetIdsByFileName(photo.fileName, getPhotoRecordSiteName(photo)).catch((error: unknown) => {
    console.warn('Failed to find photo assets by file name.', error);
    return [];
  });

  matchedAssetIds.forEach((assetId) => assetIds.add(assetId));

  return [...assetIds];
}

async function deleteSiteAlbumIfEmpty(siteName: string | null) {
  if (!siteName) {
    return;
  }

  const album = await MediaLibrary.getAlbumAsync(sanitizeGalleryAlbumName(siteName)).catch(() => null);

  if (!album) {
    return;
  }

  const page = await MediaLibrary.getAssetsAsync({
    album,
    first: 1,
    mediaType: MediaLibrary.MediaType.photo,
  });

  if (page.assets.length === 0) {
    await MediaLibrary.deleteAlbumsAsync([album], true);
  }
}

async function deletePhotoFromAppAndDevice(photo: PhotoRecord) {
  const mediaAssetIds = await getPhotoMediaAssetIdsForDelete(photo);
  const siteName = getPhotoRecordSiteName(photo);

  if (mediaAssetIds.length > 0) {
    await MediaLibrary.deleteAssetsAsync(mediaAssetIds);
  }

  if (photo.fileUri.startsWith('file://')) {
    await FileSystem.deleteAsync(photo.fileUri, { idempotent: true });
  }

  await deleteSiteAlbumIfEmpty(siteName).catch((error: unknown) => {
    console.warn('Failed to delete empty site album.', error);
  });
}

async function reconcilePhotoRecordsWithDeviceLibrary(records: PhotoRecord[]) {
  const albums = await MediaLibrary.getAlbumsAsync({ includeSmartAlbums: false }).catch((error: unknown) => {
    console.warn('Failed to scan device albums.', error);
    return null;
  });

  if (!albums) {
    return records;
  }

  const galleryPhotosByFileName = new Map<string, { asset: MediaLibrary.Asset; albumTitle: string }>();
  const knownSiteNames = new Set(
    records
      .map(getPhotoRecordSiteName)
      .filter((siteName): siteName is string => Boolean(siteName)),
  );

  for (const album of albums) {
    const assets = await getAlbumPhotoAssets(album);

    if (assets.length === 0 && knownSiteNames.has(album.title)) {
      await MediaLibrary.deleteAlbumsAsync([album], true).catch((error: unknown) => {
        console.warn('Failed to delete empty known site album.', error);
      });
      continue;
    }

    assets.forEach((asset) => {
      if (!isModooPhotoFileName(asset.filename) || galleryPhotosByFileName.has(asset.filename)) {
        return;
      }

      galleryPhotosByFileName.set(asset.filename, {
        asset,
        albumTitle: album.title,
      });
    });
  }

  const staleRecords: PhotoRecord[] = [];
  const existingFileNames = new Set<string>();

  for (const photo of records) {
    if (!isModooPhotoFileName(photo.fileName)) {
      existingFileNames.add(photo.fileName);
      continue;
    }

    const galleryPhoto = galleryPhotosByFileName.get(photo.fileName);

    if (!galleryPhoto) {
      staleRecords.push(photo);
      continue;
    }

    if (!photo.fileUri.startsWith('file://')) {
      existingFileNames.add(photo.fileName);
      continue;
    }

    const fileInfo = await FileSystem.getInfoAsync(photo.fileUri);
    if (!fileInfo.exists) {
      staleRecords.push(photo);
      continue;
    }

    existingFileNames.add(photo.fileName);
  }

  if (staleRecords.length > 0) {
    const staleIds = staleRecords.map((photo) => photo.id);
    await deletePhotoRecords(staleIds).catch((error: unknown) => {
      console.warn('Failed to remove stale photo records.', error);
    });
    await Promise.all(
      staleRecords.map((photo) => FileSystem.deleteAsync(photo.fileUri, { idempotent: true }))
    ).catch((error: unknown) => {
      console.warn('Failed to remove stale photo files.', error);
    });
  }

  for (const [fileName, galleryPhoto] of galleryPhotosByFileName.entries()) {
    if (existingFileNames.has(fileName)) {
      continue;
    }

    const boardKey = getDocumentScreenFromPhotoFileName(fileName);
    const siteName = getSiteNameFromPhotoFileName(fileName) ?? galleryPhoto.albumTitle;

    if (!boardKey) {
      continue;
    }

    await savePhotoRecord({
      boardKey,
      photoScreenKey: PHOTO_SCREEN_BY_DOCUMENT[boardKey],
      siteName,
      fileName,
      fileUri: galleryPhoto.asset.uri,
      width: galleryPhoto.asset.width,
      height: galleryPhoto.asset.height,
      metadata: {
        syncedFromGallery: true,
        galleryAlbumTitle: galleryPhoto.albumTitle,
        mediaLibraryAssetId: galleryPhoto.asset.id,
      },
      createdAt: new Date(galleryPhoto.asset.creationTime || Date.now()).toISOString(),
    }).catch((error: unknown) => {
      console.warn('Failed to save synced gallery photo record.', error);
    });
  }

  return loadPhotoRecords();
}

export default function App() {
  const [activeScreen, setActiveScreen] = useState<ActiveScreenKey>(INITIAL_SCREEN);
  const [lastDocumentScreen, setLastDocumentScreen] = useState<DocumentScreenKey>(AFTER_LOADING_SCREEN);
  const [selectedInputField, setSelectedInputField] = useState<{
    screenKey: DocumentScreenKey;
    fieldKey: BoardFieldKey;
  } | null>(null);
  const [calendarScreen, setCalendarScreen] = useState<DocumentScreenKey | null>(null);
  const [calendarMonth, setCalendarMonth] = useState(() => new Date());
  const [replaceInputOnNextKey, setReplaceInputOnNextKey] = useState(false);
  const [draftValuesByScreen, setDraftValuesByScreen] = useState<Partial<Record<DocumentScreenKey, BoardDraftValues>>>({});
  const [recentRecords, setRecentRecords] = useState<RecentRecord[]>([]);
  const [recentRecordsFieldKey, setRecentRecordsFieldKey] = useState<BoardFieldKey | null>(null);
  const [recentRecordSelectionMode, setRecentRecordSelectionMode] = useState(false);
  const [selectedRecentRecordIds, setSelectedRecentRecordIds] = useState<number[]>([]);
  const [symbolRecords, setSymbolRecords] = useState<SymbolRecord[]>([]);
  const [symbolRecordSelectionMode, setSymbolRecordSelectionMode] = useState(false);
  const [selectedSymbolRecordIds, setSelectedSymbolRecordIds] = useState<number[]>([]);
  const [siteNames, setSiteNames] = useState<string[]>([]);
  const [selectedSiteName, setSelectedSiteName] = useState<string | null>(null);
  const [albumSiteNameFilter, setAlbumSiteNameFilter] = useState<string | null>(null);
  const [albumPhotoRecords, setAlbumPhotoRecords] = useState<PhotoRecord[]>([]);
  const [albumSelectionMode, setAlbumSelectionMode] = useState(false);
  const [selectedAlbumPhotoIds, setSelectedAlbumPhotoIds] = useState<number[]>([]);
  const [selectedAlbumDisplayPhoto, setSelectedAlbumDisplayPhoto] = useState<AlbumDisplayPhoto | null>(null);
  const [selectedPhotoRecord, setSelectedPhotoRecord] = useState<PhotoRecord | null>(null);
  const [hiddenAlbumPhotoKey, setHiddenAlbumPhotoKey] = useState<string | null>(null);
  const [heroTransition, setHeroTransition] = useState<HeroTransitionState | null>(null);
  const [isCapturingPhoto, setIsCapturingPhoto] = useState(false);
  const [capturedCameraPhotoUri, setCapturedCameraPhotoUri] = useState<string | null>(null);
  const [detailDeleteToastVisible, setDetailDeleteToastVisible] = useState(false);
  const [adRemovePopupVisible, setAdRemovePopupVisible] = useState(false);
  const [documentSwipePreviewScreen, setDocumentSwipePreviewScreen] = useState<DocumentScreenKey | null>(null);
  const [documentSwipePreviewDirection, setDocumentSwipePreviewDirection] = useState<'previous' | 'next' | null>(null);
  const [noticeWebViewErrorShown, setNoticeWebViewErrorShown] = useState(false);
  const [noticeWebViewLoaded, setNoticeWebViewLoaded] = useState(false);
  const [noticeWebViewFailed, setNoticeWebViewFailed] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const permissionIntroHandled = useRef(false);
  const cameraRef = useRef<CameraView>(null);
  const photoCompositeRef = useRef<View>(null);
  const albumThumbRefs = useRef<Record<string, View | null>>({});
  const albumGridScrollRef = useRef<ScrollView>(null);
  const detailThumbStripRef = useRef<ScrollView>(null);
  const albumScrollOffsetY = useRef(0);
  const detailThumbCurrentKey = useRef<string | null>(null);
  const isDetailThumbAutoScrolling = useRef(false);
  const suppressNextDetailThumbAutoCenter = useRef(false);
  const detailThumbAutoScrollTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const detailDeleteToastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const documentSwipeStart = useRef<{ x: number; y: number; time: number } | null>(null);
  const documentSlideX = useRef(new Animated.Value(0)).current;
  const heroX = useSharedValue(0);
  const heroY = useSharedValue(0);
  const heroWidth = useSharedValue(0);
  const heroHeight = useSharedValue(0);
  const heroRadius = useSharedValue(12);
  const heroBackgroundOpacity = useSharedValue(0);
  const detailUiOpacity = useSharedValue(0);
  const detailZoomUiOpacity = useSharedValue(1);
  const detailCarouselX = useSharedValue(0);
  const detailCarouselIndex = useSharedValue(0);
  const detailCarouselMaxIndex = useSharedValue(0);
  const detailScale = useSharedValue(1);
  const detailBaseScale = useSharedValue(1);
  const detailTranslateX = useSharedValue(0);
  const detailTranslateY = useSharedValue(0);
  const detailBaseTranslateX = useSharedValue(0);
  const detailBaseTranslateY = useSharedValue(0);
  const { width, height } = useWindowDimensions();

  useEffect(() => {
    if (activeScreen !== 'loading') {
      return undefined;
    }

    let isMounted = true;
    const minimumLoading = new Promise((resolve) => {
      setTimeout(resolve, LOADING_MIN_DURATION_MS);
    });

    const initializeStorage = initializeAppDatabase()
      .then(() => seedDefaultRecentRecordsIfNeeded());

    Promise.all([minimumLoading, initializeStorage])
      .then(() => enforceStartupPermissions())
      .then(async (canStart) => {
        if (canStart) {
          await showManagedPhotosNoticeIfNeeded();
        }

        return canStart;
      })
      .catch((error: unknown) => {
        console.error('Failed to initialize app database.', error);
        return false;
      })
      .then((canStart) => {
        if (isMounted && canStart) {
          setActiveScreen(AFTER_LOADING_SCREEN);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [activeScreen]);

  useEffect(() => {
    let isMounted = true;

    loadSelectedSiteName()
      .then((siteName) => {
        if (isMounted) {
          setSelectedSiteName(siteName);
        }
      })
      .catch((error: unknown) => {
        console.error('Failed to load selected site name.', error);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const qualityScale = width / BOARD_WIDTH;
  const scale = Math.min(width / BOARD_WIDTH, height / BOARD_HEIGHT);
  const boardPressableStyle = (x: number, y: number, pressableWidth: number, pressableHeight: number, scaleValue: number) => ({
    position: 'absolute' as const,
    left: x * scaleValue,
    top: y * scaleValue,
    width: pressableWidth * scaleValue,
    height: pressableHeight * scaleValue,
  });
  const requestPermissionsWithIntro = async () => {
    const cameraPermission = await requestCameraPermission();
    return cameraPermission.granted;
  };
  const showPermissionRequiredAlert = () => {
    Alert.alert('권한 설정 필요', PERMISSION_REQUIRED_MESSAGE);
  };
  const ensureCameraPermission = async () => {
    const permissions = await getCapturePermissions();

    if (hasRequiredCapturePermissions(permissions)) {
      return true;
    }

    const cameraPermission = await requestCameraPermission();

    if (cameraPermission.granted) {
      return true;
    }

    showPermissionRequiredAlert();
    return false;
  };
  const ensureMediaLibraryPermission = async () => {
    const permissions = await getCapturePermissions();

    if (permissions.mediaLibrary?.granted) {
      return true;
    }

    const mediaLibraryPermission = await requestMediaLibraryPermission();

    if (mediaLibraryPermission?.granted) {
      return true;
    }

    showPermissionRequiredAlert();
    return false;
  };
  const ensureCapturePermissions = async () => (
    await ensureCameraPermission()
    && await ensureMediaLibraryPermission()
  );
  const showInitialPermissionIntroIfNeeded = async () => {
    if (permissionIntroHandled.current) {
      return;
    }

    permissionIntroHandled.current = true;
    const introShown = await loadAppSetting(PERMISSION_INTRO_SETTING_KEY);
    const permissions = await getCapturePermissions();

    if (introShown === 'true' && hasRequiredCapturePermissions(permissions)) {
      return;
    }

    Alert.alert('권한 안내', PERMISSION_INTRO_MESSAGE, [
      {
        text: '확인',
        onPress: () => {
          void requestPermissionsWithIntro()
            .then((granted) => {
              if (!granted) {
                showPermissionRequiredAlert();
              }
              return saveAppSetting(PERMISSION_INTRO_SETTING_KEY, 'true');
            })
            .catch((error: unknown) => {
              console.error('Failed to request initial permissions.', error);
              showPermissionRequiredAlert();
            });
        },
      },
    ]);
  };
  const showStartupPermissionExitAlert = (message: string) => {
    Alert.alert('권한 필요', message, [
      {
        text: '확인',
        onPress: () => BackHandler.exitApp(),
      },
    ], { cancelable: false });
  };
  const requestAllStartupPermissions = async () => {
    const cameraPermission = await requestCameraPermission();
    if (!cameraPermission.granted) {
      return {
        granted: false,
        blocked: cameraPermission.canAskAgain === false,
      };
    }

    const mediaLibraryPermission = await requestMediaLibraryPermission();

    return {
      granted: Boolean(mediaLibraryPermission?.granted),
      blocked: mediaLibraryPermission?.canAskAgain === false,
    };
  };
  const enforceStartupPermissions = async () => {
    if (permissionIntroHandled.current) {
      return hasRequiredCapturePermissions(await getCapturePermissions());
    }

    permissionIntroHandled.current = true;
    const permissions = await getCapturePermissions();

    if (hasRequiredCapturePermissions(permissions)) {
      return true;
    }

    return new Promise<boolean>((resolve) => {
      Alert.alert('권한 안내', STARTUP_PERMISSION_INTRO_MESSAGE, [
        {
          text: '확인',
          onPress: () => {
            void requestAllStartupPermissions()
              .then(async (result) => {
                await saveAppSetting(PERMISSION_INTRO_SETTING_KEY, 'true');

                if (result.granted) {
                  resolve(true);
                  return;
                }

                showStartupPermissionExitAlert(
                  result.blocked
                    ? STARTUP_PERMISSION_BLOCKED_MESSAGE
                    : STARTUP_PERMISSION_DENIED_MESSAGE,
                );
                resolve(false);
              })
              .catch((error: unknown) => {
                console.error('Failed to request startup permissions.', error);
                showStartupPermissionExitAlert(STARTUP_PERMISSION_BLOCKED_MESSAGE);
                resolve(false);
              });
          },
        },
      ], { cancelable: false });
    });
  };
  const showManagedPhotosNoticeIfNeeded = async () => {
    const noticeShown = await loadAppSetting(MANAGED_PHOTOS_NOTICE_SETTING_KEY);

    if (noticeShown === 'true') {
      return;
    }

    return new Promise<void>((resolve) => {
      Alert.alert('안내', MANAGED_PHOTOS_NOTICE_MESSAGE, [
        {
          text: '확인',
          onPress: () => {
            void saveAppSetting(MANAGED_PHOTOS_NOTICE_SETTING_KEY, 'true')
              .catch((error: unknown) => {
                console.error('Failed to save managed photos notice state.', error);
              })
              .finally(resolve);
          },
        },
      ], { cancelable: false });
    });
  };
  const ensureStartupCameraPermission = async () => {
    const permissions = await getCapturePermissions();

    if (permissions.camera.granted) {
      return true;
    }

    showStartupPermissionExitAlert(
      permissions.camera.canAskAgain === false
        ? STARTUP_PERMISSION_BLOCKED_MESSAGE
        : STARTUP_PERMISSION_DENIED_MESSAGE,
    );
    return false;
  };
  const ensureStartupCapturePermissions = async () => {
    const permissions = await getCapturePermissions();

    if (hasRequiredCapturePermissions(permissions)) {
      return true;
    }

    showStartupPermissionExitAlert(
      permissions.camera.canAskAgain === false || permissions.mediaLibrary?.canAskAgain === false
        ? STARTUP_PERMISSION_BLOCKED_MESSAGE
        : STARTUP_PERMISSION_DENIED_MESSAGE,
    );
    return false;
  };
  const heroBackgroundAnimatedStyle = useAnimatedStyle(() => ({
    opacity: heroBackgroundOpacity.value,
  }));
  const heroImageAnimatedStyle = useAnimatedStyle(() => ({
    left: heroX.value,
    top: heroY.value,
    width: heroWidth.value,
    height: heroHeight.value,
    borderRadius: heroRadius.value,
  }));
  const detailUiAnimatedStyle = useAnimatedStyle(() => ({
    opacity: detailUiOpacity.value * detailZoomUiOpacity.value,
  }));
  const detailCarouselAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: detailCarouselX.value }],
  }));
  const detailImageGestureAnimatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: detailTranslateX.value },
      { translateY: detailTranslateY.value },
      { scale: detailScale.value },
    ],
  }));
  function showAdjacentDetailPhoto(direction: 'previous' | 'next') {
    if (!selectedAlbumDisplayPhoto) {
      return;
    }

    const albumDisplayPhotos = getAlbumDisplayPhotos(albumPhotoRecords, albumSiteNameFilter);
    const currentIndex = albumDisplayPhotos.findIndex((photo) => photo.key === selectedAlbumDisplayPhoto.key);
    const nextIndex = direction === 'next' ? currentIndex + 1 : currentIndex - 1;
    const nextPhoto = albumDisplayPhotos[nextIndex];

    if (!nextPhoto) {
      detailTranslateX.value = withSpring(0, { stiffness: 100, damping: 15, overshootClamping: true });
      return;
    }

    showDetailPhoto(nextPhoto);
  }
  function centerDetailThumbAtIndex(index: number, animated = true, dragOffset = 0) {
    const itemWidth = DETAIL_THUMB_WIDTH + DETAIL_THUMB_STRIP_GAP;
    const targetX = Math.max(0, index * itemWidth - dragOffset);

    if (animated || dragOffset !== 0) {
      isDetailThumbAutoScrolling.current = true;
      if (detailThumbAutoScrollTimer.current) {
        clearTimeout(detailThumbAutoScrollTimer.current);
      }
      detailThumbAutoScrollTimer.current = setTimeout(() => {
        isDetailThumbAutoScrolling.current = false;
      }, animated ? 350 : 80);
    }

    detailThumbStripRef.current?.scrollTo({ x: targetX, y: 0, animated });
  }
  function getSelectedDetailPhotoIndex() {
    const albumDisplayPhotos = getAlbumDisplayPhotos(albumPhotoRecords, albumSiteNameFilter);
    const selectedKey = detailThumbCurrentKey.current ?? selectedAlbumDisplayPhoto?.key;

    return albumDisplayPhotos.findIndex((photo) => photo.key === selectedKey);
  }
  function syncDetailThumbStripDrag(translationX: number) {
    const selectedIndex = getSelectedDetailPhotoIndex();

    if (selectedIndex < 0) {
      return;
    }

    centerDetailThumbAtIndex(selectedIndex, false, translationX);
  }
  function showDetailPhoto(photo: AlbumDisplayPhoto, shouldCenterThumb = true) {
    const albumDisplayPhotos = getAlbumDisplayPhotos(albumPhotoRecords, albumSiteNameFilter);
    const photoIndex = albumDisplayPhotos.findIndex((item) => item.key === photo.key);

    detailThumbCurrentKey.current = photo.key;
    suppressNextDetailThumbAutoCenter.current = !shouldCenterThumb;
    setSelectedAlbumDisplayPhoto(photo);
    setSelectedPhotoRecord(photo.photoRecord);
    if (photoIndex >= 0) {
      detailCarouselIndex.value = photoIndex;
      detailCarouselMaxIndex.value = Math.max(albumDisplayPhotos.length - 1, 0);
      detailCarouselX.value = -photoIndex * width;
    }
    detailScale.value = 1;
    detailBaseScale.value = 1;
    detailZoomUiOpacity.value = 1;
    detailTranslateX.value = 0;
    detailTranslateY.value = 0;
    detailBaseTranslateX.value = 0;
    detailBaseTranslateY.value = 0;
  }
  function showDetailPhotoByIndex(index: number, shouldCenterThumb = true) {
    const albumDisplayPhotos = getAlbumDisplayPhotos(albumPhotoRecords, albumSiteNameFilter);
    const nextPhoto = albumDisplayPhotos[index];

    if (!nextPhoto || detailThumbCurrentKey.current === nextPhoto.key) {
      return;
    }

    showDetailPhoto(nextPhoto, shouldCenterThumb);
  }
  function updateDetailPhotoFromThumbScroll(offsetX: number) {
    if (isDetailThumbAutoScrolling.current) {
      return;
    }

    const itemWidth = DETAIL_THUMB_WIDTH + DETAIL_THUMB_STRIP_GAP;
    const nextIndex = Math.max(0, Math.round(offsetX / itemWidth));
    showDetailPhotoByIndex(nextIndex, false);
  }
  function snapDetailThumbStrip(offsetX: number) {
    const albumDisplayPhotos = getAlbumDisplayPhotos(albumPhotoRecords, albumSiteNameFilter);

    if (albumDisplayPhotos.length === 0) {
      return;
    }

    const itemWidth = DETAIL_THUMB_WIDTH + DETAIL_THUMB_STRIP_GAP;
    const nextIndex = Math.min(
      albumDisplayPhotos.length - 1,
      Math.max(0, Math.round(offsetX / itemWidth)),
    );

    showDetailPhotoByIndex(nextIndex, false);
    centerDetailThumbAtIndex(nextIndex, true);
  }
  const detailPinchGesture = Gesture.Pinch()
    .onBegin(() => {
      detailBaseScale.value = detailScale.value;
    })
    .onUpdate((event) => {
      const nextScale = Math.min(Math.max(detailBaseScale.value * event.scale, 0.85), 4);
      detailScale.value = nextScale;
      detailZoomUiOpacity.value = nextScale > 1.01 ? withTiming(0, { duration: 120, easing: Easing.out(Easing.cubic) }) : 1;
    })
    .onEnd(() => {
      if (detailScale.value < 1.02) {
        detailScale.value = withSpring(1, { stiffness: 100, damping: 15, overshootClamping: true });
        detailTranslateX.value = withSpring(0, { stiffness: 100, damping: 15, overshootClamping: true });
        detailTranslateY.value = withSpring(0, { stiffness: 100, damping: 15, overshootClamping: true });
        detailZoomUiOpacity.value = withTiming(1, { duration: 140, easing: Easing.out(Easing.cubic) });
      } else {
        detailZoomUiOpacity.value = withTiming(0, { duration: 120, easing: Easing.out(Easing.cubic) });
      }
      detailBaseScale.value = detailScale.value;
    });
  const detailPanGesture = Gesture.Pan()
    .onBegin(() => {
      detailBaseTranslateX.value = detailTranslateX.value;
      detailBaseTranslateY.value = detailTranslateY.value;
    })
    .onUpdate((event) => {
      if (detailScale.value <= 1.01) {
        detailCarouselX.value = -detailCarouselIndex.value * width + event.translationX;
        runOnJS(syncDetailThumbStripDrag)(event.translationX);
        return;
      }

      detailTranslateX.value = detailBaseTranslateX.value + event.translationX;
      detailTranslateY.value = detailBaseTranslateY.value + event.translationY;
    })
    .onEnd((event) => {
      if (detailScale.value <= 1.01) {
        const currentIndex = detailCarouselIndex.value;
        const relativeX = detailCarouselX.value + currentIndex * width;
        const shouldMove =
          Math.abs(relativeX) > width * 0.18
          || Math.abs(event.velocityX) > 550;
        const direction = (Math.abs(event.velocityX) > 550 ? event.velocityX : relativeX) < 0
          ? 1
          : -1;
        const nextIndex = shouldMove
          ? Math.min(detailCarouselMaxIndex.value, Math.max(0, currentIndex + direction))
          : currentIndex;

        detailCarouselX.value = withSpring(-nextIndex * width, { stiffness: 100, damping: 15, overshootClamping: true }, (finished) => {
          if (finished) {
            runOnJS(showDetailPhotoByIndex)(nextIndex);
          }
        });
        detailTranslateX.value = withSpring(0, { stiffness: 100, damping: 15, overshootClamping: true });
        detailTranslateY.value = withSpring(0, { stiffness: 100, damping: 15, overshootClamping: true });

        if (nextIndex === currentIndex) {
          runOnJS(syncDetailThumbStripDrag)(0);
        }
        return;
      }

      detailBaseTranslateX.value = detailTranslateX.value;
      detailBaseTranslateY.value = detailTranslateY.value;
    });
  const detailDoubleTapGesture = Gesture.Tap()
    .numberOfTaps(2)
    .onEnd(() => {
      const shouldZoomIn = detailScale.value < 1.5;
      detailScale.value = withSpring(shouldZoomIn ? 2 : 1, { stiffness: 100, damping: 15, overshootClamping: true });
      detailTranslateX.value = withSpring(0, { stiffness: 100, damping: 15, overshootClamping: true });
      detailTranslateY.value = withSpring(0, { stiffness: 100, damping: 15, overshootClamping: true });
      detailZoomUiOpacity.value = withTiming(shouldZoomIn ? 0 : 1, { duration: 140, easing: Easing.out(Easing.cubic) });
      detailBaseScale.value = shouldZoomIn ? 2 : 1;
      detailBaseTranslateX.value = 0;
      detailBaseTranslateY.value = 0;
    });
  const detailImageGesture = Gesture.Simultaneous(detailPinchGesture, detailPanGesture, detailDoubleTapGesture);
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
        const todayDateLabel = getTodayBoardDateLabel();
        const valuesWithTodayDate = {
          ...draft.values,
          date: todayDateLabel,
        };

        if (isMounted) {
          setDraftValuesByScreen((previous) => ({
            ...previous,
            [activeDocumentScreen]: {
              ...valuesWithTodayDate,
              ...previous[activeDocumentScreen],
              date: todayDateLabel,
            },
          }));
          if (draft.values.siteName) {
            setSelectedSiteName(draft.values.siteName);
          }
        }

        if (draft.values.date !== todayDateLabel) {
          void saveBoardDraft(activeDocumentScreen, valuesWithTodayDate, draft.selectedFieldKey)
            .catch((error: unknown) => {
              console.error('Failed to update board draft date.', error);
            });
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

    loadRecentRecords(lastDocumentScreen, recentRecordsFieldKey)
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
  }, [activeScreen, lastDocumentScreen, recentRecordsFieldKey]);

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

  useEffect(() => {
    if (activeScreen !== 'album' && activeScreen !== 'siteSelect') {
      setAlbumSelectionMode(false);
      setSelectedAlbumPhotoIds([]);
      return undefined;
    }

    if (activeScreen !== 'album') {
      setAlbumSelectionMode(false);
      setSelectedAlbumPhotoIds([]);
    }

    let isMounted = true;

    loadPhotoRecords()
      .then((records) => reconcilePhotoRecordsWithDeviceLibrary(records))
      .then((records) => {
        if (isMounted) {
          setAlbumPhotoRecords(records);
        }
      })
      .catch((error: unknown) => {
        console.error('Failed to load photo records.', error);
      });

    return () => {
      isMounted = false;
    };
  }, [activeScreen]);

  useEffect(() => {
    setSiteNames(getSiteNamesFromPhotoRecords(albumPhotoRecords));
  }, [albumPhotoRecords]);

  useEffect(() => {
    if (!activeDocumentScreen) {
      return undefined;
    }

    let isMounted = true;

    loadPhotoRecords(activeDocumentScreen)
      .then((records) => {
        if (isMounted) {
          setAlbumPhotoRecords(records);
        }
      })
      .catch((error: unknown) => {
        console.error('Failed to load document photo records.', error);
      });

    return () => {
      isMounted = false;
    };
  }, [activeDocumentScreen]);

  useEffect(() => {
    if (!isPhotoScreenKey(activeScreen)) {
      return undefined;
    }

    const backSubscription = BackHandler.addEventListener('hardwareBackPress', () => {
      const documentScreen = DOCUMENT_SCREEN_BY_PHOTO[activeScreen];
      setLastDocumentScreen(documentScreen);
      setActiveScreen(documentScreen);
      return true;
    });

    return () => {
      backSubscription.remove();
    };
  }, [activeScreen]);

  useEffect(() => {
    if (!isDocumentScreenKey(activeScreen)) {
      setAdRemovePopupVisible(false);
    }
  }, [activeScreen]);

  useEffect(() => {
    if (activeScreen !== 'notice') {
      setNoticeWebViewErrorShown(false);
      setNoticeWebViewLoaded(false);
      setNoticeWebViewFailed(false);
      return undefined;
    }

    const backSubscription = BackHandler.addEventListener('hardwareBackPress', () => {
      goHome();
      return true;
    });

    return () => {
      backSubscription.remove();
    };
  }, [activeScreen]);

  useEffect(() => {
    if (!['album', 'symbolList', 'recentRecords', 'boardSelect'].includes(activeScreen)) {
      return undefined;
    }

    const backSubscription = BackHandler.addEventListener('hardwareBackPress', () => {
      goHome();
      return true;
    });

    return () => {
      backSubscription.remove();
    };
  }, [activeScreen, lastDocumentScreen]);

  useEffect(() => {
    if (activeScreen !== 'siteSelect') {
      return undefined;
    }

    const backSubscription = BackHandler.addEventListener('hardwareBackPress', () => {
      setActiveScreen('album');
      return true;
    });

    return () => {
      backSubscription.remove();
    };
  }, [activeScreen]);

  useEffect(() => {
    if (activeScreen !== 'detailView') {
      return undefined;
    }

    const backSubscription = BackHandler.addEventListener('hardwareBackPress', () => {
      closeDetailView();
      return true;
    });

    return () => {
      backSubscription.remove();
    };
  }, [activeScreen, selectedAlbumDisplayPhoto]);

  useEffect(() => {
    if (activeScreen !== 'detailView' || !selectedAlbumDisplayPhoto) {
      return;
    }

    const albumDisplayPhotos = getAlbumDisplayPhotos(albumPhotoRecords, albumSiteNameFilter);
    const selectedIndex = albumDisplayPhotos.findIndex((photo) => photo.key === selectedAlbumDisplayPhoto.key);

    if (selectedIndex < 0) {
      return;
    }

    detailThumbCurrentKey.current = selectedAlbumDisplayPhoto.key;
    detailCarouselIndex.value = selectedIndex;
    detailCarouselMaxIndex.value = Math.max(albumDisplayPhotos.length - 1, 0);
    detailCarouselX.value = -selectedIndex * width;

    if (suppressNextDetailThumbAutoCenter.current) {
      suppressNextDetailThumbAutoCenter.current = false;
      return;
    }

    const timer = setTimeout(() => {
      centerDetailThumbAtIndex(selectedIndex, true);
    }, 50);

    return () => clearTimeout(timer);
  }, [activeScreen, selectedAlbumDisplayPhoto, albumPhotoRecords, width]);


  const goHome = () => {
    saveSelectedInputValue(inputValue, false);
    Keyboard.dismiss();
    setActiveScreen(lastDocumentScreen);
  };
  const shareAppIntro = () => {
    void (async () => {
      try {
        await Share.share({
          title: '\uBAA8\uB450\uC758\uACF5\uC0AC - \uBCF4\uB4DC\uD310',
          message: APP_SHARE_MESSAGE,
        });
      } catch (error) {
        console.error('Failed to share app intro.', error);
        Alert.alert('\uACF5\uC720 \uC2E4\uD328', '\uC571 \uACF5\uC720\uCC3D\uC744 \uC5F4\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4.');
      }
    })();
  };
  const toggleAdRemovePopup = () => {
    saveSelectedInputValue(inputValue, false);
    Keyboard.dismiss();
    setAdRemovePopupVisible((visible) => !visible);
  };
  const showAdRemovePreparingAlert = () => {
    Alert.alert('업데이트중', '광고 제거 결제 기능을 준비중입니다.', [{ text: '확인' }]);
  };
  const getCurrentSiteNameForScreen = (screenKey: DocumentScreenKey) => {
    const editingSiteName = selectedInputField?.screenKey === screenKey && selectedInputField.fieldKey === 'siteName';
    return (
      editingSiteName
        ? inputValue
        : draftValuesByScreen[screenKey]?.siteName ?? selectedSiteName ?? ''
    ).trim();
  };
  const openScreenFromDocument = (screenKey: ActiveScreenKey) => {
    void (async () => {
      if (screenKey === 'album') {
        const hasPermissions = await ensureStartupCapturePermissions();
        if (!hasPermissions) {
          return;
        }
      }

      saveSelectedInputValue(inputValue, false);
      Keyboard.dismiss();
      if (activeDocumentScreen) {
        setLastDocumentScreen(activeDocumentScreen);
      }
      if (screenKey === 'album' && activeDocumentScreen) {
        const currentSiteName = getCurrentSiteNameForScreen(activeDocumentScreen);
        setAlbumSiteNameFilter(currentSiteName || null);
      }
      setActiveScreen(screenKey);
    })();
  };
  const openPhotoScreen = (screenKey: DocumentScreenKey) => {
    void (async () => {
      const currentSiteName = (
        selectedInputField?.screenKey === screenKey && selectedInputField.fieldKey === 'siteName'
          ? inputValue
          : draftValuesByScreen[screenKey]?.siteName
      )?.trim() ?? '';

      if (!currentSiteName) {
        Alert.alert('현장명', '현장명을 입력하세요', [{ text: '확인' }]);
        return;
      }

      const hasCameraPermission = await ensureStartupCameraPermission();
      if (!hasCameraPermission) {
        return;
      }

      saveSelectedInputValue(inputValue, false);
      Keyboard.dismiss();
      setLastDocumentScreen(screenKey);
      setActiveScreen(PHOTO_SCREEN_BY_DOCUMENT[screenKey]);
    })();
  };
  const openAlbumScreen = (resetSiteFilter = true) => {
    void (async () => {
      const hasPermissions = await ensureStartupCapturePermissions();
      if (!hasPermissions) {
        return;
      }

      if (resetSiteFilter) {
        setAlbumSiteNameFilter(null);
      }
      setActiveScreen('album');
    })();
  };
  const getAdjacentDocumentScreen = (screenKey: DocumentScreenKey, direction: 'previous' | 'next') => {
    const currentIndex = DOCUMENT_SWIPE_SCREENS.indexOf(screenKey);
    const nextIndex = direction === 'next' ? currentIndex + 1 : currentIndex - 1;
    return DOCUMENT_SWIPE_SCREENS[nextIndex];
  };
  const resetDocumentSwipe = () => {
    documentSwipeStart.current = null;
    documentSlideX.setValue(0);
    setDocumentSwipePreviewScreen(null);
    setDocumentSwipePreviewDirection(null);
  };
  const runDocumentSwipeSpring = (toValue: number, velocity: number, onComplete: () => void) => {
    Animated.spring(documentSlideX, {
      toValue,
      velocity,
      tension: DOCUMENT_SWIPE_SPRING_TENSION,
      friction: DOCUMENT_SWIPE_SPRING_FRICTION,
      overshootClamping: true,
      useNativeDriver: true,
    }).start(onComplete);
  };
  const completeDocumentSwipe = (screenKey: DocumentScreenKey, direction: 'previous' | 'next', velocity: number) => {
    const nextScreen = getAdjacentDocumentScreen(screenKey, direction);

    if (!nextScreen) {
      return;
    }

    saveSelectedInputValue(inputValue, false);
    Keyboard.dismiss();
    setSelectedInputField(null);
    setCalendarScreen(null);
    setLastDocumentScreen(nextScreen);
    documentSlideX.stopAnimation();
    runDocumentSwipeSpring(direction === 'next' ? -width : width, velocity, () => {
      setActiveScreen(nextScreen);
      requestAnimationFrame(() => {
        resetDocumentSwipe();
      });
    });
  };
  const startDocumentSwipe = (x: number, y: number) => {
    documentSlideX.stopAnimation();
    documentSlideX.setValue(0);
    documentSwipeStart.current = { x, y, time: Date.now() };
  };
  const moveDocumentSwipe = (screenKey: DocumentScreenKey, x: number, y: number) => {
    const start = documentSwipeStart.current;

    if (!start) {
      return;
    }

    const dx = x - start.x;
    const dy = y - start.y;

    if (Math.abs(dy) > DOCUMENT_SWIPE_VERTICAL_LIMIT) {
      resetDocumentSwipe();
      return;
    }

    if (Math.abs(dx) < 2) {
      return;
    }

    const direction = dx < 0 ? 'next' : 'previous';
    const previewScreen = getAdjacentDocumentScreen(screenKey, direction);

    if (!previewScreen) {
      documentSlideX.setValue(dx * DOCUMENT_SWIPE_EDGE_RESISTANCE);
      return;
    }

    setDocumentSwipePreviewScreen(previewScreen);
    setDocumentSwipePreviewDirection(direction);
    documentSlideX.setValue(dx);
  };
  const finishDocumentSwipe = (screenKey: DocumentScreenKey, x: number, y: number) => {
    const start = documentSwipeStart.current;
    documentSwipeStart.current = null;

    if (!start) {
      return;
    }

    const dx = x - start.x;
    const dy = y - start.y;
    const direction = dx < 0 ? 'next' : 'previous';
    const nextScreen = getAdjacentDocumentScreen(screenKey, direction);
    const elapsedSeconds = Math.max((Date.now() - start.time) / 1000, 0.016);
    const velocityDpPerSecond = Math.abs(dx / qualityScale) / elapsedSeconds;
    const velocityPxPerSecond = dx / elapsedSeconds;

    if (!nextScreen || Math.abs(dy) > DOCUMENT_SWIPE_VERTICAL_LIMIT) {
      runDocumentSwipeSpring(0, velocityPxPerSecond, resetDocumentSwipe);
      return;
    }

    if (
      Math.abs(dx) >= width * DOCUMENT_SWIPE_COMMIT_RATIO
      || velocityDpPerSecond >= DOCUMENT_SWIPE_FLING_VELOCITY_DP_PER_SECOND
    ) {
      completeDocumentSwipe(screenKey, direction, velocityPxPerSecond);
      return;
    }

    runDocumentSwipeSpring(0, velocityPxPerSecond, resetDocumentSwipe);
  };
  const openRecentRecordsFromDocument = (screenKey: DocumentScreenKey) => {
    if (
      !selectedInputField
      || selectedInputField.screenKey !== screenKey
    ) {
      return;
    }

    saveSelectedInputValue(inputValue, false);
    Keyboard.dismiss();
    setLastDocumentScreen(screenKey);
    setRecentRecordsFieldKey(selectedInputField.fieldKey);
    setActiveScreen('recentRecords');
  };
  const capturePhoto = async (photoScreenKey: PhotoScreenKey) => {
    if (isCapturingPhoto || !cameraRef.current) {
      return;
    }

    const hasPermissions = await ensureStartupCapturePermissions();
    if (!hasPermissions) {
      return;
    }

    const boardKey = DOCUMENT_SCREEN_BY_PHOTO[photoScreenKey];
    setIsCapturingPhoto(true);
    setCapturedCameraPhotoUri(null);

    try {
      const cameraPhoto = await cameraRef.current.takePictureAsync({
        quality: 1,
        exif: true,
      });

      if (!cameraPhoto?.uri) {
        return;
      }

      setCapturedCameraPhotoUri(cameraPhoto.uri);
      await new Promise((resolve) => {
        setTimeout(resolve, 250);
      });

      if (!photoCompositeRef.current) {
        return;
      }

      const capturedPhotoUri = await captureRef(photoCompositeRef, {
        format: 'jpg',
        quality: 0.95,
        result: 'tmpfile',
      });

      if (!capturedPhotoUri) {
        return;
      }

      const photoSiteName = selectedSiteName ?? draftValuesByScreen[boardKey]?.siteName ?? null;
      const fileName = await createPhotoFileName(DOCUMENT_SCREENS[boardKey].title, photoSiteName);
      const photosDirectory = `${FileSystem.documentDirectory ?? ''}modoo/`;
      const fileUri = `${photosDirectory}${fileName}`;

      await FileSystem.makeDirectoryAsync(photosDirectory, { intermediates: true });
      await FileSystem.copyAsync({
        from: capturedPhotoUri,
        to: fileUri,
      });

      let mediaLibraryAssetId: string | null = null;
      try {
        mediaLibraryAssetId = await savePhotoToSiteAlbum(fileUri, photoSiteName, fileName);
      } catch (mediaLibraryError: unknown) {
        console.warn('Could not save photo to the site album.', mediaLibraryError);
        Alert.alert('사진 저장 실패', MODOO_ALBUM_REQUIRED_MESSAGE, [{ text: '확인' }]);
      }

      if (!mediaLibraryAssetId) {
        await FileSystem.deleteAsync(fileUri, { idempotent: true }).catch((deleteError: unknown) => {
          console.warn('Failed to remove unsaved photo file.', deleteError);
        });
        return;
      }

      await savePhotoRecord({
        boardKey,
        photoScreenKey,
        siteName: photoSiteName,
        fileName,
        fileUri,
        width: Math.round(CAMERA_AREA.width * scale),
        height: Math.round(CAMERA_AREA.height * scale),
        metadata: {
          captureMethod: 'view-shot',
          cameraSourceUri: cameraPhoto.uri,
          sourceUri: capturedPhotoUri,
          savedToDeviceLibrary: true,
          mediaLibraryAssetId,
          galleryAlbumTitle: sanitizeGalleryAlbumName(photoSiteName),
        },
      });
      const updatedPhotos = await loadPhotoRecords(boardKey);
      setAlbumPhotoRecords(updatedPhotos);
      setLastDocumentScreen(boardKey);
      setActiveScreen(boardKey);
    } catch (error: unknown) {
      console.error('Failed to capture photo.', error);
      Alert.alert('사진 저장 실패', '사진을 저장하지 못했습니다. 다시 시도해 주세요.');
    } finally {
      setCapturedCameraPhotoUri(null);
      setIsCapturingPhoto(false);
    }
  };
  const getAlbumPhotoTargetRect = (photo: AlbumDisplayPhoto): ScreenRect | null => {
    const albumDisplayPhotos = getAlbumDisplayPhotos(albumPhotoRecords, albumSiteNameFilter);
    const photoIndex = albumDisplayPhotos.findIndex((item) => item.key === photo.key);

    if (photoIndex < 0) {
      return null;
    }

    const column = photoIndex % ALBUM_GRID_COLUMNS;
    const row = Math.floor(photoIndex / ALBUM_GRID_COLUMNS);
    const itemWidth = ALBUM_GRID_ITEM_SIZE * qualityScale;
    const itemHeight = (ALBUM_GRID_ITEM_SIZE * 3 / 4) * qualityScale;
    const gap = ALBUM_GRID_GAP * qualityScale;
    const padding = ALBUM_GRID_MARGIN * qualityScale;
    const x = padding + column * (itemWidth + gap);
    const y = (ALBUM_GRID_TOP * qualityScale) + padding + row * (itemHeight + gap) - albumScrollOffsetY.current;
    const gridTop = ALBUM_GRID_TOP * qualityScale;
    const gridBottom = ALBUM_GRID_BOTTOM * qualityScale;

    if (y + itemHeight < gridTop || y > gridBottom) {
      return null;
    }

    return { x, y, width: itemWidth, height: itemHeight };
  };
  const finishHeroOpen = () => {
    setActiveScreen('detailView');
    setHeroTransition(null);
    setHiddenAlbumPhotoKey(null);
    detailUiOpacity.value = 0;
    detailCarouselX.value = 0;
    detailCarouselIndex.value = 0;
    detailCarouselMaxIndex.value = 0;
    detailScale.value = 1;
    detailBaseScale.value = 1;
    detailZoomUiOpacity.value = 1;
    detailTranslateX.value = 0;
    detailTranslateY.value = 0;
    detailBaseTranslateX.value = 0;
    detailBaseTranslateY.value = 0;
    detailUiOpacity.value = withTiming(1, { duration: 160, easing: Easing.out(Easing.cubic) });
  };
  const finishHeroClose = () => {
    setHeroTransition(null);
    setHiddenAlbumPhotoKey(null);
    setSelectedAlbumDisplayPhoto(null);
    setSelectedPhotoRecord(null);
    detailCarouselX.value = 0;
    detailCarouselIndex.value = 0;
    detailCarouselMaxIndex.value = 0;
    detailScale.value = 1;
    detailBaseScale.value = 1;
    detailZoomUiOpacity.value = 1;
    detailTranslateX.value = 0;
    detailTranslateY.value = 0;
    detailBaseTranslateX.value = 0;
    detailBaseTranslateY.value = 0;
  };
  const animateHeroToRect = (targetRect: ScreenRect, onComplete?: () => void) => {
    const isFullViewerRect = targetRect.width >= width * 0.9;
    heroBackgroundOpacity.value = withTiming(isFullViewerRect ? 1 : 0, {
      duration: 220,
      easing: Easing.out(Easing.cubic),
    });
    heroX.value = withTiming(targetRect.x, { duration: 260, easing: Easing.out(Easing.cubic) });
    heroY.value = withTiming(targetRect.y, { duration: 260, easing: Easing.out(Easing.cubic) });
    heroWidth.value = withTiming(targetRect.width, { duration: 260, easing: Easing.out(Easing.cubic) });
    heroHeight.value = withTiming(targetRect.height, { duration: 260, easing: Easing.out(Easing.cubic) });
    heroRadius.value = withTiming(isFullViewerRect ? 0 : 12, { duration: 260, easing: Easing.out(Easing.cubic) }, (finished) => {
      if (finished && onComplete) {
        runOnJS(onComplete)();
      }
    });
  };
  const openAlbumPhotoDetail = (photo: AlbumDisplayPhoto) => {
    const measuredNode = albumThumbRefs.current[photo.key];

    if (!measuredNode) {
      setSelectedAlbumDisplayPhoto(photo);
      setSelectedPhotoRecord(photo.photoRecord);
      setActiveScreen('detailView');
      return;
    }

    measuredNode?.measureInWindow((x, y, measuredWidth, measuredHeight) => {
      const fallbackRect = getAlbumPhotoTargetRect(photo);
      const startRect = measuredWidth > 0 && measuredHeight > 0
        ? { x, y, width: measuredWidth, height: measuredHeight }
        : fallbackRect;

      if (!startRect) {
        setSelectedAlbumDisplayPhoto(photo);
        setSelectedPhotoRecord(photo.photoRecord);
        setActiveScreen('detailView');
        return;
      }

      const endRect = getContainRectForSource(photo.source, width, height);
      setSelectedAlbumDisplayPhoto(photo);
      setSelectedPhotoRecord(photo.photoRecord);
      setHiddenAlbumPhotoKey(photo.key);
      setHeroTransition({ photo });
      detailUiOpacity.value = 0;
      heroX.value = startRect.x;
      heroY.value = startRect.y;
      heroWidth.value = startRect.width;
      heroHeight.value = startRect.height;
      heroRadius.value = 12;
      heroBackgroundOpacity.value = 0;
      requestAnimationFrame(() => {
        animateHeroToRect(endRect, finishHeroOpen);
      });
    });
  };
  const startHeroClose = () => {
    if (!selectedAlbumDisplayPhoto) {
      setActiveScreen('album');
      return;
    }

    const photo = selectedAlbumDisplayPhoto;
    const detailRect = getContainRectForSource(photo.source, width, height);
    const targetRect = getAlbumPhotoTargetRect(photo);
    setHeroTransition({ photo });
    setHiddenAlbumPhotoKey(photo.key);
    setActiveScreen('album');
    heroX.value = detailRect.x;
    heroY.value = detailRect.y;
    heroWidth.value = detailRect.width;
    heroHeight.value = detailRect.height;
    heroRadius.value = 0;
    heroBackgroundOpacity.value = 1;

    requestAnimationFrame(() => {
      if (targetRect) {
        animateHeroToRect(targetRect, finishHeroClose);
        return;
      }

      heroBackgroundOpacity.value = withTiming(0, { duration: 180, easing: Easing.out(Easing.cubic) });
      heroWidth.value = withTiming(detailRect.width * 0.92, { duration: 180, easing: Easing.out(Easing.cubic) });
      heroHeight.value = withTiming(detailRect.height * 0.92, { duration: 180, easing: Easing.out(Easing.cubic) });
      heroX.value = withTiming(detailRect.x + detailRect.width * 0.04, { duration: 180, easing: Easing.out(Easing.cubic) });
      heroY.value = withTiming(detailRect.y + detailRect.height * 0.04, { duration: 180, easing: Easing.out(Easing.cubic) });
      heroRadius.value = withTiming(12, { duration: 180, easing: Easing.out(Easing.cubic) }, (finished) => {
        if (finished) {
          runOnJS(finishHeroClose)();
        }
      });
    });
  };
  const closeDetailView = () => {
    detailUiOpacity.value = withTiming(0, { duration: 120, easing: Easing.out(Easing.cubic) }, (finished) => {
      if (!finished) {
        return;
      }

      if (detailScale.value !== 1 || detailTranslateX.value !== 0 || detailTranslateY.value !== 0) {
        detailScale.value = withTiming(1, { duration: 160, easing: Easing.out(Easing.cubic) });
        detailZoomUiOpacity.value = withTiming(1, { duration: 120, easing: Easing.out(Easing.cubic) });
        detailTranslateX.value = withTiming(0, { duration: 160, easing: Easing.out(Easing.cubic) });
        detailTranslateY.value = withTiming(0, { duration: 160, easing: Easing.out(Easing.cubic) }, (resetFinished) => {
          if (resetFinished) {
            runOnJS(startHeroClose)();
          }
        });
        return;
      }

      runOnJS(startHeroClose)();
    });
  };
  const showDetailDeleteToast = () => {
    if (detailDeleteToastTimer.current) {
      clearTimeout(detailDeleteToastTimer.current);
    }

    setDetailDeleteToastVisible(true);
    detailDeleteToastTimer.current = setTimeout(() => {
      setDetailDeleteToastVisible(false);
      detailDeleteToastTimer.current = null;
    }, 2000);
  };
  const runSelectedPhotoDelete = (photoToDelete: PhotoRecord) => {
    setSelectedPhotoRecord(null);
    setSelectedAlbumDisplayPhoto(null);
    setAlbumPhotoRecords((previous) => previous.filter((photo) => photo.id !== photoToDelete.id));
    setActiveScreen('album');
    showDetailDeleteToast();

    void deletePhotoRecords([photoToDelete.id])
      .then(async () => {
        await deletePhotoFromAppAndDevice(photoToDelete).catch((error: unknown) => {
          console.warn('Failed to delete photo from app storage or device library.', error);
        });
      })
      .catch((error: unknown) => {
        console.error('Failed to delete selected photo.', error);
      });
  };
  const deleteSelectedPhoto = () => {
    const photoToDelete = selectedPhotoRecord;

    if (!photoToDelete) {
      return;
    }

    Alert.alert('사진 삭제', '사진을 삭제하겠습니다.', [
      {
        text: '취소',
        style: 'cancel',
        onPress: () => {
          setSelectedPhotoRecord(null);
          setSelectedAlbumDisplayPhoto(null);
          setActiveScreen('album');
        },
      },
      {
        text: '확인',
        style: 'destructive',
        onPress: () => runSelectedPhotoDelete(photoToDelete),
      },
    ]);
  };
  const shareSelectedPhoto = () => {
    if (!selectedPhotoRecord) {
      return;
    }

    void Sharing.isAvailableAsync()
      .then((isAvailable) => {
        if (!isAvailable) {
          return undefined;
        }

        return Sharing.shareAsync(selectedPhotoRecord.fileUri);
      })
      .catch((error: unknown) => {
        console.error('Failed to share selected photo.', error);
      });
  };
  const renderHeroOverlay = () => {
    if (!heroTransition) {
      return null;
    }

    return (
      <View pointerEvents="none" style={styles.heroOverlay}>
        <Reanimated.View style={[styles.heroBackground, heroBackgroundAnimatedStyle]} />
        <Reanimated.View style={[styles.heroImageFrame, heroImageAnimatedStyle]}>
          <ExpoImage
            source={heroTransition.photo.source}
            contentFit="cover"
            cachePolicy="memory-disk"
            style={styles.heroImage}
          />
        </Reanimated.View>
      </View>
    );
  };
  const renderDetailDeleteToast = () => {
    if (!detailDeleteToastVisible) {
      return null;
    }

    return (
      <View pointerEvents="none" style={styles.detailDeleteToast}>
        <Text style={styles.detailDeleteToastText}>{'\uC0AD\uC81C\uB418\uC5C8\uC2B5\uB2C8\uB2E4.'}</Text>
      </View>
    );
  };
  const shareFirstAlbumPhoto = () => {
    const [firstPhoto] = albumPhotoRecords;

    if (!firstPhoto) {
      return;
    }

    void Sharing.isAvailableAsync()
      .then((isAvailable) => {
        if (!isAvailable) {
          return undefined;
        }

        return Sharing.shareAsync(firstPhoto.fileUri);
      })
      .catch((error: unknown) => {
        console.error('Failed to share album photo.', error);
      });
  };
  const toggleAlbumSelectionMode = () => {
    setAlbumSelectionMode((previous) => {
      if (previous) {
        setSelectedAlbumPhotoIds([]);
      }
      return !previous;
    });
  };
  const toggleAlbumPhotoSelection = (photoId: number) => {
    setSelectedAlbumPhotoIds((previous) => (
      previous.includes(photoId)
        ? previous.filter((id) => id !== photoId)
        : [...previous, photoId]
    ));
  };
  const enterAlbumSelectionMode = (photoId: number) => {
    setAlbumSelectionMode(true);
    setSelectedAlbumPhotoIds((previous) => (
      previous.includes(photoId) ? previous : [...previous, photoId]
    ));
  };
  const deleteSelectedAlbumPhotos = () => {
    if (selectedAlbumPhotoIds.length === 0) {
      return;
    }

    Alert.alert('선택된 사진 삭제', '선택된 사진을 삭제하겠습니다.', [
      { text: '취소', style: 'cancel' },
      {
        text: '확인',
        style: 'destructive',
        onPress: () => {
          const selectedIds = [...selectedAlbumPhotoIds];
          const photosToDelete = albumPhotoRecords.filter((photo) => selectedIds.includes(photo.id));

          setAlbumPhotoRecords((previous) => previous.filter((photo) => !selectedIds.includes(photo.id)));
          setSelectedAlbumPhotoIds([]);
          setAlbumSelectionMode(false);

          void deletePhotoRecords(selectedIds)
            .then(async () => {
              await Promise.all(
                photosToDelete.map((photo) => deletePhotoFromAppAndDevice(photo))
              ).catch((error: unknown) => {
                console.warn('Failed to delete selected photos from app storage or device library.', error);
              });
            })
            .catch((error: unknown) => {
              console.error('Failed to delete selected album photos.', error);
            });
        },
      },
    ]);
  };
  const shareSelectedAlbumPhotos = () => {
    const selectedPhotos = albumPhotoRecords.filter((photo) => selectedAlbumPhotoIds.includes(photo.id));
    const [firstSelectedPhoto] = selectedPhotos;

    if (!firstSelectedPhoto) {
      return;
    }

    void Sharing.isAvailableAsync()
      .then((isAvailable) => {
        if (!isAvailable) {
          return undefined;
        }

        return Sharing.shareAsync(firstSelectedPhoto.fileUri);
      })
      .catch((error: unknown) => {
        console.error('Failed to share selected album photo.', error);
      });
  };
  const saveDocumentInputValue = (
    screenKey: DocumentScreenKey,
    fieldKey: BoardFieldKey,
    value: string,
  ) => {
    const nextValue = sanitizeDocumentInputValue(screenKey, fieldKey, value).trim();

    setDraftValuesByScreen((previous) => ({
      ...previous,
      [screenKey]: {
        ...previous[screenKey],
        [fieldKey]: nextValue,
      },
    }));

    void updateBoardDraftValue(screenKey, fieldKey, nextValue)
      .then(() => saveRecentRecord(screenKey, fieldKey, nextValue))
      .then(() => {
        if (fieldKey === 'siteName' && nextValue) {
          setSelectedSiteName(nextValue);
          return saveSelectedSiteName(nextValue);
        }
        return undefined;
      })
      .catch((error: unknown) => {
        console.error('Failed to save document input value.', error);
      });
  };
  const selectDocumentInputField = (screenKey: DocumentScreenKey, fieldKey: BoardFieldKey) => {
    setCalendarScreen(null);
    if (selectedInputField && (
      selectedInputField.screenKey !== screenKey
      || selectedInputField.fieldKey !== fieldKey
    )) {
      saveDocumentInputValue(selectedInputField.screenKey, selectedInputField.fieldKey, inputValue);
    }

    setSelectedInputField({ screenKey, fieldKey });
    setInputValue(draftValuesByScreen[screenKey]?.[fieldKey] ?? '');
    setReplaceInputOnNextKey(isNumericInputField(fieldKey));
    void loadBoardDraft(screenKey)
      .then((draft) => {
        setDraftValuesByScreen((previous) => ({
          ...previous,
          [screenKey]: {
            ...draft.values,
            ...previous[screenKey],
          },
        }));
        setInputValue((currentValue) => currentValue || draft.values[fieldKey] || '');
        setReplaceInputOnNextKey(isNumericInputField(fieldKey));
        return saveBoardDraft(screenKey, {
          ...draft.values,
          ...draftValuesByScreen[screenKey],
        }, fieldKey);
      })
      .catch((error: unknown) => {
        console.error('Failed to select document input field.', error);
      });
  };
  const openCalendarOverlay = (screenKey: DocumentScreenKey) => {
    saveSelectedInputValue(inputValue, false);
    closeInputEditor();
    Keyboard.dismiss();
    setCalendarScreen(screenKey);
    setCalendarMonth(new Date());
  };
  const selectCalendarDate = (screenKey: DocumentScreenKey, date: Date) => {
    const dateLabel = getBoardDateLabel(date);

    setDraftValuesByScreen((previous) => ({
      ...previous,
      [screenKey]: {
        ...previous[screenKey],
        date: dateLabel,
      },
    }));

    void updateBoardDraftValue(screenKey, 'date', dateLabel)
      .then(() => saveRecentRecord(screenKey, 'date', dateLabel))
      .catch((error: unknown) => {
        console.error('Failed to save calendar date.', error);
      });

    setCalendarScreen(null);
  };
  const closeInputEditor = () => {
    setSelectedInputField(null);
    setInputValue('');
  };
  const saveSelectedInputValue = (value = inputValue, closeAfterSave = true) => {
    if (!selectedInputField) {
      return;
    }

    const { screenKey, fieldKey } = selectedInputField;
    saveDocumentInputValue(screenKey, fieldKey, value);

    if (closeAfterSave) {
      closeInputEditor();
    }
  };
  const changeSelectedInputValue = (value: string) => {
    if (!selectedInputField) {
      return;
    }

    const { screenKey, fieldKey } = selectedInputField;
    const nextValue = sanitizeDocumentInputValue(screenKey, fieldKey, value);
    setReplaceInputOnNextKey(false);
    setInputValue(nextValue);
    setDraftValuesByScreen((previous) => ({
      ...previous,
      [screenKey]: {
        ...previous[screenKey],
        [fieldKey]: nextValue,
      },
    }));
  };
  const moveToNextDocumentInputField = () => {
    if (!selectedInputField) {
      return;
    }

    const { screenKey, fieldKey } = selectedInputField;
    const inputTargets = DOCUMENT_INPUT_FIELD_TARGETS[screenKey];
    const currentIndex = inputTargets.findIndex((target) => target.fieldKey === fieldKey);
    const nextTarget = inputTargets[currentIndex + 1];

    saveDocumentInputValue(screenKey, fieldKey, inputValue);

    if (!nextTarget) {
      closeInputEditor();
      return;
    }

    setSelectedInputField({ screenKey, fieldKey: nextTarget.fieldKey });
    setInputValue(draftValuesByScreen[screenKey]?.[nextTarget.fieldKey] ?? '');
    setReplaceInputOnNextKey(isNumericInputField(nextTarget.fieldKey));
  };
  const pressNumericKey = (key: string) => {
    if (!selectedInputField || !isNumericInputField(selectedInputField.fieldKey)) {
      return;
    }

    const { fieldKey } = selectedInputField;
    let nextValue = replaceInputOnNextKey ? '' : inputValue;

    if (key === 'backspace') {
      nextValue = replaceInputOnNextKey ? '' : nextValue.slice(0, -1);
    } else if (key === 'minus') {
      if (!allowsMinusInput(fieldKey)) {
        return;
      }
      nextValue = fieldKey === 'spec'
        ? `${nextValue}-`
        : nextValue.startsWith('-') ? nextValue.slice(1) : `-${nextValue}`;
    } else if (key === 'dot') {
      nextValue = nextValue.includes('.') ? nextValue : `${nextValue || '0'}.`;
    } else {
      nextValue = `${nextValue}${key}`;
    }

    setReplaceInputOnNextKey(false);
    changeSelectedInputValue(nextValue);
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
  const enterRecentRecordSelectionMode = (recordId: number) => {
    setRecentRecordSelectionMode(true);
    setSelectedRecentRecordIds((previous) => (
      previous.includes(recordId) ? previous : [...previous, recordId]
    ));
  };
  const applyRecentRecord = (record: RecentRecord) => {
    if (recentRecordSelectionMode) {
      toggleRecentRecordSelection(record.id);
      return;
    }

    closeInputEditor();
    setDraftValuesByScreen((previous) => ({
      ...previous,
      [record.boardKey]: {
        ...previous[record.boardKey],
        [record.fieldKey]: record.value,
      },
    }));
    setLastDocumentScreen(record.boardKey);

    void updateBoardDraftValue(record.boardKey, record.fieldKey, record.value)
      .then(() => saveRecentRecord(record.boardKey, record.fieldKey, record.value))
      .then(() => {
        setActiveScreen(record.boardKey);
      })
      .catch((error: unknown) => {
        console.error('Failed to apply recent record.', error);
        setActiveScreen(record.boardKey);
      });
  };
  const deleteSelectedRecentRecords = () => {
    if (selectedRecentRecordIds.length === 0) {
      return;
    }

    Alert.alert(
      '최근기록 삭제',
      '선택한 최근기록을 삭제할까요?',
      [
        { text: '취소', style: 'cancel' },
        {
          text: '삭제',
          style: 'destructive',
          onPress: () => {
            const idsToDelete = [...selectedRecentRecordIds];

            setRecentRecords((previous) => previous.filter((record) => !idsToDelete.includes(record.id)));
            setSelectedRecentRecordIds([]);

            void deleteRecentRecords(idsToDelete)
              .catch((error: unknown) => {
                console.error('Failed to delete recent records.', error);
              });
          },
        },
      ],
    );
  };
  const deleteRecentRecordImmediately = (recordId: number) => {
    setRecentRecords((previous) => previous.filter((record) => record.id !== recordId));
    setSelectedRecentRecordIds((previous) => previous.filter((selectedId) => selectedId !== recordId));

    void deleteRecentRecords([recordId])
      .catch((error: unknown) => {
        console.error('Failed to delete recent record.', error);
      });
  };
  const saveCurrentSymbol = (screenKey: DocumentScreenKey) => {
    const values = draftValuesByScreen[screenKey] ?? {};
    const symbolName = values.symbol?.trim();

    if (!symbolName) {
      return;
    }

    const saveSymbol = () => saveSymbolRecord(screenKey, symbolName, values)
      .then(() => {
        Alert.alert('부호저장', '저장되었습니다.', [{ text: '확인' }]);
      });

    void hasSymbolRecord(screenKey, symbolName)
      .then((exists) => {
        if (!exists) {
          return saveSymbol();
        }

        Alert.alert(
          '부호저장',
          '동일한 부호명이 있습니다. 변경하시겠습니까?',
          [
            { text: '취소', style: 'cancel' },
            { text: '확인', onPress: () => { void saveSymbol(); } },
          ],
        );
        return undefined;
      })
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
  const deleteSymbolRecordImmediately = (recordId: number) => {
    setSymbolRecords((previous) => previous.filter((record) => record.id !== recordId));
    setSelectedSymbolRecordIds((previous) => previous.filter((selectedId) => selectedId !== recordId));

    void deleteSymbolRecords([recordId])
      .catch((error: unknown) => {
        console.error('Failed to delete symbol record.', error);
      });
  };
  const applySiteName = (siteName: string) => {
    setAlbumSiteNameFilter(siteName);
    setActiveScreen('album');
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
            <Rect x={0} y={0} width={BOARD_WIDTH} height={BOARD_HEIGHT} fill="#000000" />
            <BoardSelectSectionFrame radius={24} />
            <AdArea labelX={2} />
            <SvgText
              x={BOARD_WIDTH / 2}
              y={BOARD_PICKER_TITLE_CENTER_Y}
              fill="#000000"
              fontSize={22}
              fontWeight="700"
              textAnchor="middle"
              alignmentBaseline="central">
              {'\uBCF4\uB4DC\uD310 \uC120\uD0DD'}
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
                  <Rect x={BOARD_SELECT_BUTTON_X} y={y} width={BOARD_SELECT_BUTTON_WIDTH} height={BOARD_SELECT_BUTTON_HEIGHT} rx={5} ry={5} fill="none" stroke="#000000" strokeWidth={1} />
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

            {appShareButton ? (
              <G onPress={goHome}>
                <PickerFooterButtonRect x={appShareButton.x} y={BOARD_SELECT_HOME_BUTTON_TOP} width={PRIMARY_ACTION_BUTTON_WIDTH} height={PRIMARY_ACTION_BUTTON_HEIGHT} radius={PRIMARY_ACTION_BUTTON_HEIGHT / 2} />
                <SvgText
                  x={appShareButton.x + PRIMARY_ACTION_BUTTON_WIDTH / 2}
                  y={BOARD_SELECT_HOME_BUTTON_TOP + PRIMARY_ACTION_BUTTON_HEIGHT / 2}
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
          {BOARD_SELECT_BUTTONS.map((_, index) => {
            const y = BOARD_SELECT_BUTTON_TOP + index * (BOARD_SELECT_BUTTON_HEIGHT + BOARD_SELECT_BUTTON_GAP);
            const targetScreen = BOARD_SELECT_SCREEN_KEYS[index];

            return (
              <Pressable
                key={`board-select-pressable-${targetScreen}`}
                style={boardPressableStyle(BOARD_SELECT_BUTTON_X, y, BOARD_SELECT_BUTTON_WIDTH, BOARD_SELECT_BUTTON_HEIGHT, qualityScale)}
                onPress={() => {
                  setLastDocumentScreen(targetScreen);
                  setActiveScreen(targetScreen);
                }}
              >
                <View style={styles.touchTarget} />
              </Pressable>
            );
          })}
          {appShareButton ? (
            <Pressable
              style={boardPressableStyle(appShareButton.x, BOARD_SELECT_HOME_BUTTON_TOP, PRIMARY_ACTION_BUTTON_WIDTH, PRIMARY_ACTION_BUTTON_HEIGHT, qualityScale)}
              onPress={goHome}
            >
              <View style={styles.touchTarget} />
            </Pressable>
          ) : null}
        </View>
      </View>
    );
  }

  if (activeScreen === 'siteSelect') {
    const albumButtonX = (BOARD_WIDTH - PRIMARY_ACTION_BUTTON_WIDTH) / 2;
    const siteSelectCapsuleWidth = getMaxPickerListCapsuleWidth(
      siteNames.length > 0 ? siteNames : [''],
      SITE_SELECT_FIXED_CAPSULE_WIDTH,
    );
    const siteSelectCapsuleHeight = SITE_SELECT_FIXED_CAPSULE_HEIGHT;

    return (
      <View style={styles.qualityScreen}>
        <StatusBar hidden />
        <View style={{ width: BOARD_WIDTH * qualityScale, height: BOARD_HEIGHT * qualityScale }}>
          <Svg
            width="100%"
            height="100%"
            viewBox={`0 0 ${BOARD_WIDTH} ${BOARD_HEIGHT}`}
            preserveAspectRatio="xMidYMid meet">
            <Rect x={0} y={0} width={BOARD_WIDTH} height={BOARD_HEIGHT} fill="#000000" />
            <BoardSelectSectionFrame radius={24} />
            <AdArea labelX={2} />
            <SvgText
              x={BOARD_WIDTH / 2}
              y={BOARD_PICKER_TITLE_CENTER_Y}
              fill="#000000"
              fontSize={22}
              fontWeight="700"
              textAnchor="middle"
              alignmentBaseline="central">
              {'\uD604\uC7A5\uC120\uD0DD'}
            </SvgText>
            <G onPress={() => openAlbumScreen()}>
              <PickerFooterButtonRect x={albumButtonX} y={BOARD_SELECT_HOME_BUTTON_TOP} width={PRIMARY_ACTION_BUTTON_WIDTH} height={PRIMARY_ACTION_BUTTON_HEIGHT} radius={PRIMARY_ACTION_BUTTON_HEIGHT / 2} />
              <SvgText
                x={albumButtonX + PRIMARY_ACTION_BUTTON_WIDTH / 2}
                y={BOARD_SELECT_HOME_BUTTON_TOP + PRIMARY_ACTION_BUTTON_HEIGHT / 2}
                fill="#000000"
                fontSize={16}
                fontWeight="700"
                textAnchor="middle"
                alignmentBaseline="central">
                {'\uC568\uBC94'}
              </SvgText>
            </G>
          </Svg>
          <ScrollView
            style={[
              styles.siteSelectListScroll,
              {
                left: 0,
                top: SITE_SELECT_LIST_TOP * qualityScale,
                width: BOARD_WIDTH * qualityScale,
                height: SITE_SELECT_LIST_HEIGHT * qualityScale,
              },
            ]}
            contentContainerStyle={[
              styles.siteSelectListContent,
              { paddingBottom: SITE_SELECT_CAPSULE_ROW_GAP * qualityScale },
            ]}
            showsVerticalScrollIndicator={false}>
            {siteNames.map((siteName) => (
              <Pressable
                key={`site-name-pressable-${siteName}`}
                style={[
                  styles.siteSelectCapsulePressable,
                  {
                    width: siteSelectCapsuleWidth * qualityScale,
                    height: siteSelectCapsuleHeight * qualityScale,
                    marginBottom: SITE_SELECT_CAPSULE_ROW_GAP * qualityScale,
                  },
                ]}
                onPress={() => applySiteName(siteName)}>
                <Svg width="100%" height="100%" viewBox={`0 0 ${siteSelectCapsuleWidth} ${siteSelectCapsuleHeight}`}>
                  <ListButtonRect width={siteSelectCapsuleWidth} height={siteSelectCapsuleHeight} radius={10} strokeWidth={1} />
                  <SvgText x={siteSelectCapsuleWidth / 2} y={siteSelectCapsuleHeight / 2} fill="#000000" fontSize={14} textAnchor="middle" alignmentBaseline="central">
                    {siteName}
                  </SvgText>
                </Svg>
              </Pressable>
            ))}
          </ScrollView>
          <Pressable
            style={boardPressableStyle(albumButtonX, BOARD_SELECT_HOME_BUTTON_TOP, PRIMARY_ACTION_BUTTON_WIDTH, PRIMARY_ACTION_BUTTON_HEIGHT, qualityScale)}
            onPress={() => openAlbumScreen()}
          >
            <View style={styles.touchTarget} />
          </Pressable>
        </View>
      </View>
    );
  }

  if (activeScreen === 'recentRecords') {
    const filteredRecentRecords = recentRecordsFieldKey
      ? recentRecords.filter((record) => record.fieldKey === recentRecordsFieldKey)
      : recentRecords;
    const displayedRecentRecords = sortRecentRecordsForDisplay(
      filteredRecentRecords,
      lastDocumentScreen,
      recentRecordsFieldKey,
    );
    const recentTitleFieldName = recentRecordsFieldKey ? FIELD_LABELS[recentRecordsFieldKey] : '';
    const recentTitleBoardName = DOCUMENT_SCREENS[lastDocumentScreen].title;
    const homeButtonX = (BOARD_WIDTH - PRIMARY_ACTION_BUTTON_WIDTH) / 2;
    const recentRecordLabels = displayedRecentRecords.map((record) => getRecentRecordDisplayLabel(record, recentRecordsFieldKey));
    const recentListMaxCapsuleWidth = BOARD_WIDTH - 20 * 2 - PICKER_LIST_DELETE_GAP - RECENT_LIST_DELETE_WIDTH;
    const recentListCapsuleWidth = getMaxPickerListCapsuleWidth(recentRecordLabels, recentListMaxCapsuleWidth);
    const recentListGroupWidth = recentListCapsuleWidth + PICKER_LIST_DELETE_GAP + RECENT_LIST_DELETE_WIDTH;
    const recentListCapsuleX = (BOARD_WIDTH - recentListGroupWidth) / 2;
    const recentListDeleteX = recentListCapsuleX + recentListCapsuleWidth + PICKER_LIST_DELETE_GAP;

    return (
      <View style={styles.qualityScreen}>
        <StatusBar hidden />
        <View style={{ width: BOARD_WIDTH * qualityScale, height: BOARD_HEIGHT * qualityScale }}>
          <Svg
            width="100%"
            height="100%"
            viewBox={`0 0 ${BOARD_WIDTH} ${BOARD_HEIGHT}`}
            preserveAspectRatio="xMidYMid meet">
            <Rect x={0} y={0} width={BOARD_WIDTH} height={BOARD_HEIGHT} fill="#000000" />
            <BoardSelectSectionFrame radius={24} />
            <SvgText
              x={BOARD_WIDTH / 2}
              y={TITLE_CENTER_Y}
              fill="#000000"
              fontSize={18}
              fontWeight="700"
              textAnchor="middle"
              alignmentBaseline="central">
              {'\uCD5C\uADFC\uAE30\uB85D'}
            </SvgText>
            <AdArea labelX={2} />
            <SvgText
              x={20}
              y={BOARD_PICKER_TITLE_CENTER_Y}
              fill="#000000"
              fontSize={18}
              fontWeight="700"
              textAnchor="start"
              alignmentBaseline="central">
              {recentTitleFieldName}
            </SvgText>
            <SvgText
              x={BOARD_WIDTH - 20}
              y={BOARD_PICKER_TITLE_CENTER_Y}
              fill="#000000"
              fontSize={18}
              fontWeight="700"
              textAnchor="end"
              alignmentBaseline="central">
              {recentTitleBoardName}
            </SvgText>
            <G onPress={goHome}>
              <PickerFooterButtonRect x={homeButtonX} y={BOARD_SELECT_HOME_BUTTON_TOP} width={PRIMARY_ACTION_BUTTON_WIDTH} height={PRIMARY_ACTION_BUTTON_HEIGHT} radius={PRIMARY_ACTION_BUTTON_HEIGHT / 2} />
              <SvgText
                x={homeButtonX + PRIMARY_ACTION_BUTTON_WIDTH / 2}
                y={BOARD_SELECT_HOME_BUTTON_TOP + PRIMARY_ACTION_BUTTON_HEIGHT / 2}
                fill="#000000"
                fontSize={16}
                fontWeight="400"
                textAnchor="middle"
                alignmentBaseline="central">
                {'\uD648'}
              </SvgText>
            </G>
          </Svg>
          <ScrollView
            style={[
              styles.recentRecordListScroll,
              {
                left: 0,
                top: RECENT_LIST_TOP * qualityScale,
                width: BOARD_WIDTH * qualityScale,
                height: RECENT_LIST_HEIGHT * qualityScale,
              },
            ]}
            contentContainerStyle={{ paddingBottom: RECENT_LIST_ROW_GAP * qualityScale }}
            showsVerticalScrollIndicator={false}>
            {displayedRecentRecords.map((record) => {
              const label = getRecentRecordDisplayLabel(record, recentRecordsFieldKey);

              return (
                <View
                  key={`recent-record-row-${record.id}`}
                  style={[
                    styles.recentRecordRow,
                    {
                      height: RECENT_LIST_ROW_HEIGHT * qualityScale,
                      marginBottom: RECENT_LIST_ROW_GAP * qualityScale,
                    },
                  ]}>
                  <Pressable
                    style={{
                      position: 'absolute',
                      left: recentListCapsuleX * qualityScale,
                      top: 0,
                      width: recentListCapsuleWidth * qualityScale,
                      height: RECENT_LIST_ROW_HEIGHT * qualityScale,
                    }}
                    onPress={() => applyRecentRecord(record)}>
                    <Svg width="100%" height="100%" viewBox={`0 0 ${recentListCapsuleWidth} ${RECENT_LIST_ROW_HEIGHT}`}>
                      <ListButtonRect width={recentListCapsuleWidth} height={RECENT_LIST_ROW_HEIGHT} radius={10} strokeWidth={1} />
                      <SvgText x={recentListCapsuleWidth / 2} y={RECENT_LIST_ROW_HEIGHT / 2} fill="#000000" fontSize={14} textAnchor="middle" alignmentBaseline="central">
                        {label}
                      </SvgText>
                    </Svg>
                  </Pressable>
                  <Pressable
                    style={{
                      position: 'absolute',
                      left: recentListDeleteX * qualityScale,
                      top: 0,
                      width: RECENT_LIST_DELETE_WIDTH * qualityScale,
                      height: RECENT_LIST_ROW_HEIGHT * qualityScale,
                    }}
                    onPress={() => deleteRecentRecordImmediately(record.id)}>
                    <Svg width="100%" height="100%" viewBox={`0 0 ${RECENT_LIST_DELETE_WIDTH} ${RECENT_LIST_ROW_HEIGHT}`}>
                      <ListButtonRect width={RECENT_LIST_DELETE_WIDTH} height={RECENT_LIST_ROW_HEIGHT} radius={10} strokeWidth={1} />
                      <SvgText x={RECENT_LIST_DELETE_WIDTH / 2} y={RECENT_LIST_ROW_HEIGHT / 2} fill="#000000" fontSize={14} textAnchor="middle" alignmentBaseline="central">
                        {'\uC0AD\uC81C'}
                      </SvgText>
                    </Svg>
                  </Pressable>
                </View>
              );
            })}
          </ScrollView>
          <Pressable
            style={boardPressableStyle(homeButtonX, BOARD_SELECT_HOME_BUTTON_TOP, PRIMARY_ACTION_BUTTON_WIDTH, PRIMARY_ACTION_BUTTON_HEIGHT, qualityScale)}
            onPress={goHome}
          >
            <View style={styles.touchTarget} />
          </Pressable>
        </View>
      </View>
    );
  }

  if (activeScreen === 'symbolList') {
    const symbolTitleBoardName = DOCUMENT_SCREENS[lastDocumentScreen].title;
    const homeButtonX = (BOARD_WIDTH - PRIMARY_ACTION_BUTTON_WIDTH) / 2;
    const symbolRecordLabels = symbolRecords.map((record) => record.symbolName);
    const symbolListMaxCapsuleWidth = BOARD_WIDTH - 20 * 2 - PICKER_LIST_DELETE_GAP - SYMBOL_LIST_DELETE_WIDTH;
    const symbolListCapsuleWidth = getMaxPickerListCapsuleWidth(symbolRecordLabels, symbolListMaxCapsuleWidth);
    const symbolListGroupWidth = symbolListCapsuleWidth + PICKER_LIST_DELETE_GAP + SYMBOL_LIST_DELETE_WIDTH;
    const symbolListCapsuleX = (BOARD_WIDTH - symbolListGroupWidth) / 2;
    const symbolListDeleteX = symbolListCapsuleX + symbolListCapsuleWidth + PICKER_LIST_DELETE_GAP;

    return (
      <View style={styles.qualityScreen}>
        <StatusBar hidden />
        <View style={{ width: BOARD_WIDTH * qualityScale, height: BOARD_HEIGHT * qualityScale }}>
          <Svg
            width="100%"
            height="100%"
            viewBox={`0 0 ${BOARD_WIDTH} ${BOARD_HEIGHT}`}
            preserveAspectRatio="xMidYMid meet">
            <Rect x={0} y={0} width={BOARD_WIDTH} height={BOARD_HEIGHT} fill="#000000" />
            <BoardSelectSectionFrame radius={24} />
            <SvgText
              x={BOARD_WIDTH / 2}
              y={TITLE_CENTER_Y}
              fill="#000000"
              fontSize={18}
              fontWeight="700"
              textAnchor="middle"
              alignmentBaseline="central">
              {'\uBD80\uD638\uBAA9\uB85D'}
            </SvgText>
            <AdArea labelX={2} />
            <SvgText
              x={20}
              y={BOARD_PICKER_TITLE_CENTER_Y}
              fill="#000000"
              fontSize={18}
              fontWeight="700"
              textAnchor="start"
              alignmentBaseline="central">
              {'\uBD80\uD638\uBAA9\uB85D'}
            </SvgText>
            <SvgText
              x={BOARD_WIDTH - 20}
              y={BOARD_PICKER_TITLE_CENTER_Y}
              fill="#000000"
              fontSize={18}
              fontWeight="700"
              textAnchor="end"
              alignmentBaseline="central">
              {symbolTitleBoardName}
            </SvgText>
            <G onPress={goHome}>
              <PickerFooterButtonRect x={homeButtonX} y={BOARD_SELECT_HOME_BUTTON_TOP} width={PRIMARY_ACTION_BUTTON_WIDTH} height={PRIMARY_ACTION_BUTTON_HEIGHT} radius={PRIMARY_ACTION_BUTTON_HEIGHT / 2} />
              <SvgText
                x={homeButtonX + PRIMARY_ACTION_BUTTON_WIDTH / 2}
                y={BOARD_SELECT_HOME_BUTTON_TOP + PRIMARY_ACTION_BUTTON_HEIGHT / 2}
                fill="#000000"
                fontSize={16}
                fontWeight="400"
                textAnchor="middle"
                alignmentBaseline="central">
                {'\uD648'}
              </SvgText>
            </G>
          </Svg>
          <ScrollView
            style={[
              styles.symbolRecordListScroll,
              {
                left: 0,
                top: SYMBOL_LIST_TOP * qualityScale,
                width: BOARD_WIDTH * qualityScale,
                height: SYMBOL_LIST_HEIGHT * qualityScale,
              },
            ]}
            contentContainerStyle={{ paddingBottom: SYMBOL_LIST_ROW_GAP * qualityScale }}
            showsVerticalScrollIndicator={false}>
            {symbolRecords.map((record) => (
              <View
                key={`symbol-record-row-${record.id}`}
                style={[
                  styles.symbolRecordRow,
                  {
                    height: SYMBOL_LIST_ROW_HEIGHT * qualityScale,
                    marginBottom: SYMBOL_LIST_ROW_GAP * qualityScale,
                  },
                ]}>
                <Pressable
                    style={{
                      position: 'absolute',
                    left: symbolListCapsuleX * qualityScale,
                    top: 0,
                    width: symbolListCapsuleWidth * qualityScale,
                    height: SYMBOL_LIST_ROW_HEIGHT * qualityScale,
                  }}
                  onPress={() => applySymbolRecord(record)}>
                  <Svg width="100%" height="100%" viewBox={`0 0 ${symbolListCapsuleWidth} ${SYMBOL_LIST_ROW_HEIGHT}`}>
                    <ListButtonRect width={symbolListCapsuleWidth} height={SYMBOL_LIST_ROW_HEIGHT} radius={10} strokeWidth={1} />
                    <SvgText x={symbolListCapsuleWidth / 2} y={SYMBOL_LIST_ROW_HEIGHT / 2} fill="#000000" fontSize={14} textAnchor="middle" alignmentBaseline="central">
                      {record.symbolName}
                    </SvgText>
                  </Svg>
                </Pressable>
                <Pressable
                  style={{
                    position: 'absolute',
                    left: symbolListDeleteX * qualityScale,
                    top: 0,
                    width: SYMBOL_LIST_DELETE_WIDTH * qualityScale,
                    height: SYMBOL_LIST_ROW_HEIGHT * qualityScale,
                  }}
                  onPress={() => deleteSymbolRecordImmediately(record.id)}>
                  <Svg width="100%" height="100%" viewBox={`0 0 ${SYMBOL_LIST_DELETE_WIDTH} ${SYMBOL_LIST_ROW_HEIGHT}`}>
                    <ListButtonRect width={SYMBOL_LIST_DELETE_WIDTH} height={SYMBOL_LIST_ROW_HEIGHT} radius={10} strokeWidth={1} />
                    <SvgText x={SYMBOL_LIST_DELETE_WIDTH / 2} y={SYMBOL_LIST_ROW_HEIGHT / 2} fill="#000000" fontSize={14} textAnchor="middle" alignmentBaseline="central">
                      {'\uC0AD\uC81C'}
                    </SvgText>
                  </Svg>
                </Pressable>
              </View>
            ))}
          </ScrollView>
          <Pressable
            style={boardPressableStyle(homeButtonX, BOARD_SELECT_HOME_BUTTON_TOP, PRIMARY_ACTION_BUTTON_WIDTH, PRIMARY_ACTION_BUTTON_HEIGHT, qualityScale)}
            onPress={goHome}
          >
            <View style={styles.touchTarget} />
          </Pressable>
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
            <Rect x={0} y={0} width={BOARD_WIDTH} height={BOARD_HEIGHT} fill="#000000" />
            <Rect
              x={0}
              y={0}
              width={BOARD_WIDTH}
              height={BOARD_HEIGHT}
              fill="none"
              stroke="#000000"
              strokeWidth={1}
            />
            <AdArea />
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
              fill="#FFFFFF"
              fontSize={18}
              fontWeight="700"
              textAnchor="middle"
              alignmentBaseline="central">
              {NOTICE_TITLE_LABEL}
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
              { key: 'home', label: NOTICE_HOME_BUTTON_LABEL, x: appShareButton?.x ?? (BOARD_WIDTH - PRIMARY_ACTION_BUTTON_WIDTH) / 2 },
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
          <View
            style={[
              styles.noticeWebViewFrame,
              boardPressableStyle(
                0,
                NOTICE_WEBVIEW_TOP,
                BOARD_WIDTH,
                NOTICE_WEBVIEW_BOTTOM - NOTICE_WEBVIEW_TOP,
                qualityScale,
              ),
            ]}>
            <WebView
              source={{ uri: NOTICE_WEBVIEW_URL }}
              originWhitelist={['*']}
              style={styles.noticeWebView}
              containerStyle={styles.noticeWebViewContainer}
              javaScriptEnabled
              domStorageEnabled
              sharedCookiesEnabled
              thirdPartyCookiesEnabled
              mixedContentMode="always"
              nestedScrollEnabled
              bounces={false}
              showsVerticalScrollIndicator={false}
              showsHorizontalScrollIndicator={false}
              scalesPageToFit
              textZoom={100}
              androidLayerType="hardware"
              setBuiltInZoomControls={false}
              setDisplayZoomControls={false}
              onLoadStart={() => {
                setNoticeWebViewLoaded(false);
                setNoticeWebViewFailed(false);
              }}
              onLoadEnd={() => {
                setNoticeWebViewLoaded(true);
              }}
              onError={() => {
                setNoticeWebViewFailed(true);
                if (!noticeWebViewErrorShown) {
                  setNoticeWebViewErrorShown(true);
                  Alert.alert(NOTICE_WEBVIEW_ERROR_MESSAGE);
                }
              }}
              onHttpError={() => {
                setNoticeWebViewFailed(true);
                if (!noticeWebViewErrorShown) {
                  setNoticeWebViewErrorShown(true);
                  Alert.alert(NOTICE_WEBVIEW_ERROR_MESSAGE);
                }
              }}
            />
            {!noticeWebViewLoaded || noticeWebViewFailed ? (
              <View pointerEvents="none" style={styles.noticeWebViewMessage}>
                <Text style={styles.noticeWebViewMessageText}>
                  {noticeWebViewFailed ? NOTICE_WEBVIEW_ERROR_MESSAGE : '안내사항을 불러오는 중입니다.'}
                </Text>
              </View>
            ) : null}
          </View>
          {appShareButton ? (
            <Pressable
              style={boardPressableStyle(appShareButton.x, FOOTER_ACTION_BUTTON_TOP, PRIMARY_ACTION_BUTTON_WIDTH, PRIMARY_ACTION_BUTTON_HEIGHT, qualityScale)}
              onPress={goHome}
            >
              <View style={styles.touchTarget} />
            </Pressable>
          ) : null}
        </View>
      </View>
    );
  }

  if (activeScreen === 'album') {
    const albumDisplayPhotos = getAlbumDisplayPhotos(albumPhotoRecords, albumSiteNameFilter);

    return (
      <View style={[styles.qualityScreen, styles.albumScreen]}>
        <StatusBar hidden />
        <View style={{ width: BOARD_WIDTH * qualityScale, height: BOARD_HEIGHT * qualityScale }}>
          <Svg
            width="100%"
            height="100%"
            viewBox={`0 0 ${BOARD_WIDTH} ${BOARD_HEIGHT}`}
            preserveAspectRatio="xMidYMid meet">
            <Rect x={0} y={0} width={BOARD_WIDTH} height={BOARD_HEIGHT} fill="#000000" />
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
              <AlbumButtonRect x={ALBUM_SITE_CAPSULE.x} y={ALBUM_SITE_CAPSULE.y} width={ALBUM_SITE_CAPSULE.width} height={ALBUM_SITE_CAPSULE.height} radius={ALBUM_SITE_CAPSULE.height / 2} />
              <SvgText
                x={ALBUM_SITE_CAPSULE.x + 20}
                y={ALBUM_SITE_CAPSULE.y + ALBUM_SITE_CAPSULE.height / 2}
                fill="#000000"
                fontSize={16}
                fontWeight="700"
                textAnchor="start"
                alignmentBaseline="central">
                {albumSiteNameFilter ?? '\uC804\uCCB4\uBCF4\uAE30'}
              </SvgText>
              <G onPress={() => setActiveScreen('siteSelect')}>
                <AlbumButtonRect x={ALBUM_SITE_SELECT_CAPSULE.x} y={ALBUM_SITE_SELECT_CAPSULE.y} width={ALBUM_SITE_SELECT_CAPSULE.width} height={ALBUM_SITE_SELECT_CAPSULE.height} radius={ALBUM_SITE_SELECT_CAPSULE.height / 2} stroke="#000000" />
              </G>
              <SvgText
                x={ALBUM_SITE_SELECT_CAPSULE.x + ALBUM_SITE_SELECT_CAPSULE.width / 2}
                y={ALBUM_SITE_SELECT_CAPSULE.y + ALBUM_SITE_SELECT_CAPSULE.height / 2}
                fill="#000000"
                fontSize={16}
                fontWeight="700"
                textAnchor="middle"
                alignmentBaseline="central">
                {'\uD604\uC7A5\uC120\uD0DD'}
              </SvgText>
            </G>

            {ALBUM_ACTION_BUTTONS.map((button) => (
              <G
                key={`album-footer-action-${button.key}`}
                onPress={
                  button.key === 'select-mode'
                    ? toggleAlbumSelectionMode
                    : button.key === 'home'
                      ? goHome
                      : button.key === 'delete'
                        ? deleteSelectedAlbumPhotos
                        : shareSelectedAlbumPhotos
                }>
                <AlbumButtonRect x={button.x} y={ALBUM_ACTION_BUTTON_TOP} width={ALBUM_ACTION_BUTTON_WIDTH} height={ALBUM_ACTION_BUTTON_HEIGHT} radius={ALBUM_ACTION_BUTTON_HEIGHT / 2} />
                {button.key === 'select-mode' && albumSelectionMode ? (
                  <Rect
                    x={button.x}
                    y={ALBUM_ACTION_BUTTON_TOP}
                    width={ALBUM_ACTION_BUTTON_WIDTH}
                    height={ALBUM_ACTION_BUTTON_HEIGHT}
                    rx={ALBUM_ACTION_BUTTON_HEIGHT / 2}
                    ry={ALBUM_ACTION_BUTTON_HEIGHT / 2}
                    fill="#C6F35E"
                    opacity={0.45}
                  />
                ) : null}
                <SvgText
                  x={button.x + ALBUM_ACTION_BUTTON_WIDTH / 2}
                  y={ALBUM_ACTION_BUTTON_TOP + ALBUM_ACTION_BUTTON_HEIGHT / 2}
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
          <ScrollView
            ref={albumGridScrollRef}
            style={[
              styles.albumGridScroll,
              boardPressableStyle(
                0,
                ALBUM_GRID_TOP,
                BOARD_WIDTH,
                ALBUM_ACTION_BUTTON_TOP - ALBUM_GRID_TOP - 10,
                qualityScale,
              ),
            ]}
            contentContainerStyle={[
              styles.albumGridContent,
              {
                padding: ALBUM_GRID_MARGIN * qualityScale,
                gap: ALBUM_GRID_GAP * qualityScale,
              },
            ]}
            onScroll={(event) => {
              albumScrollOffsetY.current = event.nativeEvent.contentOffset.y;
            }}
            scrollEventThrottle={16}
            showsVerticalScrollIndicator={false}
            showsHorizontalScrollIndicator={false}>
            {albumDisplayPhotos.map((photo) => {
              const isSelectable = Boolean(photo.photoRecord);
              const isSelected = photo.photoRecord ? selectedAlbumPhotoIds.includes(photo.photoRecord.id) : false;

              return (
                <View
                  key={`album-grid-photo-${photo.key}`}
                  ref={(node) => {
                    albumThumbRefs.current[photo.key] = node;
                  }}
                  collapsable={false}
                  style={{
                    width: ALBUM_GRID_ITEM_SIZE * qualityScale,
                    height: (ALBUM_GRID_ITEM_SIZE * 3 / 4) * qualityScale,
                  }}>
                  <Pressable
                    style={styles.albumGridPressable}
                    onPress={() => {
                      if (albumSelectionMode) {
                        if (photo.photoRecord) {
                          toggleAlbumPhotoSelection(photo.photoRecord.id);
                        }
                        return;
                      }

                      openAlbumPhotoDetail(photo);
                    }}
                    onLongPress={() => {
                      if (photo.photoRecord) {
                        enterAlbumSelectionMode(photo.photoRecord.id);
                      }
                    }}>
                    <ExpoImage
                      source={photo.source}
                      contentFit="cover"
                      cachePolicy="memory-disk"
                      style={[
                        styles.albumGridImage,
                        hiddenAlbumPhotoKey === photo.key ? styles.hiddenAlbumPhoto : null,
                      ]}
                    />
                    {isSelected ? (
                      <View pointerEvents="none" style={styles.albumGridSelectedOverlay} />
                    ) : null}
                    {albumSelectionMode && !isSelectable ? (
                      <View pointerEvents="none" style={styles.albumGridFixedOverlay} />
                    ) : null}
                  </Pressable>
                </View>
              );
            })}
          </ScrollView>
          <Pressable
            style={boardPressableStyle(ALBUM_SITE_SELECT_CAPSULE.x, ALBUM_SITE_SELECT_CAPSULE.y, ALBUM_SITE_SELECT_CAPSULE.width, ALBUM_SITE_SELECT_CAPSULE.height, qualityScale)}
            onPress={() => setActiveScreen('siteSelect')}
          >
            <View style={styles.touchTarget} />
          </Pressable>
          {ALBUM_ACTION_BUTTONS.map((button) => (
            <Pressable
              key={`album-footer-action-pressable-${button.key}`}
              style={boardPressableStyle(button.x, ALBUM_ACTION_BUTTON_TOP, ALBUM_ACTION_BUTTON_WIDTH, ALBUM_ACTION_BUTTON_HEIGHT, qualityScale)}
              onPress={
                button.key === 'select-mode'
                  ? toggleAlbumSelectionMode
                  : button.key === 'home'
                    ? goHome
                    : button.key === 'delete'
                      ? deleteSelectedAlbumPhotos
                      : shareSelectedAlbumPhotos
              }
            >
              <View style={styles.touchTarget} />
            </Pressable>
          ))}
          {renderHeroOverlay()}
          {renderDetailDeleteToast()}
        </View>
      </View>
    );
  }

  if (activeScreen === 'detailView') {
    const detailAlbumPhotos = getAlbumDisplayPhotos(albumPhotoRecords, albumSiteNameFilter);
    const detailCurrentIndex = selectedAlbumDisplayPhoto
      ? detailAlbumPhotos.findIndex((photo) => photo.key === selectedAlbumDisplayPhoto.key)
      : -1;
    const detailCarouselPhotos = [
      { photo: detailCurrentIndex > 0 ? detailAlbumPhotos[detailCurrentIndex - 1] : null, index: detailCurrentIndex - 1 },
      { photo: selectedAlbumDisplayPhoto, index: detailCurrentIndex },
      { photo: detailCurrentIndex >= 0 && detailCurrentIndex < detailAlbumPhotos.length - 1 ? detailAlbumPhotos[detailCurrentIndex + 1] : null, index: detailCurrentIndex + 1 },
    ];
    const detailPhotoSource =
      selectedAlbumDisplayPhoto?.source ?? (selectedPhotoRecord ? { uri: selectedPhotoRecord.fileUri } : undefined);
    const detailPhotoRect = detailPhotoSource
      ? getContainRectForSource(detailPhotoSource, width, height)
      : { x: 0, y: 0, width: 0, height: 0 };
    const detailThumbStripTop = Math.min(
      detailPhotoRect.y + detailPhotoRect.height + 30,
      height - (HOME_BUTTON.height * scale) - DETAIL_THUMB_STRIP_HEIGHT - 24,
    );
    const detailThumbStripSidePadding = Math.max((width - DETAIL_THUMB_WIDTH) / 2, 0);

    return (
      <GestureHandlerRootView style={styles.detailScreen}>
        <StatusBar hidden />
          {detailPhotoSource ? (
            <GestureDetector gesture={detailImageGesture}>
              <Reanimated.View style={[styles.detailCarouselLayer, detailCarouselAnimatedStyle]}>
                {detailCarouselPhotos.map(({ photo, index }) => {
                  if (!photo || index < 0) {
                    return null;
                  }

                  const photoRect = getContainRectForSource(photo.source, width, height);
                  const isCurrentPhoto = index === detailCurrentIndex;

                  return (
                    <Reanimated.View
                      key={`detail-carousel-photo-${photo.key}`}
                      style={[
                        styles.detailPhotoGestureFrame,
                        {
                          left: photoRect.x + index * width,
                          top: photoRect.y,
                          width: photoRect.width,
                          height: photoRect.height,
                        },
                        isCurrentPhoto ? detailImageGestureAnimatedStyle : null,
                      ]}>
                      <ExpoImage
                        source={photo.source}
                        contentFit="contain"
                        cachePolicy="memory-disk"
                        style={styles.detailPhoto}
                      />
                    </Reanimated.View>
                  );
                })}
              </Reanimated.View>
            </GestureDetector>
          ) : null}
        <Reanimated.View style={[styles.detailControlsLayer, detailUiAnimatedStyle]}>
          <ScrollView
            ref={detailThumbStripRef}
            horizontal
            style={[
              styles.detailThumbStrip,
              {
                top: detailThumbStripTop,
                width,
                height: DETAIL_THUMB_STRIP_HEIGHT,
              },
            ]}
            contentContainerStyle={[
              styles.detailThumbStripContent,
              {
                paddingHorizontal: detailThumbStripSidePadding,
                gap: DETAIL_THUMB_STRIP_GAP,
              },
            ]}
            onScrollBeginDrag={() => {
              isDetailThumbAutoScrolling.current = false;
            }}
            onScroll={(event) => {
              updateDetailPhotoFromThumbScroll(event.nativeEvent.contentOffset.x);
            }}
            onScrollEndDrag={(event) => {
              snapDetailThumbStrip(event.nativeEvent.contentOffset.x);
            }}
            onMomentumScrollEnd={(event) => {
              snapDetailThumbStrip(event.nativeEvent.contentOffset.x);
            }}
            scrollEventThrottle={16}
            showsHorizontalScrollIndicator={false}
            showsVerticalScrollIndicator={false}>
            {detailAlbumPhotos.map((photo) => (
              <Pressable
                key={`detail-thumb-strip-${photo.key}`}
                style={[
                  styles.detailThumbButton,
                  {
                    width: DETAIL_THUMB_WIDTH,
                    height: DETAIL_THUMB_HEIGHT,
                  },
                ]}
                onPress={() => showDetailPhoto(photo)}>
                <ExpoImage
                  source={photo.source}
                  contentFit="cover"
                  contentPosition="center"
                  cachePolicy="memory-disk"
                  transition={0}
                  style={styles.detailThumbImage}
                />
              </Pressable>
            ))}
          </ScrollView>
          <View
            pointerEvents="none"
            style={[
              styles.detailThumbCenterLine,
                {
                  left: (width - DETAIL_THUMB_WIDTH) / 2,
                top: detailThumbStripTop + (DETAIL_THUMB_STRIP_HEIGHT - DETAIL_THUMB_HEIGHT) / 2 - 10,
                  width: DETAIL_THUMB_WIDTH,
                },
              ]}
          />
          <View
            pointerEvents="none"
            style={[
              styles.detailThumbCenterLine,
                {
                  left: (width - DETAIL_THUMB_WIDTH) / 2,
                top: detailThumbStripTop + (DETAIL_THUMB_STRIP_HEIGHT + DETAIL_THUMB_HEIGHT) / 2 + 10,
                  width: DETAIL_THUMB_WIDTH,
                },
              ]}
          />
          <View style={{ width: BOARD_WIDTH * scale, height: BOARD_HEIGHT * scale }}>
          <Svg
            width="100%"
            height="100%"
            viewBox={`0 0 ${BOARD_WIDTH} ${BOARD_HEIGHT}`}
            preserveAspectRatio="xMidYMid meet">
            <Rect x={0} y={0} width={BOARD_WIDTH} height={BOARD_HEIGHT} fill="none" />
            <CapsuleButton label={'\uC0AD\uC81C'} {...HOME_BUTTON} x={20} onPress={deleteSelectedPhoto} />
            <CapsuleButton label="닫기" {...HOME_BUTTON} onPress={closeDetailView} />
            <CapsuleButton label={'\uACF5\uC720'} {...HOME_BUTTON} x={BOARD_WIDTH - 20 - HOME_BUTTON.width} onPress={shareSelectedPhoto} />
          </Svg>
          <Pressable
            style={boardPressableStyle(20, HOME_BUTTON.y, HOME_BUTTON.width, HOME_BUTTON.height, scale)}
            onPress={deleteSelectedPhoto}
          >
            <View style={styles.touchTarget} />
          </Pressable>
          <Pressable
            style={boardPressableStyle(HOME_BUTTON.x, HOME_BUTTON.y, HOME_BUTTON.width, HOME_BUTTON.height, scale)}
            onPress={closeDetailView}
          >
            <View style={styles.touchTarget} />
          </Pressable>
          <Pressable
            style={boardPressableStyle(BOARD_WIDTH - 20 - HOME_BUTTON.width, HOME_BUTTON.y, HOME_BUTTON.width, HOME_BUTTON.height, scale)}
            onPress={shareSelectedPhoto}
          >
            <View style={styles.touchTarget} />
          </Pressable>
          </View>
        </Reanimated.View>
        {renderHeroOverlay()}
      </GestureHandlerRootView>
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
          <ExpoImage
            source={loadingLogo}
            contentFit="contain"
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

  const renderDocumentBoardSvg = (screenKey: DocumentScreenKey, keyPrefix: string) => {
    const screen = DOCUMENT_SCREENS[screenKey];
    const lines = getDocumentLines(screenKey, screen.lines);

    return (
      <Svg
        width="100%"
        height="100%"
        viewBox={`0 0 ${BOARD_WIDTH} ${BOARD_HEIGHT}`}
        preserveAspectRatio="xMidYMid meet">
        <Rect x={0} y={0} width={BOARD_WIDTH} height={BOARD_HEIGHT} fill={getDocumentHomeBackgroundColor(screenKey)} />
        <HomeTopSectionFrame screenKey={screenKey} />
        <AdArea labelX={2} />

        {screen.polylines.map((polyline, index) => {
          if (isWorkTypeTrianglePolyline(polyline)) {
            return null;
          }

          if (isOriginalAdAreaPolyline(polyline)) {
            return null;
          }

          const transformedPoints = polyline.points.map(([x, y]) => [x, documentPointY(y, polyline.layer, screenKey)] as [number, number]);

          if (isAdAreaPolyline(transformedPoints) || isHomeTopGuidePolyline(transformedPoints)) {
            return null;
          }

          if (polyline.closed && polyline.layer === '2') {
            const bounds = getPolylineBounds(
              transformedPoints
            );
            const rectWidth = bounds.maxX - bounds.minX;
            const rectHeight = bounds.maxY - bounds.minY;

            return (
              <CapsuleRect
                key={`${keyPrefix}-capsule-${index}`}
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
              key={`${keyPrefix}-polyline-${index}`}
              points={transformedPoints.map(([x, y]) => `${x},${y}`).join(' ')}
              fill="none"
              stroke="#000000"
              strokeWidth={1}
            />
          );
        })}

        {lines.map((line, index) => (
          <Line
            key={`${keyPrefix}-line-${index}`}
            x1={line.x1}
            y1={documentTableY(line.y1, screenKey)}
            x2={line.x2}
            y2={documentTableY(line.y2, screenKey)}
            stroke="#000000"
            strokeWidth={1}
          />
        ))}

        <WorkTypeChangeIcon screenKey={screenKey} />

        {screenKey === 'wallRebar' ? (
          <>
            <Line x1={15} y1={rebarDetailY(294.571)} x2={345} y2={rebarDetailY(294.571)} stroke="#000000" strokeWidth={1} />
            <Line x1={15} y1={rebarDetailY(319.571)} x2={345} y2={rebarDetailY(319.571)} stroke="#000000" strokeWidth={1} />
            <Line x1={15} y1={rebarDetailY(294.571)} x2={15} y2={rebarDetailY(319.571)} stroke="#000000" strokeWidth={1} />
            <Line x1={70} y1={rebarDetailY(294.571)} x2={70} y2={rebarDetailY(319.571)} stroke="#000000" strokeWidth={1} />
            <Line x1={345} y1={rebarDetailY(294.571)} x2={345} y2={rebarDetailY(319.571)} stroke="#000000" strokeWidth={1} />
          </>
        ) : null}

        {screenKey === 'columnRebar' || screenKey === 'beamRebar' ? (
          <>
            <Line x1={SYMBOL_SPEC_X} y1={documentY(219.571)} x2={SYMBOL_SPEC_X} y2={documentY(244.571)} stroke="#000000" strokeWidth={1} />
            <Line x1={SYMBOL_SECOND_INPUT_X} y1={documentY(219.571)} x2={SYMBOL_SECOND_INPUT_X} y2={documentY(244.571)} stroke="#000000" strokeWidth={1} />
            <Line x1={15} y1={rebarDetailY(294.571)} x2={345} y2={rebarDetailY(294.571)} stroke="#000000" strokeWidth={1} />
            <Line x1={15} y1={rebarDetailY(319.571)} x2={345} y2={rebarDetailY(319.571)} stroke="#000000" strokeWidth={1} />
            <Line x1={15} y1={rebarDetailY(294.571)} x2={15} y2={rebarDetailY(319.571)} stroke="#000000" strokeWidth={1} />
            <Line x1={70} y1={rebarDetailY(294.571)} x2={70} y2={rebarDetailY(319.571)} stroke="#000000" strokeWidth={1} />
            <Line x1={345} y1={rebarDetailY(294.571)} x2={345} y2={rebarDetailY(319.571)} stroke="#000000" strokeWidth={1} />
          </>
        ) : null}

          <Defs>
            <ClipPath id={`${keyPrefix}-recent-image-clip`}>
              <Rect
                x={RECENT_IMAGE_AREA_X + 1}
                y={RECENT_IMAGE_AREA_TOP + 1}
                width={RECENT_IMAGE_AREA_WIDTH - 2}
                height={RECENT_IMAGE_AREA_HEIGHT - 2}
                rx={5}
                ry={5}
              />
            </ClipPath>
          </Defs>
          {albumPhotoRecords[0] ? (
            <SvgImage
              href={{ uri: albumPhotoRecords[0].fileUri }}
              x={RECENT_IMAGE_AREA_X}
              y={RECENT_IMAGE_AREA_TOP}
              width={RECENT_IMAGE_AREA_WIDTH}
              height={RECENT_IMAGE_AREA_HEIGHT}
              preserveAspectRatio="xMidYMid slice"
              clipPath={`url(#${keyPrefix}-recent-image-clip)`}
            />
          ) : null}
          <Rect
            x={RECENT_IMAGE_AREA_X}
            y={RECENT_IMAGE_AREA_TOP}
            width={RECENT_IMAGE_AREA_WIDTH}
            height={RECENT_IMAGE_AREA_HEIGHT}
            rx={5}
            ry={5}
            fill="none"
            stroke={screenKey === 'quality' ? '#D5E3F5' : '#FFFFFF'}
            strokeWidth={2}
          />

          {screen.texts.filter((text) => !isAdAreaDxfText(text)).map((text, index) => (
          <SvgText
            key={`${keyPrefix}-text-${index}`}
            x={isBoardNameText(text.layer, text.y) ? BOARD_NAME_X : text.layer === '5' ? BOARD_WIDTH / 2 : text.x}
            y={documentTextY(text.y, text.layer)}
            fill="#000000"
            fontSize={isBoardNameText(text.layer, text.y) ? BOARD_NAME_FONT_SIZE : text.layer === '5' ? TITLE_FONT_SIZE : text.size}
            textAnchor={text.layer === '5' ? 'middle' : 'start'}
            alignmentBaseline={text.layer === '5' || isBoardNameText(text.layer, text.y) ? 'central' : undefined}
            rotation={-text.rotate}
            originX={isBoardNameText(text.layer, text.y) ? BOARD_NAME_X : text.layer === '5' ? BOARD_WIDTH / 2 : text.x}
            originY={documentTextY(text.y, text.layer)}>
            {getDocumentTextLabel(text.text, screen.title)}
          </SvgText>
        ))}

        {getDocumentTableTexts(screen.title, screenKey).map((text) => {
          const displayLabel = getDisplayTableLabel(text, screenKey, draftValuesByScreen[screenKey]);

          return (
            <SvgText
              key={`${keyPrefix}-table-text-${text.key}`}
              x={text.x}
              y={text.y}
              fill={getTextFill(displayLabel)}
              fontSize={text.fontSize}
              textAnchor={text.anchor}
              alignmentBaseline="central">
              {Array.isArray(displayLabel)
                ? displayLabel.map((line, lineIndex) => (
                    <TSpan key={`${keyPrefix}-${text.key}-${lineIndex}`} x={text.x} dy={lineIndex === 0 ? -6 : 12}>
                      {line}
                    </TSpan>
                  ))
                : displayLabel}
            </SvgText>
          );
        })}

        {screenKey === 'quality' ? (
          <SvgText x={BOARD_WIDTH / 2} y={BOARD_TYPE_HINT_Y} fill="#000000" fontSize={14} textAnchor="middle" alignmentBaseline="central">
            {BOARD_TYPE_HINT_LABEL}
          </SvgText>
        ) : null}
        {isRebarDocumentScreen(screenKey) ? (
          <SvgText x={BOARD_WIDTH / 2} y={BOARD_TYPE_HINT_Y} fill="#000000" fontSize={14} textAnchor="middle" alignmentBaseline="central">
            {SYMBOL_BOARD_HINT_LABEL}
          </SvgText>
        ) : null}

        {PRIMARY_ACTION_BUTTONS.map((button) => (
          <G key={`${keyPrefix}-primary-action-${button.key}`}>
            <DocumentHomeButtonRect x={button.x} y={PRIMARY_ACTION_BUTTON_TOP} width={PRIMARY_ACTION_BUTTON_WIDTH} height={PRIMARY_ACTION_BUTTON_HEIGHT} variant="camera" screenKey={screenKey} />
            <SvgText x={button.x + PRIMARY_ACTION_BUTTON_WIDTH / 2} y={PRIMARY_ACTION_BUTTON_TOP + PRIMARY_ACTION_BUTTON_HEIGHT / 2} fill={getDocumentButtonTextFill(screenKey, 'camera')} fontSize={16} fontWeight="400" textAnchor="middle" alignmentBaseline="central">
              {button.label}
            </SvgText>
          </G>
        ))}

        <G key={`${keyPrefix}-recent-action`}>
          <DocumentHomeButtonRect x={HOME_RECENT_BUTTON.x} y={DOCUMENT_ACTION_BUTTON_TOP} width={PRIMARY_ACTION_BUTTON_WIDTH} height={PRIMARY_ACTION_BUTTON_HEIGHT} radius={PRIMARY_ACTION_BUTTON_HEIGHT / 2} variant="recent" screenKey={screenKey} />
          <SvgText x={HOME_RECENT_BUTTON.x + PRIMARY_ACTION_BUTTON_WIDTH / 2} y={DOCUMENT_ACTION_BUTTON_TOP + PRIMARY_ACTION_BUTTON_HEIGHT / 2} fill={getDocumentButtonTextFill(screenKey, 'recent')} fontSize={16} fontWeight="400" textAnchor="middle" alignmentBaseline="central">
            {HOME_RECENT_BUTTON.label}
          </SvgText>
        </G>

        {isRebarDocumentScreen(screenKey)
          ? SYMBOL_ACTION_BUTTONS.map((button) => (
              <G key={`${keyPrefix}-symbol-action-${button.key}`}>
                <DocumentHomeButtonRect x={button.x} y={SYMBOL_ACTION_BUTTON_TOP} width={PRIMARY_ACTION_BUTTON_WIDTH} height={PRIMARY_ACTION_BUTTON_HEIGHT} radius={PRIMARY_ACTION_BUTTON_HEIGHT / 2} variant="symbol" screenKey={screenKey} />
                <SvgText x={button.x + PRIMARY_ACTION_BUTTON_WIDTH / 2} y={SYMBOL_ACTION_BUTTON_TOP + PRIMARY_ACTION_BUTTON_HEIGHT / 2} fill={getDocumentButtonTextFill(screenKey, 'symbol')} fontSize={16} fontWeight="400" textAnchor="middle" alignmentBaseline="central">
                  {button.label}
                </SvgText>
              </G>
            ))
          : null}

        <G>
          <DocumentHomeButtonRect x={SHARE_BUTTON_X} y={SHARE_BUTTON_Y} width={SHARE_BUTTON_WIDTH} height={SHARE_BUTTON_HEIGHT} radius={SHARE_BUTTON_HEIGHT / 2} variant="share" screenKey={screenKey} />
          <SvgText x={SHARE_BUTTON_X + SHARE_BUTTON_WIDTH / 2} y={SHARE_BUTTON_Y + SHARE_BUTTON_HEIGHT / 2} fill={getDocumentButtonTextFill(screenKey, 'share')} fontSize={16} fontWeight="400" textAnchor="middle" alignmentBaseline="central">
            {SHARE_BUTTON_LABEL}
          </SvgText>
        </G>

        {HOME_SIDE_ACTION_BUTTONS.map((button) => (
          <G key={`${keyPrefix}-side-action-${button.key}`}>
            <DocumentHomeButtonRect x={HOME_SIDE_BUTTON_X} y={button.y} width={HOME_SIDE_BUTTON_WIDTH} height={HOME_SIDE_BUTTON_HEIGHT} radius={HOME_SIDE_BUTTON_RADIUS} variant="outline" screenKey={screenKey} />
            <SvgText x={HOME_SIDE_BUTTON_X + HOME_SIDE_BUTTON_WIDTH / 2} y={button.y + HOME_SIDE_BUTTON_HEIGHT / 2} fill={getDocumentButtonTextFill(screenKey, 'outline')} fontSize={16} fontWeight="400" textAnchor="middle" alignmentBaseline="central">
              {button.label}
            </SvgText>
          </G>
        ))}
      </Svg>
    );
  };

  if (documentScreen && activeDocumentScreen) {
    return (
      <View style={[
        styles.qualityScreen,
        styles.documentHomeScreen,
        activeDocumentScreen === 'quality' ? styles.qualityLightScreen : null,
      ]}>
        <StatusBar hidden />
        <Animated.View
          style={{
            width: BOARD_WIDTH * qualityScale,
            height: BOARD_HEIGHT * qualityScale,
            transform: [{ translateX: documentSlideX }],
          }}>
          {documentSwipePreviewScreen && documentSwipePreviewDirection ? (
            <View
              pointerEvents="none"
              style={[
                styles.documentSwipePreview,
                {
                  left: documentSwipePreviewDirection === 'next'
                    ? BOARD_WIDTH * qualityScale
                    : -BOARD_WIDTH * qualityScale,
                  width: BOARD_WIDTH * qualityScale,
                  height: BOARD_HEIGHT * qualityScale,
                },
              ]}>
              {renderDocumentBoardSvg(documentSwipePreviewScreen, 'swipe-preview')}
            </View>
          ) : null}
          <Svg
            width="100%"
            height="100%"
            viewBox={`0 0 ${BOARD_WIDTH} ${BOARD_HEIGHT}`}
            preserveAspectRatio="xMidYMid meet">
            <Rect x={0} y={0} width={BOARD_WIDTH} height={BOARD_HEIGHT} fill={getDocumentHomeBackgroundColor(activeDocumentScreen)} />
            <HomeTopSectionFrame screenKey={activeDocumentScreen} />
            <AdArea labelX={2} />

            {documentScreen.polylines.map((polyline, index) => {
              if (isWorkTypeTrianglePolyline(polyline)) {
                return null;
              }

              if (isOriginalAdAreaPolyline(polyline)) {
                return null;
              }

              const transformedPoints = polyline.points.map(([x, y]) => [x, documentPointY(y, polyline.layer, activeDocumentScreen)] as [number, number]);

              if (isAdAreaPolyline(transformedPoints) || isHomeTopGuidePolyline(transformedPoints)) {
                return null;
              }

              if (polyline.closed && polyline.layer === '2') {
                const bounds = getPolylineBounds(
                  transformedPoints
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
                  points={transformedPoints.map(([x, y]) => `${x},${y}`).join(' ')}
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
                <Line x1={15} y1={rebarDetailY(294.571)} x2={345} y2={rebarDetailY(294.571)} stroke="#000000" strokeWidth={1} />
                <Line x1={15} y1={rebarDetailY(319.571)} x2={345} y2={rebarDetailY(319.571)} stroke="#000000" strokeWidth={1} />
                <Line x1={15} y1={rebarDetailY(294.571)} x2={15} y2={rebarDetailY(319.571)} stroke="#000000" strokeWidth={1} />
                <Line x1={70} y1={rebarDetailY(294.571)} x2={70} y2={rebarDetailY(319.571)} stroke="#000000" strokeWidth={1} />
                <Line x1={345} y1={rebarDetailY(294.571)} x2={345} y2={rebarDetailY(319.571)} stroke="#000000" strokeWidth={1} />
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
                <Line x1={15} y1={rebarDetailY(294.571)} x2={345} y2={rebarDetailY(294.571)} stroke="#000000" strokeWidth={1} />
                <Line x1={15} y1={rebarDetailY(319.571)} x2={345} y2={rebarDetailY(319.571)} stroke="#000000" strokeWidth={1} />
                <Line x1={15} y1={rebarDetailY(294.571)} x2={15} y2={rebarDetailY(319.571)} stroke="#000000" strokeWidth={1} />
                <Line x1={70} y1={rebarDetailY(294.571)} x2={70} y2={rebarDetailY(319.571)} stroke="#000000" strokeWidth={1} />
                <Line x1={345} y1={rebarDetailY(294.571)} x2={345} y2={rebarDetailY(319.571)} stroke="#000000" strokeWidth={1} />
              </>
            ) : null}

            <Defs>
              <ClipPath id="active-recent-image-clip">
                <Rect
                  x={RECENT_IMAGE_AREA_X + 1}
                  y={RECENT_IMAGE_AREA_TOP + 1}
                  width={RECENT_IMAGE_AREA_WIDTH - 2}
                  height={RECENT_IMAGE_AREA_HEIGHT - 2}
                  rx={5}
                  ry={5}
                />
              </ClipPath>
            </Defs>
            {albumPhotoRecords[0] ? (
              <SvgImage
                href={{ uri: albumPhotoRecords[0].fileUri }}
                x={RECENT_IMAGE_AREA_X}
                y={RECENT_IMAGE_AREA_TOP}
                width={RECENT_IMAGE_AREA_WIDTH}
                height={RECENT_IMAGE_AREA_HEIGHT}
                preserveAspectRatio="xMidYMid slice"
                clipPath="url(#active-recent-image-clip)"
              />
            ) : null}
            <Rect
              x={RECENT_IMAGE_AREA_X}
              y={RECENT_IMAGE_AREA_TOP}
              width={RECENT_IMAGE_AREA_WIDTH}
              height={RECENT_IMAGE_AREA_HEIGHT}
              rx={5}
              ry={5}
              fill="none"
              stroke={activeDocumentScreen === 'quality' ? '#D5E3F5' : '#FFFFFF'}
              strokeWidth={2}
            />

            {documentScreen.texts.filter((text) => !isAdAreaDxfText(text)).map((text, index) => (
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
              const fieldKey = getTableTextFieldKey(activeDocumentScreen, text.key);

              if (
                selectedInputField?.screenKey === activeDocumentScreen
                && fieldKey === selectedInputField.fieldKey
              ) {
                return null;
              }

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

            {activeScreen === 'quality' ? (
              <SvgText
                x={BOARD_WIDTH / 2}
                y={BOARD_TYPE_HINT_Y}
                fill="#000000"
                fontSize={14}
                textAnchor="middle"
                alignmentBaseline="central">
                {BOARD_TYPE_HINT_LABEL}
              </SvgText>
            ) : null}
            {isRebarDocumentScreen(activeDocumentScreen) ? (
              <SvgText
                x={BOARD_WIDTH / 2}
                y={BOARD_TYPE_HINT_Y}
                fill="#000000"
                fontSize={14}
                textAnchor="middle"
                alignmentBaseline="central">
                {SYMBOL_BOARD_HINT_LABEL}
              </SvgText>
            ) : null}

            {PRIMARY_ACTION_BUTTONS.map((button) => (
              <G key={`primary-action-${button.key}`}>
                <DocumentHomeButtonRect x={button.x} y={PRIMARY_ACTION_BUTTON_TOP} width={PRIMARY_ACTION_BUTTON_WIDTH} height={PRIMARY_ACTION_BUTTON_HEIGHT} variant="camera" screenKey={activeDocumentScreen} />
                <SvgText
                  x={button.x + PRIMARY_ACTION_BUTTON_WIDTH / 2}
                  y={PRIMARY_ACTION_BUTTON_TOP + PRIMARY_ACTION_BUTTON_HEIGHT / 2}
                  fill={getDocumentButtonTextFill(activeDocumentScreen, 'camera')}
                  fontSize={16}
                  fontWeight="700"
                  textAnchor="middle"
                  alignmentBaseline="central">
                  {button.label}
                </SvgText>
              </G>
            ))}

            <G key="recent-action">
              <DocumentHomeButtonRect x={HOME_RECENT_BUTTON.x} y={DOCUMENT_ACTION_BUTTON_TOP} width={PRIMARY_ACTION_BUTTON_WIDTH} height={PRIMARY_ACTION_BUTTON_HEIGHT} radius={PRIMARY_ACTION_BUTTON_HEIGHT / 2} variant="recent" screenKey={activeDocumentScreen} />
              <SvgText
                x={HOME_RECENT_BUTTON.x + PRIMARY_ACTION_BUTTON_WIDTH / 2}
                y={DOCUMENT_ACTION_BUTTON_TOP + PRIMARY_ACTION_BUTTON_HEIGHT / 2}
                fill={getDocumentButtonTextFill(activeDocumentScreen, 'recent')}
                fontSize={16}
                fontWeight="400"
                textAnchor="middle"
                alignmentBaseline="central">
                {HOME_RECENT_BUTTON.label}
              </SvgText>
            </G>

            {isRebarDocumentScreen(activeDocumentScreen)
              ? SYMBOL_ACTION_BUTTONS.map((button) => (
                  <G key={`symbol-action-${button.key}`}>
                    <DocumentHomeButtonRect x={button.x} y={SYMBOL_ACTION_BUTTON_TOP} width={PRIMARY_ACTION_BUTTON_WIDTH} height={PRIMARY_ACTION_BUTTON_HEIGHT} radius={PRIMARY_ACTION_BUTTON_HEIGHT / 2} variant="symbol" screenKey={activeDocumentScreen} />
                    <SvgText
                      x={button.x + PRIMARY_ACTION_BUTTON_WIDTH / 2}
                      y={SYMBOL_ACTION_BUTTON_TOP + PRIMARY_ACTION_BUTTON_HEIGHT / 2}
                      fill={getDocumentButtonTextFill(activeDocumentScreen, 'symbol')}
                      fontSize={16}
                      fontWeight="400"
                      textAnchor="middle"
                      alignmentBaseline="central">
                      {button.label}
                    </SvgText>
                  </G>
                ))
              : null}

            <G>
              <DocumentHomeButtonRect x={SHARE_BUTTON_X} y={SHARE_BUTTON_Y} width={SHARE_BUTTON_WIDTH} height={SHARE_BUTTON_HEIGHT} radius={SHARE_BUTTON_HEIGHT / 2} variant="share" screenKey={activeDocumentScreen} />
              <SvgText
                x={SHARE_BUTTON_X + SHARE_BUTTON_WIDTH / 2}
                y={SHARE_BUTTON_Y + SHARE_BUTTON_HEIGHT / 2}
                fill={getDocumentButtonTextFill(activeDocumentScreen, 'share')}
                fontSize={16}
                fontWeight="400"
                textAnchor="middle"
                alignmentBaseline="central">
                {SHARE_BUTTON_LABEL}
              </SvgText>
            </G>

            {HOME_SIDE_ACTION_BUTTONS.map((button) => (
              <G key={`side-action-${button.key}`}>
                <DocumentHomeButtonRect x={HOME_SIDE_BUTTON_X} y={button.y} width={HOME_SIDE_BUTTON_WIDTH} height={HOME_SIDE_BUTTON_HEIGHT} radius={HOME_SIDE_BUTTON_RADIUS} variant="outline" screenKey={activeDocumentScreen} />
                <SvgText
                  x={HOME_SIDE_BUTTON_X + HOME_SIDE_BUTTON_WIDTH / 2}
                  y={button.y + HOME_SIDE_BUTTON_HEIGHT / 2}
                  fill={getDocumentButtonTextFill(activeDocumentScreen, 'outline')}
                  fontSize={16}
                  fontWeight="400"
                  textAnchor="middle"
                  alignmentBaseline="central">
                  {button.label}
                </SvgText>
              </G>
            ))}
          </Svg>
          <Pressable
            style={boardPressableStyle(0, 0, BOARD_WIDTH, BOARD_HEIGHT, qualityScale)}
            onPress={() => {
              saveSelectedInputValue(inputValue, true);
              Keyboard.dismiss();
            }}
          >
            <View style={styles.touchTarget} />
          </Pressable>
          <View
            style={[
              styles.documentSwipeArea,
              boardPressableStyle(RECENT_IMAGE_AREA_X, RECENT_IMAGE_AREA_TOP, RECENT_IMAGE_AREA_WIDTH, RECENT_IMAGE_AREA_HEIGHT, qualityScale),
            ]}
            onTouchStart={(event) => startDocumentSwipe(event.nativeEvent.pageX, event.nativeEvent.pageY)}
            onTouchMove={(event) => moveDocumentSwipe(activeDocumentScreen, event.nativeEvent.pageX, event.nativeEvent.pageY)}
            onTouchEnd={(event) => finishDocumentSwipe(activeDocumentScreen, event.nativeEvent.pageX, event.nativeEvent.pageY)}
            onTouchCancel={() => {
              resetDocumentSwipe();
            }}
          >
          </View>
          {DOCUMENT_INPUT_FIELD_TARGETS[activeDocumentScreen].map((target) => {
            const top = documentInputTargetY(target.top, activeDocumentScreen);
            const bottom = documentInputTargetY(target.bottom, activeDocumentScreen);

            return (
              <Pressable
                key={`document-input-pressable-${target.key}`}
                style={boardPressableStyle(target.left, top, target.right - target.left, bottom - top, qualityScale)}
                onPress={() => selectDocumentInputField(activeDocumentScreen, target.fieldKey)}
              >
                <View style={styles.touchTarget} />
              </Pressable>
            );
          })}
          <Pressable
            style={boardPressableStyle(
              70,
              documentTableY(169.571, activeDocumentScreen),
              165,
              documentTableY(199.571, activeDocumentScreen) - documentTableY(169.571, activeDocumentScreen),
              qualityScale,
            )}
            onPress={() => openScreenFromDocument('boardSelect')}
          >
            <View style={styles.touchTarget} />
          </Pressable>
          {(() => {
            const dateTarget = getDateTarget(activeDocumentScreen);
            const top = documentInputTargetY(dateTarget.top, activeDocumentScreen);
            const bottom = documentInputTargetY(dateTarget.bottom, activeDocumentScreen);

            return (
              <Pressable
                style={boardPressableStyle(dateTarget.left, top, dateTarget.right - dateTarget.left, bottom - top, qualityScale)}
                onPress={() => openCalendarOverlay(activeDocumentScreen)}
              >
                <View style={styles.touchTarget} />
              </Pressable>
            );
          })()}
          {PRIMARY_ACTION_BUTTONS.map((button) => (
            <Pressable
              key={`primary-action-pressable-${button.key}`}
              style={boardPressableStyle(button.x, PRIMARY_ACTION_BUTTON_TOP, PRIMARY_ACTION_BUTTON_WIDTH, PRIMARY_ACTION_BUTTON_HEIGHT, qualityScale)}
              onPress={
                button.key === 'album'
                  ? () => openScreenFromDocument('album')
                  : button.key === 'camera'
                    ? () => openPhotoScreen(activeDocumentScreen)
                    : () => openRecentRecordsFromDocument(activeDocumentScreen)
              }
            >
              <View style={styles.touchTarget} />
            </Pressable>
          ))}
          <Pressable
            style={boardPressableStyle(HOME_RECENT_BUTTON.x, DOCUMENT_ACTION_BUTTON_TOP, PRIMARY_ACTION_BUTTON_WIDTH, PRIMARY_ACTION_BUTTON_HEIGHT, qualityScale)}
            onPress={() => openRecentRecordsFromDocument(activeDocumentScreen)}
          >
            <View style={styles.touchTarget} />
          </Pressable>
          {isRebarDocumentScreen(activeDocumentScreen)
            ? SYMBOL_ACTION_BUTTONS.map((button) => (
                <Pressable
                  key={`symbol-action-pressable-${button.key}`}
                  style={boardPressableStyle(button.x, SYMBOL_ACTION_BUTTON_TOP, PRIMARY_ACTION_BUTTON_WIDTH, PRIMARY_ACTION_BUTTON_HEIGHT, qualityScale)}
                  onPress={
                    button.key === 'symbol-list'
                      ? () => openScreenFromDocument('symbolList')
                      : () => saveCurrentSymbol(activeDocumentScreen)
                  }
                >
                  <View style={styles.touchTarget} />
                </Pressable>
              ))
            : null}
          <Pressable
            style={boardPressableStyle(SHARE_BUTTON_X, SHARE_BUTTON_Y, SHARE_BUTTON_WIDTH, SHARE_BUTTON_HEIGHT, qualityScale)}
            onPress={shareFirstAlbumPhoto}
          >
            <View style={styles.touchTarget} />
          </Pressable>
          {HOME_SIDE_ACTION_BUTTONS.map((button) => (
            <Pressable
              key={`side-action-pressable-${button.key}`}
              style={boardPressableStyle(HOME_SIDE_BUTTON_X, button.y, HOME_SIDE_BUTTON_WIDTH, HOME_SIDE_BUTTON_HEIGHT, qualityScale)}
              onPress={
                button.key === 'album'
                  ? () => openScreenFromDocument('album')
                  : button.key === 'notice'
                  ? () => openScreenFromDocument('notice')
                  : button.key === 'app-share'
                    ? shareAppIntro
                    : button.key === 'remove-ad'
                      ? toggleAdRemovePopup
                    : undefined
              }
            >
              <View style={styles.touchTarget} />
            </Pressable>
          ))}
        </Animated.View>
        {adRemovePopupVisible ? (
          <View
            style={[
              styles.adRemovePopup,
              boardPressableStyle(RECENT_IMAGE_AREA_X, RECENT_IMAGE_AREA_TOP, RECENT_IMAGE_AREA_WIDTH, RECENT_IMAGE_AREA_HEIGHT, qualityScale),
            ]}>
            <Pressable
              style={styles.adRemoveCloseButton}
              onPress={() => setAdRemovePopupVisible(false)}>
              <Text style={styles.adRemoveCloseText}>×</Text>
            </Pressable>
            <Text style={styles.adRemoveTitle}>광고 제거</Text>
            <Text style={styles.adRemoveDescription}>앱 개발을 응원해 주세요.</Text>
            <View style={styles.adRemovePlanRow}>
              <Pressable style={styles.adRemovePlanButton} onPress={showAdRemovePreparingAlert}>
                <Text style={styles.adRemovePlanTitle}>1개월</Text>
                <Text style={styles.adRemovePlanPrice}>5,000원</Text>
              </Pressable>
              <Pressable style={[styles.adRemovePlanButton, styles.adRemoveRecommendedPlan]} onPress={showAdRemovePreparingAlert}>
                <Text style={styles.adRemoveBadge}>추천</Text>
                <Text style={styles.adRemovePlanTitle}>12개월</Text>
                <Text style={styles.adRemovePlanPrice}>50,000원</Text>
              </Pressable>
            </View>
            <Text style={styles.adRemoveFootnote}>결제 기능 준비중</Text>
            <Text style={styles.adRemoveRemainingText}>남은기간: -</Text>
          </View>
        ) : null}
        {selectedInputField?.screenKey === activeDocumentScreen ? (() => {
          const inputTargets = DOCUMENT_INPUT_FIELD_TARGETS[activeDocumentScreen];
          const targetIndex = inputTargets.findIndex((inputTarget) => (
            inputTarget.fieldKey === selectedInputField.fieldKey
          ));
          const target = inputTargets[targetIndex];
          const hasNextTarget = targetIndex >= 0 && targetIndex < inputTargets.length - 1;
          const tableText = getDocumentTableTexts(documentScreen.title, activeDocumentScreen).find((text) => (
            getTableTextFieldKey(activeDocumentScreen, text.key) === selectedInputField.fieldKey
          ));

          if (!target) {
            return null;
          }

          const top = documentInputTargetY(target.top, activeDocumentScreen);
          const bottom = documentInputTargetY(target.bottom, activeDocumentScreen);

          return (
            <>
              <View
                pointerEvents="none"
                style={[
                  styles.inlineDocumentInputHighlight,
                  boardPressableStyle(target.left + 1, top + 1, target.right - target.left - 2, bottom - top - 2, qualityScale),
                ]}
              />
              <TextInput
                value={inputValue}
                onChangeText={changeSelectedInputValue}
                autoFocus
                selectTextOnFocus
                keyboardType={getDocumentInputKeyboardType(selectedInputField.fieldKey)}
                showSoftInputOnFocus
                returnKeyType={hasNextTarget ? 'next' : 'done'}
                blurOnSubmit={false}
                onSubmitEditing={moveToNextDocumentInputField}
                onBlur={() => saveSelectedInputValue(inputValue, false)}
                style={[
                  styles.inlineDocumentInput,
                  {
                    fontSize: tableText?.fontSize ?? 16,
                    textAlign: tableText?.anchor === 'middle' ? 'center' : tableText?.anchor === 'end' ? 'right' : 'left',
                  },
                  boardPressableStyle(target.left + 1, top + 1, target.right - target.left - 2, bottom - top - 2, qualityScale),
                ]}
              />
            </>
          );
        })() : null}
        {calendarScreen === activeDocumentScreen ? (() => {
          const { firstWeekday, days } = getMonthDays(calendarMonth);
          const calendarCells = [
            ...Array.from({ length: firstWeekday }, () => null),
            ...days,
          ];

          return (
            <View style={[styles.calendarOverlay, boardPressableStyle(30, 210, 300, 300, qualityScale)]}>
              <View style={styles.calendarHeader}>
                <Pressable
                  style={styles.calendarNavButton}
                  onPress={() => setCalendarMonth((previous) => new Date(previous.getFullYear(), previous.getMonth() - 1, 1))}
                >
                  <Text style={styles.calendarNavText}>{'<'}</Text>
                </Pressable>
                <Text style={styles.calendarTitle}>
                  {`${calendarMonth.getFullYear()}.${pad2(calendarMonth.getMonth() + 1)}`}
                </Text>
                <Pressable
                  style={styles.calendarNavButton}
                  onPress={() => setCalendarMonth((previous) => new Date(previous.getFullYear(), previous.getMonth() + 1, 1))}
                >
                  <Text style={styles.calendarNavText}>{'>'}</Text>
                </Pressable>
              </View>
              <View style={styles.calendarWeekRow}>
                {KOREAN_WEEKDAYS.map((weekday) => (
                  <Text key={`calendar-weekday-${weekday}`} style={styles.calendarWeekday}>{weekday}</Text>
                ))}
              </View>
              <View style={styles.calendarGrid}>
                {calendarCells.map((date, index) => (
                  <Pressable
                    key={`calendar-cell-${index}`}
                    style={styles.calendarDayCell}
                    disabled={!date}
                    onPress={() => date ? selectCalendarDate(activeDocumentScreen, date) : undefined}
                  >
                    <Text style={styles.calendarDayText}>{date ? date.getDate() : ''}</Text>
                  </Pressable>
                ))}
              </View>
              <Pressable style={styles.calendarCloseButton} onPress={() => setCalendarScreen(null)}>
                <Text style={styles.calendarCloseText}>닫기</Text>
              </Pressable>
            </View>
          );
        })() : null}
      </View>
    );
  }

  const activePhotoDocumentScreen = isPhotoScreenKey(activeScreen)
    ? DOCUMENT_SCREEN_BY_PHOTO[activeScreen]
    : undefined;
  const activePhotoDraftValues = activePhotoDocumentScreen
    ? draftValuesByScreen[activePhotoDocumentScreen]
    : undefined;

  return (
    <View style={[styles.screen, styles.photoScreen]}>
      <StatusBar hidden />
      <View style={{ width: BOARD_WIDTH * scale, height: BOARD_HEIGHT * scale }}>
        {isPhotoScreenKey(activeScreen) ? (
          <CameraView
            ref={cameraRef}
            facing="back"
            mode="picture"
            style={[
              styles.cameraPreview,
              {
                left: CAMERA_AREA.x * scale,
                top: CAMERA_AREA.y * scale,
                width: CAMERA_AREA.width * scale,
                height: CAMERA_AREA.height * scale,
              },
            ]}
          />
        ) : null}
        {isPhotoScreenKey(activeScreen) && capturedCameraPhotoUri ? (
          <View
            ref={photoCompositeRef}
            collapsable={false}
            style={[
              styles.hiddenPhotoComposite,
              {
                width: CAMERA_AREA.width * scale,
                height: CAMERA_AREA.height * scale,
              },
            ]}>
            <ExpoImage
              source={{ uri: capturedCameraPhotoUri }}
              contentFit="cover"
              cachePolicy="none"
              style={styles.photoCompositeCamera}
            />
            <Svg
              pointerEvents="none"
              width="100%"
              height="100%"
              viewBox={`${CAMERA_AREA.x} ${CAMERA_AREA.y} ${CAMERA_AREA.width} ${CAMERA_AREA.height}`}
              preserveAspectRatio="xMidYMid meet"
              style={styles.photoCompositeOverlay}>
              <PhotoDocumentOverlay photoScreenKey={activeScreen} values={activePhotoDraftValues} />
            </Svg>
          </View>
        ) : null}
        <Svg
          width="100%"
          height="100%"
          viewBox={`0 0 ${BOARD_WIDTH} ${BOARD_HEIGHT}`}
          preserveAspectRatio="xMidYMid meet">
          <Rect x={0} y={0} width={BOARD_WIDTH} height={BOARD_HEIGHT} fill="none" />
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
          {isPhotoScreenKey(activeScreen) ? (
            <PhotoDocumentOverlay photoScreenKey={activeScreen} values={activePhotoDraftValues} />
          ) : null}

          <G>
            <PhotoScreenButtonRect {...PHOTO_BUTTON} radius={PHOTO_BUTTON.height / 2} />
            <SvgText
              x={PHOTO_BUTTON.x + PHOTO_BUTTON.width / 2}
              y={PHOTO_BUTTON.y + PHOTO_BUTTON.height / 2}
              fill="#000000"
              fontSize={16}
              fontWeight="700"
              textAnchor="middle"
              alignmentBaseline="central">
              {'\uC0AC\uC9C4\uCC0D\uAE30'}
            </SvgText>
          </G>
          <G>
            <PhotoScreenButtonRect {...HOME_BUTTON} radius={HOME_BUTTON.height / 2} />
            <SvgText
              x={HOME_BUTTON.x + HOME_BUTTON.width / 2}
              y={HOME_BUTTON.y + HOME_BUTTON.height / 2}
              fill="#000000"
              fontSize={16}
              fontWeight="700"
              textAnchor="middle"
              alignmentBaseline="central">
              {'\uD648'}
            </SvgText>
          </G>
        </Svg>
        {isPhotoScreenKey(activeScreen) ? (
          <>
            <Pressable
              style={boardPressableStyle(PHOTO_BUTTON.x, PHOTO_BUTTON.y, PHOTO_BUTTON.width, PHOTO_BUTTON.height, scale)}
              onPress={() => capturePhoto(activeScreen)}
            >
              <View style={styles.touchTarget} />
            </Pressable>
            <Pressable
              style={boardPressableStyle(HOME_BUTTON.x, HOME_BUTTON.y, HOME_BUTTON.width, HOME_BUTTON.height, scale)}
              onPress={() => {
                setLastDocumentScreen(DOCUMENT_SCREEN_BY_PHOTO[activeScreen]);
                setActiveScreen(DOCUMENT_SCREEN_BY_PHOTO[activeScreen]);
              }}
            >
              <View style={styles.touchTarget} />
            </Pressable>
          </>
        ) : null}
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
  photoScreen: {
    backgroundColor: '#000000',
  },
  detailScreen: {
    flex: 1,
    backgroundColor: '#000000',
  },
  qualityScreen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-start',
    backgroundColor: '#ffffff',
  },
  documentHomeScreen: {
    backgroundColor: '#000000',
  },
  qualityLightScreen: {
    backgroundColor: '#000000',
  },
  albumScreen: {
    backgroundColor: '#000000',
  },
  cameraPreview: {
    position: 'absolute',
  },
  hiddenPhotoComposite: {
    position: 'absolute',
    left: -10000,
    top: 0,
    overflow: 'hidden',
    backgroundColor: '#000000',
  },
  photoCompositeCamera: {
    ...StyleSheet.absoluteFillObject,
  },
  photoCompositeOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
  detailControlsLayer: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailPhotoGestureFrame: {
    position: 'absolute',
    backgroundColor: '#000000',
  },
  detailCarouselLayer: {
    ...StyleSheet.absoluteFillObject,
  },
  detailPhoto: {
    width: '100%',
    height: '100%',
    backgroundColor: '#000000',
  },
  detailThumbStrip: {
    position: 'absolute',
    left: 0,
    zIndex: 8,
    elevation: 8,
  },
  detailThumbStripContent: {
    alignItems: 'center',
  },
  detailThumbButton: {
    overflow: 'hidden',
    borderRadius: 6,
    backgroundColor: 'transparent',
  },
  detailThumbImage: {
    width: '100%',
    height: '100%',
  },
  detailThumbCenterLine: {
    position: 'absolute',
    zIndex: 10,
    elevation: 10,
    height: 2,
    backgroundColor: '#ffffff',
  },
  detailDeleteToast: {
    position: 'absolute',
    left: '50%',
    top: '50%',
    transform: [{ translateX: -90 }, { translateY: -24 }],
    width: 180,
    minHeight: 48,
    borderRadius: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.78)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 30,
    elevation: 30,
  },
  detailDeleteToastText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
  },
  albumGridScroll: {
    position: 'absolute',
    backgroundColor: '#000000',
  },
  albumGridContent: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
    backgroundColor: '#ffffff',
  },
  siteSelectListScroll: {
    position: 'absolute',
    backgroundColor: 'transparent',
  },
  siteSelectListContent: {
    alignItems: 'center',
  },
  siteSelectCapsulePressable: {
    overflow: 'hidden',
  },
  recentRecordListScroll: {
    position: 'absolute',
    backgroundColor: 'transparent',
  },
  recentRecordRow: {
    position: 'relative',
    width: '100%',
  },
  symbolRecordListScroll: {
    position: 'absolute',
    backgroundColor: 'transparent',
  },
  symbolRecordRow: {
    position: 'relative',
    width: '100%',
  },
  albumGridPressable: {
    width: '100%',
    height: '100%',
  },
  albumGridImage: {
    width: '100%',
    height: '100%',
    backgroundColor: '#ffffff',
  },
  hiddenAlbumPhoto: {
    opacity: 0,
  },
  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 50,
    elevation: 50,
  },
  heroBackground: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#000000',
  },
  heroImageFrame: {
    position: 'absolute',
    overflow: 'hidden',
    backgroundColor: '#000000',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  albumShareLayer: {
    position: 'absolute',
    left: 0,
    top: 0,
    zIndex: 4,
    elevation: 4,
  },
  albumGridSelectedOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    backgroundColor: '#C6F35E',
    opacity: 0.45,
  },
  albumGridFixedOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  noticeWebViewFrame: {
    position: 'absolute',
    backgroundColor: '#ffffff',
    zIndex: 5,
    elevation: 5,
    overflow: 'hidden',
  },
  noticeWebViewContainer: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  noticeWebView: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  noticeWebViewMessage: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
    paddingHorizontal: 20,
  },
  noticeWebViewMessageText: {
    color: '#000000',
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  touchTarget: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  adRemovePopup: {
    position: 'absolute',
    paddingHorizontal: 12,
    paddingTop: 14,
    paddingBottom: 10,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#F6F2ED',
    backgroundColor: 'rgba(0, 0, 0, 0.88)',
    zIndex: 20,
    elevation: 20,
  },
  adRemoveCloseButton: {
    position: 'absolute',
    top: 6,
    right: 8,
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 21,
    elevation: 21,
  },
  adRemoveCloseText: {
    color: '#F6F2ED',
    fontSize: 20,
    lineHeight: 22,
    fontWeight: '400',
  },
  adRemoveTitle: {
    color: '#F6F2ED',
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
  },
  adRemoveDescription: {
    marginTop: 5,
    color: '#F6F2ED',
    fontSize: 12,
    fontWeight: '400',
    textAlign: 'center',
  },
  adRemovePlanRow: {
    marginTop: 12,
    flexDirection: 'row',
    gap: 8,
  },
  adRemovePlanButton: {
    flex: 1,
    minHeight: 72,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#F6F2ED',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(246, 242, 237, 0.08)',
  },
  adRemoveRecommendedPlan: {
    borderColor: '#9C8F7F',
    backgroundColor: 'rgba(156, 143, 127, 0.26)',
  },
  adRemoveBadge: {
    position: 'absolute',
    top: 5,
    right: 7,
    color: '#F6F2ED',
    fontSize: 10,
    fontWeight: '700',
  },
  adRemovePlanTitle: {
    color: '#F6F2ED',
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center',
  },
  adRemovePlanPrice: {
    marginTop: 5,
    color: '#F6F2ED',
    fontSize: 17,
    fontWeight: '700',
    textAlign: 'center',
  },
  adRemoveFootnote: {
    marginTop: 8,
    color: '#CFC7BC',
    fontSize: 11,
    fontWeight: '400',
    textAlign: 'center',
  },
  adRemoveRemainingText: {
    position: 'absolute',
    right: 10,
    bottom: 7,
    color: '#CFC7BC',
    fontSize: 10,
    fontWeight: '400',
    textAlign: 'right',
  },
  documentSwipeArea: {
    position: 'absolute',
    overflow: 'hidden',
    backgroundColor: 'transparent',
  },
  documentSwipePreview: {
    position: 'absolute',
    top: 0,
  },
  inlineDocumentInput: {
    position: 'absolute',
    margin: 0,
    paddingHorizontal: 6,
    paddingVertical: 0,
    borderWidth: 0,
    backgroundColor: 'transparent',
    color: '#000000',
    fontSize: 16,
    textAlign: 'left',
    textAlignVertical: 'center',
    includeFontPadding: false,
  },
  inlineDocumentInputHighlight: {
    position: 'absolute',
    backgroundColor: '#C6F35E',
  },
  calendarOverlay: {
    position: 'absolute',
    borderWidth: 1,
    borderColor: '#000000',
    backgroundColor: '#ffffff',
    padding: 10,
  },
  calendarHeader: {
    height: 34,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  calendarNavButton: {
    width: 38,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#000000',
    borderRadius: 4,
  },
  calendarNavText: {
    color: '#000000',
    fontSize: 18,
  },
  calendarTitle: {
    color: '#000000',
    fontSize: 18,
    fontWeight: '700',
  },
  calendarWeekRow: {
    flexDirection: 'row',
    height: 28,
    alignItems: 'center',
  },
  calendarWeekday: {
    flex: 1,
    color: '#000000',
    fontSize: 14,
    textAlign: 'center',
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  calendarDayCell: {
    width: `${100 / 7}%`,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  calendarDayText: {
    color: '#000000',
    fontSize: 16,
  },
  calendarCloseButton: {
    height: 30,
    marginTop: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#000000',
    borderRadius: 4,
  },
  calendarCloseText: {
    color: '#000000',
    fontSize: 16,
  },
  numericKeypadOverlay: {
    position: 'absolute',
    borderWidth: 1,
    borderColor: '#000000',
    backgroundColor: '#f2f2f2',
    padding: 8,
  },
  numericKeypadRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  numericKeypadButton: {
    flex: 1,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#000000',
    borderRadius: 6,
    backgroundColor: '#ffffff',
  },
  numericKeypadWideButton: {
    flex: 2,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#000000',
    borderRadius: 6,
    backgroundColor: '#ffffff',
  },
  numericKeypadButtonDisabled: {
    borderColor: '#999999',
    backgroundColor: '#dddddd',
  },
  numericKeypadButtonText: {
    color: '#000000',
    fontSize: 18,
    fontWeight: '700',
  },
  numericKeypadButtonTextDisabled: {
    color: '#888888',
  },
});
