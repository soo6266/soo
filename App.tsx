import { StatusBar, StyleSheet, useWindowDimensions, View } from 'react-native';
import Svg, { G, Line, Polygon, Rect, Text as SvgText } from 'react-native-svg';

const BOARD_WIDTH = 360;
const BOARD_HEIGHT = 800;

type TableText = {
  x: number;
  y: number;
  size: number;
  rotate: number;
  text: string;
};

const CAMERA_AREA = {
  x: 0,
  y: (BOARD_HEIGHT - 270) / 2,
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

const PHOTO_BUTTON = {
  x: (BOARD_WIDTH - 90) / 2,
  y: CAMERA_AREA.y + CAMERA_AREA.height + 70,
  width: 90,
  height: 35,
};

const HOME_BUTTON = {
  x: (BOARD_WIDTH - 90) / 2,
  y: 715,
  width: 90,
  height: 30,
};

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
}: {
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
}) {
  return (
    <>
      <Rect
        x={x}
        y={y}
        width={width}
        height={height}
        rx={height / 2}
        ry={height / 2}
        fill="none"
        stroke="#000000"
        strokeWidth={1}
      />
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
                    fill="#000000"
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

          <CapsuleButton label="사진찍기" {...PHOTO_BUTTON} />
          <CapsuleButton label="홈" {...HOME_BUTTON} />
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
