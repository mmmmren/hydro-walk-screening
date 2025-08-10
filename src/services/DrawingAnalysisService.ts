/**
 * 绘图分析服务
 * 用于分析MMSE测试中的五边形绘图任务
 */

interface Point {
  x: number;
  y: number;
}

interface PathSegment {
  points: Point[];
}

interface Shape {
  points: Point[];
  isClosed: boolean;
  area: number;
  centroid: Point;
}

export class DrawingAnalysisService {
  private static instance: DrawingAnalysisService;

  public static getInstance(): DrawingAnalysisService {
    if (!DrawingAnalysisService.instance) {
      DrawingAnalysisService.instance = new DrawingAnalysisService();
    }
    return DrawingAnalysisService.instance;
  }

  /**
   * 分析绘图数据，判断是否符合MMSE五边形任务要求
   * @param drawingData JSON字符串格式的绘图数据
   * @returns 分析结果
   */
  public analyzeDrawing(drawingData: string): {
    score: number;
    hasTwoPentagons: boolean;
    areIntersecting: boolean;
    details: string;
  } {
    try {
      const paths = JSON.parse(drawingData);
      if (!Array.isArray(paths) || paths.length === 0) {
        return {
          score: 0,
          hasTwoPentagons: false,
          areIntersecting: false,
          details: '未检测到绘图内容'
        };
      }

      // 解析路径数据
      const shapes = this.extractShapes(paths);
      
      // 识别五边形
      const pentagons = this.identifyPentagons(shapes);
      
      // 检查是否有两个五边形
      const hasTwoPentagons = pentagons.length >= 2;
      
      // 检查是否相交
      const areIntersecting = hasTwoPentagons ? 
        this.checkIntersection(pentagons[0], pentagons[1]) : false;
      
      // 计算分数
      let score = 0;
      let details = '';
      
      if (pentagons.length === 0) {
        details = '未识别到五边形图形';
      } else if (pentagons.length === 1) {
        details = '只识别到一个五边形，需要绘制两个相交的五边形';
      } else if (!areIntersecting) {
        details = '识别到两个五边形，但它们没有相交';
      } else {
        score = 1;
        details = '正确绘制了两个相交的五边形';
      }

      return {
        score,
        hasTwoPentagons,
        areIntersecting,
        details
      };
    } catch (error) {
      return {
        score: 0,
        hasTwoPentagons: false,
        areIntersecting: false,
        details: '绘图分析失败'
      };
    }
  }

  /**
   * 从路径数据中提取形状
   */
  private extractShapes(paths: any[]): Shape[] {
    const shapes: Shape[] = [];
    
    for (const pathData of paths) {
      if (!pathData.path) continue;
      
      const points = this.parsePathToPoints(pathData.path);
      if (points.length < 3) continue; // 至少需要3个点才能形成形状
      
      const shape: Shape = {
        points,
        isClosed: this.isShapeClosed(points),
        area: this.calculateArea(points),
        centroid: this.calculateCentroid(points)
      };
      
      shapes.push(shape);
    }
    
    return shapes;
  }

  /**
   * 将SVG路径字符串转换为点数组
   */
  private parsePathToPoints(pathString: string): Point[] {
    const points: Point[] = [];
    const commands = pathString.match(/[ML][^ML]*/g);
    
    if (!commands) return points;
    
    for (const command of commands) {
      const type = command[0];
      const coords = command.slice(1).trim().split(/[\s,]+/);
      
      for (let i = 0; i < coords.length; i += 2) {
        const x = parseFloat(coords[i]);
        const y = parseFloat(coords[i + 1]);
        
        if (!isNaN(x) && !isNaN(y)) {
          points.push({ x, y });
        }
      }
    }
    
    return this.simplifyPoints(points);
  }

  /**
   * 简化点数组，去除过于密集的点
   */
  private simplifyPoints(points: Point[], tolerance: number = 5): Point[] {
    if (points.length <= 2) return points;
    
    const simplified: Point[] = [points[0]];
    
    for (let i = 1; i < points.length - 1; i++) {
      const prev = simplified[simplified.length - 1];
      const current = points[i];
      
      const distance = Math.sqrt(
        Math.pow(current.x - prev.x, 2) + Math.pow(current.y - prev.y, 2)
      );
      
      if (distance > tolerance) {
        simplified.push(current);
      }
    }
    
    simplified.push(points[points.length - 1]);
    return simplified;
  }

  /**
   * 判断形状是否闭合
   */
  private isShapeClosed(points: Point[], threshold: number = 15): boolean {
    if (points.length < 3) return false;
    
    const first = points[0];
    const last = points[points.length - 1];
    
    const distance = Math.sqrt(
      Math.pow(last.x - first.x, 2) + Math.pow(last.y - first.y, 2)
    );
    
    return distance < threshold;
  }

  /**
   * 计算多边形面积
   */
  private calculateArea(points: Point[]): number {
    if (points.length < 3) return 0;
    
    let area = 0;
    const n = points.length;
    
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      area += points[i].x * points[j].y;
      area -= points[j].x * points[i].y;
    }
    
    return Math.abs(area) / 2;
  }

  /**
   * 计算形状重心
   */
  private calculateCentroid(points: Point[]): Point {
    if (points.length === 0) return { x: 0, y: 0 };
    
    let sumX = 0;
    let sumY = 0;
    
    for (const point of points) {
      sumX += point.x;
      sumY += point.y;
    }
    
    return {
      x: sumX / points.length,
      y: sumY / points.length
    };
  }

  /**
   * 识别五边形
   */
  private identifyPentagons(shapes: Shape[]): Shape[] {
    const pentagons: Shape[] = [];
    
    for (const shape of shapes) {
      if (this.isPentagon(shape)) {
        pentagons.push(shape);
      }
    }
    
    return pentagons;
  }

  /**
   * 判断是否为五边形
   */
  private isPentagon(shape: Shape): boolean {
    // 必须是闭合形状
    if (!shape.isClosed) return false;
    
    // 面积不能太小
    if (shape.area < 500) return false;
    
    // 简化形状以获得主要顶点
    const vertices = this.findVertices(shape.points);
    
    // 五边形应该有5个主要顶点（允许4-6个的误差范围）
    return vertices.length >= 4 && vertices.length <= 7;
  }

  /**
   * 找到形状的主要顶点
   */
  private findVertices(points: Point[]): Point[] {
    if (points.length < 4) return points;
    
    const vertices: Point[] = [];
    const angleThreshold = Math.PI / 6; // 30度
    
    for (let i = 1; i < points.length - 1; i++) {
      const prev = points[i - 1];
      const current = points[i];
      const next = points[i + 1];
      
      // 计算角度变化
      const angle1 = Math.atan2(current.y - prev.y, current.x - prev.x);
      const angle2 = Math.atan2(next.y - current.y, next.x - current.x);
      
      let angleDiff = Math.abs(angle2 - angle1);
      if (angleDiff > Math.PI) {
        angleDiff = 2 * Math.PI - angleDiff;
      }
      
      // 如果角度变化足够大，认为是一个顶点
      if (angleDiff > angleThreshold) {
        vertices.push(current);
      }
    }
    
    return vertices;
  }

  /**
   * 检查两个形状是否相交
   */
  private checkIntersection(shape1: Shape, shape2: Shape): boolean {
    // 使用简化的相交检测算法
    
    // 1. 检查边界框是否相交
    const bbox1 = this.getBoundingBox(shape1.points);
    const bbox2 = this.getBoundingBox(shape2.points);
    
    if (!this.boundingBoxesIntersect(bbox1, bbox2)) {
      return false;
    }
    
    // 2. 检查是否有点在另一个形状内
    for (const point of shape1.points) {
      if (this.pointInPolygon(point, shape2.points)) {
        return true;
      }
    }
    
    for (const point of shape2.points) {
      if (this.pointInPolygon(point, shape1.points)) {
        return true;
      }
    }
    
    // 3. 检查边是否相交
    return this.edgesIntersect(shape1.points, shape2.points);
  }

  /**
   * 获取边界框
   */
  private getBoundingBox(points: Point[]): {
    minX: number;
    minY: number;
    maxX: number;
    maxY: number;
  } {
    let minX = Infinity, minY = Infinity;
    let maxX = -Infinity, maxY = -Infinity;
    
    for (const point of points) {
      minX = Math.min(minX, point.x);
      minY = Math.min(minY, point.y);
      maxX = Math.max(maxX, point.x);
      maxY = Math.max(maxY, point.y);
    }
    
    return { minX, minY, maxX, maxY };
  }

  /**
   * 检查边界框是否相交
   */
  private boundingBoxesIntersect(bbox1: any, bbox2: any): boolean {
    return !(bbox1.maxX < bbox2.minX || 
             bbox2.maxX < bbox1.minX || 
             bbox1.maxY < bbox2.minY || 
             bbox2.maxY < bbox1.minY);
  }

  /**
   * 点在多边形内测试（射线法）
   */
  private pointInPolygon(point: Point, polygon: Point[]): boolean {
    let inside = false;
    const n = polygon.length;
    
    for (let i = 0, j = n - 1; i < n; j = i++) {
      if (((polygon[i].y > point.y) !== (polygon[j].y > point.y)) &&
          (point.x < (polygon[j].x - polygon[i].x) * (point.y - polygon[i].y) / 
           (polygon[j].y - polygon[i].y) + polygon[i].x)) {
        inside = !inside;
      }
    }
    
    return inside;
  }

  /**
   * 检查两组边是否相交
   */
  private edgesIntersect(points1: Point[], points2: Point[]): boolean {
    // 简化实现：检查质心距离
    const centroid1 = this.calculateCentroid(points1);
    const centroid2 = this.calculateCentroid(points2);
    
    const distance = Math.sqrt(
      Math.pow(centroid2.x - centroid1.x, 2) + 
      Math.pow(centroid2.y - centroid1.y, 2)
    );
    
    // 如果质心距离小于两个形状的平均半径，认为相交
    const avgRadius1 = this.calculateAverageRadius(points1, centroid1);
    const avgRadius2 = this.calculateAverageRadius(points2, centroid2);
    
    return distance < (avgRadius1 + avgRadius2) * 0.8;
  }

  /**
   * 计算平均半径
   */
  private calculateAverageRadius(points: Point[], centroid: Point): number {
    if (points.length === 0) return 0;
    
    let totalDistance = 0;
    for (const point of points) {
      totalDistance += Math.sqrt(
        Math.pow(point.x - centroid.x, 2) + 
        Math.pow(point.y - centroid.y, 2)
      );
    }
    
    return totalDistance / points.length;
  }
}




