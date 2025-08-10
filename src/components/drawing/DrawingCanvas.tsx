import React, { useRef, useState } from 'react';
import {
  View,
  StyleSheet,
  PanResponder,
  Dimensions,
  Alert,
} from 'react-native';
import Svg, { Path, G } from 'react-native-svg';
import { Button } from '@components/common/Button';

interface DrawingCanvasProps {
  onDrawingComplete: (drawingData: string) => void;
  onClear: () => void;
  disabled?: boolean;
}

interface PathData {
  path: string;
  color: string;
  width: number;
}

const { width, height } = Dimensions.get('window');
const CANVAS_HEIGHT = 300;
const CANVAS_WIDTH = width - 40;

export const DrawingCanvas: React.FC<DrawingCanvasProps> = ({
  onDrawingComplete,
  onClear,
  disabled = false,
}) => {
  const [paths, setPaths] = useState<PathData[]>([]);
  const [currentPath, setCurrentPath] = useState<string>('');
  const [isDrawing, setIsDrawing] = useState(false);
  
  const pathRef = useRef<string>('');
  const strokeColor = '#007AFF';
  const strokeWidth = 3;

  const panResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => !disabled,
    onMoveShouldSetPanResponder: () => !disabled,

    onPanResponderGrant: (event) => {
      if (disabled) return;
      
      const { locationX, locationY } = event.nativeEvent;
      const newPath = `M${locationX.toFixed(2)},${locationY.toFixed(2)}`;
      
      pathRef.current = newPath;
      setCurrentPath(newPath);
      setIsDrawing(true);
    },

    onPanResponderMove: (event) => {
      if (disabled || !isDrawing) return;
      
      const { locationX, locationY } = event.nativeEvent;
      const updatedPath = `${pathRef.current} L${locationX.toFixed(2)},${locationY.toFixed(2)}`;
      
      pathRef.current = updatedPath;
      setCurrentPath(updatedPath);
    },

    onPanResponderRelease: () => {
      if (disabled || !isDrawing) return;
      
      // 保存当前路径
      const newPathData: PathData = {
        path: pathRef.current,
        color: strokeColor,
        width: strokeWidth,
      };
      
      setPaths(prevPaths => [...prevPaths, newPathData]);
      setCurrentPath('');
      pathRef.current = '';
      setIsDrawing(false);
      
      // 通知父组件绘制完成
      const drawingData = JSON.stringify([...paths, newPathData]);
      onDrawingComplete(drawingData);
    },
  });

  const clearCanvas = () => {
    setPaths([]);
    setCurrentPath('');
    pathRef.current = '';
    setIsDrawing(false);
    onClear();
  };

  const undoLastStroke = () => {
    if (paths.length > 0) {
      const newPaths = paths.slice(0, -1);
      setPaths(newPaths);
      
      const drawingData = JSON.stringify(newPaths);
      onDrawingComplete(drawingData);
    }
  };

  return (
    <View style={styles.container}>
      <View
        style={[styles.canvas, disabled && styles.canvasDisabled]}
        {...panResponder.panHandlers}
      >
        <Svg
          height={CANVAS_HEIGHT}
          width={CANVAS_WIDTH}
          style={styles.svgCanvas}
        >
          <G>
            {/* 渲染已完成的路径 */}
            {paths.map((pathData, index) => (
              <Path
                key={index}
                d={pathData.path}
                stroke={pathData.color}
                strokeWidth={pathData.width}
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="transparent"
              />
            ))}
            
            {/* 渲染当前正在绘制的路径 */}
            {currentPath !== '' && (
              <Path
                d={currentPath}
                stroke={strokeColor}
                strokeWidth={strokeWidth}
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="transparent"
              />
            )}
          </G>
        </Svg>
        
        {/* 绘制提示 */}
        {paths.length === 0 && !currentPath && !disabled && (
          <View style={styles.hintOverlay}>
            <View style={styles.hintBox}>
              <View style={styles.pentagonHint}>
                {/* 五边形示例 */}
                <Svg height={80} width={80}>
                  <Path
                    d="M40,10 L65,30 L55,60 L25,60 L15,30 Z"
                    stroke="#C7C7CC"
                    strokeWidth={2}
                    strokeDasharray="5,5"
                    fill="transparent"
                  />
                </Svg>
              </View>
            </View>
          </View>
        )}
      </View>

      {/* 控制按钮 */}
      {!disabled && (
        <View style={styles.controls}>
          <Button
            title="撤销"
            onPress={undoLastStroke}
            variant="outline"
            size="small"
            disabled={paths.length === 0}
            style={styles.controlButton}
          />
          <Button
            title="清除"
            onPress={clearCanvas}
            variant="outline"
            size="small"
            disabled={paths.length === 0 && !currentPath}
            style={styles.controlButton}
          />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  canvas: {
    width: CANVAS_WIDTH,
    height: CANVAS_HEIGHT,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E5E5EA',
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  canvasDisabled: {
    backgroundColor: '#F2F2F7',
    borderColor: '#C7C7CC',
  },
  svgCanvas: {
    borderRadius: 10,
  },
  hintOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
  },
  hintBox: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    padding: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E5EA',
  },
  pentagonHint: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  controls: {
    flexDirection: 'row',
    marginTop: 16,
    gap: 12,
  },
  controlButton: {
    minWidth: 80,
  },
});




