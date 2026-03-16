'use client';
import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Pencil, Trash2, Eraser, Type } from 'lucide-react';
import { useUser, useFirestore, useDoc } from '@/firebase';
import { doc, setDoc, serverTimestamp, arrayUnion } from 'firebase/firestore';
import { cn } from '@/lib/utils';
import { Textarea } from '@/components/ui/textarea';
import { useTheme } from 'next-themes';

type Point = { x: number; y: number };
type Path = { id: string; color: string; points: Point[]; lineWidth: number };
type TextElement = { id: string; color: string; x: number; y: number; content: string };

type WhiteboardState = {
  paths?: Path[];
  texts?: TextElement[];
};

type Tool = 'pencil' | 'eraser' | 'text';

const colors = ['#000000', '#EF4444', '#3B82F6', '#22C55E', '#F97316', '#A855F7'];

export function WhiteboardTab({ roomId }: { roomId: string }) {
  const { user } = useUser();
  const firestore = useFirestore();
  const { resolvedTheme } = useTheme();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [drawing, setDrawing] = useState(false);
  const [color, setColor] = useState('#000000');
  const [currentPath, setCurrentPath] = useState<Path | null>(null);
  const [tool, setTool] = useState<Tool>('pencil');
  const [textInput, setTextInput] = useState({ x: 0, y: 0, value: '', isVisible: false });

  const whiteboardRef = useMemo(() => {
    if (!firestore || !roomId) return null;
    return doc(firestore, 'studyRooms', roomId, 'whiteboard', 'singleton');
  }, [firestore, roomId]);

  const { data: whiteboardState, isLoading } = useDoc<WhiteboardState>(whiteboardRef);
  
  const eraserColor = useMemo(() => {
    // Manually specify colors to avoid issues with computed styles
    return resolvedTheme === 'dark' ? '#1F2937' : '#FFFFFF';
  }, [resolvedTheme]);


  const redrawCanvas = useCallback((state: WhiteboardState | null) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const paths = state?.paths || [];
    const texts = state?.texts || [];

    paths.forEach(path => {
      ctx.strokeStyle = path.color;
      ctx.lineWidth = path.lineWidth;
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

    texts.forEach(text => {
        ctx.fillStyle = text.color;
        ctx.font = '16px sans-serif';
        ctx.fillText(text.content, text.x, text.y);
    });

  }, []);
  
  // Effect to cancel text input when tool changes
  useEffect(() => {
    setTextInput({ x: 0, y: 0, value: '', isVisible: false });
  }, [tool]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      const parent = canvas.parentElement;
      if (parent) {
        // Debounce resize to avoid performance issues
        let resizeTimer: NodeJS.Timeout;
        const handleResize = () => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(() => {
                if (parent.clientWidth > 0 && parent.clientHeight > 0) {
                    canvas.width = parent.clientWidth;
                    canvas.height = parent.clientHeight;
                    redrawCanvas(whiteboardState);
                }
            }, 100);
        };
        window.addEventListener('resize', handleResize);
        handleResize(); // Initial size set

        return () => window.removeEventListener('resize', handleResize);
      }
    }
  }, [whiteboardState, redrawCanvas]);
  
  useEffect(() => {
    let combinedState = whiteboardState ? { ...whiteboardState } : { paths: [], texts: [] };
    if (currentPath) {
        combinedState.paths = [...(combinedState.paths || []), currentPath];
    }
    redrawCanvas(combinedState);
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
    if (textInput.isVisible) {
      handleTextConfirm();
      return;
    }

    if (tool === 'text') {
        const point = getPoint(e);
        setTextInput({ x: point.x, y: point.y, value: '', isVisible: true });
        return;
    }

    setDrawing(true);
    const point = getPoint(e);
    const newPath: Path = {
      id: `${user?.uid}-${Date.now()}`,
      color: tool === 'eraser' ? eraserColor : color,
      points: [point],
      lineWidth: tool === 'eraser' ? 20 : 2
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

    await setDoc(whiteboardRef, { paths: arrayUnion(currentPath) }, { merge: true });
    
    setCurrentPath(null);
  };

  const handleClear = async () => {
    if (!whiteboardRef) return;
    await setDoc(whiteboardRef, { paths: [], texts: [], updatedAt: serverTimestamp() });
  };
  
  const handleTextConfirm = async () => {
    if (!textInput.value.trim() || !whiteboardRef) {
        setTextInput({ ...textInput, isVisible: false, value: '' });
        return;
    }
    
    const newText: TextElement = {
        id: `${user?.uid}-${Date.now()}`,
        color: color,
        x: textInput.x,
        y: textInput.y,
        content: textInput.value,
    };

    await setDoc(whiteboardRef, { texts: arrayUnion(newText) }, { merge: true });
    setTextInput({ ...textInput, isVisible: false, value: '' });
  };
  
  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="flex-row items-center justify-between border-b p-3">
        <CardTitle className="text-lg">Collaborative Whiteboard</CardTitle>
        <div className="flex items-center gap-4">
            <div className="flex items-center gap-1">
                <Button variant={tool === 'pencil' ? 'secondary' : 'ghost'} size="icon" onClick={() => setTool('pencil')}><Pencil className="h-4 w-4" /></Button>
                <Button variant={tool === 'text' ? 'secondary' : 'ghost'} size="icon" onClick={() => setTool('text')}><Type className="h-4 w-4" /></Button>
                <Button variant={tool === 'eraser' ? 'secondary' : 'ghost'} size="icon" onClick={() => setTool('eraser')}><Eraser className="h-4 w-4" /></Button>
            </div>
            <div className="flex items-center gap-1 rounded-md border p-1">
                {colors.map(c => (
                    <button key={c} onClick={() => setColor(c)} className={cn("h-6 w-6 rounded-full border-2", color === c && tool !== 'eraser' ? 'border-primary' : 'border-transparent')} style={{backgroundColor: c}} />
                ))}
            </div>
            <Button variant="outline" size="icon" onClick={handleClear}><Trash2 className="h-4 w-4" /></Button>
        </div>
      </CardHeader>
      <CardContent className="h-full p-0 relative">
        {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-background/50 z-10">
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
        {textInput.isVisible && (
            <Textarea
                autoFocus
                value={textInput.value}
                onChange={(e) => setTextInput(p => ({...p, value: e.target.value}))}
                onBlur={handleTextConfirm}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleTextConfirm(); } }}
                style={{
                    position: 'absolute',
                    left: textInput.x,
                    top: textInput.y,
                    color: color,
                    width: '200px',
                    height: 'auto',
                    minHeight: '40px',
                    background: 'rgba(255, 255, 255, 0.8)',
                    border: '1px dashed #ccc',
                    fontSize: '16px',
                }}
                className="z-20 dark:bg-black/80 dark:text-white"
            />
        )}
      </CardContent>
    </Card>
  );
}
