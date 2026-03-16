'use client';
import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Pencil, Trash2 } from 'lucide-react';
import { useUser, useFirestore, useDoc } from '@/firebase';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { cn } from '@/lib/utils';

type Point = { x: number; y: number };
type Path = { id: string; color: string; points: Point[] };
type WhiteboardState = {
  paths: Path[];
};

const colors = ['#000000', '#EF4444', '#3B82F6', '#22C55E', '#F97316', '#A855F7'];

export function WhiteboardTab({ roomId }: { roomId: string }) {
  const { user } = useUser();
  const firestore = useFirestore();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [drawing, setDrawing] = useState(false);
  const [color, setColor] = useState('#000000');
  const [currentPath, setCurrentPath] = useState<Path | null>(null);

  const whiteboardRef = useMemo(() => {
    if (!firestore || !roomId) return null;
    return doc(firestore, 'studyRooms', roomId, 'whiteboard', 'singleton');
  }, [firestore, roomId]);

  const { data: whiteboardState, isLoading } = useDoc<WhiteboardState>(whiteboardRef);

  const redrawCanvas = useCallback((paths: Path[]) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    paths.forEach(path => {
      ctx.strokeStyle = path.color;
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      if (path.points.length > 0) {
        ctx.moveTo(path.points[0].x, path.points[0].y);
        for (let i = 1; i < path.points.length; i++) {
          ctx.lineTo(path.points[i].x, path.points[i].y);
        }
        ctx.stroke();
      }
    });
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      // Set canvas size based on parent element
      const parent = canvas.parentElement;
      if (parent) {
        canvas.width = parent.clientWidth;
        canvas.height = parent.clientHeight;
      }
    }
  }, []);

  useEffect(() => {
    const allPaths = [...(whiteboardState?.paths || [])];
    if (currentPath) {
      allPaths.push(currentPath);
    }
    redrawCanvas(allPaths);
  }, [whiteboardState, currentPath, redrawCanvas]);

  const getPoint = (e: React.MouseEvent | React.TouchEvent): Point => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    if ('touches' in e.nativeEvent) {
      return {
        x: e.nativeEvent.touches[0].clientX - rect.left,
        y: e.nativeEvent.touches[0].clientY - rect.top,
      };
    }
    return {
      x: e.nativeEvent.offsetX,
      y: e.nativeEvent.offsetY,
    };
  };

  const handleMouseDown = (e: React.MouseEvent | React.TouchEvent) => {
    setDrawing(true);
    const point = getPoint(e);
    const newPath: Path = {
      id: `${user?.uid}-${Date.now()}`,
      color: color,
      points: [point],
    };
    setCurrentPath(newPath);
  };

  const handleMouseMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!drawing || !currentPath) return;
    const point = getPoint(e);
    setCurrentPath(prev => prev ? { ...prev, points: [...prev.points, point] } : null);
  };

  const handleMouseUp = async () => {
    if (!drawing || !currentPath || !whiteboardRef) return;
    setDrawing(false);

    const finalPaths = [...(whiteboardState?.paths || []), currentPath];
    await setDoc(whiteboardRef, { paths: finalPaths, updatedAt: serverTimestamp() }, { merge: true });
    
    setCurrentPath(null);
  };

  const handleClear = async () => {
    if (!whiteboardRef) return;
    await setDoc(whiteboardRef, { paths: [], updatedAt: serverTimestamp() });
  };
  
  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="flex-row items-center justify-between border-b p-3">
        <CardTitle className="text-lg">Collaborative Whiteboard</CardTitle>
        <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 rounded-md border p-1">
                {colors.map(c => (
                    <button key={c} onClick={() => setColor(c)} className={cn("h-6 w-6 rounded-full border-2", color === c ? 'border-primary' : 'border-transparent')} style={{backgroundColor: c}} />
                ))}
            </div>
            <Button variant="outline" size="icon" onClick={handleClear}><Trash2 className="h-4 w-4" /></Button>
        </div>
      </CardHeader>
      <CardContent className="h-full p-0 relative">
        {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-background/50">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        )}
        <canvas
          ref={canvasRef}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onTouchStart={handleMouseDown}
          onTouchMove={handleMouseMove}
          onTouchEnd={handleMouseUp}
          className="h-full w-full"
        />
      </CardContent>
    </Card>
  );
}
